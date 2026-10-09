import { type Day, daysBetween } from '../lib/day';
import { UI_LOCALES, type UiLanguage } from './languages';

const RELATIVE_DAY_LIMIT = 14;

export interface Formatters {
  day(day: Day): string;
  weekday(day: Day): string;
  month(day: Day): string;
  dayWithYear(day: Day): string;
  relativeDay(day: Day, today: Day): string;
  dateTime(moment: number): string;
  languageName(code: string): string;
}

const asUtcDate = (day: Day) => new Date(`${day}T00:00:00Z`);

function capitalize(text: string, locale: string): string {
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}

export function createFormatters(language: UiLanguage): Formatters {
  const locale = UI_LOCALES[language];
  const shortDate = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const month = new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' });
  const dateWithYear = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const dateTime = new Intl.DateTimeFormat(locale, { dateStyle: 'short', timeStyle: 'short' });
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const languageNames = new Intl.DisplayNames([locale], { type: 'language' });

  const formatDay = (day: Day) => shortDate.format(asUtcDate(day));

  return {
    day: formatDay,
    weekday: (day) => weekday.format(asUtcDate(day)),
    month: (day) => month.format(asUtcDate(day)),
    dayWithYear: (day) => dateWithYear.format(asUtcDate(day)),
    relativeDay(day, today) {
      const offset = daysBetween(today, day);
      return Math.abs(offset) <= RELATIVE_DAY_LIMIT
        ? relative.format(offset, 'day')
        : formatDay(day);
    },
    dateTime: (moment) => dateTime.format(moment),
    languageName(code) {
      const name = languageNames.of(code.split('-')[0] ?? code);
      return name ? capitalize(name, locale) : code;
    },
  };
}
