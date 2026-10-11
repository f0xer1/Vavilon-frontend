import { Anchor, Stack, Text } from '@mantine/core';
import { useMessages } from '../../i18n/context';
import type { Book } from '../../reading/library';

export function BookSource({ book }: { book: Book }) {
  const t = useMessages();
  if (book.kind === 'adapted') {
    return (
      <Text size="xs" c="dimmed">
        {t.reading.adaptedNote}
      </Text>
    );
  }
  return (
    <Stack gap="xxs">
      <Text size="xs" c="dimmed">
        {t.reading.originalNote}
      </Text>
      <Text size="xs" c="dimmed" lang="pl">
        Książka pochodzi z serwisu Wolne Lektury · {t.reading.publicDomain}
      </Text>
      {book.works?.map((work) => (
        <Anchor key={work.url} href={work.url} target="_blank" rel="noopener noreferrer" size="xs">
          {work.author} — {work.title}
        </Anchor>
      ))}
    </Stack>
  );
}
