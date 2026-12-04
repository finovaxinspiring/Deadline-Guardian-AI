import React, { useState } from 'react';
import { FilterState, OpportunityType, ApplicationStatus, Priority } from '@/types';
import { TYPE_META, STATUS_META, PRIORITY_META } from '@/utils/displayHelpers';
import { Button } from '@/components/common/Button';

interface SearchFiltersProps {
  filters: FilterState;
  counts: {
    total: number;
    filtered: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  onUpdateFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  onToggleArrayFilter: <T>(key: 'types' | 'statuses' | 'priorities', value: T) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

export const SearchFilters: React.FC<SearchFiltersProps> = ({
  filters,
  counts,
  onUpdateFilter,
  onToggleArrayFilter,
  onReset,
  hasActiveFilters,
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-haunt-card border border-haunt-border rounded-xl p-4 space-y-4">
      {/* Top row: search + toggle */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ghost-dim text-sm">🔍</span>
          <input
            type="search"
            value={filters.searchQuery}
            onChange={e => onUpdateFilter('searchQuery', e.target.value)}
            placeholder="Search opportunities, organizations…"
            className="w-full bg-haunt-bg border border-haunt-border text-ghost-white rounded-lg pl-9 pr-3 py-2 text-sm
              placeholder:text-ghost-dim
              focus:outline-none focus:border-spook-orange transition-colors"
            aria-label="Search opportunities"
          />
        </div>

        <Button
          variant={expanded ? 'outline' : 'secondary'}
          size="md"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-label="Toggle advanced filters"
        >
          🎚️ Filters
          {hasActiveFilters && (
            <span className="ml-1 w-2 h-2 bg-spook-orange rounded-full inline-block" aria-label="Active filters" />
          )}
        </Button>

        {/* Sort */}
        <select
          value={`${filters.sortBy}:${filters.sortOrder}`}
          onChange={e => {
            const [field, order] = e.target.value.split(':') as [FilterState['sortBy'], FilterState['sortOrder']];
            onUpdateFilter('sortBy', field);
            onUpdateFilter('sortOrder', order);
          }}
          className="bg-haunt-bg border border-haunt-border text-ghost-white rounded-lg px-3 py-2 text-sm
            focus:outline-none focus:border-spook-orange"
          aria-label="Sort opportunities"
        >
          <option value="deadline:asc">⏰ Deadline ↑</option>
          <option value="deadline:desc">⏰ Deadline ↓</option>
          <option value="priority:asc">🎃 Priority</option>
          <option value="dateAdded:desc">🆕 Newest</option>
          <option value="dateAdded:asc">📅 Oldest</option>
          <option value="organization:asc">🏢 Org A-Z</option>
        </select>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs text-ghost-dim" role="status" aria-live="polite">
        <span>
          {counts.filtered === counts.total
            ? `${counts.total} opportunit${counts.total !== 1 ? 'ies' : 'y'}`
            : `${counts.filtered} of ${counts.total} shown`}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-blood">🎃 {counts.critical}</span>
          <span className="text-pumpkin">🔥 {counts.high}</span>
          <span className="text-moonbeam">🌕 {counts.medium}</span>
          <span className="text-cauldron">🕸️ {counts.low}</span>
        </div>
      </div>

      {/* Expanded filters */}
      {expanded && (
        <div className="border-t border-haunt-border pt-4 space-y-4 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Priority filter */}
            <FilterGroup label="Priority">
              {Object.values(Priority).map(p => (
                <FilterCheckbox
                  key={p}
                  label={`${PRIORITY_META[p].icon} ${PRIORITY_META[p].label}`}
                  checked={filters.priorities.includes(p)}
                  onChange={() => onToggleArrayFilter('priorities', p)}
                  color={PRIORITY_META[p].color}
                />
              ))}
            </FilterGroup>

            {/* Type filter */}
            <FilterGroup label="Type">
              {Object.values(OpportunityType).map(t => (
                <FilterCheckbox
                  key={t}
                  label={`${TYPE_META[t].icon} ${TYPE_META[t].label}`}
                  checked={filters.types.includes(t)}
                  onChange={() => onToggleArrayFilter('types', t)}
                  color={TYPE_META[t].color}
                />
              ))}
            </FilterGroup>

            {/* Status filter */}
            <FilterGroup label="Status">
              {Object.values(ApplicationStatus).map(s => (
                <FilterCheckbox
                  key={s}
                  label={`${STATUS_META[s].icon} ${STATUS_META[s].label}`}
                  checked={filters.statuses.includes(s)}
                  onChange={() => onToggleArrayFilter('statuses', s)}
                  color={STATUS_META[s].color}
                />
              ))}
            </FilterGroup>
          </div>

          {/* Deadline range */}
          <div>
            <p className="text-xs text-ghost-muted font-semibold uppercase tracking-wider mb-2">Deadline Range</p>
            <div className="flex flex-wrap gap-2">
              {(['all', 'week', 'month', 'custom'] as const).map(range => (
                <button
                  key={range}
                  onClick={() => onUpdateFilter('deadlineRange', range)}
                  className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                    filters.deadlineRange === range
                      ? 'bg-spook-orange border-spook-orange text-white'
                      : 'bg-haunt-bg border-haunt-border text-ghost-muted hover:border-haunt-borderLight'
                  }`}
                >
                  {range === 'all' ? 'All' : range === 'week' ? 'This Week' : range === 'month' ? 'This Month' : 'Custom'}
                </button>
              ))}
            </div>

            {filters.deadlineRange === 'custom' && (
              <div className="flex gap-2 mt-2">
                <input
                  type="date"
                  value={filters.customStartDate ?? ''}
                  onChange={e => onUpdateFilter('customStartDate', e.target.value)}
                  className="text-xs bg-haunt-bg border border-haunt-border text-ghost-white rounded px-2 py-1 focus:outline-none focus:border-spook-orange"
                  aria-label="Custom start date"
                />
                <span className="text-ghost-dim self-center">→</span>
                <input
                  type="date"
                  value={filters.customEndDate ?? ''}
                  onChange={e => onUpdateFilter('customEndDate', e.target.value)}
                  className="text-xs bg-haunt-bg border border-haunt-border text-ghost-white rounded px-2 py-1 focus:outline-none focus:border-spook-orange"
                  aria-label="Custom end date"
                />
              </div>
            )}
          </div>

          {hasActiveFilters && (
            <div className="pt-2">
              <Button variant="ghost" size="sm" onClick={onReset} icon="🧹">
                Clear all filters
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Helper sub-components
const FilterGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <p className="text-xs text-ghost-muted font-semibold uppercase tracking-wider mb-2">{label}</p>
    <div className="space-y-1">{children}</div>
  </div>
);

const FilterCheckbox: React.FC<{
  label: string;
  checked: boolean;
  onChange: () => void;
  color: string;
}> = ({ label, checked, onChange, color }) => (
  <label className="flex items-center gap-2 cursor-pointer group">
    <input
      type="checkbox"
      checked={checked}
      onChange={onChange}
      className="w-3.5 h-3.5 accent-orange-500"
    />
    <span className={`text-xs ${checked ? color : 'text-ghost-dim'} group-hover:${color} transition-colors`}>
      {label}
    </span>
  </label>
);
