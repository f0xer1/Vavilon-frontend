import { DEFAULT_SETTINGS, type SrsSettings } from '../lib/srs';
import { database } from './database';
import { SETTINGS_RECORD_ID, type SettingsRecord } from './types';
import { markChanged, writeLocally } from './write';

function numberInRange(value: unknown, min: number, max: number, fallback: number): number {
  const valid = typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
  return valid ? value : fallback;
}

function validIntervals(value: unknown): number[] {
  const valid =
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((days) => Number.isInteger(days) && days > 0);
  return valid ? value : DEFAULT_SETTINGS.intervals;
}

export function sanitizeSettings(raw: Partial<SrsSettings> | undefined): SrsSettings {
  return {
    intervals: validIntervals(raw?.intervals),
    multiplierAfterLastInterval: numberInRange(
      raw?.multiplierAfterLastInterval,
      1,
      10,
      DEFAULT_SETTINGS.multiplierAfterLastInterval,
    ),
    graceRatio: numberInRange(raw?.graceRatio, 0, 1, DEFAULT_SETTINGS.graceRatio),
    dayStartHour: numberInRange(raw?.dayStartHour, 0, 12, DEFAULT_SETTINGS.dayStartHour),
  };
}

export async function loadSettings(): Promise<SrsSettings> {
  const record = await database.settings.get(SETTINGS_RECORD_ID);
  return sanitizeSettings(record?.deletedAt === null ? record : undefined);
}

export async function saveSettings(settings: SrsSettings): Promise<void> {
  const record: SettingsRecord = {
    id: SETTINGS_RECORD_ID,
    deletedAt: null,
    ...sanitizeSettings(settings),
    ...markChanged(),
  };
  await writeLocally(() => database.settings.put(record));
}
