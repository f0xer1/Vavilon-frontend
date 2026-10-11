import { newBlock } from './blocks';
import { newCourse } from './courses';
import { database } from './database';
import { newItem } from './items';
import { getBlockProgress } from './progress';
import {
  type Block,
  type Course,
  isAlive,
  isReadingPosition,
  type ReadChapter,
  type ReadingPosition,
} from './types';
import { markChanged, writeLocally } from './write';

export const readChapterId = (bookId: string, chapterId: string) => `${bookId}:${chapterId}`;

export async function markChapterRead(bookId: string, chapterId: string): Promise<void> {
  const record: ReadChapter = {
    id: readChapterId(bookId, chapterId),
    bookId,
    chapterId,
    readAt: Date.now(),
    deletedAt: null,
    ...markChanged(),
  };
  await writeLocally(() => database.reading.put(record));
}

export const readingPositionId = (bookId: string) => `position:${bookId}`;

export interface PositionInput {
  bookId: string;
  chapterId: string;
  paragraph: number;
  wordsBefore: number;
}

export async function saveReadingPosition(input: PositionInput): Promise<void> {
  const id = readingPositionId(input.bookId);
  const current = await database.reading.get(id);
  const unchanged =
    current &&
    isReadingPosition(current) &&
    current.deletedAt === null &&
    current.chapterId === input.chapterId &&
    current.paragraph === input.paragraph;
  if (unchanged) return;
  const record: ReadingPosition = {
    id,
    kind: 'position',
    ...input,
    at: Date.now(),
    deletedAt: null,
    ...markChanged(),
  };
  await writeLocally(() => database.reading.put(record));
}

export interface BookSource {
  id: string;
  title: string;
  lang: string;
}

export interface WordCard {
  front: string;
  back: string;
}

export type AddedWord =
  | { status: 'added'; itemId: string; blockTitle: string }
  | { status: 'duplicate' };

const sameWord = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

async function courseForBook(book: BookSource): Promise<Course> {
  const existing = (await database.courses.toArray()).find(
    (course) => isAlive(course) && course.bookId === book.id,
  );
  if (existing) return existing;
  const course = { ...newCourse(book.title), bookId: book.id };
  await database.courses.add(course);
  return course;
}

async function openBlock(blocks: Block[], book: BookSource, backLang: string) {
  const candidates = blocks
    .filter((block) => block.frontLang === book.lang && block.backLang === backLang)
    .sort((a, b) => b.createdAt - a.createdAt);
  for (const block of candidates) {
    if ((await getBlockProgress(block.id)).stage === 0) return block;
  }
  return undefined;
}

export async function addBookWord(input: {
  book: BookSource;
  card: WordCard;
  backLang: string;
  blockTitle: (number: number) => string;
}): Promise<AddedWord> {
  const { book, card, backLang, blockTitle } = input;
  return writeLocally(async () => {
    const course = await courseForBook(book);
    const blocks = (await database.blocks.where('courseId').equals(course.id).toArray()).filter(
      isAlive,
    );
    const items = await database.items
      .where('blockId')
      .anyOf(blocks.map((block) => block.id))
      .toArray();
    if (items.some((item) => isAlive(item) && sameWord(item.front, card.front))) {
      return { status: 'duplicate' };
    }

    let block = await openBlock(blocks, book, backLang);
    if (!block) {
      block = newBlock({
        title: blockTitle(blocks.length + 1),
        courseId: course.id,
        frontLang: book.lang,
        backLang,
      });
      await database.blocks.add(block);
    }
    const item = newItem(block.id, { kind: 'card', ...card }, Date.now());
    await database.items.add(item);
    return { status: 'added', itemId: item.id, blockTitle: block.title };
  });
}
