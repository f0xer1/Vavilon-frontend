import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useState } from 'react';
import type { UiLanguage } from '../i18n/languages';
import { type Day, dayOf } from '../lib/day';
import { type BlockInfo, buildBlockInfos, streaks } from '../lib/overview';
import { DEFAULT_SETTINGS, type SrsSettings } from '../lib/srs';
import { database } from './database';
import { getMeta, type MetaKey, type MetaValues } from './meta';
import { loadSettings, loadSpeakAnswers, loadTranslateTo } from './settings';
import {
  type Block,
  type BlockEvent,
  type Course,
  type Item,
  isAlive,
  isReadingPosition,
  type ReadChapter,
  type ReadingPosition,
} from './types';

export function useSettings(): SrsSettings {
  return useLiveQuery(loadSettings, [], DEFAULT_SETTINGS);
}

export function useSpeakAnswers(): boolean {
  return useLiveQuery(loadSpeakAnswers, [], true);
}

export function useTranslateTo(): UiLanguage | undefined {
  return useLiveQuery(loadTranslateTo);
}

export function useReadChapters(): ReadChapter[] | undefined {
  return useLiveQuery(async () =>
    (await database.reading.toArray())
      .filter(isAlive)
      .filter((record): record is ReadChapter => !isReadingPosition(record)),
  );
}

export function useReadingPositions(): ReadingPosition[] | undefined {
  return useLiveQuery(async () =>
    (await database.reading.toArray()).filter(isAlive).filter(isReadingPosition),
  );
}

function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const interval = setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  return now;
}

export function useToday(): Day {
  const { dayStartHour } = useSettings();
  return dayOf(useNow(), dayStartHour);
}

export interface MetaState<K extends MetaKey> {
  loading: boolean;
  value: MetaValues[K] | undefined;
}

export function useMeta<K extends MetaKey>(key: K): MetaState<K> {
  return useLiveQuery(async () => ({ loading: false, value: await getMeta(key) }), [key], {
    loading: true,
    value: undefined,
  });
}

const byTitle = (a: { title: string }, b: { title: string }) => a.title.localeCompare(b.title);

export function useCourses(): Course[] | undefined {
  return useLiveQuery(async () => (await database.courses.toArray()).filter(isAlive).sort(byTitle));
}

export function useCourse(id: string | undefined): Course | null | undefined {
  return useLiveQuery(async () => {
    const course = id ? await database.courses.get(id) : undefined;
    return isAlive(course) ? course : null;
  }, [id]);
}

export function useBlock(id: string | undefined): Block | null | undefined {
  return useLiveQuery(async () => {
    const block = id ? await database.blocks.get(id) : undefined;
    return isAlive(block) ? block : null;
  }, [id]);
}

export function useItem(id: string | undefined): Item | null | undefined {
  return useLiveQuery(async () => {
    const item = id ? await database.items.get(id) : undefined;
    return isAlive(item) ? item : null;
  }, [id]);
}

export function useBlockItems(blockId: string | undefined): Item[] | undefined {
  return useLiveQuery(async () => {
    if (!blockId) return [];
    const items = await database.items.where('blockId').equals(blockId).toArray();
    return items.filter(isAlive).sort((a, b) => a.createdAt - b.createdAt);
  }, [blockId]);
}

export function useBlockInfos(): BlockInfo[] | undefined {
  const today = useToday();
  const settings = useSettings();
  const records = useLiveQuery(async () => ({
    blocks: await database.blocks.toArray(),
    courses: await database.courses.toArray(),
    items: await database.items.toArray(),
    events: await database.events.toArray(),
  }));
  return useMemo(
    () => (records ? buildBlockInfos({ ...records, today, settings }) : undefined),
    [records, today, settings],
  );
}

export interface ProgressRecords {
  events: BlockEvent[];
  blocks: Block[];
}

export function useProgressRecords(): ProgressRecords | undefined {
  return useLiveQuery(async () => ({
    events: await database.events.toArray(),
    blocks: await database.blocks.toArray(),
  }));
}

export function useStreak(): number {
  const today = useToday();
  const { dayStartHour } = useSettings();
  const records = useProgressRecords();
  return useMemo(
    () => (records ? streaks({ ...records, today, dayStartHour }).current : 0),
    [records, today, dayStartHour],
  );
}

export interface DueReminders {
  items: Item[];
  courses: Course[];
}

export function useDueReminders(): DueReminders | undefined {
  const today = useToday();
  return useLiveQuery(async () => {
    const items = await database.items.where('remindOn').belowOrEqual(today).toArray();
    const courses = await database.courses.toArray();
    return {
      items: items.filter(isAlive),
      courses: courses.filter(
        (course) => isAlive(course) && course.remindOn !== null && course.remindOn <= today,
      ),
    };
  }, [today]);
}
