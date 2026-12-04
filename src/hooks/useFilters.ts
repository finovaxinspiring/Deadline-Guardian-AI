import { useMemo, useState } from 'react';
import { Opportunity, FilterState, Priority, OpportunityType, ApplicationStatus } from '@/types';
import { PRIORITY_SORT_ORDER, getDaysRemaining } from '@/utils/priorityCalculator';

const DEFAULT_FILTERS: FilterState = {
  searchQuery: '',
  types: [],
  statuses: [],
  priorities: [],
  deadlineRange: 'all',
  sortBy: 'deadline',
  sortOrder: 'asc',
};

function matchesSearch(opp: Opportunity, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  return (
    opp.title.toLowerCase().includes(q) ||
    opp.organization.toLowerCase().includes(q) ||
    opp.description.toLowerCase().includes(q) ||
    opp.requiredActions.some(a => a.toLowerCase().includes(q))
  );
}

function matchesDeadlineRange(opp: Opportunity, range: FilterState['deadlineRange'], start?: string, end?: string): boolean {
  const days = getDaysRemaining(opp.deadline);
  if (range === 'week') return days <= 7;
  if (range === 'month') return days <= 30;
  if (range === 'custom' && start && end) {
    const dl = new Date(opp.deadline).getTime();
    return dl >= new Date(start).getTime() && dl <= new Date(end).getTime();
  }
  return true;
}

export function useFilters(opportunities: Opportunity[]) {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const filtered = useMemo(() => {
    let result = opportunities;

    if (filters.searchQuery) result = result.filter(o => matchesSearch(o, filters.searchQuery));
    if (filters.types.length > 0) result = result.filter(o => filters.types.includes(o.type));
    if (filters.statuses.length > 0) result = result.filter(o => filters.statuses.includes(o.status));
    if (filters.priorities.length > 0) result = result.filter(o => filters.priorities.includes(o.priority));
    if (filters.deadlineRange !== 'all') {
      result = result.filter(o => matchesDeadlineRange(o, filters.deadlineRange, filters.customStartDate, filters.customEndDate));
    }

    // Sort
    result = [...result].sort((a, b) => {
      let cmp = 0;
      switch (filters.sortBy) {
        case 'deadline':
          cmp = new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
          break;
        case 'priority':
          cmp = PRIORITY_SORT_ORDER[a.priority] - PRIORITY_SORT_ORDER[b.priority];
          break;
        case 'dateAdded':
          cmp = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          break;
        case 'organization':
          cmp = a.organization.localeCompare(b.organization);
          break;
      }
      return filters.sortOrder === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [opportunities, filters]);

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const toggleArrayFilter = <T>(key: 'types' | 'statuses' | 'priorities', value: T) => {
    setFilters(prev => {
      const current = prev[key] as T[];
      const next = current.includes(value) ? current.filter(v => v !== value) : [...current, value];
      return { ...prev, [key]: next };
    });
  };

  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  const hasActiveFilters =
    filters.searchQuery !== '' ||
    filters.types.length > 0 ||
    filters.statuses.length > 0 ||
    filters.priorities.length > 0 ||
    filters.deadlineRange !== 'all';

  const counts = useMemo(() => ({
    total: opportunities.length,
    filtered: filtered.length,
    critical: opportunities.filter(o => o.priority === Priority.CRITICAL).length,
    high: opportunities.filter(o => o.priority === Priority.HIGH).length,
    medium: opportunities.filter(o => o.priority === Priority.MEDIUM).length,
    low: opportunities.filter(o => o.priority === Priority.LOW).length,
    byType: Object.values(OpportunityType).reduce(
      (acc, t) => ({ ...acc, [t]: opportunities.filter(o => o.type === t).length }),
      {} as Record<OpportunityType, number>,
    ),
    byStatus: Object.values(ApplicationStatus).reduce(
      (acc, s) => ({ ...acc, [s]: opportunities.filter(o => o.status === s).length }),
      {} as Record<ApplicationStatus, number>,
    ),
  }), [opportunities, filtered]);

  return {
    filters,
    filtered,
    updateFilter,
    toggleArrayFilter,
    resetFilters,
    hasActiveFilters,
    counts,
  };
}
