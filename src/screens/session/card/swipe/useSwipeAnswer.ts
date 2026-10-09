import { useFlyOut } from '../deck/useFlyOut';
import { useSwipeGesture } from './useSwipeGesture';

interface SwipeAnswerOptions {
  onAnswer: (correct: boolean) => Promise<boolean>;
  swipeable?: boolean;
  onTap?: () => void;
  onLeave?: () => void;
}

export function useSwipeAnswer({ onAnswer, swipeable = true, onTap, onLeave }: SwipeAnswerOptions) {
  const flyOut = useFlyOut(onAnswer, onLeave);
  const leaving = flyOut.exiting !== null;
  const gesture = useSwipeGesture({
    enabled: swipeable && !leaving,
    onTap,
    onSwipe: flyOut.leave,
  });

  return {
    leaving,
    dragging: gesture.dragging,
    progress: leaving ? flyOut.progress : gesture.progress,
    answer: flyOut.answer,
    deckProps: {
      exiting: flyOut.exiting,
      offset: gesture.offset,
      dragging: gesture.dragging,
      ...gesture.handlers,
    },
  };
}
