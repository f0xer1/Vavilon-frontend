import { Button, Card, Stack, Text } from '@mantine/core';
import { IconCheck, IconChevronRight } from '@tabler/icons-react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { ListGroup } from '../../components/list/ListGroup';
import { ListRow } from '../../components/list/ListRow';
import { Page } from '../../components/page/Page';
import { useReadChapters } from '../../db/hooks';
import { useMessages } from '../../i18n/context';
import { readingMinutes } from '../../reading/chapter';
import { findBook } from '../../reading/library';
import { chapterPath, nextUnreadChapter, readChapterIds } from '../../reading/progress';
import { BookSource } from './BookSource';
import { bookDetails } from './bookDetails';

export function BookScreen() {
  const t = useMessages();
  const navigate = useNavigate();
  const book = findBook(useParams().bookId);
  const read = readChapterIds(useReadChapters(), book?.id ?? '');
  if (!book) return <Navigate to="/library/books" replace />;

  const next = nextUnreadChapter(book, read);
  const start = next ?? book.chapters[0];
  const startLabel = !next
    ? t.reading.readAgain
    : read.size === 0
      ? t.reading.start
      : t.reading.continueWith(next.title);

  return (
    <Page title={book.title} backTo="/library/books">
      <Stack gap="lg">
        <Card>
          <Stack gap="sm">
            <Text lang={book.lang}>{book.description}</Text>
            <Text size="sm" c="dimmed">
              {bookDetails(t, book, read.size)}
            </Text>
            <BookSource book={book} />
            {start && (
              <Button onClick={() => navigate(chapterPath(book.id, start.id))}>{startLabel}</Button>
            )}
          </Stack>
        </Card>
        <ListGroup>
          {book.chapters.map((chapter, index) => (
            <ListRow
              key={chapter.id}
              title={`${index + 1}. ${chapter.title}`}
              details={t.reading.minutes(readingMinutes(chapter.words))}
              aside={
                read.has(chapter.id) ? (
                  <IconCheck
                    size={18}
                    color="var(--mantine-color-green-filled)"
                    aria-label={t.reading.read}
                  />
                ) : (
                  <IconChevronRight size={18} color="var(--mantine-color-dimmed)" />
                )
              }
              onClick={() => navigate(chapterPath(book.id, chapter.id))}
            />
          ))}
        </ListGroup>
      </Stack>
    </Page>
  );
}
