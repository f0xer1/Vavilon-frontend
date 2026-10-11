import { describe, expect, it } from 'vitest';
import { parseChapter, readingMinutes, wordCount } from './chapter';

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
});
