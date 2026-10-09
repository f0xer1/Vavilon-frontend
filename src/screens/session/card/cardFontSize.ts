export type CardFontSize = 'h2' | 'h3' | 'h4';

const SIZES: { maxLength: number; fontSize: CardFontSize }[] = [
  { maxLength: 40, fontSize: 'h2' },
  { maxLength: 120, fontSize: 'h3' },
];

const SMALLEST_FONT_SIZE: CardFontSize = 'h4';

export function cardFontSize(text: string): CardFontSize {
  return SIZES.find(({ maxLength }) => text.length <= maxLength)?.fontSize ?? SMALLEST_FONT_SIZE;
}
