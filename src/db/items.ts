import type { Day } from '../lib/day';
import { database } from './database';
import { addResetEvent, getBlockProgress } from './progress';
import type { Item, ItemKind } from './types';
import { cleanText, markChanged, markDeleted, newId, writeLocally } from './write';

export interface ItemFields {
  kind: ItemKind;
  front: string;
  back: string;
}

export function newItem(blockId: string, fields: ItemFields, createdAt: number): Item {
  return {
    id: newId(),
    blockId,
    kind: fields.kind,
    front: cleanText(fields.front),
    back: cleanText(fields.back),
    remindOn: null,
    createdAt,
    deletedAt: null,
    ...markChanged(),
  };
}

export async function addItems(
  blockId: string,
  fields: ItemFields[],
  today: Day,
): Promise<string[]> {
  if (fields.length === 0) return [];
  return writeLocally(async () => {
    const now = Date.now();
    const items = fields.map((item, index) => newItem(blockId, item, now + index));
    await database.items.bulkAdd(items);
    const { stage } = await getBlockProgress(blockId);
    if (stage > 0) await addResetEvent(blockId, today);
    return items.map((item) => item.id);
  });
}

export async function updateItem(id: string, fields: ItemFields): Promise<void> {
  await writeLocally(() =>
    database.items.update(id, {
      kind: fields.kind,
      front: cleanText(fields.front),
      back: cleanText(fields.back),
      ...markChanged(),
    }),
  );
}

export async function deleteItem(id: string): Promise<void> {
  await writeLocally(() => database.items.update(id, markDeleted()));
}

export async function setItemsReminder(ids: string[], remindOn: Day | null): Promise<void> {
  await writeLocally(async () => {
    for (const id of ids) await database.items.update(id, { remindOn, ...markChanged() });
  });
}
