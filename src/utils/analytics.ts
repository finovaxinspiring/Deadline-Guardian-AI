import { Opportunity, Priority, OpportunityType, ApplicationStatus } from '@/types';
import { getDaysRemaining } from '@/utils/priorityCalculator';

export interface PriorityBreakdown {
  priority: Priority;
  count: number;
  pct: number;
}

export interface TypeBreakdown {
  type: OpportunityType;
  count: number;
  pct: number;
}

export interface StatusBreakdown {
  status: ApplicationStatus;
  count: number;
  pct: number;
}

export interface DeadlineWindow {
  label: string;
  count: number;
}

export interface AnalyticsSummary {
  total: number;
  activeCount: number;        // not withdrawn/rejected
  submittedCount: number;
  interviewCount: number;
  acceptedCount: number;
  successRate: number;        // accepted / (submitted + interview + accepted + rejected) * 100
  priorityBreakdown: PriorityBreakdown[];
  typeBreakdown: TypeBreakdown[];
  statusBreakdown: StatusBreakdown[];
  deadlineWindows: DeadlineWindow[];
  overdueCount: number;
  dueSoonCount: number;       // ≤ 3 days
}

function pct(count: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((count / total) * 100);
}

export function computeAnalytics(opportunities: Opportunity[]): AnalyticsSummary {
  const total = opportunities.length;

  // Priority breakdown
  const priorityBreakdown: PriorityBreakdown[] = Object.values(Priority).map(p => {
    const count = opportunities.filter(o => o.priority === p).length;
    return { priority: p, count, pct: pct(count, total) };
  });

  // Type breakdown
  const typeBreakdown: TypeBreakdown[] = Object.values(OpportunityType)
    .map(t => {
      const count = opportunities.filter(o => o.type === t).length;
      return { type: t, count, pct: pct(count, total) };
    })
    .filter(t => t.count > 0)
    .sort((a, b) => b.count - a.count);

  // Status breakdown
  const statusBreakdown: StatusBreakdown[] = Object.values(ApplicationStatus).map(s => {
    const count = opportunities.filter(o => o.status === s).length;
    return { status: s, count, pct: pct(count, total) };
  });

  // Counts
  const submittedCount = opportunities.filter(o => o.status === ApplicationStatus.SUBMITTED).length;
  const interviewCount = opportunities.filter(o => o.status === ApplicationStatus.INTERVIEW).length;
  const acceptedCount = opportunities.filter(o => o.status === ApplicationStatus.ACCEPTED).length;
  const rejectedCount = opportunities.filter(o => o.status === ApplicationStatus.REJECTED).length;
  const activeCount = opportunities.filter(
    o => o.status !== ApplicationStatus.WITHDRAWN && o.status !== ApplicationStatus.REJECTED,
  ).length;

  const decisionPool = submittedCount + interviewCount + acceptedCount + rejectedCount;
  const successRate = pct(acceptedCount, decisionPool);

  // Deadline windows
  const overdueCount = opportunities.filter(o => getDaysRemaining(o.deadline) < 0).length;
  const dueSoonCount = opportunities.filter(o => {
    const d = getDaysRemaining(o.deadline);
    return d >= 0 && d <= 3;
  }).length;

  const deadlineWindows: DeadlineWindow[] = [
    { label: 'Overdue', count: overdueCount },
    { label: '1-3 days', count: dueSoonCount },
    {
      label: '4-7 days',
      count: opportunities.filter(o => {
        const d = getDaysRemaining(o.deadline);
        return d >= 4 && d <= 7;
      }).length,
    },
    {
      label: '8-14 days',
      count: opportunities.filter(o => {
        const d = getDaysRemaining(o.deadline);
        return d >= 8 && d <= 14;
      }).length,
    },
    {
      label: '15-30 days',
      count: opportunities.filter(o => {
        const d = getDaysRemaining(o.deadline);
        return d >= 15 && d <= 30;
      }).length,
    },
    {
      label: '30+ days',
      count: opportunities.filter(o => getDaysRemaining(o.deadline) > 30).length,
    },
  ];

  return {
    total,
    activeCount,
    submittedCount,
    interviewCount,
    acceptedCount,
    successRate,
    priorityBreakdown,
    typeBreakdown,
    statusBreakdown,
    deadlineWindows,
    overdueCount,
    dueSoonCount,
  };
}
