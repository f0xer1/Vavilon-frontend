import type { Block, Item } from '../../../db/types';
import type { SessionMode, Side } from '../../../lib/session';
import { cardFaces } from './cardFaces';
import { FlipCard } from './FlipCard';
import { WriteCard } from './WriteCard';

interface CardViewProps {
  item: Item;
  block: Block;
  mode: SessionMode;
  side: Side;
  onAnswer: (correct: boolean) => void;
}

export function CardView({ item, block, mode, side, onAnswer }: CardViewProps) {
  const faces = cardFaces(item, block, side);
  const writing = mode === 'write' && item.kind === 'card';
  return writing ? (
    <WriteCard faces={faces} onAnswer={onAnswer} />
  ) : (
    <FlipCard item={item} faces={faces} onAnswer={onAnswer} />
  );
}
