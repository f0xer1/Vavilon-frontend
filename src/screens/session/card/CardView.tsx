import type { Block, Item } from '../../../db/types';
import type { RoundTally, SessionMode, Side } from '../../../lib/session';
import { cardFaces } from './cardFaces';
import { NoteCard } from './note/NoteCard';
import { SwipeCard } from './swipe/SwipeCard';
import { WriteCard } from './WriteCard';

interface CardViewProps {
  item: Item;
  block: Block;
  mode: SessionMode;
  side: Side;
  tally: RoundTally;
  onAnswer: (correct: boolean) => Promise<boolean>;
  onUndo?: () => void;
}

export function CardView({ item, block, mode, side, tally, onAnswer, onUndo }: CardViewProps) {
  if (item.kind === 'note') {
    return <NoteCard note={item} tally={tally} onAnswer={onAnswer} onUndo={onUndo} />;
  }
  const faces = cardFaces(item, block, side);
  if (mode === 'write') return <WriteCard faces={faces} onAnswer={onAnswer} />;
  return <SwipeCard faces={faces} tally={tally} onAnswer={onAnswer} onUndo={onUndo} />;
}
