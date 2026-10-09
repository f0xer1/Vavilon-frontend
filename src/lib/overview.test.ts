import { describe, expect, it } from 'vitest';
import type { Block, BlockEvent, Course, Item } from '../db/types';
import {
  blocksToLearn,
  blocksToReview,
  buildBlockInfos,
  commonLanguagePair,
  nextReview,
  scheduleGroups,
  streak,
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

const course: Course = { ...recordBase, id: 'c1', title: 'Польська', remindOn: null, createdAt: 1 };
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

describe('streak', () => {
  const completedOn = (date: string) => event('b', { date, at: Number(date.slice(-2)) });

  it('counts consecutive days including today', () => {
    expect(
      streak(
        [completedOn('2026-10-08'), completedOn('2026-10-09'), completedOn('2026-10-10')],
        today,
      ),
    ).toBe(3);
  });

  it('keeps the streak until today is over', () => {
    expect(streak([completedOn('2026-10-08'), completedOn('2026-10-09')], today)).toBe(2);
  });

  it('breaks on a missed day', () => {
    expect(
      streak(
        [completedOn('2026-10-07'), completedOn('2026-10-09'), completedOn('2026-10-10')],
        today,
      ),
    ).toBe(2);
    expect(streak([completedOn('2026-10-07')], today)).toBe(0);
  });
});
