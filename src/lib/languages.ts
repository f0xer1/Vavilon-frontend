export const STUDY_LANGUAGES = [
  'pl-PL',
  'uk-UA',
  'en-US',
  'de-DE',
  'fr-FR',
  'es-ES',
  'it-IT',
  'pt-PT',
  'cs-CZ',
  'sk-SK',
  'nl-NL',
  'sv-SE',
  'nb-NO',
  'da-DK',
  'fi-FI',
  'hu-HU',
  'ro-RO',
  'bg-BG',
  'hr-HR',
  'sr-RS',
  'lt-LT',
  'lv-LV',
  'et-EE',
  'el-GR',
  'tr-TR',
  'he-IL',
  'ar-SA',
  'hi-IN',
  'ja-JP',
  'ko-KR',
  'zh-CN',
];

export interface LanguagePair {
  frontLang: string;
  backLang: string;
}

export const DEFAULT_LANGUAGE_PAIR: LanguagePair = { frontLang: 'pl-PL', backLang: 'uk-UA' };
