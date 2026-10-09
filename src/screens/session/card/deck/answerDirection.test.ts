import { describe, expect, it } from 'vitest';
import { directionOf, isKnown, signOf } from './answerDirection';

describe('answer directions', () => {
  it('maps right to known and left to missed', () => {
    expect(isKnown('right')).toBe(true);
    expect(isKnown('left')).toBe(false);
    expect(directionOf(true)).toBe('right');
    expect(directionOf(false)).toBe('left');
    expect(signOf('right')).toBe(1);
    expect(signOf('left')).toBe(-1);
  });
});
