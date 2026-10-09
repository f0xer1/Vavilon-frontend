import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { LEVEL_PREFS } from '../lib/level';
import { DEFAULT_SETTINGS } from '../lib/srs';
import { createBlock } from './blocks';
import { database } from './database';
import { addItems, updateItem } from './items';
import { clearLocalData } from './localData';
import {
  getBlockProgress,
  isBlockScheduled,
  recordCompletion,
  rescheduleBlock,
  resetBlock,
} from './progress';

beforeEach(clearLocalData);

async function blockWithCards() {
  const blockId = await createBlock({
    title: 'Food',
    courseId: null,
    frontLang: 'pl-PL',
    backLang: 'uk-UA',
  });
  await addItems(
    blockId,
    [
      { kind: 'card', front: 'a', back: 'b' },
      { kind: 'card', front: 'c', back: 'd' },
    ],
    '2026-10-01',
  );
  return blockId;
}

describe('block progress', () => {
  it('learning, early practice and an on-time review', async () => {
    const blockId = await blockWithCards();
    expect(await getBlockProgress(blockId)).toEqual({ stage: 0, dueOn: null });

    await recordCompletion(
      { blockId, firstTryPct: 50, prefs: LEVEL_PREFS[1] },
      '2026-10-01',
      DEFAULT_SETTINGS,
    );
    expect(await getBlockProgress(blockId)).toEqual({ stage: 1, dueOn: '2026-10-02' });

    const practice = await recordCompletion(
      { blockId, firstTryPct: 100, prefs: LEVEL_PREFS[1] },
      '2026-10-01',
      DEFAULT_SETTINGS,
    );
    expect(practice.counted).toBe(false);
    expect(await getBlockProgress(blockId)).toEqual({ stage: 1, dueOn: '2026-10-02' });

    await recordCompletion(
      { blockId, firstTryPct: 100, prefs: LEVEL_PREFS[1] },
      '2026-10-02',
      DEFAULT_SETTINGS,
    );
    expect(await getBlockProgress(blockId)).toEqual({ stage: 2, dueOn: '2026-10-05' });
  });

  it('adding items to a scheduled block resets it to new, even within the same millisecond', async () => {
    const blockId = await blockWithCards();
    expect(await isBlockScheduled(blockId)).toBe(false);
    await recordCompletion(
      { blockId, firstTryPct: 100, prefs: LEVEL_PREFS[1] },
      '2026-10-01',
      DEFAULT_SETTINGS,
    );
    expect(await isBlockScheduled(blockId)).toBe(true);

    await addItems(blockId, [{ kind: 'card', front: 'x', back: 'y' }], '2026-10-02');
    expect(await getBlockProgress(blockId)).toEqual({ stage: 0, dueOn: null });
  });

  it('editing items keeps progress', async () => {
    const blockId = await blockWithCards();
    await recordCompletion(
      { blockId, firstTryPct: 100, prefs: LEVEL_PREFS[1] },
      '2026-10-01',
      DEFAULT_SETTINGS,
    );
    const [item] = await database.items.toArray();
    await updateItem(item?.id as string, { kind: 'card', front: 'a', back: 'changed' });
    expect((await getBlockProgress(blockId)).stage).toBe(1);
  });

  it('manual reset and reschedule', async () => {
    const blockId = await blockWithCards();
    await recordCompletion(
      { blockId, firstTryPct: 100, prefs: LEVEL_PREFS[1] },
      '2026-10-01',
      DEFAULT_SETTINGS,
    );
    await rescheduleBlock(blockId, '2026-10-20', '2026-10-01');
    expect(await getBlockProgress(blockId)).toEqual({ stage: 1, dueOn: '2026-10-20' });
    await resetBlock(blockId, '2026-10-02');
    expect(await getBlockProgress(blockId)).toEqual({ stage: 0, dueOn: null });
  });

  it('a new block cannot be rescheduled', async () => {
    const blockId = await blockWithCards();
    await rescheduleBlock(blockId, '2026-10-20', '2026-10-01');
    expect(await getBlockProgress(blockId)).toEqual({ stage: 0, dueOn: null });
  });
});
