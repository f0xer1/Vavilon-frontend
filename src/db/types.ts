import type { UiLanguage } from '../i18n/languages';
import type { Day } from '../lib/day';
import type { SessionDirection, SessionMode } from '../lib/session';
import type { SrsSettings } from '../lib/srs';

export interface SyncedRecord {
  id: string;
  updatedAt: number;
  deletedAt: number | null;
  dirty: 0 | 1;
}

export interface Course extends SyncedRecord {
  title: string;
  remindOn: Day | null;
  createdAt: number;
  bookId?: string;
}

export interface Block extends SyncedRecord {
  title: string;
  courseId: string | null;
  frontLang: string;
  backLang: string;
  createdAt: number;
}

export type ItemKind = 'card' | 'note';

export interface Item extends SyncedRecord {
  blockId: string;
  kind: ItemKind;
  front: string;
  back: string;
  remindOn: Day | null;
  createdAt: number;
}

export type BlockEventType = 'completed' | 'reset' | 'rescheduled';

export interface BlockEvent extends SyncedRecord {
  blockId: string;
  type: BlockEventType;
  date: Day;
  at: number;
  counted: boolean;
  stage: number;
  dueOn: Day | null;
  firstTryPct: number | null;
  mode?: SessionMode;
  direction?: SessionDirection;
}

export interface SettingsRecord extends SyncedRecord, SrsSettings {
  uiLanguage?: UiLanguage;
  speakAnswers?: boolean;
  translateTo?: UiLanguage;
}

export interface ReadChapter extends SyncedRecord {
  bookId: string;
  chapterId: string;
  readAt: number;
}

export interface ReadingPosition extends SyncedRecord {
  kind: 'position';
  bookId: string;
  chapterId: string;
  paragraph: number;
  wordsBefore: number;
  at: number;
}

export type ReadingRecord = ReadChapter | ReadingPosition;

export const isReadingPosition = (record: ReadingRecord): record is ReadingPosition =>
  'kind' in record && record.kind === 'position';

export const SETTINGS_RECORD_ID = 'settings';

export const COLLECTIONS = ['courses', 'blocks', 'items', 'events', 'settings', 'reading'] as const;

export type Collection = (typeof COLLECTIONS)[number];

export function isAlive<T extends { deletedAt: number | null }>(
  record: T | undefined,
): record is T {
  return record !== undefined && record.deletedAt === null;
}
