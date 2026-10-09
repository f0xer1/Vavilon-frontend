export interface Language {
  code: string;
  name: string;
}

export const LANGUAGES: Language[] = [
  { code: 'pl-PL', name: 'Польська' },
  { code: 'uk-UA', name: 'Українська' },
  { code: 'en-US', name: 'Англійська' },
  { code: 'de-DE', name: 'Німецька' },
  { code: 'fr-FR', name: 'Французька' },
  { code: 'es-ES', name: 'Іспанська' },
  { code: 'it-IT', name: 'Італійська' },
  { code: 'pt-PT', name: 'Португальська' },
  { code: 'cs-CZ', name: 'Чеська' },
  { code: 'sk-SK', name: 'Словацька' },
  { code: 'nl-NL', name: 'Нідерландська' },
  { code: 'sv-SE', name: 'Шведська' },
  { code: 'nb-NO', name: 'Норвезька' },
  { code: 'da-DK', name: 'Данська' },
  { code: 'fi-FI', name: 'Фінська' },
  { code: 'hu-HU', name: 'Угорська' },
  { code: 'ro-RO', name: 'Румунська' },
  { code: 'bg-BG', name: 'Болгарська' },
  { code: 'hr-HR', name: 'Хорватська' },
  { code: 'sr-RS', name: 'Сербська' },
  { code: 'lt-LT', name: 'Литовська' },
  { code: 'lv-LV', name: 'Латиська' },
  { code: 'et-EE', name: 'Естонська' },
  { code: 'el-GR', name: 'Грецька' },
  { code: 'tr-TR', name: 'Турецька' },
  { code: 'he-IL', name: 'Іврит' },
  { code: 'ar-SA', name: 'Арабська' },
  { code: 'hi-IN', name: 'Гінді' },
  { code: 'ja-JP', name: 'Японська' },
  { code: 'ko-KR', name: 'Корейська' },
  { code: 'zh-CN', name: 'Китайська' },
];

export interface LanguagePair {
  frontLang: string;
  backLang: string;
}

export const DEFAULT_LANGUAGE_PAIR: LanguagePair = { frontLang: 'pl-PL', backLang: 'uk-UA' };

export function languageName(code: string): string {
  return LANGUAGES.find((language) => language.code === code)?.name ?? code;
}
