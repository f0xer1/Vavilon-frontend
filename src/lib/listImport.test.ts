import { describe, expect, it } from 'vitest';
import { parseList } from './listImport';

const pairs = (text: string) => parseList(text).rows.map(({ front, back }) => ({ front, back }));

describe('parseList', () => {
  it('supports dashes, tabs and semicolons', () => {
    const { skipped } = parseList('pies — dog');
    expect(skipped).toEqual([]);
    expect(
      pairs(
        ['pies — dog', 'kot – cat', 'dom - house', 'woda\twater', 'chleb;bread', ''].join('\n'),
      ),
    ).toEqual([
      { front: 'pies', back: 'dog' },
      { front: 'kot', back: 'cat' },
      { front: 'dom', back: 'house' },
      { front: 'woda', back: 'water' },
      { front: 'chleb', back: 'bread' },
    ]);
  });

  it('remembers line numbers', () => {
    expect(parseList('\npies — dog').rows).toEqual([{ line: 2, front: 'pies', back: 'dog' }]);
  });

  it('splits only at the first separator', () => {
    expect(pairs('mieć - to have - to own')).toEqual([{ front: 'mieć', back: 'to have - to own' }]);
  });

  it('parses CSV with quotes', () => {
    expect(pairs('"Tak, proszę",Yes, please\n"a ""b""",c')).toEqual([
      { front: 'Tak, proszę', back: 'Yes, please' },
      { front: 'a "b"', back: 'c' },
    ]);
  });

  it('keeps hyphenated words intact', () => {
    expect(pairs('e-mail - email')).toEqual([{ front: 'e-mail', back: 'email' }]);
  });

  it('reports lines it cannot parse', () => {
    expect(parseList('just a word\r\npies - ').skipped).toEqual([
      { line: 1, text: 'just a word' },
      { line: 2, text: 'pies -' },
    ]);
  });
});
