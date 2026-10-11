import { ActionIcon, Anchor, Box, Group, Stack, Text } from '@mantine/core';
import { IconCheck, IconPlus } from '@tabler/icons-react';
import { useState } from 'react';
import { deleteItem } from '../../db/items';
import { type AddedWord, addBookWord } from '../../db/reading';
import { useMessages } from '../../i18n/context';
import { useReader } from './readerContext';

export function WordEntry({ text, meaning }: { text: string; meaning: string }) {
  const t = useMessages();
  const { book, backLang } = useReader();
  const [result, setResult] = useState<AddedWord | null>(null);

  const add = async () => {
    setResult(
      await addBookWord({
        book,
        card: { front: text, back: meaning },
        backLang,
        blockTitle: t.reading.wordsBlock,
      }),
    );
  };

  const undo = async () => {
    if (result?.status === 'added') await deleteItem(result.itemId);
    setResult(null);
  };

  return (
    <Stack gap="xxs">
      <Group wrap="nowrap" align="flex-start" justify="space-between" gap="xs">
        <Box miw={0}>
          <Text fw={600} lang={book.lang}>
            {text}
          </Text>
          <Text size="sm">{meaning}</Text>
        </Box>
        <ActionIcon
          variant="light"
          color={result ? 'green' : undefined}
          disabled={result !== null}
          aria-label={t.reading.word.add(text)}
          onClick={() => void add()}
        >
          {result ? <IconCheck size={18} /> : <IconPlus size={18} />}
        </ActionIcon>
      </Group>
      {result?.status === 'added' && (
        <Group gap="xs" wrap="nowrap">
          <Text size="xs" c="dimmed">
            {t.reading.word.added(result.blockTitle)}
          </Text>
          <Anchor component="button" type="button" size="xs" onClick={() => void undo()}>
            {t.reading.word.undo}
          </Anchor>
        </Group>
      )}
      {result?.status === 'duplicate' && (
        <Text size="xs" c="dimmed">
          {t.reading.word.duplicate}
        </Text>
      )}
    </Stack>
  );
}
