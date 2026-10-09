const TRAILING_PUNCTUATION = /[.!?…,;:]+$/u;
const VARIANT_SEPARATOR = /[,;/]/;
const PARENTHESIZED = /\([^)]*\)/g;

export function normalizeAnswer(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .replace(TRAILING_PUNCTUATION, '')
    .trim();
}

export function acceptedAnswers(expected: string): string[] {
  const accepted = new Set<string>();
  const accept = (text: string) => {
    for (const variant of [text, text.replace(PARENTHESIZED, ' ')]) {
      const normalized = normalizeAnswer(variant);
      if (normalized) accepted.add(normalized);
    }
  };
  accept(expected);
  for (const part of expected.split(VARIANT_SEPARATOR)) accept(part);
  return [...accepted];
}

export function isCorrectAnswer(input: string, expected: string): boolean {
  const normalized = normalizeAnswer(input);
  return normalized !== '' && acceptedAnswers(expected).includes(normalized);
}

function firstVariant(expected: string): string {
  return expected.split(VARIANT_SEPARATOR)[0]?.trim() || expected.trim();
}

export function maxHintLetters(expected: string): number {
  return Math.max(1, Math.floor([...firstVariant(expected)].length / 2));
}

export function answerHint(expected: string, letters: number): string {
  return [...firstVariant(expected)].slice(0, letters).join('');
}
