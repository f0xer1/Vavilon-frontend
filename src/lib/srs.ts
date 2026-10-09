import { addDays, type Day, daysBetween } from './day';

export interface SrsSettings {
  intervals: number[];
  multiplierAfterLastInterval: number;
  graceRatio: number;
  dayStartHour: number;
}

export const DEFAULT_SETTINGS: SrsSettings = {
  intervals: [1, 3, 7, 14],
  multiplierAfterLastInterval: 2,
  graceRatio: 0.25,
  dayStartHour: 4,
};

export interface Progress {
  stage: number;
  dueOn: Day | null;
}

export const NEW_BLOCK_PROGRESS: Progress = { stage: 0, dueOn: null };

export type BlockStatus = 'new' | 'scheduled' | 'due' | 'late' | 'overdue';

export function intervalForStage(stage: number, settings: SrsSettings): number {
  const { intervals, multiplierAfterLastInterval } = settings;
  const lastStage = intervals.length;
  const lastInterval = intervals[lastStage - 1] ?? 1;
  if (stage < 1) return 0;
  if (stage <= lastStage) return intervals[stage - 1] ?? lastInterval;
  return Math.round(lastInterval * multiplierAfterLastInterval ** (stage - lastStage));
}

export function graceDays(interval: number, settings: SrsSettings): number {
  return Math.floor(interval * settings.graceRatio);
}

function scheduledDueDate(progress: Progress): Day | null {
  return progress.stage > 0 ? progress.dueOn : null;
}

export function daysLate(progress: Progress, today: Day): number {
  const dueOn = scheduledDueDate(progress);
  if (dueOn === null) return 0;
  return Math.max(0, daysBetween(dueOn, today));
}

export function blockStatus(progress: Progress, today: Day, settings: SrsSettings): BlockStatus {
  const dueOn = scheduledDueDate(progress);
  if (dueOn === null) return 'new';
  const late = daysBetween(dueOn, today);
  if (late < 0) return 'scheduled';
  if (late === 0) return 'due';
  const grace = graceDays(intervalForStage(progress.stage, settings), settings);
  return late <= grace ? 'late' : 'overdue';
}

function startFromFirstStage(today: Day, settings: SrsSettings): Progress {
  return { stage: 1, dueOn: addDays(today, intervalForStage(1, settings)) };
}

function advanceStage(progress: Progress, today: Day, settings: SrsSettings): Progress {
  const stage = progress.stage + 1;
  return { stage, dueOn: addDays(today, intervalForStage(stage, settings)) };
}

export function completeBlock(
  progress: Progress,
  today: Day,
  settings: SrsSettings,
): { counted: boolean; next: Progress } {
  switch (blockStatus(progress, today, settings)) {
    case 'scheduled':
      return { counted: false, next: progress };
    case 'new':
    case 'overdue':
      return { counted: true, next: startFromFirstStage(today, settings) };
    case 'due':
    case 'late':
      return { counted: true, next: advanceStage(progress, today, settings) };
  }
}

export interface ProgressEvent {
  id: string;
  at: number;
  counted: boolean;
  stage: number;
  dueOn: Day | null;
  deletedAt: number | null;
}

function isLaterEvent(candidate: ProgressEvent, current: ProgressEvent): boolean {
  if (candidate.at !== current.at) return candidate.at > current.at;
  return candidate.id > current.id;
}

export function progressFromEvents(events: readonly ProgressEvent[]): Progress {
  let latest: ProgressEvent | undefined;
  for (const event of events) {
    const relevant = event.counted && event.deletedAt === null;
    if (relevant && (!latest || isLaterEvent(event, latest))) latest = event;
  }
  return latest ? { stage: latest.stage, dueOn: latest.dueOn } : NEW_BLOCK_PROGRESS;
}
