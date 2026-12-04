import { OpportunityType, ApplicationStatus, Priority, ParsedOpportunity, ParseConfidence, FieldConfidence } from '@/types';
import { extractDates, pickBestDate } from '@/utils/dateExtractor';
import { calculatePriority } from '@/utils/priorityCalculator';

// Keywords that map to OpportunityType
const TYPE_KEYWORDS: Array<[RegExp, OpportunityType]> = [
  [/\bhackathon\b/i, OpportunityType.HACKATHON],
  [/\binternship\b|\bintern\b/i, OpportunityType.INTERNSHIP],
  [/\bfellowship\b|\bfellow\b/i, OpportunityType.FELLOWSHIP],
  [/\bscholarship\b/i, OpportunityType.SCHOLARSHIP],
  [/\bcompetition\b|\bcontest\b/i, OpportunityType.COMPETITION],
  [/\bjob\b|\bposition\b|\brole\b|\bopening\b|\bcareer\b|\bengineer\b|\bdeveloper\b|\banalyst\b|\bdesigner\b/i, OpportunityType.JOB],
];

// Keywords that indicate action items
const ACTION_PATTERNS = [
  /submit\s+.{3,60}/i,
  /apply\s+.{3,60}/i,
  /complete\s+.{3,60}/i,
  /register\s+.{3,60}/i,
  /upload\s+.{3,60}/i,
  /send\s+.{3,60}/i,
  /prepare\s+.{3,60}/i,
  /schedule\s+.{3,60}/i,
  /attend\s+.{3,60}/i,
  /fill\s+out\s+.{3,60}/i,
];

// Deadline signal words — their proximity to a date boosts confidence
const DEADLINE_SIGNALS = /\b(deadline|due|apply by|submit by|closes|closing date|by|before|last day|expires|registration ends)\b/i;
const EMAIL_HEADER = /^(?:from|subject|to|cc|bcc|date|sent|reply-to|message-id|content-[\w-]+|mime-version|received|return-path|delivered-to|authentication-results|x-[\w-]+):/i;

// Follow-up action signals
const FOLLOWUP_SIGNALS = [
  /interview\s+(?:scheduled|confirmed|on)\s+.{3,60}/i,
  /follow[- ]?up\s+.{3,60}/i,
  /waiting\s+(?:for|to hear)/i,
  /response\s+(?:by|expected)/i,
  /next\s+steps?\s*[:—]/i,
  /you(?:'ve)?\s+(?:been|are)\s+(?:selected|invited|shortlisted)/i,
];

/** Extract subject line from email headers or first meaningful line */
function extractSubject(lines: string[]): { value: string; source: string; score: number } {
  for (const line of lines) {
    const match = line.match(/^subject:\s*(.+)/i);
    if (match) {
      const v = match[1].trim();
      return { value: v.slice(0, 120), source: 'Subject: header', score: 95 };
    }
  }
  for (const line of lines) {
    const trimmed = line.trim();
    if (
      trimmed.length > 5 &&
      !EMAIL_HEADER.test(trimmed) &&
      !trimmed.match(/^https?:\/\//i)
    ) {
      return { value: trimmed.slice(0, 120), source: 'first body line', score: 55 };
    }
  }
  return { value: '', source: 'not found', score: 0 };
}

/** Extract organization name from email metadata and content */
function extractOrganization(text: string, lines: string[]): { value: string; source: string; score: number } {
  for (const line of lines) {
    const fromMatch = line.match(/^from:\s*(.+)/i);
    if (fromMatch) {
      const val = fromMatch[1].trim();
      const displayName = val.match(/^(.+?)\s*</)?.[1]?.trim();
      if (displayName && displayName.length > 1) {
        return { value: displayName, source: 'From: display name', score: 90 };
      }
      const emailDomain = val.match(/@([^.>]+)\./)?.[1];
      if (emailDomain) {
        const name = emailDomain.charAt(0).toUpperCase() + emailDomain.slice(1);
        return { value: name, source: 'From: email domain', score: 65 };
      }
    }
  }

  const orgPatterns: Array<[RegExp, string, number]> = [
    [/(?:at|from|with|by|presented by)\s+([A-Z][A-Za-z\s&]+(?:Inc|LLC|Corp|Labs|AI|Tech|Systems)?)/, 'body pattern', 60],
    [/([A-Z][A-Za-z\s&]{2,30})\s+(?:is\s+)?(?:hiring|recruiting|looking for|invites)/, 'hiring signal', 70],
    [/([A-Z][A-Za-z\s&]{2,30})\s+(?:internship|fellowship|hackathon|scholarship)/i, 'opportunity type signal', 65],
    [/\b([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+)?)\s+Team\b/, 'Team suffix', 50],
  ];

  for (const [pattern, source, score] of orgPatterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      const org = match[1].trim();
      if (org.length > 1 && org.length < 50) {
        return { value: org, source, score };
      }
    }
  }

  return { value: '', source: 'not found', score: 0 };
}

/** Detect opportunity type from text */
function detectType(text: string): { value: OpportunityType; score: number } {
  for (const [regex, type] of TYPE_KEYWORDS) {
    if (regex.test(text)) return { value: type, score: 80 };
  }
  return { value: OpportunityType.OTHER, score: 20 };
}

/** Extract bullet points and numbered lists as action items */
function extractActionItems(lines: string[]): { items: string[]; score: number } {
  const actions: string[] = [];
  const seen = new Set<string>();
  let listHits = 0;

  for (const line of lines) {
    const trimmed = line.trim();

    const listItem = trimmed.match(/^(?:[-•*▪◦→]|\d+[.):])\s+(.+)/);
    if (listItem) {
      const item = listItem[1].trim();
      if (item.length > 5 && item.length < 200) {
        const key = item.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          actions.push(item);
          listHits++;
        }
        continue;
      }
    }

    for (const pattern of ACTION_PATTERNS) {
      const match = trimmed.match(pattern);
      if (match) {
        const item = match[0].trim();
        if (item.length > 5 && item.length < 200) {
          const key = item.toLowerCase();
          if (!seen.has(key)) {
            seen.add(key);
            actions.push(item.charAt(0).toUpperCase() + item.slice(1));
          }
        }
      }
    }
  }

  const finalItems = actions.slice(0, 8);
  const score = finalItems.length === 0 ? 0 : Math.min(90, 40 + listHits * 15 + finalItems.length * 5);
  return { items: finalItems, score };
}

