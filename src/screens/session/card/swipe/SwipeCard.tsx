import { Text, VisuallyHidden } from '@mantine/core';
import { useState } from 'react';
import { useMessages } from '../../../../i18n/context';
import type { RoundTally } from '../../../../lib/session';
import { AnswerControls } from '../AnswerControls';
import { CardLayout } from '../CardLayout';
import type { CardFaces } from '../cardFaces';
import { Deck } from '../deck/Deck';
import { useCardShortcuts } from '../useCardShortcuts';
import { useSpeakAnswer } from '../useSpeakAnswer';
import { FlippingCard } from './FlippingCard';
import classes from './SwipeCard.module.css';
import { SwipeStamps } from './SwipeStamps';
import { useSwipeAnswer } from './useSwipeAnswer';
import { useSwipeHint } from './useSwipeHint';

interface SwipeCardProps {
  faces: CardFaces;
  tally: RoundTally;
  onAnswer: (correct: boolean) => Promise<boolean>;
  onUndo?: () => void;
}

export function SwipeCard({ faces, tally, onAnswer, onUndo }: SwipeCardProps) {
  const t = useMessages();
  const hint = useSwipeHint();
  const speakAnswer = useSpeakAnswer(faces);
  const [flipped, setFlipped] = useState(false);
  const flip = () => {
    if (!flipped) speakAnswer();
    setFlipped(!flipped);
  };
  const swipe = useSwipeAnswer({
    onAnswer,
    onTap: flip,
    onLeave: () => hint.visible && hint.dismiss(),
  });
  const undo = swipe.leaving ? undefined : onUndo;
  useCardShortcuts({ onFlip: flip, onAnswer: swipe.answer, onUndo: undo });

  const body = (
    <>
      <VisuallyHidden>
        <button type="button" onClick={flip}>
          {t.session.swipe.flip}
        </button>
      </VisuallyHidden>
      <Deck
        className={classes.swipe}
        data-hint={hint.visible && !swipe.dragging && !swipe.leaving}
        {...swipe.deckProps}
      >
        <FlippingCard faces={faces} flipped={flipped} />
        <SwipeStamps progress={swipe.progress} />
      </Deck>
      {hint.visible && (
        <Text size="sm" c="dimmed" ta="center">
          {t.session.swipe.hint}
        </Text>
      )}
    </>
  );

  return (
    <CardLayout
      body={body}
      controls={
        <AnswerControls
          tally={tally}
          progress={swipe.progress}
          onAnswer={swipe.answer}
          onUndo={undo}
        />
      }
    />
  );
}
