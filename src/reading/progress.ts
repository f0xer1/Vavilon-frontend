import type { ReadChapter } from '../db/types';
import type { Book, ChapterInfo } from './library';

export function readChapterIds(read: ReadChapter[] | undefined, bookId: string): Set<string> {
  return new Set(
    (read ?? []).filter((record) => record.bookId === bookId).map((record) => record.chapterId),
  );
}

export function nextUnreadChapter(book: Book, read: Set<string>): ChapterInfo | null {
  return book.chapters.find((chapter) => !read.has(chapter.id)) ?? null;
}

export const bookPath = (bookId: string) => `/library/books/${bookId}`;
export const chapterPath = (bookId: string, chapterId: string) =>
  `${bookPath(bookId)}/${chapterId}`;
