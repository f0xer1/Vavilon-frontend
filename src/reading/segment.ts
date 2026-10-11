export interface Token {
  text: string;
  start: number;
  isWord: boolean;
}

export interface Sentence {
  text: string;
  start: number;
  tokens: Token[];
  chunks: Token[][];
}

const JOINERS = new Set(['-', '‐']);

function mergeHyphenatedWords(tokens: Token[]): Token[] {
  const merged: Token[] = [];
  for (const token of tokens) {
    const joiner = merged.at(-1);
    const word = merged.at(-2);
    const joinsWords = token.isWord && joiner && JOINERS.has(joiner.text) && word?.isWord;
    if (joinsWords && word && joiner) {
      merged.splice(-2, 2, {
        text: word.text + joiner.text + token.text,
        start: word.start,
        isWord: true,
      });
    } else {
      merged.push(token);
    }
  }
  return merged;
}

export function tokensOf(sentence: string, lang: string): Token[] {
  const segmenter = new Intl.Segmenter(lang, { granularity: 'word' });
  const tokens = [...segmenter.segment(sentence)].map((segment) => ({
    text: segment.segment,
    start: segment.index,
    isWord: segment.isWordLike === true,
  }));
  return mergeHyphenatedWords(tokens);
}

const isSpace = (token: Token) => token.text.trim() === '';

export function chunksOf(tokens: Token[]): Token[][] {
  const chunks: Token[][] = [];
  for (const token of tokens) {
    const last = chunks.at(-1);
    const joinsLast = last && !isSpace(token) && !last.some(isSpace);
    if (joinsLast) last.push(token);
    else chunks.push([token]);
  }
  return chunks;
}

export function sentencesOf(paragraph: string, lang: string): Sentence[] {
  const segmenter = new Intl.Segmenter(lang, { granularity: 'sentence' });
  const sentences = [...segmenter.segment(paragraph.replaceAll('\n', ' '))];
  return sentences.map(({ segment, index }) => {
    const text = paragraph.slice(index, index + segment.length);
    const tokens = tokensOf(text, lang);
    return { text, start: index, tokens, chunks: chunksOf(tokens) };
  });
}
