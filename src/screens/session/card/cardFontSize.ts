const SIZES = [
  { maxLength: 40, fontSize: 28 },
  { maxLength: 120, fontSize: 22 },
];

const SMALLEST_FONT_SIZE = 18;

export function cardFontSize(text: string): number {
  return SIZES.find(({ maxLength }) => text.length <= maxLength)?.fontSize ?? SMALLEST_FONT_SIZE;
}
