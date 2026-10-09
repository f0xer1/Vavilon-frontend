import { describe, expect, it } from 'vitest';
import { isCorrectAnswer, normalizeAnswer } from './answer';

describe('normalizeAnswer', () => {
  it('ignores case, extra spaces and trailing punctuation', () => {
    expect(normalizeAnswer('  Dzień   Dobry!  ')).toBe('dzień dobry');
    expect(normalizeAnswer('Tak...')).toBe('tak');
  });

  it('keeps diacritics', () => {
    expect(normalizeAnswer('Źródło')).toBe('źródło');
  });

  it('normalizes unicode composition', () => {
    expect(normalizeAnswer('ź')).toBe(normalizeAnswer('ź'));
  });
});

describe('isCorrectAnswer', () => {
  it('accepts the exact answer', () => {
    expect(isCorrectAnswer('pies', 'pies')).toBe(true);
    expect(isCorrectAnswer('Pies.', 'pies')).toBe(true);
  });

  it('rejects wrong or empty answers', () => {
    expect(isCorrectAnswer('kot', 'pies')).toBe(false);
    expect(isCorrectAnswer('   ', 'pies')).toBe(false);
  });

  it('is strict about diacritics', () => {
    expect(isCorrectAnswer('zrodlo', 'źródło')).toBe(false);
  });

  it('accepts any of the listed variants', () => {
    expect(isCorrectAnswer('собака', 'пес, собака')).toBe(true);
    expect(isCorrectAnswer('пес', 'пес; собака')).toBe(true);
    expect(isCorrectAnswer('собака', 'пес / собака')).toBe(true);
    expect(isCorrectAnswer('пес, собака', 'пес, собака')).toBe(true);
  });

  it('accepts answers with or without parenthesized parts', () => {
    expect(isCorrectAnswer('bać', '(się) bać')).toBe(true);
    expect(isCorrectAnswer('(się) bać', '(się) bać')).toBe(true);
  });
});
