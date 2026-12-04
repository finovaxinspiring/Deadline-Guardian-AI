import { useCallback, useEffect, useState } from 'react';
import { Opportunity } from '@/types';
import { loadOpportunities, saveOpportunities, generateId } from '@/utils/localStorage';
import { generateDemoData } from '@/utils/demoDataGenerator';
import { calculatePriority } from '@/utils/priorityCalculator';

export interface UseOpportunitiesReturn {
  opportunities: Opportunity[];
  addOpportunity: (opp: Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt'>) => Opportunity;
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

  const addOpportunity = useCallback(
    (partial: Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt'>): Opportunity => {
      const now = new Date().toISOString();
      const opp: Opportunity = {
        ...partial,
        id: generateId(),
        createdAt: now,
        updatedAt: now,
        priority: partial.isPriorityManual ? partial.priority : calculatePriority(partial.deadline),
      };
      setOpportunities(prev => [opp, ...prev]);
      return opp;
    },
    [],
  );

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
    updateOpportunity,
    deleteOpportunity,
    loadDemoData,
    clearDemoData,
    clearAllData,
    storageError,
    hasDemoData,
  };
}
