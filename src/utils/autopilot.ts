import { ApplicationStatus, Opportunity, OpportunityType, Priority, ParsedOpportunity, AutopilotResult, AutopilotScanStats } from '@/types';
import { parseEmailTextWithConfidence } from '@/utils/emailParser';
import { generateId } from '@/utils/localStorage';

export const MAX_AUTOPILOT_TEXT_LENGTH = 250_000;
const MAX_EMAILS_PER_SCAN = 100;
const HEADER = /^(from|subject|to|cc|bcc|date|sent|reply-to|message-id|mime-version|content-[\w-]+|received|return-path|delivered-to|authentication-results|x-[\w-]+):\s*/i;
const MESSAGE_SEPARATOR = /^(?:[-—]{3,}[ \t]*(?:forwarded message|original message)\b|begin forwarded message:|From \S+ (?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s)/i;
const DAY_MS = 86_400_000;
type OpportunityMatch = Pick<ParsedOpportunity, 'title' | 'organization' | 'deadline'>;
type MatchWithId = OpportunityMatch & { id: string };

/**
 * Split a block of text into individual email segments.
 * Handles:
 *   - Single email (no boundary → one segment)
 *   - Multiple emails pasted together (From:/Subject: at line start)
 *   - .eml file text (same format)
 *   - Blank-line-delimited "------" forwarded message separators
 */
export function splitEmailSegments(text: string): string[] {
  const segments: string[] = [];
  let lines: string[] = [];
  let headers = new Set<string>();
  let inBody = false;

  const flush = () => {
    const segment = lines.join('\n').trim();
    if (segment) segments.push(segment);
    lines = [];
    headers = new Set();
    inBody = false;
  };

  for (const line of text.replace(/^\uFEFF/, '').split(/\r\n?|\n/)) {
    if (MESSAGE_SEPARATOR.test(line.trim())) {
      flush();
      continue;
    }

    const name = line.match(HEADER)?.[1].toLowerCase();
    if (name === 'from' || name === 'subject') {
      if (inBody || headers.has(name)) flush();
    }
    if (name && !inBody) {
      headers.add(name);
    } else if (line.trim() && !(headers.size && !inBody && /^[ \t]/.test(line))) {
      inBody = true;
    }
    lines.push(line);
  }
  flush();
  return segments;
}

function normalize(value: string | undefined): string {
  return (value ?? '').normalize('NFKC').toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
}

function normalizeTitle(value: string | undefined): string {
  return normalize(value?.replace(/^(?:(?:re|fwd?|aw)\s*:\s*)+/i, ''));
}

/**
 * Calculate a similarity score between two strings (title/org).
 * Returns 0-1; ≥ 0.80 = likely duplicate.
 */
function similarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;

  // Token overlap (Jaccard)
  const ta = new Set(a.split(' '));
  const tb = new Set(b.split(' '));
  const intersection = [...ta].filter(t => tb.has(t)).length;
  const union = new Set([...ta, ...tb]).size;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Detect if a parsed opportunity is a likely duplicate of an existing one.
 * Uses title+organization Jaccard similarity and deadline proximity.
 */
export function detectDuplicate(
  candidate: OpportunityMatch,
  existing: readonly MatchWithId[],
): { isDuplicate: boolean; duplicateOf?: string } {
  const title = normalizeTitle(candidate.title);
  const org = normalize(candidate.organization);
  const deadline = Date.parse(candidate.deadline ?? '');
  if (!title || !org) return { isDuplicate: false };

  for (const opp of existing) {
    if (org !== normalize(opp.organization)) continue;
    const titleSimilarity = similarity(title, normalizeTitle(opp.title));
    const existingDeadline = Date.parse(opp.deadline ?? '');
    const bothHaveDeadlines = Number.isFinite(deadline) && Number.isFinite(existingDeadline);
    if (bothHaveDeadlines && Math.abs(deadline - existingDeadline) > 7 * DAY_MS) continue;
    if (titleSimilarity >= (bothHaveDeadlines ? 0.8 : 1)) {
      return { isDuplicate: true, duplicateOf: opp.id };
    }
  }
  return { isDuplicate: false };
}

/** Apply the same required fields as the individual opportunity form. */
export function toBatchOpportunity(parsed: ParsedOpportunity): Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt'> | null {
  const title = parsed.title?.trim();
  const organization = parsed.organization?.trim();
  const deadline = parsed.deadline;
  if (!title || !organization || !deadline || !Number.isFinite(Date.parse(deadline))) return null;

  return {
    ...parsed,
    title,
    organization,
    deadline,
    source: 'email',
    type: parsed.type ?? OpportunityType.OTHER,
    status: parsed.status ?? ApplicationStatus.NOT_STARTED,
    priority: parsed.priority ?? Priority.LOW,
    isPriorityManual: parsed.isPriorityManual ?? false,
    description: parsed.description ?? '',
    requiredActions: parsed.requiredActions ?? [],
  };
}

