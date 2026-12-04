import React from 'react';
import { Button } from '@/components/common/Button';

interface EmptyStateProps {
  hasFilters: boolean;
  onClearFilters: () => void;
  onAdd: () => void;
  onImport: () => void;
  onLoadDemo: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  hasFilters,
  onClearFilters,
  onAdd,
  onImport,
  onLoadDemo,
}) => {
  if (hasFilters) {
    return (
      <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
        <div className="text-6xl mb-4 animate-float" aria-hidden="true">👻</div>
        <h3 className="text-ghost-white font-semibold text-lg mb-2">No matches found</h3>
        <p className="text-ghost-muted text-sm mb-6 max-w-xs">
          Your filters didn't match any opportunities. Try broadening your search.
        </p>
        <Button variant="outline" onClick={onClearFilters} icon="🧹">
          Clear Filters
        </Button>
      </div>
    );
  }

  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
      <div className="text-7xl mb-4 animate-float" aria-hidden="true">🕸️</div>
      <h3 className="text-ghost-white font-semibold text-xl mb-2 font-spooky tracking-wide">
        The graveyard is empty
      </h3>
      <p className="text-ghost-muted text-sm mb-8 max-w-sm">
        No opportunities tracked yet. Import an email, add one manually, or load demo data to get started.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="primary" onClick={onAdd} icon="✨">
          Add Opportunity
        </Button>
        <Button variant="secondary" onClick={onImport} icon="📧">
          Import Email
        </Button>
        <Button variant="ghost" onClick={onLoadDemo} icon="🎃">
          Load Demo Data
        </Button>
      </div>
    </div>
  );
};
