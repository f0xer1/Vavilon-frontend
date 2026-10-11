import { z } from 'zod';
import { notifyLocalChange } from './changes';
import { database } from './database';
import { COLLECTIONS, type SyncedRecord } from './types';

const BACKUP_FORMAT = 'vavilon';
const BACKUP_VERSION = 1;

const backupRecordSchema = z
  .object({
    id: z.string().min(1).max(64),
    updatedAt: z.number().int(),
    deletedAt: z.number().int().nullable(),
  })
  .loose();

const backupFileSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  version: z.literal(BACKUP_VERSION),
  exportedAt: z.string(),
  courses: z.array(backupRecordSchema),
  blocks: z.array(backupRecordSchema),
  items: z.array(backupRecordSchema),
  events: z.array(backupRecordSchema),
  settings: z.array(backupRecordSchema),
  reading: z.array(backupRecordSchema).default([]),
});

export type BackupFile = z.infer<typeof backupFileSchema>;

export class InvalidBackupError extends Error {
  constructor() {
    super('Invalid backup file');
    this.name = 'InvalidBackupError';
  }
}

function withoutDirtyFlag(records: SyncedRecord[]) {
  return records.map(({ dirty: _dirty, ...record }) => record);
}

export async function exportBackup(): Promise<BackupFile> {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    courses: withoutDirtyFlag(await database.courses.toArray()),
    blocks: withoutDirtyFlag(await database.blocks.toArray()),
    items: withoutDirtyFlag(await database.items.toArray()),
    events: withoutDirtyFlag(await database.events.toArray()),
    settings: withoutDirtyFlag(await database.settings.toArray()),
    reading: withoutDirtyFlag(await database.reading.toArray()),
  };
}

export async function importBackup(raw: unknown): Promise<{ imported: number; skipped: number }> {
  const parsed = backupFileSchema.safeParse(raw);
  if (!parsed.success) throw new InvalidBackupError();

  let imported = 0;
  let skipped = 0;
  await database.transaction('rw', database.syncedTables, async () => {
    for (const collection of COLLECTIONS) {
      const table = database.syncedTable(collection);
      for (const record of parsed.data[collection]) {
        const local = await table.get(record.id);
        if (local && local.updatedAt >= record.updatedAt) {
          skipped += 1;
        } else {
          await table.put({ ...record, dirty: 1 });
          imported += 1;
        }
      }
    }
  });
  if (imported > 0) notifyLocalChange();
  return { imported, skipped };
}
