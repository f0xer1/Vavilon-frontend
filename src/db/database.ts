import Dexie, { type Table } from 'dexie';
import type {
  Block,
  BlockEvent,
  Collection,
  Course,
  Item,
  ReadingRecord,
  SettingsRecord,
  SyncedRecord,
} from './types';

export interface MetaRow {
  key: string;
  value: unknown;
}

export interface LookupRow {
  key: string;
  result: unknown;
  savedAt: number;
}

class VavilonDatabase extends Dexie {
  courses!: Table<Course, string>;
  blocks!: Table<Block, string>;
  items!: Table<Item, string>;
  events!: Table<BlockEvent, string>;
  settings!: Table<SettingsRecord, string>;
  reading!: Table<ReadingRecord, string>;
  meta!: Table<MetaRow, string>;
  lookups!: Table<LookupRow, string>;

  constructor() {
    super('vavilon');
    this.version(1).stores({
      courses: 'id, dirty',
      blocks: 'id, courseId, dirty',
      items: 'id, blockId, remindOn, dirty',
      events: 'id, blockId, dirty',
      settings: 'id, dirty',
      meta: 'key',
    });
    this.version(2).stores({
      reading: 'id, bookId, dirty',
      lookups: 'key',
    });
  }

  syncedTable(collection: Collection): Table<SyncedRecord, string> {
    return this.table<SyncedRecord, string>(collection);
  }

  get syncedTables(): Table<SyncedRecord, string>[] {
    return [this.courses, this.blocks, this.items, this.events, this.settings, this.reading];
  }
}

export const database = new VavilonDatabase();
