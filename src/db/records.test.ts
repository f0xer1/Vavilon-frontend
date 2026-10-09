import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { LEVEL_PREFS } from '../lib/level';
import { DEFAULT_SETTINGS } from '../lib/srs';
import { createBlock, deleteBlockWithContent } from './blocks';
import { onLocalChange } from './changes';
import { createCourse, deleteCourseKeepingBlocks, renameCourse } from './courses';
import { database } from './database';
import { addItems, setItemsReminder, updateItem } from './items';
import { clearLocalData } from './localData';
import { getMeta } from './meta';
import { recordCompletion } from './progress';

const languages = { frontLang: 'pl-PL', backLang: 'uk-UA' };

beforeEach(clearLocalData);

async function blockWithCards(count: number) {
  const blockId = await createBlock({ title: 'Food', courseId: null, ...languages });
  const cards = Array.from({ length: count }, (_, i) => ({
    kind: 'card' as const,
    front: `f${i}`,
    back: `b${i}`,
  }));
  await addItems(blockId, cards, '2026-10-01');
  return blockId;
}

describe('courses', () => {
  it('creates dirty records with timestamps and clean titles', async () => {
    const id = await createCourse('  Polish  ');
    const course = await database.courses.get(id);
    expect(course).toMatchObject({ title: 'Polish', dirty: 1, deletedAt: null, remindOn: null });
    expect(course?.updatedAt).toBeGreaterThan(0);
  });

  it('renames a course', async () => {
    const id = await createCourse('A');
    await renameCourse(id, ' B ');
    expect((await database.courses.get(id))?.title).toBe('B');
  });

  it('keeps blocks of a deleted course', async () => {
    const courseId = await createCourse('A');
    const blockId = await createBlock({ title: 'B', courseId, ...languages });
    await deleteCourseKeepingBlocks(courseId);
    expect((await database.courses.get(courseId))?.deletedAt).not.toBeNull();
    expect(await database.blocks.get(blockId)).toMatchObject({ courseId: null, deletedAt: null });
  });
});

describe('blocks', () => {
  it('remembers the last used language pair', async () => {
    await createBlock({ title: 'x', courseId: null, frontLang: 'de-DE', backLang: 'uk-UA' });
    expect(await getMeta('lastLanguagePair')).toEqual({ frontLang: 'de-DE', backLang: 'uk-UA' });
  });

  it('soft-deletes a block with its items and events', async () => {
    const blockId = await blockWithCards(2);
    await recordCompletion(
      { blockId, firstTryPct: 100, prefs: LEVEL_PREFS[1] },
      '2026-10-01',
      DEFAULT_SETTINGS,
    );
    await deleteBlockWithContent(blockId);
    const items = await database.items.where('blockId').equals(blockId).toArray();
    const events = await database.events.where('blockId').equals(blockId).toArray();
    expect(items.every((item) => item.deletedAt !== null && item.dirty === 1)).toBe(true);
    expect(events.every((event) => event.deletedAt !== null)).toBe(true);
  });
});

describe('items', () => {
  it('strips NUL characters that Postgres jsonb rejects', async () => {
    const blockId = await createBlock({ title: 'a\u0000b', courseId: null, ...languages });
    await addItems(blockId, [{ kind: 'card', front: ' x\u0000 ', back: 'y' }], '2026-10-01');
    expect((await database.blocks.get(blockId))?.title).toBe('ab');
    expect((await database.items.toArray())[0]?.front).toBe('x');
  });

  it('keeps the import order', async () => {
    const blockId = await blockWithCards(3);
    const items = await database.items.where('blockId').equals(blockId).sortBy('createdAt');
    expect(items.map((item) => item.front)).toEqual(['f0', 'f1', 'f2']);
  });

  it('updates text and sets or clears reminders', async () => {
    const blockId = await blockWithCards(1);
    const [item] = await database.items.where('blockId').equals(blockId).toArray();
    const id = item?.id as string;
    await updateItem(id, { kind: 'card', front: 'new', back: 'changed' });
    await setItemsReminder([id], '2026-10-05');
    expect(await database.items.get(id)).toMatchObject({ front: 'new', remindOn: '2026-10-05' });
    await setItemsReminder([id], null);
    expect((await database.items.get(id))?.remindOn).toBeNull();
  });
});

describe('change notifications', () => {
  it('notifies after local writes', async () => {
    let calls = 0;
    const unsubscribe = onLocalChange(() => {
      calls += 1;
    });
    await createCourse('A');
    unsubscribe();
    expect(calls).toBe(1);
  });
});
