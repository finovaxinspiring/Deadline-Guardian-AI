import { describe, it, expect } from 'vitest';
import { calculatePriority, getDaysRemaining, PRIORITY_SORT_ORDER } from '@/utils/priorityCalculator';
import { Priority } from '@/types';

function daysFromNow(days: number, from: Date = new Date()): string {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  d.setHours(23, 59, 0, 0);
  return d.toISOString();
}

const NOW = new Date('2024-01-15T12:00:00.000Z');

describe('calculatePriority', () => {
  it('returns CRITICAL for a deadline 1 day away', () => {
    expect(calculatePriority(daysFromNow(1, NOW), NOW)).toBe(Priority.CRITICAL);
  });

  it('returns CRITICAL for a deadline exactly 3 days away', () => {
    expect(calculatePriority(daysFromNow(3, NOW), NOW)).toBe(Priority.CRITICAL);
  });

  it('returns HIGH for a deadline 4 days away', () => {
    expect(calculatePriority(daysFromNow(4, NOW), NOW)).toBe(Priority.HIGH);
  });

  it('returns HIGH for a deadline exactly 7 days away', () => {
    expect(calculatePriority(daysFromNow(7, NOW), NOW)).toBe(Priority.HIGH);
  });

  it('returns MEDIUM for a deadline 8 days away', () => {
    expect(calculatePriority(daysFromNow(8, NOW), NOW)).toBe(Priority.MEDIUM);
  });

  it('returns MEDIUM for a deadline exactly 14 days away', () => {
    expect(calculatePriority(daysFromNow(14, NOW), NOW)).toBe(Priority.MEDIUM);
  });

  it('returns LOW for a deadline 15 days away', () => {
    expect(calculatePriority(daysFromNow(15, NOW), NOW)).toBe(Priority.LOW);
  });

  it('returns LOW for a deadline 60 days away', () => {
    expect(calculatePriority(daysFromNow(60, NOW), NOW)).toBe(Priority.LOW);
  });

  it('returns CRITICAL for a past deadline (overdue)', () => {
    expect(calculatePriority(daysFromNow(-1, NOW), NOW)).toBe(Priority.CRITICAL);
  });

  it('returns LOW for an invalid date string', () => {
    expect(calculatePriority('not-a-date', NOW)).toBe(Priority.LOW);
  });

  it('returns LOW for an empty string', () => {
    expect(calculatePriority('', NOW)).toBe(Priority.LOW);
  });
});

describe('getDaysRemaining', () => {
  it('returns positive days for future deadlines', () => {
    expect(getDaysRemaining(daysFromNow(5, NOW), NOW)).toBe(5);
  });

  it('returns negative days for past deadlines', () => {
    const result = getDaysRemaining(daysFromNow(-3, NOW), NOW);
    expect(result).toBeLessThan(0);
  });

  it('returns 999 for invalid date', () => {
    expect(getDaysRemaining('invalid', NOW)).toBe(999);
  });
});

describe('PRIORITY_SORT_ORDER', () => {
  it('orders CRITICAL before HIGH before MEDIUM before LOW', () => {
    expect(PRIORITY_SORT_ORDER[Priority.CRITICAL]).toBeLessThan(PRIORITY_SORT_ORDER[Priority.HIGH]);
    expect(PRIORITY_SORT_ORDER[Priority.HIGH]).toBeLessThan(PRIORITY_SORT_ORDER[Priority.MEDIUM]);
    expect(PRIORITY_SORT_ORDER[Priority.MEDIUM]).toBeLessThan(PRIORITY_SORT_ORDER[Priority.LOW]);
  });
});
