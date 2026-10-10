import type { Block, Item } from '../../../db/types';
import type { Side } from '../../../lib/session';

export interface CardFaces {
  prompt: string;
  answer: string;
  promptLang: string;
  answerLang: string;
  production: boolean;
}

export function cardFaces(item: Item, block: Block, side: Side): CardFaces {
  return side === 'forward'
    ? {
        prompt: item.front,
        answer: item.back,
        promptLang: block.frontLang,
        answerLang: block.backLang,
        production: false,
      }
    : {
        prompt: item.back,
        answer: item.front,
        promptLang: block.backLang,
        answerLang: block.frontLang,
        production: true,
      };
}