function plainEmailSegment(segment: string): boolean {
  // Only inspect top-level headers, never MIME-looking lines in the body.
  const headers = segment.split(/\n\s*\n/, 1)[0];
  const type = headers.match(/^content-type:[ \t]*([^;\s]+)/im)?.[1].toLowerCase();
  const encoding = headers.match(/^content-transfer-encoding:[ \t]*(\S+)/im)?.[1].toLowerCase();
  return (!type || type === 'text/plain') && (!encoding || /^(?:[78]bit|binary)$/.test(encoding));
}

/**
 * Run the full Autopilot scan on a block of raw text.
 * Splits into segments, parses each, scores confidence, detects duplicates.
 */
export function runAutopilotScan(
  rawText: string,
  existingOpportunities: Opportunity[],
  now: Date = new Date(),
): { results: AutopilotResult[]; stats: AutopilotScanStats } {
  if (rawText.length > MAX_AUTOPILOT_TEXT_LENGTH) {
    throw new Error('Use up to 250,000 characters per scan.');
  }
  const segments = splitEmailSegments(rawText);
  if (segments.length > MAX_EMAILS_PER_SCAN) {
    throw new Error('Use up to 100 emails per scan.');
  }
  const plainSegments = segments.filter(plainEmailSegment);

  const results: AutopilotResult[] = plainSegments.map(segment => {
    const { parsed, confidence } = parseEmailTextWithConfidence(segment, now);
    return {
      id: generateId(),
      parsed,
      confidence,
      isDuplicate: false,
      rawText: segment,
      selected: false,
    };
  }).filter(result => result.confidence.overall > 0);

  const alreadySeen: MatchWithId[] = [...existingOpportunities];
  const exactMessages = new Map<string, string>();
  // Keep the most complete representative in each group without reordering the review.
  const ranked = results.map(result => ({ result, ready: !!toBatchOpportunity(result.parsed) }))
    .sort((a, b) => Number(b.ready) - Number(a.ready) || b.result.confidence.overall - a.result.confidence.overall);
  for (const { result, ready } of ranked) {
    const messageKey = result.rawText.toLowerCase().replace(/\s+/g, ' ');
    const exactMatch = exactMessages.get(messageKey);
    const duplicate = exactMatch
      ? { isDuplicate: true, duplicateOf: exactMatch }
      : detectDuplicate(result.parsed, alreadySeen);
    Object.assign(result, duplicate);
    result.selected = !result.isDuplicate && ready && result.confidence.overall >= 30;
    exactMessages.set(messageKey, result.duplicateOf ?? result.id);
    if (!result.isDuplicate) alreadySeen.push({ ...result.parsed, id: result.id });
  }

  const stats: AutopilotScanStats = {
    totalSegments: segments.length,
    parsed: results.length,
    unsupported: segments.length - plainSegments.length,
    duplicates: results.filter(r => r.isDuplicate).length,
    lowConfidence: results.filter(r => r.confidence.overall < 50).length,
    withDeadline: results.filter(r => !!r.parsed.deadline).length,
    withActions: results.filter(r => (r.parsed.requiredActions?.length ?? 0) > 0).length,
  };

  return { results, stats };
}

/**
 * Generate prioritized action recommendations from scan results.
 * Returns up to 5 concrete suggestions the user should act on.
 */
export function generateActionRecommendations(
  results: AutopilotResult[],
  existingOpportunities: Opportunity[],
  now: Date = new Date(),
): string[] {
  const recommendations: string[] = [];
  const selected = results.filter(r => r.selected);
  const dupes = results.filter(r => r.isDuplicate);
  const lowConf = results.filter(r => r.confidence.overall < 50 && !r.isDuplicate);
  const incomplete = results.filter(r => !r.isDuplicate && !toBatchOpportunity(r.parsed));
  const critical = selected.filter(r => r.parsed.priority === Priority.CRITICAL &&
    Date.parse(r.parsed.deadline ?? '') >= now.getTime());

  if (critical.length > 0) {
    recommendations.push(
      `${critical.length} critical deadline${critical.length > 1 ? 's' : ''} detected — import and act immediately`,
    );
  }
  if (incomplete.length > 0) {
    recommendations.push(
      `${incomplete.length} opportunit${incomplete.length > 1 ? 'ies need' : 'y needs'} required fields — open the edit form to complete them`,
    );
  }
  if (dupes.length > 0) {
    recommendations.push(
      `${dupes.length} likely duplicate${dupes.length > 1 ? 's' : ''} excluded from import`,
    );
  }
  if (lowConf.length > 0) {
    recommendations.push(
      `${lowConf.length} low-confidence result${lowConf.length > 1 ? 's' : ''} — review extracted fields carefully`,
    );
  }

  const overdueExisting = existingOpportunities.filter(o => {
    const open = o.status === ApplicationStatus.NOT_STARTED || o.status === ApplicationStatus.IN_PROGRESS;
    return open && Date.parse(o.deadline) < now.getTime();
  });
  if (overdueExisting.length > 0) {
    recommendations.push(
      `${overdueExisting.length} existing opportunit${overdueExisting.length > 1 ? 'ies are' : 'y is'} overdue — update status or remove`,
    );
  }

  return recommendations.slice(0, 5);
}
