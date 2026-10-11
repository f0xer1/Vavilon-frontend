import type { ReadChapter } from '../db/types';
import type { Book } from './library';

export function readChapterIds(read: ReadChapter[] | undefined, bookId: string): Set<string> {
  return new Set(
    (read ?? []).filter((record) => record.bookId === bookId).map((record) => record.chapterId),
  );
}

export function nextUnreadChapterId(book: Book, read: Set<string>): string | null {
  return book.chapterIds.find((chapterId) => !read.has(chapterId)) ?? null;
}

export const bookPath = (bookId: string) => `/library/books/${bookId}`;
export const chapterPath = (bookId: string, chapterId: string) =>
  `${bookPath(bookId)}/${chapterId}`;
