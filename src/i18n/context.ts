import { createContext, use } from 'react';
import { DEFAULT_UI_LANGUAGE, type UiLanguage } from './languages';
import { MESSAGES, type Messages } from './messages';

export const UiLanguageContext = createContext<UiLanguage>(DEFAULT_UI_LANGUAGE);

export function useUiLanguage(): UiLanguage {
  return use(UiLanguageContext);
}

export function useMessages(): Messages {
  return MESSAGES[useUiLanguage()];
}
