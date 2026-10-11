import { Text } from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';
import { useNavigate } from 'react-router';
import { ListGroup } from '../../components/list/ListGroup';
import { ListRow } from '../../components/list/ListRow';
import { useReadChapters } from '../../db/hooks';
import { useMessages } from '../../i18n/context';
import { BOOKS } from '../../reading/library';
import { bookPath, readChapterIds } from '../../reading/progress';

export function BookList() {
  const t = useMessages();
  const navigate = useNavigate();
  const read = useReadChapters();

  if (BOOKS.length === 0) return <Text c="dimmed">{t.reading.noBooks}</Text>;

  return (
    <ListGroup>
      {BOOKS.map((book) => {
        const total = book.chapterIds.length;
        const readCount = readChapterIds(read, book.id).size;
        const details = [
          book.level,
          t.reading.chapters(total),
          readCount > 0 ? t.reading.readOf(readCount, total) : null,
        ];
        return (
          <ListRow
            key={book.id}
            title={book.title}
            details={details.filter(Boolean).join(' · ')}
            aside={<IconChevronRight size={18} color="var(--mantine-color-dimmed)" />}
            onClick={() => navigate(bookPath(book.id))}
          />
        );
      })}
    </ListGroup>
  );
}
