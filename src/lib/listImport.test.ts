import { describe, expect, it } from 'vitest';
import { parseList } from './listImport';

const pairs = (text: string) => parseList(text).rows.map(({ front, back }) => ({ front, back }));

describe('parseList', () => {
  it('supports dashes, tabs and semicolons', () => {
    const { skipped } = parseList('pies — пес');
    expect(skipped).toEqual([]);
    expect(
      pairs(['pies — пес', 'kot – кіт', 'dom - дім', 'woda\tвода', 'chleb;хліб', ''].join('\n')),
    ).toEqual([
      { front: 'pies', back: 'пес' },
      { front: 'kot', back: 'кіт' },
      { front: 'dom', back: 'дім' },
      { front: 'woda', back: 'вода' },
      { front: 'chleb', back: 'хліб' },
    ]);
  });

  it('remembers line numbers', () => {
    expect(parseList('\npies — пес').rows).toEqual([{ line: 2, front: 'pies', back: 'пес' }]);
  });

  it('splits only at the first separator', () => {
    expect(pairs('mieć - мати - to have')).toEqual([{ front: 'mieć', back: 'мати - to have' }]);
  });

  it('parses CSV with quotes', () => {
    expect(pairs('"Tak, proszę",Так, будь ласка\n"a ""b""",в')).toEqual([
      { front: 'Tak, proszę', back: 'Так, будь ласка' },
      { front: 'a "b"', back: 'в' },
    ]);
  });

  it('keeps hyphenated words intact', () => {
    expect(pairs('e-mail - імейл')).toEqual([{ front: 'e-mail', back: 'імейл' }]);
  });

  it('reports lines it cannot parse', () => {
    expect(parseList('просто слово\r\npies - ').skipped).toEqual([
      { line: 1, text: 'просто слово' },
      { line: 2, text: 'pies -' },
    ]);
  });
});
