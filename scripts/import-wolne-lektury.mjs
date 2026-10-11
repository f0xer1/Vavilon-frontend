import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const API_URL = 'https://wolnelektury.pl/api/books/';
const CATALOG_URL = 'https://wolnelektury.pl/katalog/lektura/';
const BOOKS_DIR = 'src/reading/books';
const CONFIG_FILE = 'scripts/wolne-lektury-books.json';

const PART_BREAK = /\n(?:[ \t]*\n){3,}/;
const BLOCK_BREAK = /\n[ \t]*\n/;
const HEADING_WORD = /^(rozdział|księga|część|tom|epilog|prolog|zakończenie)(?=\s|$)/iu;
const ROMAN = /^[IVXLC]+\.?$/;
const NUMBERED = /^\d+\.(\s|$)/;
const SEPARATOR = /^[\s*·•—–-]+$/;
const MAX_HEADING_LENGTH = 90;

const POLISH_ASCII = { ą: 'a', ć: 'c', ę: 'e', ł: 'l', ń: 'n', ó: 'o', ś: 's', ź: 'z', ż: 'z' };

function slugOf(text) {
  return text
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (letter) => POLISH_ASCII[letter])
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/, '');
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.json();
}

async function fetchText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.text();
}

async function fetchWork(slug) {
  const meta = await fetchJson(`${API_URL}${slug}/`);
  const text = await fetchText(meta.txt);
  const work = {
    slug,
    title: meta.title,
    author: meta.authors.map((author) => author.name).join(', '),
  };
  return { ...work, body: bodyOf(text, work) };
}

const startsAlike = (a, b) => a.startsWith(b) || b.startsWith(a);

function headerChecks(work) {
  return [
    (block) => work.author.split(', ').some((name) => block.startsWith(name)),
    (block) => startsAlike(work.title.toLowerCase(), block.split('\n')[0].trim().toLowerCase()),
    (block) => block.startsWith('ISBN'),
  ];
}

function bodyOf(text, work) {
  const [body = ''] = text.replaceAll('\r\n', '\n').split('\n-----\n');
  let rest = body.trimStart();
  for (const isHeader of headerChecks(work)) {
    const end = rest.search(BLOCK_BREAK);
    const first = (end >= 0 ? rest.slice(0, end) : rest).trim();
    if (isHeader(first)) rest = (end >= 0 ? rest.slice(end) : '').trimStart();
  }
  return rest;
}

const cleanLine = (line) =>
  line
    .replaceAll('[', '(')
    .replaceAll(']', ')')
    .replace(/[*_`<>|#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

function blocksOf(text) {
  return text
    .split(BLOCK_BREAK)
    .map((block) => block.split('\n').map(cleanLine).filter(Boolean))
    .filter((lines) => lines.length > 0 && !lines.every((line) => SEPARATOR.test(line)));
}

function looksLikeHeading(lines) {
  const text = lines.join(' ');
  if (text.length > MAX_HEADING_LENGTH || /^[—–-]/.test(text)) return false;
  if (HEADING_WORD.test(text) || ROMAN.test(text) || NUMBERED.test(text)) return true;
  return lines.length <= 2 && !/[.!?…:;,—–-]$/.test(text);
}

function titleCase(text) {
  if (text !== text.toUpperCase()) return text;
  return text
    .toLowerCase()
    .split(' ')
    .map((word, index) =>
      ROMAN.test(word.toUpperCase())
        ? word.toUpperCase()
        : index === 0
          ? word.charAt(0).toUpperCase() + word.slice(1)
          : word,
    )
    .join(' ');
}

function chaptersOfPart(part, fallbackTitle) {
  const blocks = blocksOf(part);
  const headings = [];
  while (headings.length < 2 && blocks.length > 0 && looksLikeHeading(blocks[0])) {
    headings.push(titleCase(blocks.shift().join(' ')));
  }
  return { title: headings.join('. ') || fallbackTitle, blocks };
}

const isExplicitHeading = (lines) => {
  const text = lines.join(' ');
  return (
    text.length <= MAX_HEADING_LENGTH &&
    (HEADING_WORD.test(text) || ROMAN.test(text) || NUMBERED.test(text))
  );
};

const isShoutedLine = (lines) => {
  const text = lines.join(' ');
  const letters = text.replace(/[^\p{L}]/gu, '');
  return lines.length === 1 && letters.length > 8 && letters === letters.toUpperCase();
};

function splitByHeadings(work) {
  const chapters = [];
  for (const block of blocksOf(work.body)) {
    const current = chapters.at(-1);
    if (isExplicitHeading(block)) {
      chapters.push({ title: titleCase(block.join(' ')), blocks: [] });
    } else if (current && current.blocks.length === 0 && looksLikeHeading(block)) {
      current.title = `${current.title}. ${titleCase(block.join(' '))}`;
    } else if (current && isShoutedLine(block)) {
      current.blocks.push([`## ${titleCase(block.join(' '))}`]);
    } else if (current) {
      current.blocks.push(block);
    } else {
      chapters.push({ title: work.title, blocks: [block] });
    }
  }
  return chapters.filter((chapter) => chapter.blocks.length > 0);
}

function splitIntoChapters(work, split, verse) {
  if (split === 'headings') return splitByHeadings(work);
  if (split === 'whole') {
    const blocks = blocksOf(work.body);
    return [{ title: work.title, blocks }];
  }
  const chapters = [];
  let pendingHeading = null;
  for (const part of work.body.split(PART_BREAK)) {
    const chapter = chaptersOfPart(part, `Rozdział ${chapters.length + 1}`);
    if (chapter.blocks.length === 0) {
      pendingHeading = chapter.title;
      continue;
    }
    if (pendingHeading) chapter.blocks.unshift([`## ${pendingHeading}`]);
    pendingHeading = null;
    chapters.push(chapter);
  }
  return chapters.map((chapter) => ({ ...chapter, verse }));
}

function chapterMarkdown(chapter, verse) {
  const blocks = chapter.blocks.map((lines) => lines.join(verse ? '\n' : ' '));
  return `# ${chapter.title}\n\n${blocks.join('\n\n')}\n`;
}

async function importBook(book) {
  const works = [];
  for (const slug of book.works) works.push(await fetchWork(slug));
  const chapters = works.flatMap((work) => splitIntoChapters(work, book.split, book.verse));
  const width = chapters.length >= 100 ? 3 : 2;
  const folder = join(BOOKS_DIR, book.id);
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });
  const meta = {
    title: book.title,
    lang: 'pl-PL',
    level: book.level,
    order: book.order,
    kind: 'original',
    description: book.description,
    author: book.author,
    ...(book.year ? { year: book.year } : {}),
    ...(book.verse ? { verse: true } : {}),
    works: works.map((work) => ({
      title: work.title,
      author: work.author,
      url: `${CATALOG_URL}${work.slug}/`,
    })),
  };
  await writeFile(join(folder, 'book.json'), `${JSON.stringify(meta, null, 2)}\n`);
  for (const [index, chapter] of chapters.entries()) {
    const number = String(index + 1).padStart(width, '0');
    const file = `${number}-${slugOf(chapter.title) || 'rozdzial'}.md`;
    await writeFile(join(folder, file), chapterMarkdown(chapter, book.verse === true));
  }
  console.log(`${book.id}: ${chapters.length} chapters from ${works.length} works`);
}

const wanted = new Set(process.argv.slice(2));
const books = JSON.parse(await readFile(CONFIG_FILE, 'utf8'));
for (const book of books) {
  if (wanted.size === 0 || wanted.has(book.id)) await importBook(book);
}
