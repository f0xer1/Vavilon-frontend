import { UI_LOCALES, type UiLanguage } from './languages';

export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

const pluralRules = new Map<UiLanguage, Intl.PluralRules>();

function rulesFor(language: UiLanguage): Intl.PluralRules {
  const cached = pluralRules.get(language);
  if (cached) return cached;
  const rules = new Intl.PluralRules(UI_LOCALES[language]);
  pluralRules.set(language, rules);
  return rules;
}

export function pluralForm(language: UiLanguage, count: number, forms: PluralForms): string {
  return forms[rulesFor(language).select(count)] ?? forms.other;
}

export function countOf(language: UiLanguage, count: number, forms: PluralForms): string {
  return `${count} ${pluralForm(language, count, forms)}`;
}
