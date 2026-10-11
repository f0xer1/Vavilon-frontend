import { Card, Stack } from '@mantine/core';
import { type ReactNode, Suspense, use, useEffect, useMemo } from 'react';
import { Navigate, useParams } from 'react-router';
import { Page } from '../../components/page/Page';
import { useTranslateTo } from '../../db/hooks';
import { UI_LOCALES, type UiLanguage } from '../../i18n/languages';
import { type Book, findBook, loadChapters, lookupLanguageOf } from '../../reading/library';
import { bookPath } from '../../reading/progress';
import { ChapterEnd } from './ChapterEnd';
import { ChapterText } from './ChapterText';
import { ReaderContext } from './readerContext';

export function ReaderScreen() {
  const { bookId, chapterId } = useParams();
  const book = findBook(bookId);
  if (!book) return <Navigate to="/library/books" replace />;
  if (!chapterId || !book.chapterIds.includes(chapterId)) {
    return <Navigate to={bookPath(book.id)} replace />;
  }
  return (
    <Page title={book.title} backTo={bookPath(book.id)}>
      <Suspense fallback={null}>
        <Reader key={chapterId} book={book} chapterId={chapterId} />
      </Suspense>
    </Page>
  );
}

function Reader({ book, chapterId }: { book: Book; chapterId: string }) {
  const chapters = use(loadChapters(book));
  const target = useTranslateTo();
  const index = chapters.findIndex((chapter) => chapter.id === chapterId);
  const chapter = chapters[index];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (!chapter || !target) return null;
  return (
    <ReaderProvider book={book} target={target}>
      <Stack gap="lg">
        <Card padding="lg">
          <ChapterText chapter={chapter} />
        </Card>
        <ChapterEnd chapter={chapter} next={chapters[index + 1]} />
      </Stack>
    </ReaderProvider>
  );
}

interface ReaderProviderProps {
  book: Book;
  target: UiLanguage;
  children: ReactNode;
}

function ReaderProvider({ book, target, children }: ReaderProviderProps) {
  const value = useMemo(
    () => ({
      book,
      lang: lookupLanguageOf(book.lang) ?? '',
      target,
      backLang: UI_LOCALES[target],
    }),
    [book, target],
  );
  return <ReaderContext value={value}>{children}</ReaderContext>;
}
