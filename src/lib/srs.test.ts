import { describe, expect, it } from 'vitest';
import {
  blockStatus,
  completeBlock,
  DEFAULT_SETTINGS,
  daysLate,
  graceDays,
  intervalForStage,
  NEW_BLOCK_PROGRESS,
  type ProgressEvent,
  progressFromEvents,
} from './srs';

const s = DEFAULT_SETTINGS;

describe('intervalForStage', () => {
  it('uses the configured intervals, then multiplies', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map((st) => intervalForStage(st, s))).toEqual([
      1, 3, 7, 14, 28, 56, 112,
    ]);
  });

  it('respects custom settings', () => {
    const custom = { ...s, intervals: [2, 5], multiplierAfterLastInterval: 3 };
    expect([1, 2, 3, 4].map((st) => intervalForStage(st, custom))).toEqual([2, 5, 15, 45]);
  });
});

describe('graceDays', () => {
  it('is a quarter of the interval, rounded down', () => {
    expect([1, 3, 7, 14, 28, 56].map((i) => graceDays(i, s))).toEqual([0, 0, 1, 3, 7, 14]);
  });

  it('is zero in strict mode', () => {
    expect(graceDays(28, { ...s, graceRatio: 0 })).toBe(0);
  });
});

describe('blockStatus', () => {
  const today = '2026-10-20';

  it('detects new blocks', () => {
    expect(blockStatus(NEW_BLOCK_PROGRESS, today, s)).toBe('new');
  });

  it('detects scheduled, due, late and overdue blocks', () => {
    expect(blockStatus({ stage: 4, dueOn: '2026-10-21' }, today, s)).toBe('scheduled');
    expect(blockStatus({ stage: 4, dueOn: '2026-10-20' }, today, s)).toBe('due');
    expect(blockStatus({ stage: 4, dueOn: '2026-10-17' }, today, s)).toBe('late');
    expect(blockStatus({ stage: 4, dueOn: '2026-10-16' }, today, s)).toBe('overdue');
  });

  it('has no grace for short intervals', () => {
    expect(blockStatus({ stage: 1, dueOn: '2026-10-19' }, today, s)).toBe('overdue');
    expect(blockStatus({ stage: 2, dueOn: '2026-10-19' }, today, s)).toBe('overdue');
    expect(blockStatus({ stage: 3, dueOn: '2026-10-19' }, today, s)).toBe('late');
  });
});

describe('daysLate', () => {
  it('counts days past the due date', () => {
    expect(daysLate({ stage: 2, dueOn: '2026-10-15' }, '2026-10-20')).toBe(5);
    expect(daysLate({ stage: 2, dueOn: '2026-10-25' }, '2026-10-20')).toBe(0);
    expect(daysLate(NEW_BLOCK_PROGRESS, '2026-10-20')).toBe(0);
  });
});

describe('completeBlock', () => {
  it('learning a new block moves it to stage 1, due tomorrow', () => {
    expect(completeBlock(NEW_BLOCK_PROGRESS, '2026-10-09', s)).toEqual({
      counted: true,
      next: { stage: 1, dueOn: '2026-10-10' },
    });
  });

  it('walks the whole 1-3-7-14-28 ladder when reviewed on time', () => {
    let p = completeBlock(NEW_BLOCK_PROGRESS, '2026-10-01', s).next;
    const days: string[] = [p.dueOn as string];
    for (let i = 0; i < 4; i++) {
      p = completeBlock(p, p.dueOn as string, s).next;
      days.push(p.dueOn as string);
    }
    expect(days).toEqual(['2026-10-02', '2026-10-05', '2026-10-12', '2026-10-26', '2026-11-23']);
    expect(p.stage).toBe(5);
  });

  it('ignores early practice', () => {
    const p = { stage: 2, dueOn: '2026-10-12' };
    expect(completeBlock(p, '2026-10-11', s)).toEqual({ counted: false, next: p });
  });

  it('counts a late review within grace from the actual date', () => {
    const p = { stage: 3, dueOn: '2026-10-10' };
    expect(completeBlock(p, '2026-10-11', s)).toEqual({
      counted: true,
      next: { stage: 4, dueOn: '2026-10-25' },
    });
  });

  it('starts over when late beyond grace', () => {
    const p = { stage: 4, dueOn: '2026-10-10' };
    expect(completeBlock(p, '2026-10-14', s)).toEqual({
      counted: true,
      next: { stage: 1, dueOn: '2026-10-15' },
    });
  });

  it('is strict when graceRatio is 0', () => {
    const strict = { ...s, graceRatio: 0 };
    expect(completeBlock({ stage: 5, dueOn: '2026-10-10' }, '2026-10-11', strict).next.stage).toBe(
      1,
    );
  });

  it('counts only once per day (second pass is early)', () => {
    const first = completeBlock({ stage: 1, dueOn: '2026-10-10' }, '2026-10-10', s);
    const second = completeBlock(first.next, '2026-10-10', s);
    expect(second.counted).toBe(false);
  });
});

describe('progressFromEvents', () => {
  const ev = (p: Partial<ProgressEvent>): ProgressEvent => ({
    id: 'a',
    at: 0,
    counted: true,
    stage: 1,
    dueOn: '2026-10-10',
    deletedAt: null,
    ...p,
  });

  it('returns new progress without events', () => {
    expect(progressFromEvents([])).toEqual(NEW_BLOCK_PROGRESS);
  });

  it('takes the latest counted event regardless of order', () => {
    const events = [
      ev({ id: 'b', at: 300, stage: 3, dueOn: '2026-10-20' }),
      ev({ id: 'a', at: 100, stage: 1 }),
      ev({ id: 'c', at: 400, counted: false, stage: 9 }),
      ev({ id: 'd', at: 500, stage: 7, deletedAt: 1 }),
    ];
    expect(progressFromEvents(events)).toEqual({ stage: 3, dueOn: '2026-10-20' });
  });

  it('breaks timestamp ties by id', () => {
    const events = [ev({ id: 'z', at: 100, stage: 2 }), ev({ id: 'm', at: 100, stage: 5 })];
    expect(progressFromEvents(events).stage).toBe(2);
  });

  it('supports reset events (stage 0)', () => {
    const events = [
      ev({ id: 'a', at: 1, stage: 3 }),
      ev({ id: 'b', at: 2, stage: 0, dueOn: null }),
    ];
    expect(progressFromEvents(events)).toEqual(NEW_BLOCK_PROGRESS);
  });
});
