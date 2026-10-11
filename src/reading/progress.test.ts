import { describe, expect, it } from 'vitest';
import type { ReadingPosition } from '../db/types';
import type { Book } from './library';
import { bookPercent, resumeChapter } from './progress';

const book = {
  id: 'book',
  chapters: [
    { id: '01-a', title: 'A', words: 100 },
    { id: '02-b', title: 'B', words: 300 },
    { id: '03-c', title: 'C', words: 600 },
  ],
} as Book;

const position = (chapterId: string, wordsBefore: number): ReadingPosition => ({
  id: 'position:book',
  kind: 'position',
  bookId: 'book',
  chapterId,
  paragraph: 3,
  wordsBefore,
  at: 1,
  updatedAt: 1,
  deletedAt: null,
  dirty: 0,
});

describe('book progress', () => {
  it('counts read chapters and the place reached in an unread one, by words', () => {
    expect(bookPercent(book, new Set(), undefined)).toBe(0);
    expect(bookPercent(book, new Set(['01-a']), undefined)).toBe(10);
    expect(bookPercent(book, new Set(['01-a']), position('02-b', 150))).toBe(25);
    expect(bookPercent(book, new Set(['01-a', '02-b']), position('02-b', 150))).toBe(40);
    expect(bookPercent(book, new Set(['01-a', '02-b', '03-c']), undefined)).toBe(100);
  });

  it('resumes at the position unless that chapter is read, then at the first unread one', () => {
    expect(resumeChapter(book, new Set(), undefined)?.id).toBe('01-a');
    expect(resumeChapter(book, new Set(['01-a']), position('03-c', 10))?.id).toBe('03-c');
    expect(resumeChapter(book, new Set(['01-a', '03-c']), position('03-c', 10))?.id).toBe('02-b');
    expect(resumeChapter(book, new Set(['01-a', '02-b', '03-c']), undefined)).toBeNull();
  });
});
