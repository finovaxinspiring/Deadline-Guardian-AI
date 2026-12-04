import { describe, it, expect } from 'vitest';
import { extractDates, pickBestDate } from '@/utils/dateExtractor';

const NOW = new Date('2024-01-15T12:00:00.000Z');

describe('extractDates', () => {
  it('extracts a full month-name date: "December 15, 2024"', () => {
    const dates = extractDates('Application deadline: December 15, 2024', NOW);
    expect(dates).toHaveLength(1);
    expect(dates[0].getMonth()).toBe(11); // December = 11
    expect(dates[0].getDate()).toBe(15);
    expect(dates[0].getFullYear()).toBe(2024);
  });

  it('extracts abbreviated month: "Dec 15, 2024"', () => {
    const dates = extractDates('Due: Dec 15, 2024', NOW);
    expect(dates.length).toBeGreaterThan(0);
    const d = dates[0];
    expect(d.getMonth()).toBe(11);
    expect(d.getDate()).toBe(15);
  });

  it('extracts MM/DD/YYYY format: "12/15/2024"', () => {
    const dates = extractDates('Submit by 12/15/2024', NOW);
    expect(dates.length).toBeGreaterThan(0);
    const d = dates[0];
    expect(d.getMonth()).toBe(11);
    expect(d.getDate()).toBe(15);
  });

  it('extracts ISO format: "2024-12-15"', () => {
    const dates = extractDates('Deadline: 2024-12-15', NOW);
    expect(dates.length).toBeGreaterThan(0);
    expect(dates[0].getFullYear()).toBe(2024);
  });

  it('extracts DD-Mon-YYYY: "15-Dec-2024"', () => {
    const dates = extractDates('Due 15-Dec-2024', NOW);
    expect(dates.length).toBeGreaterThan(0);
    expect(dates[0].getMonth()).toBe(11);
    expect(dates[0].getDate()).toBe(15);
  });

  it('extracts relative "in 3 days"', () => {
    const dates = extractDates('Submit in 3 days', NOW);
    expect(dates).toHaveLength(1);
    const expected = new Date(NOW);
    expected.setDate(expected.getDate() + 3);
    expect(dates[0].getDate()).toBe(expected.getDate());
  });

  it('extracts relative "in 2 weeks"', () => {
    const dates = extractDates('Due in 2 weeks', NOW);
    expect(dates).toHaveLength(1);
    const expected = new Date(NOW);
    expected.setDate(expected.getDate() + 14);
    expect(dates[0].getDate()).toBe(expected.getDate());
  });

  it('extracts "next week"', () => {
    const dates = extractDates('Submit next week', NOW);
    expect(dates).toHaveLength(1);
  });

  it('extracts "tomorrow"', () => {
    const dates = extractDates('Due tomorrow', NOW);
    expect(dates).toHaveLength(1);
    const expected = new Date(NOW);
    expected.setDate(expected.getDate() + 1);
    expect(dates[0].getDate()).toBe(expected.getDate());
  });

  it('extracts "next Friday"', () => {
    const dates = extractDates('Submit by next Friday', NOW);
    expect(dates).toHaveLength(1);
    expect(dates[0].getDay()).toBe(5); // Friday
  });

  it('returns empty array for text with no dates', () => {
    const dates = extractDates('Hello world, no dates here!', NOW);
    expect(dates).toHaveLength(0);
  });

  it('deduplicates identical dates', () => {
    // Both MM/DD/YYYY and Month DD YYYY point to same date
    const dates = extractDates('12/15/2024 and December 15, 2024', NOW);
    // Should deduplicate since they resolve to the same timestamp
    const uniqueDays = new Set(dates.map(d => d.toDateString()));
    expect(uniqueDays.size).toBe(1);
  });

  it('handles empty string', () => {
    expect(extractDates('', NOW)).toHaveLength(0);
  });
});

describe('pickBestDate', () => {
  it('picks the nearest future date', () => {
    const past = new Date(NOW.getTime() - 86400000); // yesterday
    const future1 = new Date(NOW.getTime() + 86400000); // tomorrow
    const future2 = new Date(NOW.getTime() + 7 * 86400000); // next week
    const best = pickBestDate([past, future2, future1], NOW);
    expect(best?.getTime()).toBe(future1.getTime());
  });

  it('falls back to nearest past date when no future dates', () => {
    const past1 = new Date(NOW.getTime() - 86400000);
    const past2 = new Date(NOW.getTime() - 7 * 86400000);
    const best = pickBestDate([past1, past2], NOW);
    expect(best?.getTime()).toBe(past1.getTime());
  });

  it('returns null for empty array', () => {
    expect(pickBestDate([], NOW)).toBeNull();
  });
});
