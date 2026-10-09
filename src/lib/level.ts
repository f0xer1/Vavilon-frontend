import type { SessionDirection, SessionMode, SessionPrefs } from './session';

export type Level = 1 | 2 | 3;

export const LEVELS: readonly Level[] = [1, 2, 3];
export const TOP_LEVEL: Level = 3;

export const LEVEL_PREFS: Record<Level, SessionPrefs> = {
  1: { mode: 'flip', direction: 'forward' },
  2: { mode: 'flip', direction: 'backward' },
  3: { mode: 'write', direction: 'backward' },
};

export function levelOf(prefs: SessionPrefs): Level | null {
  const level = LEVELS.find(
    (candidate) =>
      LEVEL_PREFS[candidate].mode === prefs.mode &&
      LEVEL_PREFS[candidate].direction === prefs.direction,
  );
  return level ?? null;
}

const FIRST_STAGE_AT_LEVEL_3 = 3;

export function levelForStage(stage: number): Level {
  if (stage < 1) return 1;
  if (stage < FIRST_STAGE_AT_LEVEL_3) return 2;
  return 3;
}

export interface RecentCompletion {
  firstTryPct: number | null;
  mode?: SessionMode;
  direction?: SessionDirection;
}

const PERFECT_PCT = 100;
const PERFECT_RUN = 2;

function completionLevel(completion: RecentCompletion): Level | null {
  if (completion.firstTryPct !== PERFECT_PCT || !completion.mode || !completion.direction) {
    return null;
  }
  return levelOf({ mode: completion.mode, direction: completion.direction });
}

export function levelAfterPerfectRun(recent: readonly RecentCompletion[]): Level | null {
  if (recent.length < PERFECT_RUN) return null;
  const levels = recent.slice(-PERFECT_RUN).map(completionLevel);
  if (levels.some((level) => level === null)) return null;
  const lowest = Math.min(...levels.map((level) => level ?? TOP_LEVEL));
  return Math.min(lowest + 1, TOP_LEVEL) as Level;
}

export function suggestedLevel(stage: number, recent: readonly RecentCompletion[]): Level {
  return Math.max(levelForStage(stage), levelAfterPerfectRun(recent) ?? 1) as Level;
}

export function lowestLevel(levels: readonly Level[]): Level {
  return levels.length > 0 ? (Math.min(...levels) as Level) : 1;
}
