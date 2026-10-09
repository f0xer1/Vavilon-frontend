import { describe, expect, it } from 'vitest';
import { cardFontSize } from './cardFontSize';

describe('cardFontSize', () => {
  it('shrinks the font as the text grows', () => {
    expect(cardFontSize('pies')).toBe(28);
    expect(cardFontSize('x'.repeat(40))).toBe(28);
    expect(cardFontSize('x'.repeat(41))).toBe(22);
    expect(cardFontSize('x'.repeat(120))).toBe(22);
    expect(cardFontSize('x'.repeat(121))).toBe(18);
  });
});
