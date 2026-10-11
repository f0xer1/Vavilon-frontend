import { Stack, Text, Title } from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { ListGroup } from '../../components/list/ListGroup';
import { ListRow } from '../../components/list/ListRow';
import { useReadChapters, useReadingPositions } from '../../db/hooks';
import { useMessages } from '../../i18n/context';
import { BOOKS, firstLevelOf, LEVELS } from '../../reading/library';
import { bookPath, bookPercent, readChapterIds } from '../../reading/progress';
import { bookDetails } from './bookDetails';

export function BookList() {
  const t = useMessages();
  const navigate = useNavigate();
  const read = useReadChapters();
  const positions = useReadingPositions();

  if (BOOKS.length === 0) return <Text c="dimmed">{t.reading.noBooks}</Text>;

  return (
    <Stack gap="lg">
      {LEVELS.map((level) => {
        const books = BOOKS.filter((book) => firstLevelOf(book) === level);
        if (books.length === 0) return null;
        return (
          <Stack key={level} gap="xs">
            <Title order={4}>{t.reading.levels[level]}</Title>
            <ListGroup>
              {books.map((book) => {
                const readIds = readChapterIds(read, book.id);
                const position = positions?.find((candidate) => candidate.bookId === book.id);
                return (
                  <ListRow
                    key={book.id}
                    title={book.title}
                    details={bookDetails(
                      t,
                      book,
                      readIds.size,
                      bookPercent(book, readIds, position),
                    )}
                    aside={<IconChevronRight size={18} color="var(--mantine-color-dimmed)" />}
                    onClick={() => navigate(bookPath(book.id))}
                  />
                );
              })}
            </ListGroup>
          </Stack>
        );
      })}
    </Stack>
  );
}
