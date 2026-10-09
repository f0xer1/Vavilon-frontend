import Dexie, { type Table } from 'dexie';
import type {
  Block,
  BlockEvent,
  Collection,
  Course,
  Item,
  SettingsRecord,
  SyncedRecord,
} from './types';

export interface MetaRow {
  key: string;
  value: unknown;
}

class VavilonDatabase extends Dexie {
  courses!: Table<Course, string>;
  blocks!: Table<Block, string>;
  items!: Table<Item, string>;
  events!: Table<BlockEvent, string>;
  settings!: Table<SettingsRecord, string>;
  meta!: Table<MetaRow, string>;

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
  }

  syncedTable(collection: Collection): Table<SyncedRecord, string> {
    return this.table<SyncedRecord, string>(collection);
  }

  get syncedTables(): Table<SyncedRecord, string>[] {
    return [this.courses, this.blocks, this.items, this.events, this.settings];
  }
}

export const database = new VavilonDatabase();
