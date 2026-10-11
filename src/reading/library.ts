import { z } from 'zod';
import { type Chapter, parseChapter } from './chapter';

export const LOOKUP_LANGUAGES = ['pl', 'uk', 'en'] as const;

export function lookupLanguageOf(locale: string): string | null {
  const language = locale.split('-')[0]?.toLowerCase() ?? '';
  return LOOKUP_LANGUAGES.some((supported) => supported === language) ? language : null;
}

const BookMetaSchema = z.strictObject({
  title: z.string().min(1),
  lang: z.string().refine((locale) => lookupLanguageOf(locale) !== null),
  level: z.string().min(1),
  order: z.int(),
  description: z.string().min(1),
});

export interface Book extends z.infer<typeof BookMetaSchema> {
  id: string;
  chapterIds: string[];
}

const metaFiles = import.meta.glob('./books/*/book.json', { eager: true, import: 'default' });
const chapterFiles = import.meta.glob<string>('./books/*/*.md', {
  query: '?raw',
  import: 'default',
});

const bookIdOf = (path: string) => path.split('/')[2] ?? '';
const chapterIdOf = (path: string) => (path.split('/')[3] ?? '').replace(/\.md$/, '');
const chapterPath = (bookId: string, chapterId: string) => `./books/${bookId}/${chapterId}.md`;

function chapterIdsOf(bookId: string): string[] {
  return Object.keys(chapterFiles)
    .filter((path) => bookIdOf(path) === bookId)
    .map(chapterIdOf)
    .sort();
}

export const BOOKS: Book[] = Object.entries(metaFiles)
  .map(([path, meta]) => {
    const id = bookIdOf(path);
    return { id, ...BookMetaSchema.parse(meta), chapterIds: chapterIdsOf(id) };
  })
  .filter((book) => book.chapterIds.length > 0)
  .sort((a, b) => a.order - b.order);

export function findBook(id: string | undefined): Book | undefined {
  return BOOKS.find((book) => book.id === id);
}

const loadedBooks = new Map<string, Promise<Chapter[]>>();

async function readChapters(book: Book): Promise<Chapter[]> {
  return Promise.all(
    book.chapterIds.map(async (chapterId) => {
      const load = chapterFiles[chapterPath(book.id, chapterId)];
      return parseChapter(chapterId, load ? await load() : '');
    }),
  );
}

export function loadChapters(book: Book): Promise<Chapter[]> {
  const loaded = loadedBooks.get(book.id) ?? readChapters(book);
  loadedBooks.set(book.id, loaded);
  return loaded;
}
