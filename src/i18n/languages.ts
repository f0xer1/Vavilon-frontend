export const UI_LANGUAGES = ['en', 'uk', 'pl'] as const;

export type UiLanguage = (typeof UI_LANGUAGES)[number];

export const DEFAULT_UI_LANGUAGE: UiLanguage = 'en';

export const UI_LOCALES: Record<UiLanguage, string> = {
  en: 'en-GB',
  uk: 'uk-UA',
  pl: 'pl-PL',
};

export const UI_LANGUAGE_NAMES: Record<UiLanguage, string> = {
  en: 'English',
  uk: 'Українська',
  pl: 'Polski',
};

export const UI_LANGUAGE_OPTIONS = UI_LANGUAGES.map((language) => ({
  value: language,
  label: UI_LANGUAGE_NAMES[language],
}));

export function isUiLanguage(value: unknown): value is UiLanguage {
  return UI_LANGUAGES.some((language) => language === value);
}
