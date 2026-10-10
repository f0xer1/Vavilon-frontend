import { useSpeakAnswers } from '../../../db/hooks';
import { speak } from '../../../lib/tts';
import type { CardFaces } from './cardFaces';

export function useSpeakAnswer(faces: CardFaces) {
  const enabled = useSpeakAnswers();
  return () => {
    if (enabled && faces.production) speak(faces.answer, faces.answerLang);
  };
}
