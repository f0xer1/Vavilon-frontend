import type { Messages } from '../../i18n/messages';
import type { LanguagePair } from '../../lib/languages';
import type { SessionDirection } from '../../lib/session';

export function directionOptions(t: Messages, pair: LanguagePair | null) {
  const front = pair ? t.format.languageName(pair.frontLang) : t.common.sides.front;
  const back = pair ? t.format.languageName(pair.backLang) : t.common.sides.back;
  const options: { value: SessionDirection; label: string }[] = [
    { value: 'forward', label: `${front} → ${back}` },
    { value: 'backward', label: `${back} → ${front}` },
    { value: 'mixed', label: t.startSession.mixedDirection },
  ];
  return options;
}
