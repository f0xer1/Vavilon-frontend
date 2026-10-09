import type { Block, BlockEvent, Course, Item } from '../db/types';
import { addDays, type Day, daysBetween } from './day';
import {
  countedTimelines,
  deletionDays,
  existedOn,
  firstEventDay,
  isAliveCompletion,
  progressOn,
  type Timeline,
} from './history';
import type { LanguagePair } from './languages';
import { type Level, suggestedLevel } from './level';
import {
  type BlockStatus,
  blockStatus,
  daysLate,
  type Progress,
  progressFromEvents,
  type SrsSettings,
} from './srs';

export interface BlockInfo {
  block: Block;
  course: Course | null;
  progress: Progress;
  status: BlockStatus;
  itemCount: number;
  daysLate: number;
  lastFirstTryPct: number | null;
  lastCompletedOn: Day | null;
  suggestedLevel: Level;
}

const RECENT_COMPLETIONS = 2;

function recentCompletions(timeline: Timeline): BlockEvent[] {
  const lastReset = timeline.findLastIndex((event) => event.type === 'reset');
  return timeline
    .slice(lastReset + 1)
    .filter((event) => event.type === 'completed')
    .slice(-RECENT_COMPLETIONS);
}

function countItemsByBlock(items: Item[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    if (item.deletedAt === null) counts.set(item.blockId, (counts.get(item.blockId) ?? 0) + 1);
  }
  return counts;
}

function groupEventsByBlock(events: BlockEvent[]): Map<string, BlockEvent[]> {
  const groups = new Map<string, BlockEvent[]>();
  for (const event of events) {
    if (event.deletedAt !== null) continue;
    const group = groups.get(event.blockId) ?? [];
    group.push(event);
    groups.set(event.blockId, group);
  }
  return groups;
}

function latestCompletion(events: BlockEvent[]): BlockEvent | undefined {
  let latest: BlockEvent | undefined;
  for (const event of events) {
    if (event.type === 'completed' && (!latest || event.at > latest.at)) latest = event;
  }
  return latest;
}

export function buildBlockInfos(input: {
  blocks: Block[];
  courses: Course[];
  items: Item[];
  events: BlockEvent[];
  today: Day;
  settings: SrsSettings;
}): BlockInfo[] {
  const coursesById = new Map(
    input.courses
      .filter((course) => course.deletedAt === null)
      .map((course) => [course.id, course]),
  );
  const itemCounts = countItemsByBlock(input.items);
  const eventsByBlock = groupEventsByBlock(input.events);
  const timelines = countedTimelines(input.events);

  return input.blocks
    .filter((block) => block.deletedAt === null)
    .map((block) => {
      const events = eventsByBlock.get(block.id) ?? [];
      const progress = progressFromEvents(events);
      const lastCompletion = latestCompletion(events);
      return {
        block,
        course: block.courseId ? (coursesById.get(block.courseId) ?? null) : null,
        progress,
        status: blockStatus(progress, input.today, input.settings),
        itemCount: itemCounts.get(block.id) ?? 0,
        daysLate: daysLate(progress, input.today),
        lastFirstTryPct: lastCompletion?.firstTryPct ?? null,
        lastCompletedOn: lastCompletion?.date ?? null,
        suggestedLevel: suggestedLevel(
          progress.stage,
          recentCompletions(timelines.get(block.id) ?? []),
        ),
      };
    });
}

const byCreation = (a: BlockInfo, b: BlockInfo) => a.block.createdAt - b.block.createdAt;
const byDueDate = (a: BlockInfo, b: BlockInfo) =>
  (a.progress.dueOn ?? '9999').localeCompare(b.progress.dueOn ?? '9999');
const NEEDS_REVIEW: BlockStatus[] = ['due', 'late', 'overdue'];

export function blocksToReview(infos: BlockInfo[]): BlockInfo[] {
  return infos
    .filter((info) => info.itemCount > 0 && NEEDS_REVIEW.includes(info.status))
    .sort(byDueDate);
}

export function blocksToLearn(infos: BlockInfo[]): BlockInfo[] {
  return infos.filter((info) => info.status === 'new' && info.itemCount > 0).sort(byCreation);
}

