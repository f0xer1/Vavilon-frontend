import { describe, expect, it } from 'vitest';
import { addDays, dayOf, daysBetween, isDay, relativeDay } from './day';

describe('dayOf', () => {
  it('returns the local calendar day', () => {
    expect(dayOf(new Date(2026, 9, 9, 13, 0), 4)).toBe('2026-10-09');
  });

  it('counts time before dayStartHour as the previous day', () => {
    expect(dayOf(new Date(2026, 9, 9, 0, 30), 4)).toBe('2026-10-08');
    expect(dayOf(new Date(2026, 9, 9, 3, 59), 4)).toBe('2026-10-08');
    expect(dayOf(new Date(2026, 9, 9, 4, 0), 4)).toBe('2026-10-09');
  });

  it('crosses month and year boundaries', () => {
    expect(dayOf(new Date(2026, 0, 1, 1, 0), 4)).toBe('2025-12-31');
  });

  it('uses midnight when dayStartHour is 0', () => {
    expect(dayOf(new Date(2026, 9, 9, 0, 1), 0)).toBe('2026-10-09');
  });
});

describe('addDays / daysBetween', () => {
  it('adds days across months, years and leap days', () => {
    expect(addDays('2026-10-30', 3)).toBe('2026-11-02');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('is not affected by DST changes', () => {
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
    expect(daysBetween('2026-10-24', '2026-10-26')).toBe(2);
  });

  it('computes signed differences', () => {
    expect(daysBetween('2026-10-09', '2026-10-12')).toBe(3);
    expect(daysBetween('2026-10-12', '2026-10-09')).toBe(-3);
    expect(daysBetween('2026-10-09', '2026-10-09')).toBe(0);
  });
});

describe('isDay', () => {
  it('validates the format', () => {
    expect(isDay('2026-10-09')).toBe(true);
    expect(isDay('2026-1-9')).toBe(false);
    expect(isDay(null)).toBe(false);
  });
});

describe('relativeDay', () => {
  it('describes nearby days', () => {
    expect(relativeDay('2026-10-09', '2026-10-09')).toBe('today');
    expect(relativeDay('2026-10-10', '2026-10-09')).toBe('tomorrow');
    expect(relativeDay('2026-10-08', '2026-10-09')).toBe('yesterday');
    expect(relativeDay('2026-10-14', '2026-10-09')).toBe('in 5 days');
    expect(relativeDay('2026-10-06', '2026-10-09')).toBe('3 days ago');
  });
});
