import type { Block, BlockEvent } from '../db/types';
import { type Day, dayOf } from './day';
import { NEW_BLOCK_PROGRESS, type Progress } from './srs';

export type Timeline = readonly BlockEvent[];

const byOrder = (a: BlockEvent, b: BlockEvent) => a.at - b.at || a.id.localeCompare(b.id);

export const isAliveCompletion = (event: BlockEvent) =>
  event.type === 'completed' && event.deletedAt === null;

export function countedTimelines(events: readonly BlockEvent[]): Map<string, Timeline> {
  const byBlock = new Map<string, BlockEvent[]>();
  for (const event of events) {
    if (!event.counted || event.deletedAt !== null) continue;
    const timeline = byBlock.get(event.blockId) ?? [];
    timeline.push(event);
    byBlock.set(event.blockId, timeline);
  }
  for (const timeline of byBlock.values()) timeline.sort(byOrder);
  return byBlock;
}

const asProgress = (event: BlockEvent | undefined): Progress =>
  event ? { stage: event.stage, dueOn: event.dueOn } : NEW_BLOCK_PROGRESS;

export function progressOn(timeline: Timeline, day: Day): Progress {
  return asProgress(timeline.findLast((event) => event.date <= day));
}

export type DeletionDays = Map<string, Day>;

export function deletionDays(blocks: readonly Block[], dayStartHour: number): DeletionDays {
  const days = new Map<string, Day>();
  for (const block of blocks) {
    if (block.deletedAt !== null) {
      days.set(block.id, dayOf(new Date(block.deletedAt), dayStartHour));
    }
  }
  return days;
}

export function existedOn(deletedOn: DeletionDays, blockId: string, day: Day): boolean {
  const deletedDay = deletedOn.get(blockId);
  return deletedDay === undefined || deletedDay > day;
}

export function firstEventDay(events: readonly BlockEvent[]): Day | null {
  let first: Day | null = null;
  for (const event of events) {
    if (event.deletedAt === null && (first === null || event.date < first)) first = event.date;
  }
  return first;
}
