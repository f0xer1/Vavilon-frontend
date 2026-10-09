import type { HTMLAttributes } from 'react';
import { type AnswerDirection, signOf } from './answerDirection';
import classes from './Deck.module.css';

interface DeckProps extends Omit<HTMLAttributes<HTMLDivElement>, 'style'> {
  exiting: AnswerDirection | null;
  offset?: number;
  dragging?: boolean;
}

function slotTransform(offset: number, exiting: AnswerDirection | null): string {
  if (!exiting) return `translateX(${offset}px) rotate(${offset * 0.05}deg)`;
  const sign = signOf(exiting);
  return `translateX(${sign * 140}%) rotate(${sign * 24}deg)`;
}

export function Deck({
  exiting,
  offset = 0,
  dragging = false,
  className,
  children,
  ...slotProps
}: DeckProps) {
  return (
    <div className={classes.deck}>
      <div
        {...slotProps}
        className={className ? `${classes.slot} ${className}` : classes.slot}
        data-dragging={dragging}
        style={{ transform: slotTransform(offset, exiting) }}
      >
        {children}
      </div>
    </div>
  );
}
