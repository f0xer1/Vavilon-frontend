import { useState } from 'react';
import { countCloze } from '../../../../lib/cloze';

export function useClozeReveal(text: string) {
  const total = countCloze(text);
  const [shown, setShown] = useState<ReadonlySet<number>>(new Set());
  const [everything, setEverything] = useState(false);
  const allShown = everything || (total > 0 && shown.size >= total);

  return {
    hasBlanks: total > 0,
    allShown,
    isHidden: (index: number) => !allShown && !shown.has(index),
    reveal: (index: number) => setShown((current) => new Set(current).add(index)),
    revealAll: () => setEverything(true),
  };
}

export type ClozeRevealState = ReturnType<typeof useClozeReveal>;
