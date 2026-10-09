import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../lib/srs';
import { clearLocalData } from './localData';
import { loadSettings, saveSettings } from './settings';

beforeEach(clearLocalData);

describe('settings', () => {
  it('falls back to defaults', async () => {
    expect(await loadSettings()).toEqual(DEFAULT_SETTINGS);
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
});
