import React, { useCallback, useState, useEffect } from 'react';
import { Opportunity, ParsedOpportunity } from '@/types';
import type { UseOpportunitiesReturn } from '@/hooks/useOpportunities';
import { useFilters } from '@/hooks/useFilters';
import { SearchFilters } from '@/components/SearchFilters/SearchFilters';
import { OpportunityGrid } from '@/components/Dashboard/OpportunityGrid';
import { OpportunityFormModal } from '@/components/OpportunityForm/OpportunityFormModal';
import { AutopilotModal } from '@/components/Autopilot/AutopilotModal';
import { AnalyticsPanel } from '@/components/Analytics/AnalyticsPanel';
import { CalendarView } from '@/components/Calendar/CalendarView';
import { Button } from '@/components/common/Button';
import { exportToJson } from '@/utils/localStorage';
import { detectDuplicate, toBatchOpportunity } from '@/utils/autopilot';

type OpportunityInput = Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt'>;

type Tab = 'dashboard' | 'analytics' | 'calendar' | 'autopilot';

const TABS: Array<{ id: Tab; label: string; icon: string }> = [
  { id: 'dashboard', label: 'Dashboard', icon: '🏚️' },
  { id: 'analytics', label: 'Analytics', icon: '📊' },
  { id: 'calendar', label: 'Calendar', icon: '📅' },
  { id: 'autopilot', label: 'Autopilot', icon: '⚡' },
];
const SHORTCUT_TABS: Partial<Record<string, Tab>> = {
  '1': 'dashboard', '2': 'analytics', '3': 'calendar', '4': 'autopilot',
};

function readTab(): Tab {
  const hash = window.location.hash.slice(1);
  return TABS.find(tab => tab.id === hash)?.id ?? 'dashboard';
}

interface CommandCenterProps {
  opportunityStore: UseOpportunitiesReturn;
}

