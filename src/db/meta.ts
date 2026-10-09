import type { LanguagePair } from '../lib/languages';
import type { Session, SessionDirection, SessionMode } from '../lib/session';
import { database } from './database';

export interface Auth {
  token: string;
  username: string;
}

export type SyncStatus = 'idle' | 'syncing' | 'offline' | 'error' | 'unauthorized';

export interface SyncState {
  status: SyncStatus;
  lastSyncAt: number | null;
  error: string | null;
}

export interface SessionPrefs {
  mode: SessionMode;
  direction: SessionDirection;
}

export interface MetaValues {
  auth: Auth;
  syncCursor: string | null;
  syncState: SyncState;
  activeSession: Session;
  sessionPrefs: SessionPrefs;
  lastLanguagePair: LanguagePair;
  swipeHintSeen: boolean;
}

export type MetaKey = keyof MetaValues;

export async function getMeta<K extends MetaKey>(key: K): Promise<MetaValues[K] | undefined> {
  const row = await database.meta.get(key);
  return row?.value as MetaValues[K] | undefined;
}

export async function setMeta<K extends MetaKey>(key: K, value: MetaValues[K]): Promise<void> {
  await database.meta.put({ key, value });
}

export async function deleteMeta(key: MetaKey): Promise<void> {
  await database.meta.delete(key);
}
