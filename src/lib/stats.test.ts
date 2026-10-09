import { describe, expect, it } from 'vitest';
import type { Block, BlockEvent } from '../db/types';
import { countedTimelines, firstEventDay, progressOn } from './history';
import { DEFAULT_SETTINGS } from './srs';
import {
  activityByDay,
  masteredByWeek,
  reviewSummary,
  stepDistribution,
  stepOf,
  totalSetBack,
} from './stats';

const recordBase = { updatedAt: 1, deletedAt: null, dirty: 0 as const };

const event = (blockId: string, extra: Partial<BlockEvent>): BlockEvent => ({
  ...recordBase,
  id: `${blockId}-${extra.at ?? 0}`,
  blockId,
  type: 'completed',
  date: '2026-10-01',
  at: 1,
  counted: true,
  stage: 1,
  dueOn: '2026-10-02',
  firstTryPct: 80,
  ...extra,
});

const ladder = (blockId: string, dates: string[], stages: number[]): BlockEvent[] =>
  dates.map((date, index) =>
    event(blockId, { date, at: index + 1, stage: stages[index] ?? index + 1 }),
  );

describe('history', () => {
  const timeline = [
    event('b', { date: '2026-10-01', at: 1, stage: 1, dueOn: '2026-10-02' }),
    event('b', { date: '2026-10-02', at: 2, stage: 2, dueOn: '2026-10-05' }),
    event('b', { date: '2026-10-03', at: 3, counted: false, stage: 2, dueOn: '2026-10-05' }),
  ];

  it('keeps only counted alive events, ordered by time', () => {
    const timelines = countedTimelines([...timeline].reverse());
    expect(timelines.get('b')?.map((item) => item.at)).toEqual([1, 2]);
  });

  it('reads progress at the end of a day', () => {
    const counted = countedTimelines(timeline).get('b') ?? [];
    expect(progressOn(counted, '2026-10-01')).toEqual({ stage: 1, dueOn: '2026-10-02' });
    expect(progressOn(counted, '2026-10-02')).toEqual({ stage: 2, dueOn: '2026-10-05' });
    expect(progressOn(counted, '2026-09-30')).toEqual({ stage: 0, dueOn: null });
  });

  it('finds the first event day', () => {
    expect(firstEventDay(timeline)).toBe('2026-10-01');
    expect(firstEventDay([])).toBeNull();
  });
});

describe('activityByDay', () => {
  it('counts completions per day, practice included', () => {
    const events = [
      event('a', { date: '2026-10-01', at: 1 }),
      event('b', { date: '2026-10-01', at: 2, counted: false }),
      event('a', { date: '2026-10-02', at: 3, type: 'reset', stage: 0, dueOn: null }),
    ];
    expect([...activityByDay(events)]).toEqual([['2026-10-01', { completed: 2, setBack: 0 }]]);
  });

  it('marks a block sent back to stage 1 by a late review', () => {
    const events = ladder('a', ['2026-10-01', '2026-10-02', '2026-10-20'], [1, 2, 1]);
    expect(activityByDay(events).get('2026-10-20')).toEqual({ completed: 1, setBack: 1 });
    expect(activityByDay(events).get('2026-10-02')).toEqual({ completed: 1, setBack: 0 });
  });

  it('sums set-backs over all days', () => {
    const events = ladder(
      'a',
      ['2026-10-01', '2026-10-02', '2026-10-20', '2026-10-21', '2026-11-10'],
      [1, 2, 1, 2, 1],
    );
    expect(totalSetBack(activityByDay(events))).toBe(2);
  });

  it('does not count learning a block again after a reset', () => {
    const events = [
      event('a', { date: '2026-10-01', at: 1, stage: 1 }),
      event('a', { date: '2026-10-02', at: 2, type: 'reset', stage: 0, dueOn: null }),
      event('a', { date: '2026-10-03', at: 3, stage: 1 }),
    ];
    expect(activityByDay(events).get('2026-10-03')).toEqual({ completed: 1, setBack: 0 });
  });
});

describe('reviewSummary', () => {
  it('summarises counted reviews', () => {
    const events = [
      event('a', { date: '2026-10-01', at: 1, stage: 1, dueOn: '2026-10-02' }),
      event('a', { date: '2026-10-02', at: 2, stage: 2, dueOn: '2026-10-05' }),
      event('a', { date: '2026-10-06', at: 3, stage: 3, dueOn: '2026-10-13' }),
      event('a', { date: '2026-10-20', at: 4, stage: 1, dueOn: '2026-10-21' }),
      event('a', { date: '2026-10-21', at: 5, counted: false, stage: 1, dueOn: '2026-10-21' }),
    ];
    expect(reviewSummary(events)).toEqual({ reviews: 4, firstDay: '2026-10-01', onTimePct: 33 });
  });

  it('has no on-time share before the first scheduled review', () => {
    expect(reviewSummary([event('a', { date: '2026-10-01' })])).toEqual({
      reviews: 1,
      firstDay: '2026-10-01',
      onTimePct: null,
    });
  });
});

describe('steps', () => {
  it('caps the step at mastered', () => {
    expect(stepOf(0, DEFAULT_SETTINGS)).toBe(0);
    expect(stepOf(4, DEFAULT_SETTINGS)).toBe(4);
    expect(stepOf(9, DEFAULT_SETTINGS)).toBe(5);
  });

  it('counts blocks per step', () => {
    expect(stepDistribution([0, 0, 1, 4, 5, 7], DEFAULT_SETTINGS)).toEqual([2, 1, 0, 0, 1, 2]);
  });
});

describe('masteredByWeek', () => {
  const block = (id: string, deletedAt: number | null = null): Block => ({
    ...recordBase,
    id,
    title: id,
    courseId: null,
    frontLang: 'pl-PL',
    backLang: 'uk-UA',
    createdAt: 1,
    deletedAt,
  });
  const events = [
    ...ladder('a', ['2026-09-29', '2026-09-30', '2026-10-03', '2026-10-10'], [1, 2, 3, 4]),
    event('a', { date: '2026-10-24', at: 9, stage: 5 }),
    event('b', { date: '2026-10-06', at: 1, stage: 5 }),
  ];
  const history = (blocks: Block[]) =>
    masteredByWeek({ events, blocks, today: '2026-10-27', settings: DEFAULT_SETTINGS });

  it('samples the mastered count at the end of each week', () => {
    expect(history([block('a'), block('b')])).toEqual([
      { week: '2026-09-28', count: 0 },
      { week: '2026-10-05', count: 1 },
      { week: '2026-10-12', count: 1 },
      { week: '2026-10-19', count: 2 },
      { week: '2026-10-26', count: 2 },
    ]);
  });

  it('drops a block from its deletion day on', () => {
    const deletedAt = new Date(2026, 9, 15, 12).getTime();
    expect(history([block('a'), block('b', deletedAt)]).map((point) => point.count)).toEqual([
      0, 1, 0, 1, 1,
    ]);
  });

  it('is empty without events', () => {
    expect(
      masteredByWeek({ events: [], blocks: [], today: '2026-10-27', settings: DEFAULT_SETTINGS }),
    ).toEqual([]);
  });
});
