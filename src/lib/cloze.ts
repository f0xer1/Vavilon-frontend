export const CLOZE_PATTERN = /\{\{([^{}]+?)\}\}/g;

export function hasCloze(text: string): boolean {
  return new RegExp(CLOZE_PATTERN.source).test(text);
}

const MARKDOWN_CODE = /```[\s\S]*?```|`[^`\n]*`/g;

export function countCloze(text: string): number {
  return text.replace(MARKDOWN_CODE, '').match(CLOZE_PATTERN)?.length ?? 0;
}

export function stripCloze(text: string): string {
  return text.replace(CLOZE_PATTERN, '$1');
}

const MARKDOWN_LINE_PREFIX = /^\s{0,3}(#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+)/gm;
const MARKDOWN_EMPHASIS = /(\*\*|__|\*|_|`|~~)(\S(?:[\s\S]*?\S)?)\1/g;

export function plainPreview(markdown: string): string {
  return stripCloze(markdown)
    .replace(MARKDOWN_LINE_PREFIX, '')
    .replace(MARKDOWN_EMPHASIS, '$2')
    .replace(/\s+/g, ' ')
    .trim();
}
