import { type LanguagePair, languageName } from '../../lib/languages';
import type { SessionDirection } from '../../lib/session';

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const lowercaseFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

export function directionOptions(pair: LanguagePair | null) {
  const front = pair ? languageName(pair.frontLang) : 'лицьова';
  const back = pair ? languageName(pair.backLang) : 'зворотна';
  const options: { value: SessionDirection; label: string }[] = [
    { value: 'forward', label: `${capitalize(front)} → ${lowercaseFirst(back)}` },
    { value: 'backward', label: `${capitalize(back)} → ${lowercaseFirst(front)}` },
    { value: 'mixed', label: 'Змішано' },
  ];
  return options;
}
