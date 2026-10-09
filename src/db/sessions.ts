import { addDays, type Day } from '../lib/day';
import {
  createSession,
  type ScheduleOutcome,
  type SegmentResult,
  type Session,
  type SessionKind,
} from '../lib/session';
import type { SrsSettings } from '../lib/srs';
import { setCourseReminder } from './courses';
import { database } from './database';
import { setItemsReminder } from './items';
import { deleteMeta, getMeta, type SessionPrefs, setMeta } from './meta';
import { recordCompletion } from './progress';
import { isAlive } from './types';

export const DEFAULT_SESSION_PREFS: SessionPrefs = { mode: 'flip', direction: 'forward' };

async function itemIdsOfBlock(blockId: string): Promise<string[]> {
  const items = await database.items.where('blockId').equals(blockId).toArray();
  return items
    .filter(isAlive)
    .sort((a, b) => a.createdAt - b.createdAt)
    .map((item) => item.id);
}

async function dueReminderItemIds(today: Day): Promise<string[]> {
  const items = await database.items.where('remindOn').belowOrEqual(today).toArray();
  return items.filter(isAlive).map((item) => item.id);
}

export async function saveSession(session: Session): Promise<void> {
  await setMeta('activeSession', session);
}

async function startSession(
  kind: SessionKind,
  segments: { blockId: string | null; itemIds: string[] }[],
  options: { day: Day; prefs: SessionPrefs; courseId?: string | null },
): Promise<void> {
  await setMeta('sessionPrefs', options.prefs);
  await saveSession(
    createSession({
      id: crypto.randomUUID(),
      kind,
      courseId: options.courseId,
      day: options.day,
      ...options.prefs,
      segments,
    }),
  );
}

export async function startBlocksSession(input: {
  kind: Exclude<SessionKind, 'reminders'>;
  blockIds: string[];
  courseId?: string | null;
  day: Day;
  prefs: SessionPrefs;
}): Promise<void> {
  const segments = [];
  for (const blockId of input.blockIds) {
    segments.push({ blockId, itemIds: await itemIdsOfBlock(blockId) });
  }
  await startSession(input.kind, segments, input);
}

export async function startRemindersSession(day: Day, prefs: SessionPrefs): Promise<void> {
  const itemIds = await dueReminderItemIds(day);
  await startSession('reminders', [{ blockId: null, itemIds }], { day, prefs });
}

export async function readActiveSession(today: Day): Promise<Session | null> {
  const session = await getMeta('activeSession');
  return session?.day === today ? session : null;
}

export async function recordSegmentSchedule(
  result: SegmentResult,
  today: Day,
  settings: SrsSettings,
): Promise<ScheduleOutcome | null> {
  if (!result.blockId) return null;
  const { counted, next } = await recordCompletion(
    result.blockId,
    result.firstTryPct,
    today,
    settings,
  );
  return { counted, ...next };
}

async function clearCompletedReminders(session: Session): Promise<void> {
  const ids = session.segments.flatMap((segment) => segment.itemIds);
  const items = (await database.items.bulkGet(ids)).filter(isAlive);
  const dueBySessionDay = items.filter(
    (item) => item.remindOn !== null && item.remindOn <= session.day,
  );
  await setItemsReminder(
    dueBySessionDay.map((item) => item.id),
    null,
  );
}

export async function finishSession(session: Session): Promise<void> {
  if (session.kind === 'reminders') await clearCompletedReminders(session);
  if (session.kind === 'course' && session.courseId) {
    await setCourseReminder(session.courseId, null);
  }
  await deleteMeta('activeSession');
}

export async function remindMissedTomorrow(itemIds: string[], today: Day): Promise<void> {
  await setItemsReminder(itemIds, addDays(today, 1));
}
