import { describe, expect, it } from 'vitest';
import { cardFontSize } from './cardFontSize';

describe('cardFontSize', () => {
  it('steps down the Mantine heading scale as the text grows', () => {
    expect(cardFontSize('pies')).toBe('h1');
    expect(cardFontSize('x'.repeat(24))).toBe('h1');
    expect(cardFontSize('x'.repeat(25))).toBe('h2');
    expect(cardFontSize('x'.repeat(60))).toBe('h2');
    expect(cardFontSize('x'.repeat(61))).toBe('h3');
    expect(cardFontSize('x'.repeat(140))).toBe('h3');
    expect(cardFontSize('x'.repeat(141))).toBe('h4');
  });
});
