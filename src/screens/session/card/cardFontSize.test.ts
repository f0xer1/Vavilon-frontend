import { describe, expect, it } from 'vitest';
import { cardFontSize } from './cardFontSize';

describe('cardFontSize', () => {
  it('steps down the Mantine heading scale as the text grows', () => {
    expect(cardFontSize('pies')).toBe('h2');
    expect(cardFontSize('x'.repeat(40))).toBe('h2');
    expect(cardFontSize('x'.repeat(41))).toBe('h3');
    expect(cardFontSize('x'.repeat(120))).toBe('h3');
    expect(cardFontSize('x'.repeat(121))).toBe('h4');
  });
});
