import { type LanguagePair, languageName } from '../../lib/languages';
import type { SessionDirection } from '../../lib/session';

export function directionOptions(pair: LanguagePair | null) {
  const front = pair ? languageName(pair.frontLang) : 'Front';
  const back = pair ? languageName(pair.backLang) : 'Back';
  const options: { value: SessionDirection; label: string }[] = [
    { value: 'forward', label: `${front} → ${back}` },
    { value: 'backward', label: `${back} → ${front}` },
    { value: 'mixed', label: 'Mixed' },
  ];
  return options;
}
