import { Button, Text } from '@mantine/core';
import type { Item } from '../../../../db/types';
import { useMessages } from '../../../../i18n/context';
import type { RoundTally } from '../../../../lib/session';
import { AnswerControls } from '../AnswerControls';
import { CardLayout } from '../CardLayout';
import { Deck } from '../deck/Deck';
import { SwipeStamps } from '../swipe/SwipeStamps';
import { useSwipeAnswer } from '../swipe/useSwipeAnswer';
import { useSwipeHint } from '../swipe/useSwipeHint';
import { useCardShortcuts } from '../useCardShortcuts';
import { NoteSheet } from './NoteSheet';
import { useClozeReveal } from './useClozeReveal';

interface NoteCardProps {
  note: Item;
  tally: RoundTally;
  onAnswer: (correct: boolean) => Promise<boolean>;
  onUndo?: () => void;
}

export function NoteCard({ note, tally, onAnswer, onUndo }: NoteCardProps) {
  const t = useMessages();
  const hint = useSwipeHint();
  const cloze = useClozeReveal(note.back);
  const showSwipeHint = cloze.allShown && hint.visible;
  const swipe = useSwipeAnswer({
    onAnswer,
    swipeable: cloze.allShown,
    onLeave: () => showSwipeHint && hint.dismiss(),
  });
  const undo = swipe.leaving ? undefined : onUndo;
  useCardShortcuts({
    onFlip: cloze.allShown ? undefined : cloze.revealAll,
    onAnswer: swipe.answer,
    onUndo: undo,
  });

  const body = (
    <>
      <Deck {...swipe.deckProps}>
        <NoteSheet note={note} cloze={cloze} />
        {cloze.allShown && <SwipeStamps progress={swipe.progress} />}
      </Deck>
      {showSwipeHint ? (
        <Text size="sm" c="dimmed" ta="center">
          {t.session.note.swipeHint}
        </Text>
      ) : (
        <Button
          variant="subtle"
          style={{ visibility: cloze.allShown ? 'hidden' : 'visible' }}
          onClick={cloze.revealAll}
        >
          {t.session.note.revealAll}
        </Button>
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
