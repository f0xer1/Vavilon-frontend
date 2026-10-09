import { Button } from '@mantine/core';
import type { Item } from '../../../../db/types';
import { useMessages } from '../../../../i18n/context';
import type { RoundTally } from '../../../../lib/session';
import { AnswerControls } from '../AnswerControls';
import { CardLayout } from '../CardLayout';
import { Deck } from '../deck/Deck';
import { useFlyOut } from '../deck/useFlyOut';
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
  const cloze = useClozeReveal(note.back);
  const flyOut = useFlyOut(onAnswer);
  const undo = flyOut.exiting ? undefined : onUndo;
  useCardShortcuts({
    onFlip: cloze.allShown ? undefined : cloze.revealAll,
    onAnswer: flyOut.answer,
    onUndo: undo,
  });

  const body = (
    <>
      <Deck exiting={flyOut.exiting}>
        <NoteSheet note={note} cloze={cloze} />
      </Deck>
      <Button
        variant="subtle"
        style={{ visibility: cloze.allShown ? 'hidden' : 'visible' }}
        onClick={cloze.revealAll}
      >
        {t.session.note.revealAll}
      </Button>
    </>
  );

  return (
    <CardLayout
      body={body}
      controls={
        <AnswerControls
          tally={tally}
          progress={flyOut.progress}
          onAnswer={flyOut.answer}
          onUndo={undo}
        />
      }
    />
  );
}
