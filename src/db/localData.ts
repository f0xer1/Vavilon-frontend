import { database } from './database';

export async function clearLocalData(): Promise<void> {
  await Promise.all(database.tables.map((table) => table.clear()));
}
