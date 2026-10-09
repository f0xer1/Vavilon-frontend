import { UI_LOCALE } from './locale';

export type Day = string;

const DAY_MS = 86_400_000;
const DAY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const pad = (n: number) => String(n).padStart(2, '0');

function toUtcMs(day: Day): number {
  const match = DAY_PATTERN.exec(day);
  if (!match) throw new Error(`Invalid day: ${day}`);
  return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function fromUtcMs(ms: number): Day {
  const date = new Date(ms);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function isDay(value: unknown): value is Day {
  return typeof value === 'string' && DAY_PATTERN.test(value);
}

export function dayOf(moment: Date, dayStartHour: number): Day {
  const local = new Date(moment.getTime());
  const beforeDayStart = local.getHours() < dayStartHour;
  if (beforeDayStart) local.setDate(local.getDate() - 1);
  return `${local.getFullYear()}-${pad(local.getMonth() + 1)}-${pad(local.getDate())}`;
}

export function addDays(day: Day, days: number): Day {
  return fromUtcMs(toUtcMs(day) + days * DAY_MS);
}

export function daysBetween(from: Day, to: Day): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / DAY_MS);
}

const shortDateFormat = new Intl.DateTimeFormat(UI_LOCALE, {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

const weekdayFormat = new Intl.DateTimeFormat(UI_LOCALE, { weekday: 'short', timeZone: 'UTC' });

export function formatDay(day: Day): string {
  return shortDateFormat.format(new Date(toUtcMs(day)));
}

export function formatWeekday(day: Day): string {
  return weekdayFormat.format(new Date(toUtcMs(day)));
}

export function relativeDay(day: Day, today: Day): string {
  const offset = daysBetween(today, day);
  if (offset === 0) return 'today';
  if (offset === 1) return 'tomorrow';
  if (offset === -1) return 'yesterday';
  if (offset > 1 && offset <= 14) return `in ${offset} days`;
  if (offset < -1 && offset >= -14) return `${-offset} days ago`;
  return formatDay(day);
}
