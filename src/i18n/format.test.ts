import { describe, expect, it } from 'vitest';
import { createFormatters } from './format';

const today = '2026-10-10';

describe('relativeDay', () => {
  it('names nearby days in each language', () => {
    const en = createFormatters('en');
    expect(en.relativeDay('2026-10-10', today)).toBe('today');
    expect(en.relativeDay('2026-10-11', today)).toBe('tomorrow');
    expect(en.relativeDay('2026-10-09', today)).toBe('yesterday');
    expect(en.relativeDay('2026-10-15', today)).toBe('in 5 days');
    expect(en.relativeDay('2026-10-05', today)).toBe('5 days ago');

    expect(createFormatters('uk').relativeDay('2026-10-11', today)).toBe('завтра');
    expect(createFormatters('uk').relativeDay('2026-10-15', today)).toBe('через 5 днів');
    expect(createFormatters('pl').relativeDay('2026-10-11', today)).toBe('jutro');
    expect(createFormatters('pl').relativeDay('2026-10-15', today)).toBe('za 5 dni');
  });

  it('falls back to a date for distant days', () => {
    expect(createFormatters('en').relativeDay('2026-11-20', today)).toBe('20 Nov');
  });
});

describe('dates', () => {
  it('formats short dates and weekdays in UTC', () => {
    const en = createFormatters('en');
    expect(en.day('2026-10-10')).toBe('10 Oct');
    expect(en.weekday('2026-10-10')).toBe('Sat');
  });
});

describe('languageName', () => {
  it('names study languages in the interface language, capitalised', () => {
    expect(createFormatters('en').languageName('pl-PL')).toBe('Polish');
    expect(createFormatters('uk').languageName('pl-PL')).toBe('Польська');
    expect(createFormatters('pl').languageName('uk-UA')).toBe('Ukraiński');
  });
});
