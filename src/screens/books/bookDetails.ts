import type { Messages } from '../../i18n/messages';
import type { Book } from '../../reading/library';

export function bookDetails(t: Messages, book: Book, readCount: number, percent = 0): string {
  const total = book.chapters.length;
  return [
    book.level,
    book.kind === 'original'
      ? [book.author, book.year].filter(Boolean).join(', ')
      : t.reading.adapted,
    t.reading.chapters(total),
    readCount > 0 ? t.reading.readOf(readCount, total) : null,
    percent > 0 ? `${percent}%` : null,
  ]
    .filter(Boolean)
    .join(' · ');
}
