import type { Block, BlockEvent } from '../db/types';
import { addDays, type Day, minDay, startOfWeek } from './day';
import {
  countedTimelines,
  deletionDays,
  existedOn,
  firstEventDay,
  isAliveCompletion,
  progressOn,
} from './history';
import type { SrsSettings } from './srs';

export interface DayActivity {
  completed: number;
  setBack: number;
}

const sentBackByLateness = (previousStage: number, event: BlockEvent) =>
  previousStage >= 1 && event.stage === 1;

export function activityByDay(events: readonly BlockEvent[]): Map<Day, DayActivity> {
  const days = new Map<Day, DayActivity>();
  const activityOn = (day: Day) => {
    const activity = days.get(day) ?? { completed: 0, setBack: 0 };
    days.set(day, activity);
    return activity;
  };
  for (const event of events) {
    if (isAliveCompletion(event)) activityOn(event.date).completed += 1;
  }
  for (const timeline of countedTimelines(events).values()) {
    let previousStage = 0;
    for (const event of timeline) {
      if (event.type === 'completed' && sentBackByLateness(previousStage, event)) {
        activityOn(event.date).setBack += 1;
      }
      previousStage = event.stage;
    }
  }
  return days;
}

export interface ReviewSummary {
  reviews: number;
  firstDay: Day | null;
  onTimePct: number | null;
}

export function reviewSummary(events: readonly BlockEvent[]): ReviewSummary {
  let reviews = 0;
  let scheduled = 0;
  let onTime = 0;
  for (const timeline of countedTimelines(events).values()) {
    let previousDueOn: Day | null = null;
    for (const event of timeline) {
      if (event.type === 'completed') {
        reviews += 1;
        if (previousDueOn !== null) {
          scheduled += 1;
          if (event.date <= previousDueOn) onTime += 1;
        }
      }
      previousDueOn = event.dueOn;
    }
  }
  return {
    reviews,
    firstDay: firstEventDay(events),
    onTimePct: scheduled > 0 ? Math.round((onTime / scheduled) * 100) : null,
  };
}

export function totalSetBack(activity: Map<Day, DayActivity>): number {
  let total = 0;
  for (const day of activity.values()) total += day.setBack;
  return total;
}

export const masteredStage = (settings: SrsSettings) => settings.intervals.length + 1;

export const stepOf = (stage: number, settings: SrsSettings) =>
  Math.min(stage, masteredStage(settings));

export function stepDistribution(stages: readonly number[], settings: SrsSettings): number[] {
  const counts = Array.from({ length: masteredStage(settings) + 1 }, () => 0);
  for (const stage of stages) {
    const step = stepOf(stage, settings);
    counts[step] = (counts[step] ?? 0) + 1;
  }
  return counts;
}

export interface WeeklyPoint {
  week: Day;
  count: number;
}

export interface MasteredHistoryInput {
  events: readonly BlockEvent[];
  blocks: readonly Block[];
  today: Day;
  settings: SrsSettings;
}

export function masteredByWeek({
  events,
  blocks,
  today,
  settings,
}: MasteredHistoryInput): WeeklyPoint[] {
  const firstDay = firstEventDay(events);
  if (firstDay === null) return [];
  const timelines = [...countedTimelines(events)];
  const deletedOn = deletionDays(blocks, settings.dayStartHour);
  const threshold = masteredStage(settings);
  const points: WeeklyPoint[] = [];
  for (let week = startOfWeek(firstDay); week <= today; week = addDays(week, 7)) {
    const sampleDay = minDay(addDays(week, 6), today);
    const count = timelines.filter(
      ([blockId, timeline]) =>
        existedOn(deletedOn, blockId, sampleDay) &&
        progressOn(timeline, sampleDay).stage >= threshold,
    ).length;
    points.push({ week, count });
  }
  return points;
}
