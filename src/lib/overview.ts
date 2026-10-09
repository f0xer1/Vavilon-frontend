import type { Block, BlockEvent, Course, Item } from '../db/types';
import { addDays, type Day, daysBetween } from './day';
import type { LanguagePair } from './languages';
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

export type ScheduleGroupKey = 'overdue' | 'today' | 'tomorrow' | 'week' | 'later' | 'new';

export interface ScheduleGroup {
  key: ScheduleGroupKey;
  title: string;
  blocks: BlockInfo[];
}

const SCHEDULE_GROUP_TITLES: Record<ScheduleGroupKey, string> = {
  overdue: 'Прострочено',
  today: 'Сьогодні',
  tomorrow: 'Завтра',
  week: 'Наступні 7 днів',
  later: 'Пізніше',
  new: 'Нові',
};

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
  const keys = Object.keys(SCHEDULE_GROUP_TITLES) as ScheduleGroupKey[];
  const groups = keys.map((key) => ({
    key,
    title: SCHEDULE_GROUP_TITLES[key],
    blocks: [] as BlockInfo[],
  }));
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

export function streak(events: BlockEvent[], today: Day): number {
  const activeDays = new Set(
    events
      .filter((event) => event.type === 'completed' && event.deletedAt === null)
      .map((event) => event.date),
  );
  let day = activeDays.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (activeDays.has(day)) {
    count += 1;
    day = addDays(day, -1);
  }
  return count;
}
