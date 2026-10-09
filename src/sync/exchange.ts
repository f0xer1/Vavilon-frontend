import { database } from '../db/database';
import { getMeta, setMeta } from '../db/meta';
import { COLLECTIONS } from '../db/types';
import type { SyncRecord, SyncRequest, SyncResponse } from './api';
import { fromWire, toWire } from './wire';

export const MAX_RECORDS_PER_PUSH = 500;
export const MAX_BYTES_PER_PUSH = 1_500_000;
const MAX_EXCHANGES_PER_SYNC = 100;

export type Transport = (token: string, body: SyncRequest) => Promise<SyncResponse>;

const encoder = new TextEncoder();
const sizeInBytes = (record: SyncRecord) => encoder.encode(JSON.stringify(record)).length;

async function collectPendingChanges(): Promise<SyncRecord[]> {
  const batch: SyncRecord[] = [];
  let bytes = 0;
  for (const collection of COLLECTIONS) {
    const remainingSlots = MAX_RECORDS_PER_PUSH - batch.length;
    if (remainingSlots <= 0) break;
    const records = await database
      .syncedTable(collection)
      .where('dirty')
      .equals(1)
      .limit(remainingSlots)
      .toArray();
    for (const record of records) {
      const change = toWire(collection, record);
      const size = sizeInBytes(change);
      if (batch.length > 0 && bytes + size > MAX_BYTES_PER_PUSH) return batch;
      batch.push(change);
      bytes += size;
    }
  }
  return batch;
}

export async function countPendingChanges(): Promise<number> {
  let total = 0;
  for (const table of database.syncedTables) {
    total += await table.where('dirty').equals(1).count();
  }
  return total;
}

async function markPushedAsClean(pushed: SyncRecord[]): Promise<void> {
  for (const change of pushed) {
    const table = database.syncedTable(change.collection);
    const local = await table.get(change.id);
    const unchangedSincePush = local?.dirty === 1 && local.updatedAt === change.updatedAt;
    if (unchangedSincePush) await table.update(change.id, { dirty: 0 });
  }
}

async function applyNewerRemoteChanges(changes: SyncRecord[]): Promise<void> {
  for (const change of changes) {
    const table = database.syncedTable(change.collection);
    const local = await table.get(change.id);
    if (!local || change.updatedAt > local.updatedAt) await table.put(fromWire(change));
  }
}

async function applyResponse(pushed: SyncRecord[], response: SyncResponse): Promise<void> {
  await database.transaction('rw', [...database.syncedTables, database.meta], async () => {
    await markPushedAsClean(pushed);
    await applyNewerRemoteChanges(response.changes);
    await setMeta('syncCursor', response.cursor);
  });
}

export async function exchangeAllChanges(token: string, transport: Transport): Promise<void> {
  for (let exchange = 0; exchange < MAX_EXCHANGES_PER_SYNC; exchange++) {
    const changes = await collectPendingChanges();
    const cursor = (await getMeta('syncCursor')) ?? null;
    const response = await transport(token, { cursor, changes });
    await applyResponse(changes, response);
    const morePending = (await countPendingChanges()) > 0;
    if (!response.hasMore && !morePending) return;
  }
}
