import type { Day } from '../lib/day';
import { database } from './database';
import type { Course } from './types';
import { cleanText, markChanged, markDeleted, newId, writeLocally } from './write';

export function newCourse(title: string): Course {
  return {
    id: newId(),
    title: cleanText(title),
    remindOn: null,
    createdAt: Date.now(),
    deletedAt: null,
    ...markChanged(),
  };
}

export async function createCourse(title: string): Promise<string> {
  const course = newCourse(title);
  await writeLocally(() => database.courses.add(course));
  return course.id;
}

export async function renameCourse(id: string, title: string): Promise<void> {
  await writeLocally(() =>
    database.courses.update(id, { title: cleanText(title), ...markChanged() }),
  );
}

export async function setCourseReminder(id: string, remindOn: Day | null): Promise<void> {
  await writeLocally(() => database.courses.update(id, { remindOn, ...markChanged() }));
}

export async function deleteCourseKeepingBlocks(id: string): Promise<void> {
  await writeLocally(async () => {
    await database.courses.update(id, markDeleted());
    await database.blocks
      .where('courseId')
      .equals(id)
      .modify({ courseId: null, ...markChanged() });
  });
}
