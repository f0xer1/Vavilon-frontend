import { describe, expect, it } from 'vitest';
import { chunksOf, sentencesOf, tokensOf } from './segment';

describe('segment', () => {
  it('splits a paragraph into sentences that add up to the paragraph', () => {
    const paragraph = 'Smok mieszkał pod Wawelem. Ludzie bali się go! Co zrobił Skuba?';
    const sentences = sentencesOf(paragraph, 'pl-PL');
    expect(sentences.map((sentence) => sentence.text.trim())).toEqual([
      'Smok mieszkał pod Wawelem.',
      'Ludzie bali się go!',
      'Co zrobił Skuba?',
    ]);
    expect(sentences.map((sentence) => sentence.text).join('')).toBe(paragraph);
  });

  it('treats line breaks of verse as spaces when finding sentences', () => {
    const sentences = sentencesOf(
      'Stoi na stacji lokomotywa,\nCiężka, ogromna i pot z niej spływa.',
      'pl-PL',
    );
    expect(sentences).toHaveLength(1);
    expect(sentences[0]?.text).toContain('\n');
  });

  it('marks words with their offset in the sentence', () => {
    const tokens = tokensOf('Król Krak, „dobry władca”.', 'pl-PL');
    const words = tokens.filter((token) => token.isWord);
    expect(words.map((token) => token.text)).toEqual(['Król', 'Krak', 'dobry', 'władca']);
    for (const token of tokens) {
      expect('Król Krak, „dobry władca”.'.slice(token.start, token.start + token.text.length)).toBe(
        token.text,
      );
    }
  });

  it('keeps hyphenated words together', () => {
    const words = tokensOf('Flaga jest biało-czerwona.', 'pl-PL').filter((token) => token.isWord);
    expect(words.map((token) => token.text)).toEqual(['Flaga', 'jest', 'biało-czerwona']);
  });

  it('keeps punctuation with the word next to it so it never starts a line', () => {
    const chunks = chunksOf(tokensOf('Byli silni, „mądrzy” – i dobrzy.', 'pl-PL'));
    expect(chunks.map((chunk) => chunk.map((token) => token.text).join('|'))).toEqual([
      'Byli',
      ' ',
      'silni|,',
      ' ',
      '„|mądrzy|”',
      ' ',
      '–',
      ' ',
      'i',
      ' ',
      'dobrzy|.',
    ]);
  });

  it('does not join words around a spaced dash', () => {
    const words = tokensOf('Tak – powiedział.', 'pl-PL').filter((token) => token.isWord);
    expect(words.map((token) => token.text)).toEqual(['Tak', 'powiedział']);
  });
});
