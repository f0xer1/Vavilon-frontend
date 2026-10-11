import { describe, expect, it } from 'vitest';
import { parseChapter, readingMinutes } from './chapter';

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

  it('estimates reading time in whole minutes, at least one', () => {
    expect(readingMinutes(parseChapter('a', '# A\n\nKrótko.'))).toBe(1);
    expect(readingMinutes(parseChapter('b', `# B\n\n${'słowo '.repeat(600)}`))).toBe(5);
  });
});
