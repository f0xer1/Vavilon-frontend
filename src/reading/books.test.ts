import { describe, expect, it } from 'vitest';
import { BOOKS, loadChapter } from './library';
import { MAX_LOOKUP_LENGTH, piecesOf } from './pieces';
import { sentencesOf } from './segment';

const MAX_WORD_LENGTH = 60;
const CHAPTER_FILE = /^\d{2,3}-[a-z0-9-]+$/;
const MARKDOWN_LEFTOVERS = /[*_`[\]<>|#]/;

describe('books', () => {
  it('have unique ids, chapter files named NN-slug with one width per book', () => {
    expect(new Set(BOOKS.map((book) => book.id)).size).toBe(BOOKS.length);
    for (const book of BOOKS) {
      const widths = new Set(book.chapters.map((chapter) => chapter.id.indexOf('-')));
      expect(widths.size, book.id).toBe(1);
      for (const chapter of book.chapters) expect(chapter.id).toMatch(CHAPTER_FILE);
    }
  });

  it('credit the source of every original', () => {
    for (const book of BOOKS.filter((candidate) => candidate.kind === 'original')) {
      expect(book.author, book.id).toBeTruthy();
      for (const work of book.works ?? []) {
        expect(work.url, book.id).toMatch(/^https:\/\/wolnelektury\.pl\/katalog\/lektura\//);
      }
    }
  });

  it('have chapters with a title, text and no markdown beyond headings', async () => {
    for (const book of BOOKS) {
      for (const info of book.chapters) {
        const chapter = await loadChapter(book, info.id);
        const where = `${book.id}/${info.id}`;
        expect(chapter.title, where).toBe(info.title);
        expect(chapter.title, where).not.toBe(chapter.id);
        expect(
          chapter.blocks.some((block) => block.kind === 'paragraph'),
          where,
        ).toBe(true);
        for (const block of chapter.blocks) {
          expect(block.text, where).not.toMatch(MARKDOWN_LEFTOVERS);
        }
      }
    }
  });

  it('fit every word and sentence piece into a lookup request', async () => {
    for (const book of BOOKS) {
      for (const info of book.chapters) {
        const chapter = await loadChapter(book, info.id);
        for (const block of chapter.blocks) {
          for (const sentence of sentencesOf(block.text, book.lang)) {
            const where = `${book.id}/${info.id}: ${sentence.text.slice(0, 40)}`;
            for (const piece of piecesOf(sentence.text)) {
              expect(piece.text.trimEnd().length, where).toBeLessThanOrEqual(MAX_LOOKUP_LENGTH);
            }
            for (const token of sentence.tokens.filter((candidate) => candidate.isWord)) {
              expect(token.text.length, where).toBeLessThanOrEqual(MAX_WORD_LENGTH);
            }
          }
        }
      }
    }
  });
});
