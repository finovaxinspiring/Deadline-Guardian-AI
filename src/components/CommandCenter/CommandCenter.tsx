import React, { useState, useEffect } from 'react';
import { Opportunity, ParsedOpportunity } from '@/types';
import { useOpportunities } from '@/hooks/useOpportunities';
import { useFilters } from '@/hooks/useFilters';
import { SearchFilters } from '@/components/SearchFilters/SearchFilters';
import { OpportunityGrid } from '@/components/Dashboard/OpportunityGrid';
import { OpportunityFormModal } from '@/components/OpportunityForm/OpportunityFormModal';
import { EmailImportModal } from '@/components/EmailImport/EmailImportModal';
import { AnalyticsPanel } from '@/components/Analytics/AnalyticsPanel';
import { CalendarView } from '@/components/Calendar/CalendarView';
import { Button } from '@/components/common/Button';
import { exportToJson } from '@/utils/localStorage';

type Tab = 'dashboard' | 'analytics' | 'calendar';

const TABS: Array<{ id: Tab; label: string; icon: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: '🏚️' },
  { id: 'analytics', label: 'Analytics', icon: '📊' },
  { id: 'calendar', label: 'Calendar', icon: '📅' },
];

export const CommandCenter: React.FC = () => {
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

  // Tab state — persist in URL hash for shareable views
  const [activeTab, setActiveTab] = useState<Tab>(() => {
    const hash = window.location.hash.replace('#', '') as Tab;
    return TABS.some(t => t.id === hash) ? hash : 'dashboard';
  });

  useEffect(() => {
    window.location.hash = activeTab;
  }, [activeTab]);

  // Keyboard shortcut: N = new, E = email import, 1/2/3 = tabs
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return;
      if (e.key === 'n' || e.key === 'N') openCreate();
      if (e.key === 'e' || e.key === 'E') setEmailModal(true);
      if (e.key === '1') setActiveTab('dashboard');
      if (e.key === '2') setActiveTab('analytics');
      if (e.key === '3') setActiveTab('calendar');
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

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
    <main className="max-w-7xl mx-auto px-4 py-4 space-y-4" role="main">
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

      {/* Tab bar + action bar */}
      <div className="bg-haunt-card border border-haunt-border rounded-xl overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-haunt-border" role="tablist" aria-label="Command Center navigation">
          {TABS.map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex items-center gap-2 px-5 py-3 text-sm font-medium transition-all duration-150 border-b-2 -mb-px
                ${activeTab === tab.id
                  ? 'border-spook-orange text-spook-orange bg-spook-orange/5'
                  : 'border-transparent text-ghost-muted hover:text-ghost-white hover:bg-haunt-cardHover'
                }
              `}
            >
              <span aria-hidden="true">{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}

          {/* Right-side action buttons */}
          <div className="flex items-center gap-2 ml-auto px-3">
            <Button variant="primary" size="sm" onClick={openCreate} icon="✨" aria-label="Add opportunity (N)">
              <span className="hidden md:inline">Add</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setEmailModal(true)} icon="📧" aria-label="Import email (E)">
              <span className="hidden md:inline">Import</span>
            </Button>
          </div>
        </div>

        {/* Secondary toolbar — only on dashboard */}
        {activeTab === 'dashboard' && (
          <div className="flex flex-wrap items-center gap-2 px-4 py-2 bg-haunt-bg/40">
            {!hasDemoData && (
              <Button variant="ghost" size="sm" onClick={loadDemoData} icon="🎃">Demo data</Button>
            )}
            {hasDemoData && (
              <Button variant="ghost" size="sm" onClick={clearDemoData} icon="🧹">Clear demo</Button>
            )}
            {opportunities.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => exportToJson(opportunities)} icon="📤">Export JSON</Button>
            )}
            {opportunities.length > 0 && (
              <Button
                variant="ghost" size="sm"
                onClick={() => { if (window.confirm('Delete ALL opportunities? This cannot be undone.')) clearAllData(); }}
                icon="💀"
                className="text-blood hover:text-blood"
              >
                Clear all
              </Button>
            )}
            <span className="ml-auto text-xs text-ghost-dim hidden sm:block">
              Press <kbd className="bg-haunt-border px-1 rounded text-ghost-muted">N</kbd> new ·{' '}
              <kbd className="bg-haunt-border px-1 rounded text-ghost-muted">E</kbd> email ·{' '}
              <kbd className="bg-haunt-border px-1 rounded text-ghost-muted">1-3</kbd> tabs
            </span>
          </div>
        )}
      </div>

      {/* Tab panels */}
      <div
        id="panel-dashboard"
        role="tabpanel"
        aria-labelledby="tab-dashboard"
        className={activeTab !== 'dashboard' ? 'hidden' : ''}
      >
        <div className="space-y-4">
          <SearchFilters
            filters={filters}
            counts={counts}
            onUpdateFilter={updateFilter}
            onToggleArrayFilter={toggleArrayFilter}
            onReset={resetFilters}
            hasActiveFilters={hasActiveFilters}
          />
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
        </div>
      </div>

      <div
        id="panel-analytics"
        role="tabpanel"
        aria-labelledby="tab-analytics"
        className={activeTab !== 'analytics' ? 'hidden' : ''}
      >
        <AnalyticsPanel opportunities={opportunities} />
      </div>

      <div
        id="panel-calendar"
        role="tabpanel"
        aria-labelledby="tab-calendar"
        className={activeTab !== 'calendar' ? 'hidden' : ''}
      >
        <CalendarView opportunities={opportunities} onEdit={openEdit} />
      </div>

      {/* Modals (shared across all tabs) */}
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
