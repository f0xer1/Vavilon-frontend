export const MAX_LOOKUP_LENGTH = 600;

export interface Piece {
  text: string;
  start: number;
}

const CLAUSE_BREAK = /[,;:)—–]\s+/g;
const WORD_BREAK = /\s+/g;

function lastBreakWithin(text: string, from: number, to: number, pattern: RegExp): number | null {
  let best: number | null = null;
  for (const match of text.slice(from, to).matchAll(pattern)) {
    const end = from + match.index + match[0].length;
    if (end < to) best = end;
  }
  return best;
}

export function piecesOf(sentence: string, max = MAX_LOOKUP_LENGTH): Piece[] {
  const pieces: Piece[] = [];
  let start = 0;
  while (sentence.length - start > max) {
    const limit = start + max;
    const end =
      lastBreakWithin(sentence, start, limit, CLAUSE_BREAK) ??
      lastBreakWithin(sentence, start, limit, WORD_BREAK) ??
      limit;
    pieces.push({ text: sentence.slice(start, end), start });
    start = end;
  }
  pieces.push({ text: sentence.slice(start), start });
  return pieces;
}

function joined(pieces: Piece[]): Piece {
  return {
    text: pieces.map((piece) => piece.text).join(''),
    start: pieces[0]?.start ?? 0,
  };
}

export function contextAt(sentence: string, offset: number, max = MAX_LOOKUP_LENGTH): Piece {
  const pieces = piecesOf(sentence, max);
  const index = Math.max(
    0,
    pieces.findLastIndex((piece) => piece.start <= offset),
  );
  let from = index;
  let to = index + 1;
  const fits = (start: number, end: number) => joined(pieces.slice(start, end)).text.length <= max;
  while (from > 0 && fits(from - 1, to)) from -= 1;
  while (to < pieces.length && fits(from, to + 1)) to += 1;
  const context = joined(pieces.slice(from, to));
  const before = pieces[from - 1];
  return before ? withTailOf(before, context, max) : context;
}

function withTailOf(before: Piece, context: Piece, max: number): Piece {
  const room = max - context.text.length;
  if (room <= 0) return context;
  const text = before.text;
  let cut = Math.max(0, text.length - room);
  while (cut > 0 && cut < text.length && !/\s/.test(text.charAt(cut - 1))) cut += 1;
  const kept = text.slice(cut);
  if (kept.trim() === '') return context;
  return { text: kept + context.text, start: context.start - kept.length };
}
