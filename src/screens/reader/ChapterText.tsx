import { Title } from '@mantine/core';
import { type MouseEvent, type RefObject, useCallback, useMemo, useState } from 'react';
import type { Chapter } from '../../reading/chapter';
import { type Sentence, sentencesOf } from '../../reading/segment';
import { Paragraph, type RenderActiveWord, type WordPosition } from './Paragraph';
import classes from './Reader.module.css';
import { useReader } from './readerContext';
import { WordPopover } from './WordPopover';

type TextBlock =
  | { key: string; kind: 'heading'; text: string }
  | { key: string; kind: 'paragraph'; sentences: Sentence[] };

interface ActiveWord extends WordPosition {
  paragraph: number;
}

const NO_SENTENCES: readonly number[] = [];

const lookupText = (sentence: string) => sentence.replaceAll('\n', ' ').trimEnd();

const sentenceKey = (paragraph: number, sentence: number) => `${paragraph}:${sentence}`;

function toggled(keys: ReadonlySet<string>, key: string): ReadonlySet<string> {
  const next = new Set(keys);
  if (!next.delete(key)) next.add(key);
  return next;
}

function translatedIn(keys: ReadonlySet<string>, paragraph: number): readonly number[] {
  const prefix = `${paragraph}:`;
  const sentences = [...keys]
    .filter((key) => key.startsWith(prefix))
    .map((key) => Number(key.slice(prefix.length)));
  return sentences.length > 0 ? sentences : NO_SENTENCES;
}

const isSameWord = (a: ActiveWord | null, b: ActiveWord) =>
  a?.paragraph === b.paragraph && a.sentence === b.sentence && a.start === b.start;

interface ChapterTextProps {
  chapter: Chapter;
  articleRef: RefObject<HTMLElement | null>;
}

export function ChapterText({ chapter, articleRef }: ChapterTextProps) {
  const { book } = useReader();
  const blocks = useMemo(
    () =>
      chapter.blocks.map(
        (block, index): TextBlock =>
          block.kind === 'heading'
            ? { key: String(index), kind: 'heading', text: block.text }
            : {
                key: String(index),
                kind: 'paragraph',
                sentences: sentencesOf(block.text, book.lang),
              },
      ),
    [chapter, book.lang],
  );
  const [active, setActive] = useState<ActiveWord | null>(null);
  const [translated, setTranslated] = useState<ReadonlySet<string>>(() => new Set());

  const selectWord = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    const { paragraph, sentence, start } = event.currentTarget.dataset;
    const word = { paragraph: Number(paragraph), sentence: Number(sentence), start: Number(start) };
    setActive((current) => (isSameWord(current, word) ? null : word));
  }, []);
  const close = useCallback(() => setActive(null), []);

  const renderActive: RenderActiveWord = (target, sentence, word) => {
    if (!active) return target;
    const key = sentenceKey(active.paragraph, active.sentence);
    return (
      <WordPopover
        target={target}
        sentence={lookupText(sentence.text)}
        word={word}
        sentenceShown={translated.has(key)}
        onToggleSentence={() => setTranslated((current) => toggled(current, key))}
        onClose={close}
      />
    );
  };

  return (
    <article ref={articleRef} className={classes.article} lang={book.lang}>
      <Title order={2} mb="md">
        {chapter.title}
      </Title>
      {blocks.map((block, index) =>
        block.kind === 'heading' ? (
          <Title key={block.key} order={4} mt="lg" mb="xs" data-block={index}>
            {block.text}
          </Title>
        ) : (
          <Paragraph
            key={block.key}
            index={index}
            sentences={block.sentences}
            active={active?.paragraph === index ? active : null}
            translated={translatedIn(translated, index)}
            onWord={selectWord}
            renderActive={active?.paragraph === index ? renderActive : undefined}
            verse={book.verse}
          />
        ),
      )}
    </article>
  );
}
