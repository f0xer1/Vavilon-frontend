import { Fragment, type MouseEvent, memo, type ReactElement, type ReactNode } from 'react';
import type { Sentence, Token } from '../../reading/segment';
import classes from './Reader.module.css';
import { SentenceTranslation } from './SentenceTranslation';

export interface WordPosition {
  sentence: number;
  start: number;
}

const isSpaceChunk = (chunk: Token[]) => chunk.length === 1 && chunk[0]?.text.trim() === '';

export type RenderActiveWord = (target: ReactElement, sentence: Sentence, word: Token) => ReactNode;

interface ParagraphProps {
  index: number;
  sentences: Sentence[];
  active: WordPosition | null;
  translated: readonly number[];
  onWord: (event: MouseEvent<HTMLButtonElement>) => void;
  renderActive?: RenderActiveWord;
  verse?: boolean;
}

export const Paragraph = memo(function Paragraph({
  index,
  sentences,
  active,
  translated,
  onWord,
  renderActive,
  verse,
}: ParagraphProps) {
  return (
    <p className={classes.paragraph} data-block={index} data-verse={verse || undefined}>
      {sentences.map((sentence, sentenceIndex) => {
        const isTranslated = translated.includes(sentenceIndex);
        return (
          <Fragment key={sentence.start}>
            <span className={classes.sentence} data-translated={isTranslated || undefined}>
              {sentence.chunks.map((chunk) =>
                isSpaceChunk(chunk) ? (
                  <Fragment key={chunk[0]?.start}>{chunk[0]?.text}</Fragment>
                ) : (
                  <span key={chunk[0]?.start} className={classes.chunk}>
                    {chunk.map((token) => {
                      if (!token.isWord) return <Fragment key={token.start}>{token.text}</Fragment>;
                      const isActive =
                        active?.sentence === sentenceIndex && active.start === token.start;
                      const button = (
                        <button
                          type="button"
                          className={classes.word}
                          data-active={isActive || undefined}
                          data-paragraph={index}
                          data-sentence={sentenceIndex}
                          data-start={token.start}
                          onClick={onWord}
                        >
                          {token.text}
                        </button>
                      );
                      return (
                        <Fragment key={token.start}>
                          {isActive && renderActive
                            ? renderActive(button, sentence, token)
                            : button}
                        </Fragment>
                      );
                    })}
                  </span>
                ),
              )}
            </span>
            {isTranslated && (
              <SentenceTranslation sentence={sentence.text.replaceAll('\n', ' ').trimEnd()} />
            )}
          </Fragment>
        );
      })}
    </p>
  );
});
