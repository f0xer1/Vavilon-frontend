import { Divider, Group, Loader, Stack, Text } from '@mantine/core';
import { SpeakButton } from '../../components/speech/SpeakButton';
import { useMessages } from '../../i18n/context';
import { lookupKey, lookupWord } from '../../reading/lookup';
import { contextAt } from '../../reading/pieces';
import type { Token } from '../../reading/segment';
import { useLookup } from '../../reading/useLookup';
import type { WordInfo } from '../../sync/api';
import { useReader } from './readerContext';
import { WordEntry } from './WordEntry';

const sameText = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function WordDetails({ sentence, word }: { sentence: string; word: Token }) {
  const t = useMessages();
  const { book, lang, target } = useReader();
  const piece = contextAt(sentence, word.start);
  const request = {
    lang,
    target,
    sentence: piece.text.trimEnd(),
    word: { text: word.text, start: word.start - piece.start },
  };
  const state = useLookup(lookupKey(request), () => lookupWord(request));

  return (
    <Stack gap="xs">
      <Group justify="space-between" wrap="nowrap" gap="xs">
        <Text fw={700} size="lg" lang={book.lang}>
          {word.text}
        </Text>
        <SpeakButton text={word.text} lang={book.lang} />
      </Group>
      {state.status === 'loading' && (
        <Group gap="xs">
          <Loader size="xs" />
          <Text size="sm" c="dimmed">
            {t.reading.word.loading}
          </Text>
        </Group>
      )}
      {state.status === 'failed' && (
        <Text size="sm" c="red">
          {t.reading.errors[state.reason]}
        </Text>
      )}
      {state.status === 'done' && <WordInfoView info={state.result} />}
    </Stack>
  );
}

function WordInfoView({ info }: { info: WordInfo }) {
  const t = useMessages();
  const showInContext = info.inContext !== '' && !sameText(info.inContext, info.lemmaTranslation);
  return (
    <Stack gap="xs">
      <WordEntry text={info.lemma} meaning={info.lemmaTranslation} />
      {showInContext && (
        <Text size="sm" c="dimmed">
          {t.reading.word.here(info.inContext)}
        </Text>
      )}
      {info.grammar && (
        <Text size="xs" c="dimmed">
          {info.grammar}
        </Text>
      )}
      {info.phrase && info.phraseTranslation && (
        <>
          <Divider />
          <Text size="xs" c="dimmed" fw={700}>
            {t.reading.word.expression}
          </Text>
          <WordEntry text={info.phrase} meaning={info.phraseTranslation} />
        </>
      )}
    </Stack>
  );
}
