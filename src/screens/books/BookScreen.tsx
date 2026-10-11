import { Button, Card, Progress, Stack, Text } from '@mantine/core';
import { IconBookmark, IconCheck, IconChevronRight } from '@tabler/icons-react';
import { useEffect } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { ListGroup } from '../../components/list/ListGroup';
import { ListRow } from '../../components/list/ListRow';
import { Page } from '../../components/page/Page';
import { useReadChapters, useReadingPositions } from '../../db/hooks';
import { useMessages } from '../../i18n/context';
import { chapterLabel, readingMinutes } from '../../reading/chapter';
import { findBook } from '../../reading/library';
import { bookPercent, chapterPath, readChapterIds, resumeChapter } from '../../reading/progress';
import { BookSource } from './BookSource';
import { bookDetails } from './bookDetails';

export function BookScreen() {
  const t = useMessages();
  const navigate = useNavigate();
  const book = findBook(useParams().bookId);
  const read = readChapterIds(useReadChapters(), book?.id ?? '');
  const position = useReadingPositions()?.find((candidate) => candidate.bookId === book?.id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (!book) return <Navigate to="/library/books" replace />;

  const resume = resumeChapter(book, read, position);
  const start = resume ?? book.chapters[0];
  const percent = bookPercent(book, read, position);
  const startLabel = !resume
    ? t.reading.readAgain
    : read.size === 0 && !position
      ? t.reading.start
      : t.reading.continueReading;
  const bookmarked = resume?.id === position?.chapterId ? position?.chapterId : undefined;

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
            {percent > 0 && (
              <Stack gap="xxs">
                <Text size="sm" fw={600}>
                  {t.reading.percentRead(percent)}
                </Text>
                <Progress value={percent} size="sm" />
              </Stack>
            )}
            {start && (
              <Button onClick={() => navigate(chapterPath(book.id, start.id))}>{startLabel}</Button>
            )}
          </Stack>
        </Card>
        <ListGroup>
          {book.chapters.map((chapter, index) => (
            <ListRow
              key={chapter.id}
              title={chapterLabel(chapter.title, index)}
              details={t.reading.minutes(readingMinutes(chapter.words))}
              aside={
                read.has(chapter.id) ? (
                  <IconCheck
                    size={18}
                    color="var(--mantine-color-green-filled)"
                    aria-label={t.reading.read}
                  />
                ) : chapter.id === bookmarked ? (
                  <IconBookmark
                    size={18}
                    color="var(--mantine-primary-color-filled)"
                    aria-label={t.reading.bookmark}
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
