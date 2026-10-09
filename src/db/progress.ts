import type { Day } from '../lib/day';
import type { SessionPrefs } from '../lib/session';
import {
  completeBlock,
  NEW_BLOCK_PROGRESS,
  type Progress,
  progressFromEvents,
  type SrsSettings,
} from '../lib/srs';
import { database } from './database';
import type { BlockEvent, BlockEventType } from './types';
import { markChanged, newId, writeLocally } from './write';

interface BlockHistory {
  progress: Progress;
  nextEventAt: number;
}

async function loadBlockHistory(blockId: string): Promise<BlockHistory> {
  const events = await database.events.where('blockId').equals(blockId).toArray();
  const lastEventAt = events.reduce((latest, event) => Math.max(latest, event.at), 0);
  return {
    progress: progressFromEvents(events),
    nextEventAt: Math.max(Date.now(), lastEventAt + 1),
  };
}

interface EventInput {
  blockId: string;
  type: BlockEventType;
  date: Day;
  at: number;
  counted: boolean;
  progress: Progress;
  firstTryPct?: number;
  prefs?: SessionPrefs;
}

function blockEvent(input: EventInput): BlockEvent {
  return {
    id: newId(),
    blockId: input.blockId,
    type: input.type,
    date: input.date,
    at: input.at,
    counted: input.counted,
    stage: input.progress.stage,
    dueOn: input.progress.dueOn,
    firstTryPct: input.firstTryPct ?? null,
    ...input.prefs,
    deletedAt: null,
    ...markChanged(),
  };
}

export async function getBlockProgress(blockId: string): Promise<Progress> {
  return (await loadBlockHistory(blockId)).progress;
}

export async function isBlockScheduled(blockId: string): Promise<boolean> {
  return (await getBlockProgress(blockId)).stage > 0;
}

export async function addResetEvent(blockId: string, today: Day): Promise<void> {
  const { nextEventAt } = await loadBlockHistory(blockId);
  await database.events.add(
    blockEvent({
      blockId,
      type: 'reset',
      date: today,
      at: nextEventAt,
      counted: true,
      progress: NEW_BLOCK_PROGRESS,
    }),
  );
}

export interface CompletionInput {
  blockId: string;
  firstTryPct: number;
  prefs: SessionPrefs;
}

export async function recordCompletion(
  { blockId, firstTryPct, prefs }: CompletionInput,
  today: Day,
  settings: SrsSettings,
): Promise<{ counted: boolean; next: Progress }> {
  return writeLocally(async () => {
    const { progress, nextEventAt } = await loadBlockHistory(blockId);
    const result = completeBlock(progress, today, settings);
    await database.events.add(
      blockEvent({
        blockId,
        type: 'completed',
        date: today,
        at: nextEventAt,
        counted: result.counted,
        progress: result.next,
        firstTryPct,
        prefs,
      }),
    );
    return result;
  });
}

export async function resetBlock(blockId: string, today: Day): Promise<void> {
  await writeLocally(() => addResetEvent(blockId, today));
}

export async function rescheduleBlock(blockId: string, dueOn: Day, today: Day): Promise<void> {
  await writeLocally(async () => {
    const { progress, nextEventAt } = await loadBlockHistory(blockId);
    if (progress.stage === 0) return;
    await database.events.add(
      blockEvent({
        blockId,
        type: 'rescheduled',
        date: today,
        at: nextEventAt,
        counted: true,
        progress: { stage: progress.stage, dueOn },
      }),
    );
  });
}
