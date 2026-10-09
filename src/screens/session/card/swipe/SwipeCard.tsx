import { Text, VisuallyHidden } from '@mantine/core';
import { useState } from 'react';
import { useMessages } from '../../../../i18n/context';
import type { RoundTally } from '../../../../lib/session';
import { AnswerControls } from '../AnswerControls';
import { CardLayout } from '../CardLayout';
import type { CardFaces } from '../cardFaces';
import { Deck } from '../deck/Deck';
import { useFlyOut } from '../deck/useFlyOut';
import { useCardShortcuts } from '../useCardShortcuts';
import { FlippingCard } from './FlippingCard';
import classes from './SwipeCard.module.css';
import { SwipeStamps } from './SwipeStamps';
import { useSwipeGesture } from './useSwipeGesture';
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
  const [flipped, setFlipped] = useState(false);
  const flyOut = useFlyOut(onAnswer, () => hint.visible && hint.dismiss());
  const leaving = flyOut.exiting !== null;
  const undo = leaving ? undefined : onUndo;

  const flip = () => setFlipped((current) => !current);
  const gesture = useSwipeGesture({ enabled: !leaving, onTap: flip, onSwipe: flyOut.leave });
  useCardShortcuts({ onFlip: flip, onAnswer: flyOut.answer, onUndo: undo });
  const progress = leaving ? flyOut.progress : gesture.progress;

  const body = (
    <>
      <VisuallyHidden>
        <button type="button" onClick={flip}>
          {t.session.swipe.flip}
        </button>
      </VisuallyHidden>
      <Deck
        className={classes.swipe}
        exiting={flyOut.exiting}
        offset={gesture.offset}
        dragging={gesture.dragging}
        data-hint={hint.visible && !gesture.dragging && !leaving}
        {...gesture.handlers}
      >
        <FlippingCard faces={faces} flipped={flipped} />
        <SwipeStamps progress={progress} />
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
        <AnswerControls tally={tally} progress={progress} onAnswer={flyOut.answer} onUndo={undo} />
      }
    />
  );
}
