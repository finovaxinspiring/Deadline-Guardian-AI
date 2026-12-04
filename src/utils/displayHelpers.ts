import { Priority, OpportunityType, ApplicationStatus, PriorityMeta, TypeMeta, StatusMeta, CountdownInfo } from '@/types';

export const PRIORITY_META: Record<Priority, PriorityMeta> = {
  [Priority.CRITICAL]: {
    label: 'Critical',
    color: 'text-blood',
    bgColor: 'bg-red-950',
    borderColor: 'border-blood',
    glowClass: 'shadow-glow-red',
    icon: '🎃',
  },
  [Priority.HIGH]: {
    label: 'High',
    color: 'text-pumpkin',
    bgColor: 'bg-orange-950',
    borderColor: 'border-pumpkin',
    glowClass: 'shadow-glow-orange',
    icon: '🔥',
  },
  [Priority.MEDIUM]: {
    label: 'Medium',
    color: 'text-moonbeam',
    bgColor: 'bg-yellow-950',
    borderColor: 'border-moonbeam',
    glowClass: 'shadow-glow-yellow',
    icon: '🌕',
  },
  [Priority.LOW]: {
    label: 'Low',
    color: 'text-cauldron',
    bgColor: 'bg-green-950',
    borderColor: 'border-cauldron',
    glowClass: 'shadow-glow-green',
    icon: '🕸️',
  },
};

export const TYPE_META: Record<OpportunityType, TypeMeta> = {
  [OpportunityType.JOB]: { label: 'Job', icon: '💼', color: 'text-blue-400' },
  [OpportunityType.INTERNSHIP]: { label: 'Internship', icon: '🎓', color: 'text-purple-400' },
  [OpportunityType.HACKATHON]: { label: 'Hackathon', icon: '⚡', color: 'text-yellow-400' },
  [OpportunityType.COMPETITION]: { label: 'Competition', icon: '🏆', color: 'text-orange-400' },
  [OpportunityType.SCHOLARSHIP]: { label: 'Scholarship', icon: '📚', color: 'text-green-400' },
  [OpportunityType.FELLOWSHIP]: { label: 'Fellowship', icon: '🔬', color: 'text-pink-400' },
  [OpportunityType.OTHER]: { label: 'Other', icon: '📌', color: 'text-gray-400' },
};

export const STATUS_META: Record<ApplicationStatus, StatusMeta> = {
  [ApplicationStatus.NOT_STARTED]: {
    label: 'Not Started',
    icon: '⬜',
    color: 'text-ghost-muted',
    bgColor: 'bg-gray-800',
  },
  [ApplicationStatus.IN_PROGRESS]: {
    label: 'In Progress',
    icon: '🔄',
    color: 'text-blue-400',
    bgColor: 'bg-blue-950',
  },
  [ApplicationStatus.SUBMITTED]: {
    label: 'Submitted',
    icon: '📤',
    color: 'text-moonbeam',
    bgColor: 'bg-yellow-950',
  },
  [ApplicationStatus.INTERVIEW]: {
    label: 'Interview',
    icon: '🎙️',
    color: 'text-spook-purpleGlow',
    bgColor: 'bg-purple-950',
  },
  [ApplicationStatus.ACCEPTED]: {
    label: 'Accepted',
    icon: '✅',
    color: 'text-cauldron',
    bgColor: 'bg-green-950',
  },
  [ApplicationStatus.REJECTED]: {
    label: 'Rejected',
    icon: '❌',
    color: 'text-blood',
    bgColor: 'bg-red-950',
  },
  [ApplicationStatus.WITHDRAWN]: {
    label: 'Withdrawn',
    icon: '🚫',
    color: 'text-ghost-dim',
    bgColor: 'bg-gray-900',
  },
};

export function formatCountdown(deadline: string, now: Date = new Date()): CountdownInfo {
  const deadlineDate = new Date(deadline);
  if (isNaN(deadlineDate.getTime())) {
    return { label: 'Invalid date', isOverdue: false, daysRemaining: 0 };
  }

  const diffMs = deadlineDate.getTime() - now.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffMs < 0) {
    const overdueDays = Math.ceil(Math.abs(diffMs) / (1000 * 60 * 60 * 24));
    return {
      label: `${overdueDays} day${overdueDays !== 1 ? 's' : ''} overdue`,
      isOverdue: true,
      daysRemaining: -overdueDays,
    };
  }

  if (diffMins < 60) {
    return { label: `${diffMins} minute${diffMins !== 1 ? 's' : ''} remaining`, isOverdue: false, daysRemaining: 0 };
  }
  if (diffHours < 24) {
    return { label: `${diffHours} hour${diffHours !== 1 ? 's' : ''} remaining`, isOverdue: false, daysRemaining: 0 };
  }
  if (diffDays < 7) {
    return { label: `${diffDays} day${diffDays !== 1 ? 's' : ''} remaining`, isOverdue: false, daysRemaining: diffDays };
  }

  const weeks = Math.floor(diffDays / 7);
  const days = diffDays % 7;
  const daysStr = days > 0 ? `, ${days}d` : '';
  return {
    label: `${weeks}w${daysStr} remaining`,
    isOverdue: false,
    daysRemaining: diffDays,
  };
}

export function formatDeadlineDate(deadline: string): string {
  const d = new Date(deadline);
  if (isNaN(d.getTime())) return 'Unknown date';
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
