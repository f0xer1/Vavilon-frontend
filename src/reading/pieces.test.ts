import { describe, expect, it } from 'vitest';
import { contextAt, piecesOf } from './pieces';

describe('piecesOf', () => {
  it('keeps a short sentence whole', () => {
    expect(piecesOf('Krótkie zdanie.')).toEqual([{ text: 'Krótkie zdanie.', start: 0 }]);
  });

  it('splits a long sentence after clause punctuation, covering it exactly', () => {
    const sentence = `${'Ala ma kota, '.repeat(10)}a kot ma Alę; ${'pies szczeka głośno, '.repeat(8)}koniec.`;
    const pieces = piecesOf(sentence, 120);
    expect(pieces.map((piece) => piece.text).join('')).toBe(sentence);
    for (const piece of pieces) {
      expect(piece.text.length).toBeLessThanOrEqual(120);
      expect(sentence.slice(piece.start, piece.start + piece.text.length)).toBe(piece.text);
      expect(piece.text).not.toMatch(/^\s/);
    }
  });

  it('falls back to spaces, then to a hard cut', () => {
    expect(piecesOf('aaaa bbbb cccc', 8).map((piece) => piece.text)).toEqual([
      'aaaa ',
      'bbbb ',
      'cccc',
    ]);
    expect(piecesOf('abcdefghij', 4).map((piece) => piece.text)).toEqual(['abcd', 'efgh', 'ij']);
  });

  it('gives a word as much of its sentence as fits around it', () => {
    expect(contextAt('aaaa bbbb cccc', 6, 8)).toEqual({ text: 'bbbb ', start: 5 });
    expect(contextAt('aaaa bbbb cccc dd', 15, 9)).toEqual({ text: 'cccc dd', start: 10 });
    expect(contextAt('aa bb cc, dd ee ff gg hh', 22, 16)).toEqual({
      text: 'dd ee ff gg hh',
      start: 10,
    });
    expect(contextAt('xx yy zz, aa bb', 13, 12)).toEqual({ text: 'yy zz, aa bb', start: 3 });
    expect(contextAt('aaaa bbbb cccc', 6, 10)).toEqual({ text: 'bbbb cccc', start: 5 });
    const sentence = `${'słowo, '.repeat(100)}koniec.`;
    const context = contextAt(sentence, sentence.length - 3);
    expect(context.text.length).toBeLessThanOrEqual(600);
    expect(context.text.length).toBeGreaterThan(500);
    expect(context.text.endsWith('koniec.')).toBe(true);
    expect(sentence.slice(context.start, context.start + context.text.length)).toBe(context.text);
  });
});
