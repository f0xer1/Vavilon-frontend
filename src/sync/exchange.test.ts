import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { createBlock } from '../db/blocks';
import { createCourse, renameCourse } from '../db/courses';
import { database } from '../db/database';
import { addItems } from '../db/items';
import { clearLocalData } from '../db/localData';
import { getMeta } from '../db/meta';
import { getBlockProgress, recordCompletion } from '../db/progress';
import { LEVEL_PREFS } from '../lib/level';
import { DEFAULT_SETTINGS } from '../lib/srs';
import type { SyncRecord, SyncRequest, SyncResponse } from './api';
import { exchangeAllChanges, type Transport } from './exchange';

function inMemoryServer(pageSize = 1000) {
  const rows = new Map<string, { record: SyncRecord; version: number }>();
  const requests: SyncRequest[] = [];
  let version = 0;

  const transport: Transport = async (_token, body): Promise<SyncResponse> => {
    requests.push(structuredClone(body));
    for (const record of body.changes) {
      const key = `${record.collection}:${record.id}`;
      const stored = rows.get(key);
      if (!stored || stored.record.updatedAt < record.updatedAt) {
        version += 1;
        rows.set(key, { record: structuredClone(record), version });
      }
    }
    const after = body.cursor === null ? 0 : Number(body.cursor);
    const page = [...rows.values()]
      .filter((row) => row.version > after)
      .sort((a, b) => a.version - b.version)
      .slice(0, pageSize);
    return {
      cursor: page.length > 0 ? String(page.at(-1)?.version) : body.cursor,
      changes: page.map((row) => structuredClone(row.record)),
      hasMore: page.length === pageSize,
    };
  };

  const stored = (collection: string, id: string) => rows.get(`${collection}:${id}`)?.record;
  return { transport, requests, stored };
}

const languages = { frontLang: 'pl-PL', backLang: 'uk-UA' };

beforeEach(clearLocalData);

describe('exchangeAllChanges', () => {
  it('pushes pending records, marks them clean and stores the cursor', async () => {
    const server = inMemoryServer();
    const courseId = await createCourse('Polish');
    await exchangeAllChanges('token', server.transport);

    expect(server.stored('courses', courseId)?.data).toMatchObject({ title: 'Polish' });
    expect(server.requests[0]?.changes[0]?.data).not.toHaveProperty('dirty');
    expect((await database.courses.get(courseId))?.dirty).toBe(0);
    expect(await getMeta('syncCursor')).toBe('1');
  });

  it('restores everything on a fresh device', async () => {
    const server = inMemoryServer();
    const blockId = await createBlock({ title: 'Food', courseId: null, ...languages });
    await addItems(blockId, [{ kind: 'card', front: 'chleb', back: 'bread' }], '2026-10-01');
    await recordCompletion(
      { blockId, firstTryPct: 100, prefs: LEVEL_PREFS[1] },
      '2026-10-01',
      DEFAULT_SETTINGS,
    );
    await exchangeAllChanges('token', server.transport);

    await clearLocalData();
    await exchangeAllChanges('token', server.transport);

    expect((await database.blocks.get(blockId))?.title).toBe('Food');
    expect(await database.items.where('blockId').equals(blockId).count()).toBe(1);
    expect(await getBlockProgress(blockId)).toEqual({ stage: 1, dueOn: '2026-10-02' });
    expect(await database.items.where('dirty').equals(1).count()).toBe(0);
  });

  it('the newer version wins in both directions', async () => {
    const server = inMemoryServer();
    const id = await createCourse('A');
    await exchangeAllChanges('token', server.transport);

    const remote = server.stored('courses', id);
    if (!remote) throw new Error('missing');
    await server.transport('token', {
      cursor: null,
      changes: [
        { ...remote, updatedAt: Date.now() + 10_000, data: { ...remote.data, title: 'B' } },
      ],
    });
    await exchangeAllChanges('token', server.transport);
    expect((await database.courses.get(id))?.title).toBe('B');

    await renameCourse(id, 'C');
    await database.courses.update(id, { updatedAt: Date.now() + 20_000 });
    await exchangeAllChanges('token', server.transport);
    expect(server.stored('courses', id)?.data.title).toBe('C');
    expect((await database.courses.get(id))?.title).toBe('C');
  });

  it('keeps a record pending if it changed while the request was in flight', async () => {
    const server = inMemoryServer();
    const id = await createCourse('A');
    let editDuringFirstRequest = true;
    const transport: Transport = async (token, body) => {
      if (editDuringFirstRequest) {
        editDuringFirstRequest = false;
        await database.courses.update(id, { title: 'A2', updatedAt: Date.now() + 5_000, dirty: 1 });
      }
      return server.transport(token, body);
    };
    await exchangeAllChanges('token', transport);
    expect(server.stored('courses', id)?.data.title).toBe('A2');
    expect((await database.courses.get(id))?.dirty).toBe(0);
    expect(server.requests).toHaveLength(2);
  });

  it('pages through large pulls', async () => {
    const server = inMemoryServer(2);
    for (let i = 0; i < 5; i++) await createCourse(`C${i}`);
    await exchangeAllChanges('token', server.transport);
    await clearLocalData();
    await exchangeAllChanges('token', server.transport);
    expect(await database.courses.count()).toBe(5);
  });

  it('two devices end up with the same block progress', async () => {
    const server = inMemoryServer();
    const blockId = await createBlock({ title: 'Food', courseId: null, ...languages });
    await addItems(blockId, [{ kind: 'card', front: 'a', back: 'b' }], '2026-10-01');
    await recordCompletion(
      { blockId, firstTryPct: 100, prefs: LEVEL_PREFS[1] },
      '2026-10-01',
      DEFAULT_SETTINGS,
    );
    await exchangeAllChanges('token', server.transport);

    await recordCompletion(
      { blockId, firstTryPct: 100, prefs: LEVEL_PREFS[1] },
      '2026-10-02',
      DEFAULT_SETTINGS,
    );
    await exchangeAllChanges('token', server.transport);
    const firstDevice = await getBlockProgress(blockId);

    await clearLocalData();
    await exchangeAllChanges('token', server.transport);
    expect(await getBlockProgress(blockId)).toEqual(firstDevice);
    expect(firstDevice).toEqual({ stage: 2, dueOn: '2026-10-05' });
  });
});
