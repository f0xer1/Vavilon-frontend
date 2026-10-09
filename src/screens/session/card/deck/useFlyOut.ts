import { useRef, useState } from 'react';
import { type AnswerDirection, directionOf, isKnown, signOf } from './answerDirection';

const EXIT_MS = 240;

export function useFlyOut(onAnswer: (correct: boolean) => Promise<boolean>, onLeave?: () => void) {
  const [exiting, setExiting] = useState<AnswerDirection | null>(null);
  const answered = useRef(false);

  const comeBack = () => {
    answered.current = false;
    setExiting(null);
  };

  const leave = (direction: AnswerDirection) => {
    if (answered.current) return;
    answered.current = true;
    setExiting(direction);
    onLeave?.();
    window.setTimeout(() => {
      void onAnswer(isKnown(direction)).then((saved) => saved || comeBack());
    }, EXIT_MS);
  };

  return {
    exiting,
    progress: exiting ? signOf(exiting) : 0,
    leave,
    answer: (known: boolean) => leave(directionOf(known)),
  };
}
