import { type RefObject, useEffect, useEffectEvent, useRef } from 'react';
import { saveReadingPosition } from '../../db/reading';

const HEADER_OFFSET = 72;

const blockIndexOf = (element: Element) => Number((element as HTMLElement).dataset.block);

function firstVisibleBlock(article: HTMLElement): number | null {
  const blocks = article.querySelectorAll('[data-block]');
  for (const block of blocks) {
    if (block.getBoundingClientRect().bottom > HEADER_OFFSET) return blockIndexOf(block);
  }
  return null;
}

function scrollToBlock(article: HTMLElement, index: number): void {
  const block = article.querySelector(`[data-block="${index}"]`);
  const top = block ? block.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET : 0;
  window.scrollTo(0, index > 0 ? top : 0);
}

interface ReadingPositionOptions {
  article: RefObject<HTMLElement | null>;
  bookId: string;
  chapterId: string;
  wordsBefore: number[];
  startAt: number | undefined;
}

export function useReadingPosition({
  article,
  bookId,
  chapterId,
  wordsBefore,
  startAt,
}: ReadingPositionOptions) {
  const current = useRef<number | null>(null);

  const save = useEffectEvent(() => {
    const paragraph = current.current;
    if (paragraph === null) return;
    void saveReadingPosition({
      bookId,
      chapterId,
      paragraph,
      wordsBefore: wordsBefore[paragraph] ?? 0,
    });
  });

  useEffect(() => {
    const element = article.current;
    if (!element || startAt === undefined || current.current !== null) return;
    scrollToBlock(element, startAt);
    current.current = startAt;
  }, [article, startAt]);

  useEffect(() => {
    let frame = 0;
    const track = () => {
      frame = 0;
      const element = article.current;
      if (!element || current.current === null) return;
      current.current = firstVisibleBlock(element) ?? current.current;
    };
    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(track);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') save();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', save);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      save();
    };
  }, [article]);
}
