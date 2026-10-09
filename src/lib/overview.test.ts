import { describe, expect, it } from 'vitest';
import type { Block, BlockEvent, Course, Item } from '../db/types';
import { addDays } from './day';
import {
  blocksToLearn,
  blocksToReview,
  buildBlockInfos,
  commonLanguagePair,
  nextReview,
  scheduleGroups,
  streaks,
  weekLoad,
} from './overview';
import { DEFAULT_SETTINGS } from './srs';

const recordBase = { updatedAt: 1, deletedAt: null, dirty: 0 as const };

const block = (id: string, extra: Partial<Block> = {}): Block => ({
  ...recordBase,
  id,
  title: id,
  courseId: null,
  frontLang: 'pl-PL',
  backLang: 'uk-UA',
  createdAt: 1,
  ...extra,
});

const item = (id: string, blockId: string, extra: Partial<Item> = {}): Item => ({
  ...recordBase,
  id,
  blockId,
  kind: 'card',
  front: 'a',
  back: 'b',
  remindOn: null,
  createdAt: 1,
  ...extra,
});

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

const course: Course = { ...recordBase, id: 'c1', title: 'Polish', remindOn: null, createdAt: 1 };
const today = '2026-10-10';

function sampleInfos() {
  return buildBlockInfos({
    blocks: [
      block('due', { courseId: 'c1' }),
      block('late'),
      block('future'),
      block('new', { createdAt: 5 }),
      block('empty-new'),
      block('deleted', { deletedAt: 9 }),
    ],
    courses: [course],
    items: [
      item('1', 'due'),
      item('2', 'due'),
      item('3', 'due', { deletedAt: 3 }),
      item('4', 'late'),
      item('5', 'future'),
      item('6', 'new'),
    ],
    events: [
      event('due', { at: 1, stage: 2, dueOn: '2026-10-10', firstTryPct: 60, date: '2026-10-07' }),
      event('late', { at: 1, stage: 1, dueOn: '2026-10-05' }),
      event('future', { at: 1, stage: 3, dueOn: '2026-10-12' }),
      event('future', { at: 2, counted: false, stage: 3, dueOn: '2026-10-12', firstTryPct: 100 }),
    ],
    today,
    settings: DEFAULT_SETTINGS,
  });
}

const ids = (infos: { block: Block }[]) => infos.map((info) => info.block.id);

describe('buildBlockInfos', () => {
  it('computes progress, status, counts and course', () => {
    const byId = Object.fromEntries(sampleInfos().map((info) => [info.block.id, info]));
    expect(Object.keys(byId)).not.toContain('deleted');
    expect(byId.due).toMatchObject({ status: 'due', itemCount: 2, lastFirstTryPct: 60, course });
    expect(byId.late).toMatchObject({ status: 'overdue', daysLate: 5 });
    expect(byId.future).toMatchObject({ status: 'scheduled', lastFirstTryPct: 100 });
    expect(byId.new).toMatchObject({ status: 'new', itemCount: 1, lastFirstTryPct: null });
  });
});

describe('block lists', () => {
  it('lists blocks to review oldest first and blocks to learn with items', () => {
    expect(ids(blocksToReview(sampleInfos()))).toEqual(['late', 'due']);
    expect(ids(blocksToLearn(sampleInfos()))).toEqual(['new']);
  });

  it('finds the next review day', () => {
    expect(nextReview(sampleInfos())).toEqual({ day: '2026-10-12', blockCount: 1 });
  });

  it('detects a common language pair', () => {
    const infos = sampleInfos();
    expect(commonLanguagePair(infos)).toEqual({ frontLang: 'pl-PL', backLang: 'uk-UA' });
    const mixed = buildBlockInfos({
      blocks: [block('a'), block('b', { frontLang: 'de-DE' })],
      courses: [],
      items: [],
      events: [],
      today,
      settings: DEFAULT_SETTINGS,
    });
    expect(commonLanguagePair(mixed)).toBeNull();
    expect(commonLanguagePair([])).toBeNull();
  });
});

describe('scheduleGroups', () => {
  it('groups blocks by date', () => {
    const groups = scheduleGroups(sampleInfos(), today);
    expect(groups.map((group) => [group.key, ids(group.blocks)])).toEqual([
      ['overdue', ['late']],
      ['today', ['due']],
      ['week', ['future']],
      ['new', ['new', 'empty-new']],
    ]);
  });
});

