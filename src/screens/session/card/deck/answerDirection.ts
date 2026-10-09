export type AnswerDirection = 'left' | 'right';

export const isKnown = (direction: AnswerDirection) => direction === 'right';

export const directionOf = (known: boolean): AnswerDirection => (known ? 'right' : 'left');

export const signOf = (direction: AnswerDirection) => (direction === 'right' ? 1 : -1);
