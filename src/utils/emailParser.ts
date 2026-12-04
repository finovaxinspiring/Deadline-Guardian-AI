import { OpportunityType, ApplicationStatus, Priority, ParsedOpportunity } from '@/types';
import { extractDates, pickBestDate } from './dateExtractor';
import { calculatePriority } from './priorityCalculator';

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

/** Extract subject line from email headers or first meaningful line */
function extractSubject(lines: string[]): string {
  // Look for explicit Subject: header
  for (const line of lines) {
    const match = line.match(/^subject:\s*(.+)/i);
    if (match) return match[1].trim();
  }
  // Fall back to first non-empty, non-header-looking line
  for (const line of lines) {
    const trimmed = line.trim();
    if (
      trimmed.length > 5 &&
      !trimmed.match(/^(from|to|cc|bcc|date|reply-to|message-id):/i) &&
      !trimmed.match(/^https?:\/\//i)
    ) {
      return trimmed.slice(0, 120);
    }
  }
  return '';
}

/** Extract organization name from email metadata and content */
function extractOrganization(text: string, lines: string[]): string {
  // From: header
  for (const line of lines) {
    const fromMatch = line.match(/^from:\s*(.+)/i);
    if (fromMatch) {
      const val = fromMatch[1].trim();
      // "Google <no-reply@google.com>" → "Google"
      const displayName = val.match(/^(.+?)\s*</)?.[1]?.trim();
      if (displayName && displayName.length > 1) return displayName;
      // Extract domain from email address
      const emailDomain = val.match(/@([^.>]+)\./)?.[1];
      if (emailDomain) {
        return emailDomain.charAt(0).toUpperCase() + emailDomain.slice(1);
      }
    }
  }

  // Company name patterns in body
  const orgPatterns = [
    /(?:at|from|with|by|presented by)\s+([A-Z][A-Za-z\s&]+(?:Inc|LLC|Corp|Labs|AI|Tech|Systems)?)/,
    /([A-Z][A-Za-z\s&]{2,30})\s+(?:is\s+)?(?:hiring|recruiting|looking for|invites)/,
    /([A-Z][A-Za-z\s&]{2,30})\s+(?:internship|fellowship|hackathon|scholarship)/i,
    /\b([A-Z][A-Za-z]+(?:\s+[A-Z][A-Za-z]+)?)\s+Team\b/,
  ];

  for (const pattern of orgPatterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      const org = match[1].trim();
      if (org.length > 1 && org.length < 50) return org;
    }
  }

  return '';
}

/** Detect opportunity type from text */
function detectType(text: string): OpportunityType {
  for (const [regex, type] of TYPE_KEYWORDS) {
    if (regex.test(text)) return type;
  }
  return OpportunityType.OTHER;
}

/** Extract bullet points and numbered lists as action items */
function extractActionItems(lines: string[]): string[] {
  const actions: string[] = [];
  const seen = new Set<string>();

  for (const line of lines) {
    const trimmed = line.trim();

    // Bullet or numbered list items with action verbs
    const listItem = trimmed.match(/^(?:[-•*▪◦→]|\d+[.):])\s+(.+)/);
    if (listItem) {
      const item = listItem[1].trim();
      if (item.length > 5 && item.length < 200) {
        const key = item.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          actions.push(item);
        }
      }
    }

    // Lines matching action patterns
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

  return actions.slice(0, 8); // Cap at 8 items
}

/**
 * Parse pasted email text into a partial Opportunity.
 * All fields are best-effort — the user can edit before saving.
 */
export function parseEmailText(text: string, now: Date = new Date()): ParsedOpportunity {
  if (!text || text.trim().length === 0) return {};

  const lines = text.split('\n').map(l => l.trimEnd());
  const subject = extractSubject(lines);
  const organization = extractOrganization(text, lines);
  const type = detectType(text);
  const actions = extractActionItems(lines);

  const extractedDates = extractDates(text, now);
  const bestDate = pickBestDate(extractedDates, now);

  const deadline = bestDate ? bestDate.toISOString() : '';
  const priority = deadline ? calculatePriority(deadline, now) : Priority.LOW;

  return {
    title: subject,
    organization,
    deadline,
    type,
    status: ApplicationStatus.NOT_STARTED,
    priority,
    isPriorityManual: false,
    description: text.slice(0, 500).trim(),
    requiredActions: actions,
  };
}
