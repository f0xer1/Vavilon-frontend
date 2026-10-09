import { notifyLocalChange } from './changes';
import { database } from './database';

export const newId = () => crypto.randomUUID();

export const markChanged = () => ({ updatedAt: Date.now(), dirty: 1 as const });

export const markDeleted = () => ({ deletedAt: Date.now(), ...markChanged() });

const NUL = '\u0000';

export function cleanText(text: string): string {
  return text.replaceAll(NUL, '').trim();
}

export async function writeLocally<T>(work: () => Promise<T>): Promise<T> {
  const result = await database.transaction('rw', [...database.syncedTables, database.meta], work);
  notifyLocalChange();
  return result;
}
