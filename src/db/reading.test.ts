import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { LEVEL_PREFS } from '../lib/level';
import { DEFAULT_SETTINGS } from '../lib/srs';
import { exportBackup, importBackup } from './backup';
import { database } from './database';
import { clearLocalData } from './localData';
import { recordCompletion } from './progress';
import { addBookWord, markChapterRead, saveReadingPosition } from './reading';

beforeEach(clearLocalData);

const book = { id: 'legendy', title: 'Legendy polskie', lang: 'pl-PL' };
const blockTitle = (number: number) => `Słowa ${number}`;

function add(front: string, back: string, backLang = 'uk-UA') {
  return addBookWord({ book, card: { front, back }, backLang, blockTitle });
}

describe('words from a book', () => {
  it('go into a course of the book and its newest unlearned block', async () => {
    expect(await add('smok', 'дракон')).toMatchObject({ status: 'added', blockTitle: 'Słowa 1' });
    expect(await add('mieszkać', 'жити')).toMatchObject({ status: 'added', blockTitle: 'Słowa 1' });

    const [course] = await database.courses.toArray();
    expect(course).toMatchObject({ title: 'Legendy polskie', bookId: 'legendy', dirty: 1 });
    const blocks = await database.blocks.toArray();
    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toMatchObject({
      courseId: course?.id,
      frontLang: 'pl-PL',
      backLang: 'uk-UA',
    });
    const items = await database.items.toArray();
    expect(items.map((item) => [item.front, item.back, item.kind]).sort()).toEqual([
      ['mieszkać', 'жити', 'card'],
      ['smok', 'дракон', 'card'],
    ]);
  });

  it('skip a word the book course already has', async () => {
    await add('Smok', 'дракон');
    expect(await add('smok ', 'змій')).toEqual({ status: 'duplicate' });
    expect(await database.items.count()).toBe(1);
  });

  it('start a new block once the previous one is being learned', async () => {
    await add('smok', 'дракон');
    const [first] = await database.blocks.toArray();
    await recordCompletion(
      { blockId: first?.id ?? '', firstTryPct: 100, prefs: LEVEL_PREFS[1] },
      '2026-10-11',
      DEFAULT_SETTINGS,
    );

    expect(await add('jama', 'печера')).toMatchObject({ status: 'added', blockTitle: 'Słowa 2' });
    expect(await database.blocks.count()).toBe(2);
    expect(await database.events.count()).toBe(1);
  });

  it('keep separate blocks per translation language', async () => {
    await add('smok', 'дракон');
    expect(await add('jama', 'cave', 'en-GB')).toMatchObject({ blockTitle: 'Słowa 2' });
    const languages = (await database.blocks.toArray()).map((block) => block.backLang).sort();
    expect(languages).toEqual(['en-GB', 'uk-UA']);
  });
});

describe('read chapters', () => {
  it('are synced records that survive a backup round trip', async () => {
    await markChapterRead('legendy', '01-lech-czech-i-rus');
    expect(await database.reading.toArray()).toMatchObject([
      { id: 'legendy:01-lech-czech-i-rus', bookId: 'legendy', dirty: 1, deletedAt: null },
    ]);

    const file = JSON.parse(JSON.stringify(await exportBackup()));
    await clearLocalData();
    expect(await importBackup(file)).toEqual({ imported: 1, skipped: 0 });
    expect(await database.reading.count()).toBe(1);
  });

  it('older backups without reading still import', async () => {
    const file = JSON.parse(JSON.stringify(await exportBackup()));
    delete file.reading;
    expect(await importBackup(file)).toEqual({ imported: 0, skipped: 0 });
  });

  it('keep one position per book and skip writes that change nothing', async () => {
    const input = { bookId: 'legendy', chapterId: '02-smok', paragraph: 4, wordsBefore: 120 };
    await saveReadingPosition(input);
    await database.reading.update('position:legendy', { dirty: 0 });
    await saveReadingPosition(input);
    expect(await database.reading.get('position:legendy')).toMatchObject({ dirty: 0 });

    await saveReadingPosition({ ...input, paragraph: 9, wordsBefore: 300 });
    expect(await database.reading.toArray()).toMatchObject([
      { id: 'position:legendy', kind: 'position', paragraph: 9, wordsBefore: 300, dirty: 1 },
    ]);
  });
});