describe('weekLoad', () => {
  it('puts overdue blocks on today', () => {
    expect(weekLoad(sampleInfos(), today, 3)).toEqual([
      { day: '2026-10-10', count: 2 },
      { day: '2026-10-11', count: 0 },
      { day: '2026-10-12', count: 1 },
    ]);
  });
});

describe('suggestedLevel', () => {
  const perfectPass = (at: number, stage: number) =>
    event('b', { at, stage, firstTryPct: 100, mode: 'flip', direction: 'forward' });
  const levelOfBlock = (events: BlockEvent[]) =>
    buildBlockInfos({
      blocks: [block('b')],
      courses: [],
      items: [item('1', 'b')],
      events,
      today,
      settings: DEFAULT_SETTINGS,
    })[0]?.suggestedLevel;

  it('follows the stage and climbs after two perfect passes', () => {
    expect(levelOfBlock([])).toBe(1);
    expect(levelOfBlock([perfectPass(1, 1)])).toBe(2);
    expect(levelOfBlock([perfectPass(1, 1), perfectPass(2, 2)])).toBe(2);
    expect(levelOfBlock([event('b', { at: 1, stage: 1 }), event('b', { at: 2, stage: 2 })])).toBe(
      2,
    );
    expect(levelOfBlock([perfectPass(1, 3), perfectPass(2, 4)])).toBe(3);
  });

  it('starts over after a reset', () => {
    const reset = event('b', { at: 3, type: 'reset', stage: 0, dueOn: null });
    expect(levelOfBlock([perfectPass(1, 1), perfectPass(2, 2), reset])).toBe(1);
  });
});

describe('streak', () => {
  const completedOn = (date: string, extra: Partial<BlockEvent> = {}) =>
    event('b', { date, at: Number(date.slice(-2)), dueOn: addDays(date, 1), ...extra });
  const streakOf = (events: BlockEvent[], blocks: Block[] = [block('b')]) =>
    streaks({ events, blocks, today, dayStartHour: 4 }).current;

  it('counts consecutive days including today', () => {
    expect(
      streakOf([completedOn('2026-10-08'), completedOn('2026-10-09'), completedOn('2026-10-10')]),
    ).toBe(3);
  });

  it('keeps the streak until today is over', () => {
    expect(streakOf([completedOn('2026-10-08'), completedOn('2026-10-09')])).toBe(2);
  });

  it('breaks on a day with a due block and no review', () => {
    expect(
      streakOf([completedOn('2026-10-07'), completedOn('2026-10-09'), completedOn('2026-10-10')]),
    ).toBe(2);
    expect(streakOf([completedOn('2026-10-07')])).toBe(0);
  });

  it('does not count a day as missed when the due block was reset or rescheduled that day', () => {
    const reset = completedOn('2026-10-06', { type: 'reset', stage: 0, dueOn: null });
    expect(streakOf([completedOn('2026-10-05', { dueOn: '2026-10-06' }), reset])).toBe(1);
    const moved = completedOn('2026-10-06', { type: 'rescheduled', stage: 1, dueOn: '2026-10-12' });
    expect(streakOf([completedOn('2026-10-05', { dueOn: '2026-10-06' }), moved])).toBe(1);
  });

  it('skips days when nothing was due', () => {
    const events = [
      completedOn('2026-10-05', { dueOn: '2026-10-08' }),
      completedOn('2026-10-08', { dueOn: '2026-10-15' }),
      completedOn('2026-10-10', { counted: false }),
    ];
    expect(streakOf(events)).toBe(3);
  });

  it('ignores blocks deleted before the day', () => {
    const events = [completedOn('2026-10-05', { dueOn: '2026-10-07' })];
    const deletedAt = new Date(2026, 9, 6, 12).getTime();
    expect(streakOf(events, [block('b', { deletedAt })])).toBe(1);
    expect(streakOf(events)).toBe(0);
  });

  it('is zero without events', () => {
    expect(streakOf([])).toBe(0);
  });

  it('remembers the best streak', () => {
    const events = [
      completedOn('2026-10-01'),
      completedOn('2026-10-02'),
      completedOn('2026-10-03'),
      completedOn('2026-10-06'),
    ];
    expect(streaks({ events, blocks: [block('b')], today, dayStartHour: 4 })).toEqual({
      current: 0,
      best: 3,
    });
  });
});
