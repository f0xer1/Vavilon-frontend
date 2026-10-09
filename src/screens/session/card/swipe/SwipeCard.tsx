import { Text, VisuallyHidden } from '@mantine/core';
import { useRef, useState } from 'react';
import { useMessages } from '../../../../i18n/context';
import type { RoundTally } from '../../../../lib/session';
import { CardLayout } from '../CardLayout';
import type { CardFaces } from '../cardFaces';
import { useCardShortcuts } from '../useCardShortcuts';
import { FlippingCard } from './FlippingCard';
import classes from './SwipeCard.module.css';
import { SwipeControls } from './SwipeControls';
import { SwipeStamps } from './SwipeStamps';
import { directionOf, isKnown, type SwipeDirection } from './swipeGesture';
import { useSwipeGesture } from './useSwipeGesture';
import { useSwipeHint } from './useSwipeHint';

const EXIT_MS = 240;

interface SwipeCardProps {
  faces: CardFaces;
  tally: RoundTally;
  onAnswer: (correct: boolean) => Promise<boolean>;
  onUndo?: () => void;
}

const signOf = (direction: SwipeDirection) => (direction === 'right' ? 1 : -1);

function cardTransform(offset: number, exiting: SwipeDirection | null): string {
  if (!exiting) return `translateX(${offset}px) rotate(${offset * 0.05}deg)`;
  const sign = signOf(exiting);
  return `translateX(${sign * 140}%) rotate(${sign * 24}deg)`;
}

export function SwipeCard({ faces, tally, onAnswer, onUndo }: SwipeCardProps) {
  const t = useMessages();
  const hint = useSwipeHint();
  const [flipped, setFlipped] = useState(false);
  const [exiting, setExiting] = useState<SwipeDirection | null>(null);
  const answered = useRef(false);

  const flip = () => setFlipped((current) => !current);

  const comeBack = () => {
    answered.current = false;
    setExiting(null);
  };

  const leave = (direction: SwipeDirection) => {
    if (answered.current) return;
    answered.current = true;
    setExiting(direction);
    if (hint.visible) hint.dismiss();
    window.setTimeout(() => {
      void onAnswer(isKnown(direction)).then((saved) => saved || comeBack());
    }, EXIT_MS);
  };
  const answer = (known: boolean) => leave(directionOf(known));
  const undo = exiting ? undefined : onUndo;

  const gesture = useSwipeGesture({ enabled: exiting === null, onTap: flip, onSwipe: leave });
  useCardShortcuts({ onFlip: flip, onAnswer: answer, onUndo: undo });
  const progress = exiting ? signOf(exiting) : gesture.progress;

  const body = (
    <>
      <VisuallyHidden>
        <button type="button" onClick={flip}>
          {t.session.swipe.flip}
        </button>
      </VisuallyHidden>
      <div className={classes.deck}>
        <div
          className={classes.swipe}
          data-dragging={gesture.dragging}
          data-hint={hint.visible && !gesture.dragging && exiting === null}
          style={{ transform: cardTransform(gesture.offset, exiting) }}
          {...gesture.handlers}
        >
          <FlippingCard faces={faces} flipped={flipped} />
          <SwipeStamps progress={progress} />
        </div>
      </div>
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
      controls={<SwipeControls tally={tally} progress={progress} onAnswer={answer} onUndo={undo} />}
    />
  );
}
