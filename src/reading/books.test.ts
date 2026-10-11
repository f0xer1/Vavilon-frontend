import { describe, expect, it } from 'vitest';
import { wordCount } from './chapter';
import { BOOKS, loadChapters } from './library';
import { sentencesOf } from './segment';

const MAX_SENTENCE_LENGTH = 600;
const MAX_WORD_LENGTH = 60;
const CHAPTER_FILE = /^\d{2}-[a-z0-9-]+$/;
const MARKDOWN_LEFTOVERS = /[*_`[\]<>|#]/;

describe('books', () => {
  it('have unique ids and chapter files named NN-slug', () => {
    expect(new Set(BOOKS.map((book) => book.id)).size).toBe(BOOKS.length);
    for (const book of BOOKS) {
      for (const chapterId of book.chapterIds) expect(chapterId).toMatch(CHAPTER_FILE);
    }
  });

  it('have chapters with a title, text and no markdown beyond headings', async () => {
    for (const book of BOOKS) {
      for (const chapter of await loadChapters(book)) {
        expect(chapter.title, `${book.id}/${chapter.id}`).not.toBe(chapter.id);
        expect(chapter.blocks.some((block) => block.kind === 'paragraph')).toBe(true);
        expect(wordCount(chapter)).toBeGreaterThan(50);
        for (const block of chapter.blocks) {
          expect(block.text, `${book.id}/${chapter.id}`).not.toMatch(MARKDOWN_LEFTOVERS);
        }
      }
    }
  });

  it('fit every sentence and word into a lookup request', async () => {
    for (const book of BOOKS) {
      for (const chapter of await loadChapters(book)) {
        for (const block of chapter.blocks) {
          for (const sentence of sentencesOf(block.text, book.lang)) {
            const where = `${book.id}/${chapter.id}: ${sentence.text.slice(0, 40)}`;
            expect(sentence.text.trimEnd().length, where).toBeLessThanOrEqual(MAX_SENTENCE_LENGTH);
            for (const token of sentence.tokens.filter((candidate) => candidate.isWord)) {
              expect(token.text.length, where).toBeLessThanOrEqual(MAX_WORD_LENGTH);
            }
          }
        }
      }
    }
  });
});