export function blocksOfCourse(infos: BlockInfo[], courseId: string): BlockInfo[] {
  return infos.filter((info) => info.block.courseId === courseId).sort(byCreation);
}

export function blocksWithoutCourse(infos: BlockInfo[]): BlockInfo[] {
  return infos.filter((info) => info.course === null).sort(byCreation);
}

export function commonLanguagePair(infos: BlockInfo[]): LanguagePair | null {
  const first = infos[0]?.block;
  if (!first) return null;
  const allSame = infos.every(
    ({ block }) => block.frontLang === first.frontLang && block.backLang === first.backLang,
  );
  return allSame ? { frontLang: first.frontLang, backLang: first.backLang } : null;
}

export function nextReview(infos: BlockInfo[]): { day: Day; blockCount: number } | null {
  const scheduled = infos.filter((info) => info.status === 'scheduled' && info.itemCount > 0);
  const day = scheduled
    .map((info) => info.progress.dueOn)
    .filter((dueOn): dueOn is Day => dueOn !== null)
    .sort()[0];
  if (!day) return null;
  return { day, blockCount: scheduled.filter((info) => info.progress.dueOn === day).length };
}

export const SCHEDULE_GROUP_KEYS = [
  'overdue',
  'today',
  'tomorrow',
  'week',
  'later',
  'new',
] as const;

export type ScheduleGroupKey = (typeof SCHEDULE_GROUP_KEYS)[number];

export interface ScheduleGroup {
  key: ScheduleGroupKey;
  blocks: BlockInfo[];
}

function scheduleGroupKey(info: BlockInfo, today: Day): ScheduleGroupKey {
  const dueOn = info.progress.dueOn;
  if (info.status === 'new' || dueOn === null) return 'new';
  const daysUntilDue = daysBetween(today, dueOn);
  if (daysUntilDue < 0) return 'overdue';
  if (daysUntilDue === 0) return 'today';
  if (daysUntilDue === 1) return 'tomorrow';
  if (daysUntilDue <= 7) return 'week';
  return 'later';
}

export function scheduleGroups(infos: BlockInfo[], today: Day): ScheduleGroup[] {
  const groups: ScheduleGroup[] = SCHEDULE_GROUP_KEYS.map((key) => ({ key, blocks: [] }));
  for (const info of [...infos].sort(byDueDate)) {
    const key = scheduleGroupKey(info, today);
    groups.find((group) => group.key === key)?.blocks.push(info);
  }
  return groups.filter((group) => group.blocks.length > 0);
}

export function weekLoad(infos: BlockInfo[], today: Day, days = 7): { day: Day; count: number }[] {
  const load = Array.from({ length: days }, (_, offset) => ({
    day: addDays(today, offset),
    count: 0,
  }));
  for (const info of infos) {
    if (info.status === 'new' || info.progress.dueOn === null) continue;
    const offset = Math.max(0, daysBetween(today, info.progress.dueOn));
    const slot = load[offset];
    if (slot) slot.count += 1;
  }
  return load;
}

export interface StreakInput {
  events: BlockEvent[];
  blocks: Block[];
  today: Day;
  dayStartHour: number;
}

export interface Streaks {
  current: number;
  best: number;
}

const NO_STREAKS: Streaks = { current: 0, best: 0 };

export function streaks({ events, blocks, today, dayStartHour }: StreakInput): Streaks {
  const activeDays = new Set(events.filter(isAliveCompletion).map((event) => event.date));
  const firstDay = firstEventDay(events);
  if (firstDay === null) return NO_STREAKS;
  const timelines = [...countedTimelines(events)];
  const deletedOn = deletionDays(blocks, dayStartHour);
  const missed = (day: Day) =>
    !activeDays.has(day) &&
    timelines.some(([blockId, timeline]) => {
      if (!existedOn(deletedOn, blockId, day)) return false;
      const dueOn = progressOn(timeline, day).dueOn;
      return dueOn !== null && dueOn <= day;
    });

  let current = 0;
  let best = 0;
  for (let day = firstDay; day < today; day = addDays(day, 1)) {
    if (activeDays.has(day)) current += 1;
    else if (missed(day)) current = 0;
    best = Math.max(best, current);
  }
  if (activeDays.has(today)) current += 1;
  return { current, best: Math.max(best, current) };
}
