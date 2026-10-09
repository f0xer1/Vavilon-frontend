import { describe, expect, it } from 'vitest';
import { formatIntervals, parseIntervals } from './intervals';

describe('parseIntervals', () => {
  it('accepts increasing positive integers with any separator', () => {
    expect(parseIntervals('1, 3 7;14')).toEqual([1, 3, 7, 14]);
  });

  it('rejects empty, non-integer, non-positive or non-increasing lists', () => {
    expect(parseIntervals('')).toBeNull();
    expect(parseIntervals('1, 2.5')).toBeNull();
    expect(parseIntervals('0, 3')).toBeNull();
    expect(parseIntervals('3, 3')).toBeNull();
    expect(parseIntervals('a, 3')).toBeNull();
  });

  it('round-trips with formatIntervals', () => {
    expect(parseIntervals(formatIntervals([1, 3, 7, 14]))).toEqual([1, 3, 7, 14]);
  });
});
