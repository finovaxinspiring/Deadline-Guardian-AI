import React from 'react';
import { Opportunity } from '@/types';
import { OpportunityCard } from './OpportunityCard';
import { EmptyState } from './EmptyState';

interface OpportunityGridProps {
  opportunities: Opportunity[];
  hasActiveFilters: boolean;
  onEdit: (opp: Opportunity) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: Opportunity['status']) => void;
  onClearFilters: () => void;
  onAdd: () => void;
  onImport: () => void;
  onLoadDemo: () => void;
}

export const OpportunityGrid: React.FC<OpportunityGridProps> = ({
  opportunities,
  hasActiveFilters,
  onEdit,
  onDelete,
  onStatusChange,
  onClearFilters,
  onAdd,
  onImport,
  onLoadDemo,
}) => {
  if (opportunities.length === 0) {
    return (
      <div className="grid grid-cols-1">
        <EmptyState
          hasFilters={hasActiveFilters}
          onClearFilters={onClearFilters}
          onAdd={onAdd}
          onImport={onImport}
          onLoadDemo={onLoadDemo}
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {opportunities.map(opp => (
        <OpportunityCard
          key={opp.id}
          opportunity={opp}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      ))}
    </div>
  );
};
