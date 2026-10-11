import { Button, Card, Stack, Text } from '@mantine/core';
import { IconCheck, IconChevronRight } from '@tabler/icons-react';
import { Suspense, use } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { ListGroup } from '../../components/list/ListGroup';
import { ListRow } from '../../components/list/ListRow';
import { Page } from '../../components/page/Page';
import { useReadChapters } from '../../db/hooks';
import { useMessages } from '../../i18n/context';
import { readingMinutes } from '../../reading/chapter';
import { type Book, findBook, loadChapters } from '../../reading/library';
import { chapterPath, nextUnreadChapterId, readChapterIds } from '../../reading/progress';

export function BookScreen() {
  const book = findBook(useParams().bookId);
  if (!book) return <Navigate to="/library/books" replace />;
  return (
    <Page title={book.title} backTo="/library/books">
      <Suspense fallback={null}>
        <BookContents book={book} />
      </Suspense>
    </Page>
  );
}

function BookContents({ book }: { book: Book }) {
  const t = useMessages();
  const navigate = useNavigate();
  const chapters = use(loadChapters(book));
  const read = readChapterIds(useReadChapters(), book.id);
  const nextId = nextUnreadChapterId(book, read);
  const next = chapters.find((chapter) => chapter.id === nextId);
  const first = chapters[0];

  const startLabel = !next
    ? t.reading.readAgain
    : read.size === 0
      ? t.reading.start
      : t.reading.continueWith(next.title);
  const startChapter = next ?? first;

  return (
    <Stack gap="lg">
      <Card>
        <Stack gap="sm">
          <Text lang={book.lang}>{book.description}</Text>
          <Text size="sm" c="dimmed">
            {[
              book.level,
              t.reading.chapters(chapters.length),
              read.size > 0 ? t.reading.readOf(read.size, chapters.length) : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </Text>
          {startChapter && (
            <Button onClick={() => navigate(chapterPath(book.id, startChapter.id))}>
              {startLabel}
            </Button>
          )}
        </Stack>
      </Card>
      <ListGroup>
        {chapters.map((chapter, index) => (
          <ListRow
            key={chapter.id}
            title={`${index + 1}. ${chapter.title}`}
            details={t.reading.minutes(readingMinutes(chapter))}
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
  );
}
