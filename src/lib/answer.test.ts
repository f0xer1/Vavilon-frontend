import { describe, expect, it } from 'vitest';
import { answerHint, isCorrectAnswer, maxHintLetters, normalizeAnswer } from './answer';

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
    expect(isCorrectAnswer('dog', 'hound, dog')).toBe(true);
    expect(isCorrectAnswer('hound', 'hound; dog')).toBe(true);
    expect(isCorrectAnswer('dog', 'hound / dog')).toBe(true);
    expect(isCorrectAnswer('hound, dog', 'hound, dog')).toBe(true);
  });

  it('accepts answers with or without parenthesized parts', () => {
    expect(isCorrectAnswer('bać', '(się) bać')).toBe(true);
    expect(isCorrectAnswer('(się) bać', '(się) bać')).toBe(true);
  });
});

describe('hints', () => {
  it('reveals the first letters of the first variant', () => {
    expect(answerHint('zdecydowanie', 1)).toBe('z');
    expect(answerHint('zdecydowanie', 3)).toBe('zde');
    expect(answerHint('hound, dog', 2)).toBe('ho');
    expect(answerHint('źródło', 2)).toBe('źr');
  });

  it('never gives away more than half of the word', () => {
    expect(maxHintLetters('zdecydowanie')).toBe(6);
    expect(maxHintLetters('a')).toBe(1);
    expect(maxHintLetters('ok, fine')).toBe(1);
  });
});
