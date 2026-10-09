import { Button, Divider, Group } from '@mantine/core';
import { useCallback, useState } from 'react';
import type { Item } from '../../../db/types';
import { CardLayout } from './CardLayout';
import { CardSide } from './CardSide';
import type { CardFaces } from './cardFaces';
import { NoteFace } from './NoteFace';
import { useFlipShortcuts } from './useFlipShortcuts';

interface FlipCardProps {
  item: Item;
  faces: CardFaces;
  onAnswer: (correct: boolean) => void;
}

export function FlipCard({ item, faces, onAnswer }: FlipCardProps) {
  const [revealed, setRevealed] = useState(false);
  const reveal = useCallback(() => setRevealed(true), []);
  useFlipShortcuts({ revealed, reveal, onAnswer });
  const isNote = item.kind === 'note';

  const body = isNote ? (
    <NoteFace note={item} revealed={revealed} />
  ) : (
    <>
      <CardSide text={faces.prompt} lang={faces.promptLang} />
      {revealed && (
        <>
          <Divider />
          <CardSide text={faces.answer} lang={faces.answerLang} fontSize={24} />
        </>
      )}
    </>
  );

  const controls = revealed ? (
    <Group grow>
      <Button size="lg" color="red" variant="light" onClick={() => onAnswer(false)}>
        Не знав
      </Button>
      <Button size="lg" color="green" onClick={() => onAnswer(true)}>
        Знав
      </Button>
    </Group>
  ) : (
    <Button size="lg" fullWidth onClick={reveal}>
      Показати відповідь
    </Button>
  );

  return <CardLayout body={body} controls={controls} />;
}
