import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { exportBackup, InvalidBackupError, importBackup } from './backup';
import { createBlock } from './blocks';
import { createCourse, deleteCourseKeepingBlocks, renameCourse } from './courses';
import { database } from './database';
import { addItems } from './items';
import { clearLocalData } from './localData';

beforeEach(clearLocalData);

describe('backup', () => {
  it('round-trips all data, including deletions', async () => {
    const courseId = await createCourse('Курс');
    const blockId = await createBlock({
      title: 'Блок',
      courseId,
      frontLang: 'pl-PL',
      backLang: 'uk-UA',
    });
    await addItems(blockId, [{ kind: 'note', front: 'Правило', back: 'Ja {{mam}}' }], '2026-10-01');
    const deletedCourseId = await createCourse('Видалений');
    await deleteCourseKeepingBlocks(deletedCourseId);

    const file = JSON.parse(JSON.stringify(await exportBackup()));
    expect(file.courses[0]).not.toHaveProperty('dirty');

    await clearLocalData();
    expect(await importBackup(file)).toEqual({ imported: 4, skipped: 0 });
    expect((await database.items.toArray())[0]).toMatchObject({ back: 'Ja {{mam}}', dirty: 1 });
    expect((await database.courses.get(deletedCourseId))?.deletedAt).not.toBeNull();
  });

  it('keeps newer local records', async () => {
    const id = await createCourse('Старе');
    const file = await exportBackup();
    await new Promise((resolve) => setTimeout(resolve, 2));
    await renameCourse(id, 'Нове');

    expect(await importBackup(file)).toEqual({ imported: 0, skipped: 1 });
    expect((await database.courses.get(id))?.title).toBe('Нове');
  });

  it('rejects foreign files', async () => {
    await expect(importBackup({ hello: 'world' })).rejects.toBeInstanceOf(InvalidBackupError);
  });
});
