import { SpeakButton } from '../../components/speech/SpeakButton';
import { useMessages } from '../../i18n/context';
import { UI_LOCALES } from '../../i18n/languages';
import { lookupKey, lookupSentence } from '../../reading/lookup';
import { useLookup } from '../../reading/useLookup';
import classes from './Reader.module.css';
import { useReader } from './readerContext';

export function SentenceTranslation({ sentence }: { sentence: string }) {
  const t = useMessages();
  const { book, lang, target } = useReader();
  const request = { lang, target, sentence, word: null };
  const state = useLookup(lookupKey(request), () => lookupSentence(request));

  return (
    <span className={classes.translation}>
      <SpeakButton text={sentence} lang={book.lang} />
      <span className={classes.translationText} lang={UI_LOCALES[target]}>
        {state.status === 'loading' && t.reading.word.loading}
        {state.status === 'failed' && t.reading.errors[state.reason]}
        {state.status === 'done' && state.result.translation}
      </span>
    </span>
  );
}
