export type ChapterBlock = { kind: 'heading' | 'paragraph'; text: string };

export interface Chapter {
  id: string;
  title: string;
  blocks: ChapterBlock[];
}

const TITLE_PREFIX = '# ';
const HEADING_PREFIX = '## ';

function toBlock(chunk: string, verse: boolean): ChapterBlock {
  const text = chunk
    .split('\n')
    .map((line) => line.trim())
    .join(verse ? '\n' : ' ');
  return text.startsWith(HEADING_PREFIX)
    ? { kind: 'heading', text: text.slice(HEADING_PREFIX.length).trim() }
    : { kind: 'paragraph', text };
}

export function parseChapter(id: string, markdown: string, { verse = false } = {}): Chapter {
  const chunks = markdown
    .replaceAll('\r\n', '\n')
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);
  const [first = '', ...rest] = chunks;
  const hasTitle = first.startsWith(TITLE_PREFIX);
  return {
    id,
    title: hasTitle ? first.slice(TITLE_PREFIX.length).trim() : id,
    blocks: (hasTitle ? rest : chunks).map((chunk) => toBlock(chunk, verse)),
  };
}

const WORDS_PER_MINUTE = 120;

export function wordCount(chapter: Chapter): number {
  return chapter.blocks.reduce((total, block) => total + block.text.split(/\s+/).length, 0);
}

export function readingMinutes(words: number): number {
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