export const CommandCenter: React.FC<CommandCenterProps> = ({ opportunityStore }) => {
  const {
    opportunities,
    addOpportunity,
    addOpportunities,
    updateOpportunity,
    deleteOpportunity,
    loadDemoData,
    clearDemoData,
    clearAllData,
    storageError,
    hasDemoData,
  } = opportunityStore;

  const { filters, filtered, updateFilter, toggleArrayFilter, resetFilters, hasActiveFilters, counts } =
    useFilters(opportunities);

  // Tab state — persist in URL hash for shareable views
  const [activeTab, setActiveTab] = useState<Tab>(readTab);
  const navigateTab = useCallback((tab: Tab) => {
    setActiveTab(tab);
    window.location.hash = tab;
  }, []);

  useEffect(() => {
    const onHashChange = () => setActiveTab(readTab());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Modal state
  const [formModal, setFormModal] = useState<{
    open: boolean;
    mode: 'create' | 'edit' | 'import';
    initial?: Opportunity | ParsedOpportunity | null;
    onImported?: (opportunity: Opportunity) => void;
  }>({ open: false, mode: 'create' });
  const [autopilotOpen, setAutopilotOpen] = useState(false);

  const openCreate = useCallback(() => setFormModal({ open: true, mode: 'create', initial: null }), []);
  const openEdit = (opp: Opportunity) => setFormModal({ open: true, mode: 'edit', initial: opp });
  const openImport = (parsed: ParsedOpportunity, onImported: (opportunity: Opportunity) => void) => {
    setAutopilotOpen(false);
    setFormModal({ open: true, mode: 'import', initial: parsed, onImported });
  };
  const closeForm = () => {
    if (formModal.mode === 'import') setAutopilotOpen(true);
    setFormModal({ open: false, mode: 'create' });
  };

  // Keep global shortcuts out of review, forms, and text entry.
  useEffect(() => {
    if (autopilotOpen || formModal.open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const target = e.target;
      if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable]')) return;
      const key = e.key.toLowerCase();
      if (key === 'n') openCreate();
      if (key === 'e' || key === 'a') setAutopilotOpen(true);
      const tab = SHORTCUT_TABS[key];
      if (tab) navigateTab(tab);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [autopilotOpen, formModal.open, navigateTab, openCreate]);

  const handleSave = (data: OpportunityInput) => {
    if (formModal.mode === 'edit' && formModal.initial && 'id' in formModal.initial) {
      updateOpportunity(formModal.initial.id, data);
      return;
    }
    if (formModal.mode === 'import') {
      if (detectDuplicate(data, opportunities).isDuplicate) {
        return 'An opportunity with a matching title, organization, and deadline is already saved.';
      }
      formModal.onImported?.(addOpportunity({ ...data, source: 'email' }));
      return;
    }
    addOpportunity(data);
  };

  const handleBatchImport = (items: ParsedOpportunity[]) => {
    const ready: OpportunityInput[] = [];
    for (const item of items) {
      const input = toBatchOpportunity(item);
      if (!input || detectDuplicate(input, opportunities).isDuplicate) continue;
      if (detectDuplicate(input, ready.map((candidate, index) => ({ ...candidate, id: String(index) }))).isDuplicate) continue;
      ready.push(input);
    }
    return addOpportunities(ready).length;
  };

  const handleStatusChange = (id: string, status: Opportunity['status']) => {
    updateOpportunity(id, { status });
  };

  // Separate demo vs user data counts for the toolbar
  const userOppsCount = opportunities.filter(o => !o.isDemo).length;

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
        <div className="flex border-b border-haunt-border overflow-x-auto" role="tablist" aria-label="Command Center navigation">
          {TABS.map(tab => (
            <button
              key={tab.id}
              role="tab"
              id={`tab-${tab.id}`}
              aria-label={tab.label}
              aria-selected={activeTab === tab.id}
              aria-controls={`panel-${tab.id}`}
              onClick={() => navigateTab(tab.id)}
              className={`
                flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all duration-150 border-b-2 -mb-px flex-shrink-0
                ${activeTab === tab.id
                  ? 'border-spook-orange text-spook-orange bg-spook-orange/5'
                  : 'border-transparent text-ghost-muted hover:text-ghost-white hover:bg-haunt-cardHover'
                }
                ${tab.id === 'autopilot' ? 'relative' : ''}
              `}
            >
              <span aria-hidden="true">{tab.icon}</span>
              <span className="hidden sm:inline">{tab.label}</span>
              {tab.id === 'autopilot' && (
                <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-spook-orange rounded-full" aria-hidden="true" />
              )}
            </button>
          ))}

          {/* Right-side action buttons */}
          <div className="flex items-center gap-2 ml-auto px-3 flex-shrink-0">
            <Button variant="primary" size="sm" onClick={openCreate} icon="✨" aria-label="Add opportunity (N)">
              <span className="hidden md:inline">Add</span>
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setAutopilotOpen(true)} icon="⚡" aria-label="Open Autopilot (E)">
              <span className="hidden md:inline">Autopilot</span>
            </Button>
          </div>
        </div>

        {/* Secondary toolbar — only on dashboard */}
        {activeTab === 'dashboard' && (
          <div className="flex flex-wrap items-center gap-2 px-4 py-2 bg-haunt-bg/40 text-xs">
            {/* Demo vs user data indicator */}
            {opportunities.length > 0 && (
              <span className="text-ghost-dim">
                {userOppsCount > 0 && <span className="text-ghost-muted">{userOppsCount} yours</span>}
                {userOppsCount > 0 && hasDemoData && <span className="text-ghost-dim mx-1">·</span>}
                {hasDemoData && <span className="text-ghost-dim">{opportunities.filter(o => o.isDemo).length} demo</span>}
              </span>
            )}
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
            <span className="ml-auto text-ghost-dim hidden sm:block">
              Press <kbd className="bg-haunt-border px-1 rounded text-ghost-muted">N</kbd> new ·{' '}
              <kbd className="bg-haunt-border px-1 rounded text-ghost-muted">E</kbd> autopilot ·{' '}
              <kbd className="bg-haunt-border px-1 rounded text-ghost-muted">1-4</kbd> tabs
            </span>
          </div>
        )}
      </div>

      {/* Tab panels */}
      <div
        id="panel-dashboard"
        role="tabpanel"
        aria-labelledby="tab-dashboard"
        hidden={activeTab !== 'dashboard'}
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
            onImport={() => setAutopilotOpen(true)}
            onLoadDemo={loadDemoData}
          />
        </div>
      </div>

      <div
        id="panel-analytics"
        role="tabpanel"
        aria-labelledby="tab-analytics"
        hidden={activeTab !== 'analytics'}
      >
        <AnalyticsPanel opportunities={opportunities} />
      </div>

      <div
        id="panel-calendar"
        role="tabpanel"
        aria-labelledby="tab-calendar"
        hidden={activeTab !== 'calendar'}
      >
        <CalendarView opportunities={opportunities} onEdit={openEdit} />
      </div>

      <div
        id="panel-autopilot"
        role="tabpanel"
        aria-labelledby="tab-autopilot"
        hidden={activeTab !== 'autopilot'}
      >
        <AutopilotPanel onOpen={() => setAutopilotOpen(true)} opportunityCount={opportunities.length} />
      </div>

      {/* Modals */}
      <AutopilotModal
        isOpen={autopilotOpen}
        onClose={() => setAutopilotOpen(false)}
        onImportBatch={handleBatchImport}
        onImportSingle={openImport}
        onViewDashboard={() => navigateTab('dashboard')}
        existingOpportunities={opportunities}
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

// ─── Autopilot landing panel (shown in tab, launches modal) ──────────────────

interface AutopilotPanelProps {
  onOpen: () => void;
  opportunityCount: number;
}

const AutopilotPanel: React.FC<AutopilotPanelProps> = ({ onOpen, opportunityCount }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center space-y-6 animate-fade-in">
    <div className="text-6xl animate-float" aria-hidden="true">⚡</div>
    <div>
      <h2 className="font-spooky text-2xl text-spook-orange mb-2">Email Autopilot</h2>
      <p className="text-ghost-muted text-sm max-w-md">
        Paste one or multiple emails. Autopilot extracts every opportunity automatically —
        with confidence scores, duplicate detection, and prioritized action recommendations.
      </p>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs text-ghost-dim max-w-lg w-full">
      {[
        ['⚡', 'Bulk extraction'],
        ['🎯', 'Confidence scoring'],
        ['🔍', 'Duplicate detection'],
        ['📅', 'Deadline analysis'],
        ['📋', 'Action detection'],
        ['📎', '.txt / .eml upload'],
      ].map(([icon, label]) => (
        <div key={label} className="bg-haunt-card border border-haunt-border rounded-lg p-3 flex items-center gap-2">
          <span>{icon}</span>
          <span>{label}</span>
        </div>
      ))}
    </div>

    <div className="flex items-center gap-3">
      <Button variant="primary" onClick={onOpen} icon="⚡" size="lg">
        Launch Autopilot
      </Button>
      {opportunityCount > 0 && (
        <p className="text-xs text-ghost-dim">
          Will check against {opportunityCount} existing opportunit{opportunityCount !== 1 ? 'ies' : 'y'}
        </p>
      )}
    </div>

    <p className="text-xs text-ghost-dim max-w-sm">
      All parsing is done locally in your browser. No email account access, no network calls.
    </p>
  </div>
);
