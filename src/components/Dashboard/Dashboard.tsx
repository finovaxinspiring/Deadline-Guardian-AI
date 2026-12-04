import React, { useState } from 'react';
import { Opportunity, ParsedOpportunity } from '@/types';
import { useOpportunities } from '@/hooks/useOpportunities';
import { useFilters } from '@/hooks/useFilters';
import { SearchFilters } from '@/components/SearchFilters/SearchFilters';
import { OpportunityGrid } from './OpportunityGrid';
import { OpportunityFormModal } from '@/components/OpportunityForm/OpportunityFormModal';
import { EmailImportModal } from '@/components/EmailImport/EmailImportModal';
import { Button } from '@/components/common/Button';
import { exportToJson } from '@/utils/localStorage';

export const Dashboard: React.FC = () => {
  const {
    opportunities,
    addOpportunity,
    updateOpportunity,
    deleteOpportunity,
    loadDemoData,
    clearDemoData,
    clearAllData,
    storageError,
    hasDemoData,
  } = useOpportunities();

  const { filters, filtered, updateFilter, toggleArrayFilter, resetFilters, hasActiveFilters, counts } =
    useFilters(opportunities);

  // Modal state
  const [formModal, setFormModal] = useState<{
    open: boolean;
    mode: 'create' | 'edit' | 'import';
    initial?: Opportunity | ParsedOpportunity | null;
  }>({ open: false, mode: 'create' });
  const [emailModal, setEmailModal] = useState(false);

  const openCreate = () => setFormModal({ open: true, mode: 'create', initial: null });
  const openEdit = (opp: Opportunity) => setFormModal({ open: true, mode: 'edit', initial: opp });
  const openImport = (parsed: ParsedOpportunity) => setFormModal({ open: true, mode: 'import', initial: parsed });
  const closeForm = () => setFormModal(prev => ({ ...prev, open: false }));

  const handleSave = (data: Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (formModal.mode === 'edit' && formModal.initial && 'id' in formModal.initial) {
      updateOpportunity(formModal.initial.id, data);
    } else {
      addOpportunity(data);
    }
  };

  const handleStatusChange = (id: string, status: Opportunity['status']) => {
    updateOpportunity(id, { status });
  };

  return (
    <main className="max-w-7xl mx-auto px-4 py-6 space-y-6" role="main">
      {/* Storage error banner */}
      {storageError && (
        <div className="bg-red-950 border border-blood rounded-lg px-4 py-3 text-xs text-blood flex items-center gap-2">
          <span>⚠️</span>
          <span>{storageError}</span>
          <Button variant="danger" size="sm" onClick={() => exportToJson(opportunities)} className="ml-auto">
            Export Data
          </Button>
        </div>
      )}

      {/* Action bar */}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={openCreate} icon="✨" size="md">
            Add Opportunity
          </Button>
          <Button variant="secondary" onClick={() => setEmailModal(true)} icon="📧" size="md">
            Import Email
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {!hasDemoData && (
            <Button variant="ghost" size="sm" onClick={loadDemoData} icon="🎃">
              Load Demo
            </Button>
          )}
          {hasDemoData && (
            <Button variant="ghost" size="sm" onClick={clearDemoData} icon="🧹">
              Clear Demo
            </Button>
          )}
          {opportunities.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => exportToJson(opportunities)} icon="📤">
              Export JSON
            </Button>
          )}
          {opportunities.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { if (window.confirm('Delete ALL opportunities? This cannot be undone.')) clearAllData(); }}
              icon="💀"
              className="text-blood hover:text-blood"
            >
              Clear All
            </Button>
          )}
        </div>
      </div>

      {/* Search and filters */}
      <SearchFilters
        filters={filters}
        counts={counts}
        onUpdateFilter={updateFilter}
        onToggleArrayFilter={toggleArrayFilter}
        onReset={resetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Opportunity grid */}
      <OpportunityGrid
        opportunities={filtered}
        hasActiveFilters={hasActiveFilters}
        onEdit={openEdit}
        onDelete={deleteOpportunity}
        onStatusChange={handleStatusChange}
        onClearFilters={resetFilters}
        onAdd={openCreate}
        onImport={() => setEmailModal(true)}
        onLoadDemo={loadDemoData}
      />

      {/* Modals */}
      <EmailImportModal
        isOpen={emailModal}
        onClose={() => setEmailModal(false)}
        onImport={openImport}
      />

      <OpportunityFormModal
        isOpen={formModal.open}
        onClose={closeForm}
        onSave={handleSave}
        initial={formModal.initial}
        mode={formModal.mode}
      />
    </main>
  );
};
