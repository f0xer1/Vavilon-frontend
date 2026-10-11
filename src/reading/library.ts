import bookIndex from 'virtual:book-index';
import { z } from 'zod';
import { type Chapter, parseChapter } from './chapter';

export const LOOKUP_LANGUAGES = ['pl', 'uk', 'en'] as const;

export function lookupLanguageOf(locale: string): string | null {
  const language = locale.split('-')[0]?.toLowerCase() ?? '';
  return LOOKUP_LANGUAGES.some((supported) => supported === language) ? language : null;
}

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

export type Level = (typeof LEVELS)[number];

const LEVEL_PATTERN = /^(A1|A2|B1|B2|C1|C2)(–(A1|A2|B1|B2|C1|C2))?$/;

const WorkSchema = z.strictObject({
  title: z.string().min(1),
  author: z.string().min(1),
  url: z.url(),
});

const BookMetaSchema = z
  .strictObject({
    title: z.string().min(1),
    lang: z.string().refine((locale) => lookupLanguageOf(locale) !== null),
    level: z.string().regex(LEVEL_PATTERN),
    order: z.int(),
    kind: z.enum(['adapted', 'original']),
    description: z.string().min(1),
    author: z.string().min(1).optional(),
    year: z.string().min(4).optional(),
    verse: z.boolean().optional(),
    works: z.array(WorkSchema).optional(),
  })
  .refine((meta) => meta.kind === 'adapted' || (meta.works?.length ?? 0) > 0);

export interface ChapterInfo {
  id: string;
  title: string;
  words: number;
}

export interface Book extends z.infer<typeof BookMetaSchema> {
  id: string;
  chapters: ChapterInfo[];
}

export const BOOKS: Book[] = bookIndex
  .map(({ id, meta, chapters }) => ({ id, ...BookMetaSchema.parse(meta), chapters }))
  .filter((book) => book.chapters.length > 0)
  .sort((a, b) => a.order - b.order);

export function findBook(id: string | undefined): Book | undefined {
  return BOOKS.find((book) => book.id === id);
}

export const firstLevelOf = (book: Book) => book.level.slice(0, 2) as Level;

const chapterFiles = import.meta.glob<string>('./books/*/*.md', {
  query: '?raw',
  import: 'default',
});

const loadedChapters = new Map<string, Promise<Chapter>>();

async function readChapter(book: Book, chapterId: string): Promise<Chapter> {
  const load = chapterFiles[`./books/${book.id}/${chapterId}.md`];
  return parseChapter(chapterId, load ? await load() : '', { verse: book.verse === true });
}

export function loadChapter(book: Book, chapterId: string): Promise<Chapter> {
  const key = `${book.id}/${chapterId}`;
  const loaded = loadedChapters.get(key) ?? readChapter(book, chapterId);
  loadedChapters.set(key, loaded);
  return loaded;
}
