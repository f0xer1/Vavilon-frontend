import { useLiveQuery } from 'dexie-react-hooks';
import { type ReactNode, useEffect } from 'react';
import { loadUiLanguage } from '../db/settings';
import { UiLanguageContext } from '../i18n/context';

export function UiLanguageProvider({ children }: { children: ReactNode }) {
  const language = useLiveQuery(loadUiLanguage);

  useEffect(() => {
    if (language) document.documentElement.lang = language;
  }, [language]);

  if (!language) return null;
  return <UiLanguageContext value={language}>{children}</UiLanguageContext>;
}
