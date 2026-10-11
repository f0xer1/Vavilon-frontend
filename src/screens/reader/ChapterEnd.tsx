import { Button, Card, Group, Stack, Text } from '@mantine/core';
import { IconArrowRight, IconCheck } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { useReadChapters } from '../../db/hooks';
import { markChapterRead } from '../../db/reading';
import { useMessages } from '../../i18n/context';
import type { Chapter } from '../../reading/chapter';
import type { ChapterInfo } from '../../reading/library';
import { bookPath, chapterPath, readChapterIds } from '../../reading/progress';
import { useReader } from './readerContext';

export function ChapterEnd({ chapter, next }: { chapter: Chapter; next: ChapterInfo | undefined }) {
  const t = useMessages();
  const navigate = useNavigate();
  const { book } = useReader();
  const isRead = readChapterIds(useReadChapters(), book.id).has(chapter.id);

  return (
    <Card>
      <Stack gap="sm">
        {isRead ? (
          <Group gap="xs" justify="center" c="green">
            <IconCheck size={18} />
            <Text fw={600}>{t.reading.read}</Text>
          </Group>
        ) : (
          <Button
            leftSection={<IconCheck size={18} />}
            onClick={() => void markChapterRead(book.id, chapter.id)}
          >
            {t.reading.markRead}
          </Button>
        )}
        {next ? (
          <Button
            variant="light"
            rightSection={<IconArrowRight size={18} />}
            onClick={() => navigate(chapterPath(book.id, next.id))}
          >
            {t.reading.nextChapter(next.title)}
          </Button>
        ) : (
          <>
            <Text size="sm" c="dimmed" ta="center">
              {t.reading.finished}
            </Text>
            <Button variant="light" onClick={() => navigate(bookPath(book.id))}>
              {t.reading.backToBook}
            </Button>
          </>
        )}
      </Stack>
    </Card>
  );
}
