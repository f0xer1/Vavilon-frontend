import { createContext, use } from 'react';
import type { UiLanguage } from '../../i18n/languages';
import type { Book } from '../../reading/library';

export interface ReaderContextValue {
  book: Book;
  lang: string;
  target: UiLanguage;
  backLang: string;
}

export const ReaderContext = createContext<ReaderContextValue | null>(null);

export function useReader(): ReaderContextValue {
  const value = use(ReaderContext);
  if (!value) throw new Error('useReader must be used inside a reader');
  return value;
}
