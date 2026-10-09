import type { Block, Item } from '../../../db/types';
import type { Side } from '../../../lib/session';

export interface CardFaces {
  prompt: string;
  answer: string;
  promptLang: string;
  answerLang: string;
}

export function cardFaces(item: Item, block: Block, side: Side): CardFaces {
  const forward = item.kind === 'note' || side === 'forward';
  return forward
    ? {
        prompt: item.front,
        answer: item.back,
        promptLang: block.frontLang,
        answerLang: block.backLang,
      }
    : {
        prompt: item.back,
        answer: item.front,
        promptLang: block.backLang,
        answerLang: block.frontLang,
      };
}
