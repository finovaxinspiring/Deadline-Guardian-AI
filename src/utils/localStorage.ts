import { Opportunity, StoredData } from '@/types';

const STORAGE_KEY = 'deadline-guardian-opportunities';
const SCHEMA_VERSION = '1.0';

function isValidOpportunity(o: unknown): o is Opportunity {
  if (typeof o !== 'object' || o === null) return false;
  const obj = o as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.title === 'string' &&
    typeof obj.organization === 'string' &&
    typeof obj.deadline === 'string' &&
    typeof obj.type === 'string' &&
    typeof obj.status === 'string' &&
    typeof obj.priority === 'string'
  );
}

export function loadOpportunities(): Opportunity[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return [];

    // Handle both legacy array and versioned object
    if (Array.isArray(parsed)) {
      return parsed.filter(isValidOpportunity);
    }

    const data = parsed as Partial<StoredData>;
    if (!Array.isArray(data.opportunities)) return [];
    return data.opportunities.filter(isValidOpportunity);
  } catch {
    return [];
  }
}

export function saveOpportunities(opportunities: Opportunity[]): void {
  const data: StoredData = {
    version: SCHEMA_VERSION,
    opportunities,
    lastModified: new Date().toISOString(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') {
      throw new Error('Storage quota exceeded. Please export and clear some opportunities.');
    }
    throw e;
  }
}

export function clearOpportunities(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function exportToJson(opportunities: Opportunity[]): void {
  const data: StoredData = {
    version: SCHEMA_VERSION,
    opportunities,
    lastModified: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `deadline-guardian-export-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
