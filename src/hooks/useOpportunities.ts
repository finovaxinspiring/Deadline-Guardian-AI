import { useCallback, useEffect, useState } from 'react';
import { Opportunity } from '@/types';
import { loadOpportunities, saveOpportunities, generateId } from '@/utils/localStorage';
import { generateDemoData } from '@/utils/demoDataGenerator';
import { calculatePriority } from '@/utils/priorityCalculator';

type OpportunityInput = Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt'>;

export interface UseOpportunitiesReturn {
  opportunities: Opportunity[];
  addOpportunity: (opp: OpportunityInput) => Opportunity;
  addOpportunities: (items: OpportunityInput[]) => Opportunity[];
  updateOpportunity: (id: string, updates: Partial<Opportunity>) => void;
  deleteOpportunity: (id: string) => void;
  loadDemoData: () => void;
  clearDemoData: () => void;
  clearAllData: () => void;
  storageError: string | null;
  hasDemoData: boolean;
}

export function useOpportunities(): UseOpportunitiesReturn {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const loaded = loadOpportunities();
    if (loaded.length === 0) {
      // First visit — load demo data
      const demo = generateDemoData();
      setOpportunities(demo);
      try {
        saveOpportunities(demo);
      } catch (e) {
        setStorageError((e as Error).message);
      }
    } else {
      setOpportunities(loaded);
    }
    setInitialized(true);
  }, []);

  // Auto-save on every change after initial load
  useEffect(() => {
    if (!initialized) return;
    try {
      saveOpportunities(opportunities);
      setStorageError(null);
    } catch (e) {
      setStorageError((e as Error).message);
    }
  }, [opportunities, initialized]);

  const addOpportunities = useCallback((items: OpportunityInput[]): Opportunity[] => {
    if (items.length === 0) return [];
    const now = new Date();
    const timestamp = now.toISOString();
    const added = items.map(partial => ({
        ...partial,
        id: generateId(),
        createdAt: timestamp,
        updatedAt: timestamp,
        priority: partial.isPriorityManual ? partial.priority : calculatePriority(partial.deadline, now),
    }));
    setOpportunities(prev => [...added, ...prev]);
    return added;
  }, []);

  const addOpportunity = useCallback((item: OpportunityInput): Opportunity =>
    addOpportunities([item])[0], [addOpportunities]);

  const updateOpportunity = useCallback((id: string, updates: Partial<Opportunity>) => {
    setOpportunities(prev =>
      prev.map(opp => {
        if (opp.id !== id) return opp;
        const updated = { ...opp, ...updates, updatedAt: new Date().toISOString() };
        // Recalculate priority unless manual
        if (!updated.isPriorityManual) {
          updated.priority = calculatePriority(updated.deadline);
        }
        return updated;
      }),
    );
  }, []);

  const deleteOpportunity = useCallback((id: string) => {
    setOpportunities(prev => prev.filter(o => o.id !== id));
  }, []);

  const loadDemoData = useCallback(() => {
    const demo = generateDemoData();
    setOpportunities(prev => [...demo, ...prev.filter(o => !o.isDemo)]);
  }, []);

  const clearDemoData = useCallback(() => {
    setOpportunities(prev => prev.filter(o => !o.isDemo));
  }, []);

  const clearAllData = useCallback(() => {
    setOpportunities([]);
  }, []);

  const hasDemoData = opportunities.some(o => o.isDemo);

  return {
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
  };
}
