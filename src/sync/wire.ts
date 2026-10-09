import type { Collection, SyncedRecord } from '../db/types';
import type { SyncRecord } from './api';

export function toWire(collection: Collection, record: SyncedRecord): SyncRecord {
  const { id, updatedAt, deletedAt, dirty: _dirty, ...data } = record;
  return { collection, id, updatedAt, deletedAt, data };
}

export function fromWire(record: SyncRecord): SyncedRecord {
  return {
    ...record.data,
    id: record.id,
    updatedAt: record.updatedAt,
    deletedAt: record.deletedAt,
    dirty: 0,
  };
}
