import { Priority } from '@/types';

/**
 * Calculate priority based on days until deadline.
 * Critical: ≤ 3 days | High: 4-7 | Medium: 8-14 | Low: > 14
 */
export function calculatePriority(deadline: string, now: Date = new Date()): Priority {
  const deadlineDate = new Date(deadline);
  if (isNaN(deadlineDate.getTime())) return Priority.LOW;

  const msPerDay = 1000 * 60 * 60 * 24;
  // Use floor so "3 days away" means the deadline date is 3 calendar days from now,
  // regardless of time-of-day differences.
  const daysRemaining = Math.floor((deadlineDate.getTime() - now.getTime()) / msPerDay);

  if (daysRemaining <= 3) return Priority.CRITICAL;
  if (daysRemaining <= 7) return Priority.HIGH;
  if (daysRemaining <= 14) return Priority.MEDIUM;
  return Priority.LOW;
}

/** How many full days remain (negative means overdue). */
export function getDaysRemaining(deadline: string, now: Date = new Date()): number {
  const deadlineDate = new Date(deadline);
  if (isNaN(deadlineDate.getTime())) return 999;
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.floor((deadlineDate.getTime() - now.getTime()) / msPerDay);
}

/** Priority sort order: CRITICAL=0, HIGH=1, MEDIUM=2, LOW=3 */
export const PRIORITY_SORT_ORDER: Record<Priority, number> = {
  [Priority.CRITICAL]: 0,
  [Priority.HIGH]: 1,
  [Priority.MEDIUM]: 2,
  [Priority.LOW]: 3,
};
