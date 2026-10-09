import { useEffect } from 'react';

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

interface FlipShortcuts {
  revealed: boolean;
  reveal: () => void;
  onAnswer: (correct: boolean) => void;
}

export function useFlipShortcuts({ revealed, reveal, onAnswer }: FlipShortcuts) {
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (isTyping(event.target)) return;
      if (!revealed && (event.key === ' ' || event.key === 'Enter')) {
        event.preventDefault();
        reveal();
      } else if (revealed && (event.key === 'ArrowLeft' || event.key === '1')) {
        onAnswer(false);
      } else if (revealed && (event.key === 'ArrowRight' || event.key === '2')) {
        onAnswer(true);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [revealed, reveal, onAnswer]);
}
