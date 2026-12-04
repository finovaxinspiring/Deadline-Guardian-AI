import { describe, it, expect } from 'vitest';
import { computeAnalytics } from '@/utils/analytics';
import { Opportunity, OpportunityType, ApplicationStatus, Priority } from '@/types';

function makeOpp(overrides: Partial<Opportunity> = {}): Opportunity {
  const daysOut = overrides.deadline ? 0 : 30;
  const dl = new Date();
  dl.setDate(dl.getDate() + daysOut);
  return {
    id: Math.random().toString(36).slice(2),
    title: 'Test',
    organization: 'Org',
    deadline: dl.toISOString(),
    type: OpportunityType.JOB,
    status: ApplicationStatus.NOT_STARTED,
    priority: Priority.LOW,
    description: '',
    requiredActions: [],
    isPriorityManual: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('computeAnalytics', () => {
  it('returns zero totals for empty array', () => {
    const stats = computeAnalytics([]);
    expect(stats.total).toBe(0);
    expect(stats.activeCount).toBe(0);
    expect(stats.successRate).toBe(0);
  });

  it('counts total correctly', () => {
    const opps = [makeOpp(), makeOpp(), makeOpp()];
    expect(computeAnalytics(opps).total).toBe(3);
  });

  it('counts active (excludes withdrawn and rejected)', () => {
    const opps = [
      makeOpp({ status: ApplicationStatus.IN_PROGRESS }),
      makeOpp({ status: ApplicationStatus.WITHDRAWN }),
      makeOpp({ status: ApplicationStatus.REJECTED }),
      makeOpp({ status: ApplicationStatus.SUBMITTED }),
    ];
    expect(computeAnalytics(opps).activeCount).toBe(2);
  });

  it('calculates success rate: accepted / (submitted+interview+accepted+rejected)', () => {
    const opps = [
      makeOpp({ status: ApplicationStatus.ACCEPTED }),
      makeOpp({ status: ApplicationStatus.REJECTED }),
      makeOpp({ status: ApplicationStatus.SUBMITTED }),
    ];
    // 1 accepted / 3 total decisions = 33%
    expect(computeAnalytics(opps).successRate).toBe(33);
  });

  it('returns 0% success rate when no decisions made', () => {
    const opps = [makeOpp({ status: ApplicationStatus.NOT_STARTED })];
    expect(computeAnalytics(opps).successRate).toBe(0);
  });

  it('counts overdue opportunities', () => {
    const past = new Date();
    past.setDate(past.getDate() - 5);
    const opps = [
      makeOpp({ deadline: past.toISOString() }),
      makeOpp(), // future
    ];
    expect(computeAnalytics(opps).overdueCount).toBe(1);
  });

  it('counts dueSoon (≤ 3 days) correctly', () => {
    const soon = new Date();
    soon.setDate(soon.getDate() + 2);
    const later = new Date();
    later.setDate(later.getDate() + 10);
    const opps = [
      makeOpp({ deadline: soon.toISOString() }),
      makeOpp({ deadline: later.toISOString() }),
    ];
    expect(computeAnalytics(opps).dueSoonCount).toBe(1);
  });

  it('priority breakdown includes all four priorities', () => {
    const stats = computeAnalytics([makeOpp()]);
    expect(stats.priorityBreakdown).toHaveLength(4);
    const labels = stats.priorityBreakdown.map(p => p.priority);
    expect(labels).toContain(Priority.CRITICAL);
    expect(labels).toContain(Priority.LOW);
  });

  it('type breakdown only includes types with count > 0', () => {
    const opps = [
      makeOpp({ type: OpportunityType.JOB }),
      makeOpp({ type: OpportunityType.JOB }),
      makeOpp({ type: OpportunityType.HACKATHON }),
    ];
    const stats = computeAnalytics(opps);
    expect(stats.typeBreakdown.every(t => t.count > 0)).toBe(true);
    expect(stats.typeBreakdown).toHaveLength(2);
  });

  it('type breakdown is sorted by count descending', () => {
    const opps = [
      makeOpp({ type: OpportunityType.JOB }),
      makeOpp({ type: OpportunityType.JOB }),
      makeOpp({ type: OpportunityType.HACKATHON }),
    ];
    const { typeBreakdown } = computeAnalytics(opps);
    expect(typeBreakdown[0].type).toBe(OpportunityType.JOB);
    expect(typeBreakdown[0].count).toBe(2);
  });

  it('deadline windows sum does not exceed total', () => {
    const opps = Array.from({ length: 5 }, () => makeOpp());
    const stats = computeAnalytics(opps);
    const windowSum = stats.deadlineWindows.reduce((acc, w) => acc + w.count, 0);
    expect(windowSum).toBeLessThanOrEqual(stats.total);
  });

  it('pct values in priorityBreakdown sum to roughly 100 when total > 0', () => {
    const opps = [
      makeOpp({ priority: Priority.CRITICAL }),
      makeOpp({ priority: Priority.HIGH }),
      makeOpp({ priority: Priority.MEDIUM }),
      makeOpp({ priority: Priority.LOW }),
    ];
    const stats = computeAnalytics(opps);
    const sum = stats.priorityBreakdown.reduce((acc, p) => acc + p.pct, 0);
    // Rounding may cause 99 or 101
    expect(sum).toBeGreaterThanOrEqual(98);
    expect(sum).toBeLessThanOrEqual(102);
  });
});
