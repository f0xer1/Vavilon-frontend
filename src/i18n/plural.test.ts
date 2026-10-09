import { describe, expect, it } from 'vitest';
import { countOf } from './plural';

const ukCards = { one: 'картка', few: 'картки', many: 'карток', other: 'картки' };
const plCards = { one: 'fiszka', few: 'fiszki', many: 'fiszek', other: 'fiszki' };

describe('countOf', () => {
  it('uses English singular only for one', () => {
    expect(countOf('en', 1, { one: 'card', other: 'cards' })).toBe('1 card');
    expect(countOf('en', 0, { one: 'card', other: 'cards' })).toBe('0 cards');
  });

  it('follows Ukrainian plural rules', () => {
    expect([1, 2, 5, 11, 21, 22, 25].map((n) => countOf('uk', n, ukCards))).toEqual([
      '1 картка',
      '2 картки',
      '5 карток',
      '11 карток',
      '21 картка',
      '22 картки',
      '25 карток',
    ]);
  });

  it('follows Polish plural rules', () => {
    expect([1, 2, 5, 12, 21, 22].map((n) => countOf('pl', n, plCards))).toEqual([
      '1 fiszka',
      '2 fiszki',
      '5 fiszek',
      '12 fiszek',
      '21 fiszek',
      '22 fiszki',
    ]);
  });
});
