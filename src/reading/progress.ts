import type { ReadChapter, ReadingPosition } from '../db/types';
import type { Book, ChapterInfo } from './library';

export function readChapterIds(read: ReadChapter[] | undefined, bookId: string): Set<string> {
  return new Set(
    (read ?? []).filter((record) => record.bookId === bookId).map((record) => record.chapterId),
  );
}

export function nextUnreadChapter(book: Book, read: Set<string>): ChapterInfo | null {
  return book.chapters.find((chapter) => !read.has(chapter.id)) ?? null;
}

const sumWords = (chapters: ChapterInfo[]) =>
  chapters.reduce((total, chapter) => total + chapter.words, 0);

export function bookPercent(
  book: Book,
  read: Set<string>,
  position: ReadingPosition | undefined,
): number {
  const total = sumWords(book.chapters);
  if (total === 0) return 0;
  const readWords = sumWords(book.chapters.filter((chapter) => read.has(chapter.id)));
  const current = book.chapters.find((chapter) => chapter.id === position?.chapterId);
  const partial =
    position && current && !read.has(current.id)
      ? Math.min(position.wordsBefore, current.words)
      : 0;
  return Math.floor((100 * (readWords + partial)) / total);
}

export function resumeChapter(
  book: Book,
  read: Set<string>,
  position: ReadingPosition | undefined,
): ChapterInfo | null {
  const atPosition = book.chapters.find(
    (chapter) => chapter.id === position?.chapterId && !read.has(chapter.id),
  );
  return atPosition ?? nextUnreadChapter(book, read);
}

export const bookPath = (bookId: string) => `/library/books/${bookId}`;
export const chapterPath = (bookId: string, chapterId: string) =>
  `${bookPath(bookId)}/${chapterId}`;
