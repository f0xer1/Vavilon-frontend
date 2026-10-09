import type { Messages } from '../../i18n/messages';
import type { LanguagePair } from '../../lib/languages';
import { LEVEL_PREFS, type Level } from '../../lib/level';
import { directionOptions } from './directionLabels';

export function levelLabel(t: Messages, pair: LanguagePair | null, level: Level): string {
  const prefs = LEVEL_PREFS[level];
  const direction = directionOptions(t, pair).find((option) => option.value === prefs.direction);
  return `${t.startSession.modes[prefs.mode]} · ${direction?.label ?? prefs.direction}`;
}
