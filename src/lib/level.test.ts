import { describe, expect, it } from 'vitest';
import {
  LEVEL_PREFS,
  levelAfterPerfectRun,
  levelForStage,
  levelOf,
  lowestLevel,
  type RecentCompletion,
  suggestedLevel,
} from './level';

const perfect = (level: 1 | 2 | 3): RecentCompletion => ({
  firstTryPct: 100,
  ...LEVEL_PREFS[level],
});
const imperfect = (level: 1 | 2 | 3): RecentCompletion => ({
  firstTryPct: 80,
  ...LEVEL_PREFS[level],
});

describe('levelOf', () => {
  it('maps the three ladder combinations and nothing else', () => {
    expect(levelOf({ mode: 'flip', direction: 'forward' })).toBe(1);
    expect(levelOf({ mode: 'flip', direction: 'backward' })).toBe(2);
    expect(levelOf({ mode: 'write', direction: 'backward' })).toBe(3);
    expect(levelOf({ mode: 'write', direction: 'forward' })).toBeNull();
    expect(levelOf({ mode: 'flip', direction: 'mixed' })).toBeNull();
  });
});

describe('levelForStage', () => {
  it('climbs with the stage', () => {
    expect(levelForStage(0)).toBe(1);
    expect(levelForStage(1)).toBe(2);
    expect(levelForStage(2)).toBe(2);
    expect(levelForStage(3)).toBe(3);
    expect(levelForStage(9)).toBe(3);
  });
});

describe('levelAfterPerfectRun', () => {
  it('moves one level up after two perfect passes', () => {
    expect(levelAfterPerfectRun([perfect(1), perfect(1)])).toBe(2);
    expect(levelAfterPerfectRun([perfect(2), perfect(2)])).toBe(3);
    expect(levelAfterPerfectRun([perfect(1), perfect(2)])).toBe(2);
  });

  it('stays at the top', () => {
    expect(levelAfterPerfectRun([perfect(3), perfect(3)])).toBe(3);
  });

  it('needs two perfect passes at a ladder level', () => {
    expect(levelAfterPerfectRun([perfect(1)])).toBeNull();
    expect(levelAfterPerfectRun([imperfect(1), perfect(1)])).toBeNull();
    expect(levelAfterPerfectRun([perfect(1), { firstTryPct: 100 }])).toBeNull();
    expect(
      levelAfterPerfectRun([perfect(1), { firstTryPct: 100, mode: 'flip', direction: 'mixed' }]),
    ).toBeNull();
  });

  it('looks only at the last two passes', () => {
    expect(levelAfterPerfectRun([imperfect(1), perfect(1), perfect(1)])).toBe(2);
    expect(levelAfterPerfectRun([perfect(1), perfect(1), imperfect(1)])).toBeNull();
  });
});

describe('suggestedLevel', () => {
  it('takes the higher of the stage level and the perfect-run level', () => {
    expect(suggestedLevel(0, [])).toBe(1);
    expect(suggestedLevel(1, [perfect(1), perfect(1)])).toBe(2);
    expect(suggestedLevel(1, [perfect(2), perfect(2)])).toBe(3);
    expect(suggestedLevel(5, [imperfect(1), imperfect(1)])).toBe(3);
  });
});

describe('lowestLevel', () => {
  it('picks the easiest level for a queue of blocks', () => {
    expect(lowestLevel([3, 1, 2])).toBe(1);
    expect(lowestLevel([])).toBe(1);
  });
});
