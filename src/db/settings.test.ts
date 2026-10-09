import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../lib/srs';
import { clearLocalData } from './localData';
import { loadSettings, loadUiLanguage, saveSettings, saveUiLanguage } from './settings';

beforeEach(clearLocalData);

describe('settings', () => {
  it('falls back to defaults', async () => {
    expect(await loadSettings()).toEqual(DEFAULT_SETTINGS);
    expect(await loadUiLanguage()).toBe('en');
  });

  it('replaces invalid values with defaults', async () => {
    await saveSettings({
      intervals: [2, 4],
      multiplierAfterLastInterval: 3,
      graceRatio: 5,
      dayStartHour: 3,
    });
    expect(await loadSettings()).toEqual({
      intervals: [2, 4],
      multiplierAfterLastInterval: 3,
      graceRatio: DEFAULT_SETTINGS.graceRatio,
      dayStartHour: 3,
    });
  });

  it('keeps the interface language and review settings independent', async () => {
    await saveUiLanguage('uk');
    await saveSettings({ ...DEFAULT_SETTINGS, intervals: [1, 2] });
    expect(await loadUiLanguage()).toBe('uk');

    await saveUiLanguage('pl');
    expect(await loadUiLanguage()).toBe('pl');
    expect((await loadSettings()).intervals).toEqual([1, 2]);
  });
});
