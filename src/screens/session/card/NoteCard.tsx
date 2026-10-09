import { Button, Group } from '@mantine/core';
import { useState } from 'react';
import type { Item } from '../../../db/types';
import { useMessages } from '../../../i18n/context';
import { CardLayout } from './CardLayout';
import { NoteFace } from './NoteFace';
import { useCardShortcuts } from './useCardShortcuts';

interface NoteCardProps {
  note: Item;
  onAnswer: (correct: boolean) => void;
}

export function NoteCard({ note, onAnswer }: NoteCardProps) {
  const t = useMessages();
  const [revealed, setRevealed] = useState(false);
  const reveal = () => setRevealed(true);
  useCardShortcuts(revealed ? { onAnswer } : { onFlip: reveal });

  const controls = revealed ? (
    <Group grow>
      <Button size="lg" color="red" variant="light" onClick={() => onAnswer(false)}>
        {t.session.flip.didntKnow}
      </Button>
      <Button size="lg" color="green" onClick={() => onAnswer(true)}>
        {t.session.flip.knewIt}
      </Button>
    </Group>
  ) : (
    <Button size="lg" fullWidth onClick={reveal}>
      {t.session.flip.showAnswer}
    </Button>
  );

  return <CardLayout body={<NoteFace note={note} revealed={revealed} />} controls={controls} />;
}
