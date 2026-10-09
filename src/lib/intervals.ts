export function parseIntervals(text: string): number[] | null {
  const intervals = text
    .split(/[\s,;]+/)
    .filter(Boolean)
    .map(Number);
  const allPositiveIntegers = intervals.every((days) => Number.isInteger(days) && days > 0);
  const strictlyIncreasing = intervals.every(
    (days, index) => index === 0 || days > (intervals[index - 1] ?? 0),
  );
  return intervals.length > 0 && allPositiveIntegers && strictlyIncreasing ? intervals : null;
}

export function formatIntervals(intervals: number[]): string {
  return intervals.join(', ');
}