/** Detect follow-up signals in the text */
export function detectFollowupSignals(text: string): string[] {
  const found: string[] = [];
  for (const pattern of FOLLOWUP_SIGNALS) {
    const m = text.match(pattern);
    if (m) found.push(m[0].trim());
  }
  return found;
}

function parseEmailLines(text: string): string[] {
  const lines: string[] = [];
  let readingHeaders = true;
  for (const line of text.trim().split(/\r\n?|\n/)) {
    if (readingHeaders && /^[ \t]/.test(line) && EMAIL_HEADER.test(lines[lines.length - 1] ?? '')) {
      lines[lines.length - 1] += ' ' + line.trim();
      continue;
    }
    if (!EMAIL_HEADER.test(line)) readingHeaders = false;
    lines.push(line.trimEnd());
  }
  return lines;
}

function makeFieldConfidence(detected: boolean, score: number, source: string): FieldConfidence {
  return { detected, score: detected ? score : 0, source: detected ? source : 'not found' };
}

/**
 * Parse pasted email text into a partial Opportunity with confidence scores.
 * All fields are best-effort — the user can edit before saving.
 */
export function parseEmailText(text: string, now: Date = new Date()): ParsedOpportunity {
  return parseEmailTextWithConfidence(text, now).parsed;
}

/**
 * Parse email text and return structured confidence scores alongside the result.
 */
export function parseEmailTextWithConfidence(
  text: string,
  now: Date = new Date(),
): { parsed: ParsedOpportunity; confidence: ParseConfidence } {
  if (!text || text.trim().length === 0) {
    const zero = makeFieldConfidence(false, 0, 'empty input');
    const conf: ParseConfidence = {
      overall: 0,
      title: zero,
      organization: zero,
      deadline: zero,
      type: zero,
      actions: zero,
    };
    return { parsed: {}, confidence: conf };
  }

  const lines = parseEmailLines(text);
  const body = lines.filter(line => !EMAIL_HEADER.test(line));
  const titleResult = extractSubject(lines);
  const content = [titleResult.value, ...body].join('\n');
  const orgResult = extractOrganization(content, lines);
  const contentType = detectType(content);
  const typeResult = contentType.value === OpportunityType.OTHER ? detectType(orgResult.value) : contentType;
  const actionsResult = extractActionItems(body);
  const signaledDates = content.split('\n')
    .filter(line => DEADLINE_SIGNALS.test(line))
    .flatMap(line => extractDates(line, now));
  const explicitDate = pickBestDate(signaledDates, now);
  const bestDate = explicitDate ?? pickBestDate(extractDates(content, now), now);
  const deadline = bestDate ? bestDate.toISOString() : '';
  const priority = deadline ? calculatePriority(deadline, now) : Priority.LOW;

  const parsed: ParsedOpportunity = {
    title: titleResult.value,
    organization: orgResult.value,
    deadline,
    type: typeResult.value,
    status: ApplicationStatus.NOT_STARTED,
    priority,
    isPriorityManual: false,
    description: text.slice(0, 500).trim(),
    requiredActions: actionsResult.items,
  };

  const confidence: ParseConfidence = {
    title: makeFieldConfidence(!!titleResult.value, titleResult.score, titleResult.source),
    organization: makeFieldConfidence(!!orgResult.value, orgResult.score, orgResult.source),
    deadline: makeFieldConfidence(!!deadline, explicitDate ? 90 : 60, explicitDate ? 'deadline wording' : 'date pattern match'),
    type: makeFieldConfidence(typeResult.value !== OpportunityType.OTHER, typeResult.score, 'keyword match'),
    actions: makeFieldConfidence(actionsResult.items.length > 0, actionsResult.score, 'list/action patterns'),
    overall: 0,
  };

  // Weighted overall: title 25%, org 25%, deadline 30%, type 10%, actions 10%
  confidence.overall = Math.round(
    confidence.title.score * 0.25 +
    confidence.organization.score * 0.25 +
    confidence.deadline.score * 0.30 +
    confidence.type.score * 0.10 +
    confidence.actions.score * 0.10,
  );

  return { parsed, confidence };
}
