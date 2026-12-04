import { describe, it, expect } from 'vitest';
import { formatCountdown, formatDeadlineDate } from '@/utils/displayHelpers';

function iso(date: Date): string {
  return date.toISOString();
}

const NOW = new Date('2024-06-15T12:00:00.000Z');

describe('formatCountdown', () => {
  it('shows minutes for deadline under 1 hour', () => {
    const deadline = new Date(NOW.getTime() + 30 * 60 * 1000); // 30 minutes
    const info = formatCountdown(iso(deadline), NOW);
    expect(info.label).toContain('minute');
    expect(info.isOverdue).toBe(false);
  });

  it('shows hours for deadline under 24 hours', () => {
    const deadline = new Date(NOW.getTime() + 5 * 60 * 60 * 1000); // 5 hours
    const info = formatCountdown(iso(deadline), NOW);
    expect(info.label).toContain('hour');
    expect(info.isOverdue).toBe(false);
  });

  it('shows days for deadline 2 days away', () => {
    const deadline = new Date(NOW.getTime() + 2 * 24 * 60 * 60 * 1000);
    const info = formatCountdown(iso(deadline), NOW);
    expect(info.label).toContain('day');
    expect(info.isOverdue).toBe(false);
  });

  it('shows weeks+days for deadline 10 days away', () => {
    const deadline = new Date(NOW.getTime() + 10 * 24 * 60 * 60 * 1000);
    const info = formatCountdown(iso(deadline), NOW);
    expect(info.label).toContain('w');
    expect(info.isOverdue).toBe(false);
  });

  it('marks overdue deadlines correctly', () => {
    const deadline = new Date(NOW.getTime() - 2 * 24 * 60 * 60 * 1000); // 2 days ago
    const info = formatCountdown(iso(deadline), NOW);
    expect(info.isOverdue).toBe(true);
    expect(info.label).toContain('overdue');
    expect(info.daysRemaining).toBeLessThan(0);
  });

  it('handles invalid deadline string', () => {
    const info = formatCountdown('not-a-date', NOW);
    expect(info.label).toContain('Invalid');
  });

  it('uses singular for 1 day remaining', () => {
    const deadline = new Date(NOW.getTime() + 1 * 24 * 60 * 60 * 1000);
    const info = formatCountdown(iso(deadline), NOW);
    expect(info.label).toMatch(/1 day remaining/);
  });

  it('uses plural for multiple days', () => {
    const deadline = new Date(NOW.getTime() + 3 * 24 * 60 * 60 * 1000);
    const info = formatCountdown(iso(deadline), NOW);
    expect(info.label).toMatch(/days remaining/);
  });
});

describe('formatDeadlineDate', () => {
  it('formats a valid date', () => {
    const formatted = formatDeadlineDate('2024-12-15T23:59:00.000Z');
    expect(formatted).toContain('Dec');
    expect(formatted).toContain('2024');
  });

  it('handles invalid date', () => {
    expect(formatDeadlineDate('invalid')).toBe('Unknown date');
  });
});
