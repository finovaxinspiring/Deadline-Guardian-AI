import { describe, it, expect, beforeEach } from 'vitest';
import { loadOpportunities, saveOpportunities, clearOpportunities, generateId } from '@/utils/localStorage';
import { Opportunity, OpportunityType, ApplicationStatus, Priority } from '@/types';

function makeOpp(overrides?: Partial<Opportunity>): Opportunity {
  return {
    id: generateId(),
    title: 'Test Opportunity',
    organization: 'Test Corp',
    deadline: new Date(Date.now() + 86400000 * 10).toISOString(),
    type: OpportunityType.JOB,
    status: ApplicationStatus.NOT_STARTED,
    priority: Priority.MEDIUM,
    description: 'Test description',
    requiredActions: ['Apply', 'Submit resume'],
    isPriorityManual: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('localStorage utilities', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns empty array when storage is empty', () => {
    expect(loadOpportunities()).toEqual([]);
  });

  it('saves and loads a single opportunity', () => {
    const opp = makeOpp();
    saveOpportunities([opp]);
    const loaded = loadOpportunities();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe(opp.id);
    expect(loaded[0].title).toBe(opp.title);
  });

  it('saves and loads multiple opportunities', () => {
    const opps = [makeOpp({ title: 'First' }), makeOpp({ title: 'Second' }), makeOpp({ title: 'Third' })];
    saveOpportunities(opps);
    const loaded = loadOpportunities();
    expect(loaded).toHaveLength(3);
    expect(loaded.map(o => o.title)).toEqual(['First', 'Second', 'Third']);
  });

  it('overwrites on second save', () => {
    saveOpportunities([makeOpp({ title: 'Old' })]);
    saveOpportunities([makeOpp({ title: 'New' })]);
    const loaded = loadOpportunities();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].title).toBe('New');
  });

  it('clears storage', () => {
    saveOpportunities([makeOpp()]);
    clearOpportunities();
    expect(loadOpportunities()).toEqual([]);
  });

  it('handles corrupted JSON gracefully', () => {
    localStorage.setItem('deadline-guardian-opportunities', 'invalid json {{{{');
    expect(loadOpportunities()).toEqual([]);
  });

  it('filters out invalid entries on load', () => {
    // Manually save with an invalid entry mixed in
    const good = makeOpp();
    const badData = JSON.stringify({
      version: '1.0',
      opportunities: [good, { not: 'valid' }, null, { id: 123 }],
      lastModified: new Date().toISOString(),
    });
    localStorage.setItem('deadline-guardian-opportunities', badData);
    const loaded = loadOpportunities();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe(good.id);
  });

  it('handles legacy array format', () => {
    const opp = makeOpp();
    localStorage.setItem('deadline-guardian-opportunities', JSON.stringify([opp]));
    const loaded = loadOpportunities();
    expect(loaded).toHaveLength(1);
  });

  describe('generateId', () => {
    it('generates unique IDs', () => {
      const ids = new Set(Array.from({ length: 100 }, () => generateId()));
      expect(ids.size).toBe(100);
    });

    it('generates string IDs', () => {
      expect(typeof generateId()).toBe('string');
    });

    it('generates non-empty IDs', () => {
      expect(generateId().length).toBeGreaterThan(0);
    });
  });
});
