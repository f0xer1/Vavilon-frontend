import { describe, expect, it } from 'vitest';
import {
  chapterLabel,
  parseChapter,
  readingMinutes,
  wordCount,
  wordsBeforeBlocks,
} from './chapter';

describe('parseChapter', () => {
  it('reads the title, headings and paragraphs', () => {
    const chapter = parseChapter(
      '01-smok',
      '# Smok Wawelski\n\nDawno temu\nw Krakowie.\n\n## Szewc\n\nSkuba miał pomysł.\n',
    );
    expect(chapter).toEqual({
      id: '01-smok',
      title: 'Smok Wawelski',
      blocks: [
        { kind: 'paragraph', text: 'Dawno temu w Krakowie.' },
        { kind: 'heading', text: 'Szewc' },
        { kind: 'paragraph', text: 'Skuba miał pomysł.' },
      ],
    });
  });

  it('keeps line breaks of verse', () => {
    const chapter = parseChapter(
      'rzepka',
      '# Rzepka\n\nZasadził dziadek rzepkę w ogrodzie,\nChodził te rzepkę oglądać co dzień.',
      {
        verse: true,
      },
    );
    expect(chapter.blocks).toEqual([
      {
        kind: 'paragraph',
        text: 'Zasadził dziadek rzepkę w ogrodzie,\nChodził te rzepkę oglądać co dzień.',
      },
    ]);
  });

  it('estimates reading time in whole minutes, at least one', () => {
    expect(readingMinutes(wordCount(parseChapter('a', '# A\n\nKrótko.')))).toBe(1);
    expect(readingMinutes(wordCount(parseChapter('b', `# B\n\n${'słowo '.repeat(600)}`)))).toBe(5);
  });

  it('numbers chapters whose titles carry no number of their own', () => {
    expect(chapterLabel('Smok Wawelski', 1)).toBe('2. Smok Wawelski');
    expect(chapterLabel('7. Umarli piszą listy', 6)).toBe('7. Umarli piszą listy');
    expect(chapterLabel('Rozdział XII', 11)).toBe('Rozdział XII');
    expect(chapterLabel('Księga pierwsza. Gospodarstwo', 0)).toBe('Księga pierwsza. Gospodarstwo');
  });

  it('counts the words before every block', () => {
    const chapter = parseChapter('a', '# A\n\nJeden dwa.\n\n## Tytuł\n\nTrzy cztery pięć.');
    expect(wordsBeforeBlocks(chapter)).toEqual([0, 2, 3]);
  });
});
