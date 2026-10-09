import { useEffect, useEffectEvent } from 'react';

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

interface CardShortcuts {
  onFlip?: () => void;
  onAnswer?: (correct: boolean) => void;
  onUndo?: () => void;
}

export function useCardShortcuts({ onFlip, onAnswer, onUndo }: CardShortcuts) {
  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (isTyping(event.target)) return;
    if (onFlip && (event.key === ' ' || event.key === 'Enter')) {
      event.preventDefault();
      onFlip();
    } else if (onAnswer && (event.key === 'ArrowLeft' || event.key === '1')) {
      onAnswer(false);
    } else if (onAnswer && (event.key === 'ArrowRight' || event.key === '2')) {
      onAnswer(true);
    } else if (onUndo && event.key === 'Backspace') {
      onUndo();
    }
  });

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);
}
