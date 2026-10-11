import type { LanguagePair } from '../lib/languages';
import { database } from './database';
import { setMeta } from './meta';
import type { Block } from './types';
import { cleanText, markChanged, markDeleted, newId, writeLocally } from './write';

export interface BlockFields extends LanguagePair {
  title: string;
  courseId: string | null;
}

export function newBlock(fields: BlockFields): Block {
  return {
    id: newId(),
    title: cleanText(fields.title),
    courseId: fields.courseId,
    frontLang: fields.frontLang,
    backLang: fields.backLang,
    createdAt: Date.now(),
    deletedAt: null,
    ...markChanged(),
  };
}

export async function createBlock(fields: BlockFields): Promise<string> {
  const block = newBlock(fields);
  await writeLocally(async () => {
    await database.blocks.add(block);
    await setMeta('lastLanguagePair', { frontLang: fields.frontLang, backLang: fields.backLang });
  });
  return block.id;
}

export async function updateBlock(id: string, fields: BlockFields): Promise<void> {
  await writeLocally(() =>
    database.blocks.update(id, { ...fields, title: cleanText(fields.title), ...markChanged() }),
  );
}

export async function deleteBlockWithContent(id: string): Promise<void> {
  await writeLocally(async () => {
    await database.blocks.update(id, markDeleted());
    await database.items.where('blockId').equals(id).modify(markDeleted());
    await database.events.where('blockId').equals(id).modify(markDeleted());
  });
}
