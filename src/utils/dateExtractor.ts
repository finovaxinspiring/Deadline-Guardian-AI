/**
 * Extract dates from freeform text.
 * Handles absolute formats and common relative expressions.
 */

const MONTH_MAP: Record<string, number> = {
  january: 0, jan: 0,
  february: 1, feb: 1,
  march: 2, mar: 2,
  april: 3, apr: 3,
  may: 4,
  june: 5, jun: 5,
  july: 6, jul: 6,
  august: 7, aug: 7,
  september: 8, sep: 8, sept: 8,
  october: 9, oct: 9,
  november: 10, nov: 10,
  december: 11, dec: 11,
};

const DAY_NAMES: Record<string, number> = {
  sunday: 0, sun: 0,
  monday: 1, mon: 1,
  tuesday: 2, tue: 2,
  wednesday: 3, wed: 3,
  thursday: 4, thu: 4,
  friday: 5, fri: 5,
  saturday: 6, sat: 6,
};

/** Return the next occurrence of a weekday from `from`. */
function nextWeekday(dayIndex: number, from: Date): Date {
  const d = new Date(from);
  const diff = (dayIndex - d.getDay() + 7) % 7 || 7;
  d.setDate(d.getDate() + diff);
  d.setHours(23, 59, 0, 0);
  return d;
}

export function extractDates(text: string, now: Date = new Date()): Date[] {
  const dates: Date[] = [];
  const lower = text.toLowerCase();

  // Pattern 1: Month DD, YYYY  — "December 15, 2024" / "Dec 15 2024"
  const monthNamePattern = /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s*(\d{4})\b/gi;
  for (const m of lower.matchAll(monthNamePattern)) {
    const month = MONTH_MAP[m[1]];
    const day = parseInt(m[2], 10);
    const year = parseInt(m[3], 10);
    if (month !== undefined && day >= 1 && day <= 31) {
      dates.push(new Date(year, month, day, 23, 59, 0));
    }
  }

  // Pattern 2: MM/DD/YYYY or M/D/YYYY
  const slashPattern = /\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g;
  for (const m of text.matchAll(slashPattern)) {
    const month = parseInt(m[1], 10) - 1;
    const day = parseInt(m[2], 10);
    const year = parseInt(m[3], 10);
    if (month >= 0 && month <= 11 && day >= 1 && day <= 31) {
      dates.push(new Date(year, month, day, 23, 59, 0));
    }
  }

  // Pattern 3: YYYY-MM-DD (ISO)
  const isoPattern = /\b(\d{4})-(\d{2})-(\d{2})\b/g;
  for (const m of text.matchAll(isoPattern)) {
    const d = new Date(`${m[0]}T23:59:00`);
    if (!isNaN(d.getTime())) dates.push(d);
  }

  // Pattern 4: DD-Mon-YYYY "15-Dec-2024"
  const ddMonYyyy = /\b(\d{1,2})-(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)-(\d{4})\b/gi;
  for (const m of lower.matchAll(ddMonYyyy)) {
    const day = parseInt(m[1], 10);
    const month = MONTH_MAP[m[2]];
    const year = parseInt(m[3], 10);
    if (month !== undefined && day >= 1 && day <= 31) {
      dates.push(new Date(year, month, day, 23, 59, 0));
    }
  }

  // Pattern 5: Relative — "in X days/weeks"
  const relativePattern = /\bin\s+(\d+)\s+(day|days|week|weeks)\b/gi;
  for (const m of lower.matchAll(relativePattern)) {
    const n = parseInt(m[1], 10);
    const unit = m[2].startsWith('week') ? 7 : 1;
    const d = new Date(now);
    d.setDate(d.getDate() + n * unit);
    d.setHours(23, 59, 0, 0);
    dates.push(d);
  }

  // Pattern 6: "next week"
  if (lower.includes('next week')) {
    const d = new Date(now);
    d.setDate(d.getDate() + 7);
    d.setHours(23, 59, 0, 0);
    dates.push(d);
  }

  // Pattern 7: "next <weekday>" / "by <weekday>"
  const nextDayPattern = /(?:next|by|this)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun)\b/gi;
  for (const m of lower.matchAll(nextDayPattern)) {
    const idx = DAY_NAMES[m[1]];
    if (idx !== undefined) {
      dates.push(nextWeekday(idx, now));
    }
  }

  // Pattern 8: "tomorrow"
  if (lower.includes('tomorrow')) {
    const d = new Date(now);
    d.setDate(d.getDate() + 1);
    d.setHours(23, 59, 0, 0);
    dates.push(d);
  }

  // Deduplicate by time value and sort ascending
  const unique = Array.from(new Map(dates.map(d => [d.getTime(), d])).values());
  unique.sort((a, b) => a.getTime() - b.getTime());
  return unique;
}

/** Pick the most deadline-relevant date from an array.
 *  Prefers the nearest future date; falls back to the most-recent past date.
 *  Sorts the input so callers don't need to pre-sort. */
export function pickBestDate(dates: Date[], now: Date = new Date()): Date | null {
  if (dates.length === 0) return null;
  const sorted = [...dates].sort((a, b) => a.getTime() - b.getTime());
  const future = sorted.filter(d => d.getTime() > now.getTime());
  if (future.length > 0) return future[0];
  // All past — return the most recent (last in ascending sort)
  return sorted[sorted.length - 1];
}
