import { DEFAULT_UI_LANGUAGE, isUiLanguage, type UiLanguage } from '../i18n/languages';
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

async function loadSettingsRecord(): Promise<SettingsRecord | undefined> {
  const record = await database.settings.get(SETTINGS_RECORD_ID);
  return record?.deletedAt === null ? record : undefined;
}

export async function loadSettings(): Promise<SrsSettings> {
  return sanitizeSettings(await loadSettingsRecord());
}

export async function loadUiLanguage(): Promise<UiLanguage> {
  const language = (await loadSettingsRecord())?.uiLanguage;
  return isUiLanguage(language) ? language : DEFAULT_UI_LANGUAGE;
}

export async function loadTranslateTo(): Promise<UiLanguage> {
  const record = await loadSettingsRecord();
  if (isUiLanguage(record?.translateTo)) return record.translateTo;
  return isUiLanguage(record?.uiLanguage) ? record.uiLanguage : DEFAULT_UI_LANGUAGE;
}

export async function loadSpeakAnswers(): Promise<boolean> {
  return (await loadSettingsRecord())?.speakAnswers !== false;
}

type SettingsPatch = Partial<SrsSettings> &
  Pick<SettingsRecord, 'uiLanguage' | 'speakAnswers' | 'translateTo'>;

async function updateSettingsRecord(patch: SettingsPatch) {
  await writeLocally(async () => {
    const current = await loadSettingsRecord();
    const record: SettingsRecord = {
      id: SETTINGS_RECORD_ID,
      deletedAt: null,
      ...sanitizeSettings({ ...current, ...patch }),
      uiLanguage: patch.uiLanguage ?? current?.uiLanguage,
      speakAnswers: patch.speakAnswers ?? current?.speakAnswers,
      translateTo: patch.translateTo ?? current?.translateTo,
      ...markChanged(),
    };
    await database.settings.put(record);
  });
}

export async function saveSettings(settings: SrsSettings): Promise<void> {
  await updateSettingsRecord(settings);
}

export async function saveUiLanguage(language: UiLanguage): Promise<void> {
  await updateSettingsRecord({ uiLanguage: language });
}

export async function saveSpeakAnswers(speakAnswers: boolean): Promise<void> {
  await updateSettingsRecord({ speakAnswers });
}

export async function saveTranslateTo(language: UiLanguage): Promise<void> {
  await updateSettingsRecord({ translateTo: language });
}
