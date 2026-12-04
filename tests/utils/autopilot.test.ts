import { describe, expect, it } from 'vitest';
import { ApplicationStatus, Opportunity, OpportunityType, Priority } from '@/types';
import {
  detectDuplicate, generateActionRecommendations, MAX_AUTOPILOT_TEXT_LENGTH,
  runAutopilotScan, splitEmailSegments, toBatchOpportunity,
} from '@/utils/autopilot';
import { parseEmailTextWithConfidence } from '@/utils/emailParser';

const now = new Date(2026, 11, 4, 12);
const email = 'From: Lantern Labs <team@example.org>\nSubject: Winter Internship\n\nApply by December 6, 2026.\n- Submit your resume';
const secondEmail = 'Subject: Midnight Contest\nFrom: Midnight Studio <team@example.org>\n\nRegistration closes in 2 weeks.';
const saved: Opportunity = {
  id: 'saved', title: 'Winter Internship', organization: 'Lantern Labs',
  deadline: new Date(2026, 11, 6, 23, 59).toISOString(),
  type: OpportunityType.INTERNSHIP, status: ApplicationStatus.NOT_STARTED,
  priority: Priority.CRITICAL, isPriorityManual: false, description: '', requiredActions: [],
  createdAt: now.toISOString(), updatedAt: now.toISOString(),
};

describe('Autopilot scanning', () => {
  it('keeps consecutive message headers together in a CRLF paste and preserves short messages', () => {
    const text = [email, secondEmail, 'Subject: Job'].join('\n\n').replace(/\n/g, '\r\n');
    expect(splitEmailSegments(text)).toEqual([email, secondEmail, 'Subject: Job']);
    expect(splitEmailSegments(' \r\n ')).toEqual([]);
  });

  it('accepts forwarded separators and mbox envelope lines without parsing them as titles', () => {
    const text = `From sender@example.org Fri Dec  4 04:00:00 2026\n${email}\n-----Original Message-----\n${secondEmail}`;
    expect(splitEmailSegments(text)).toEqual([email, secondEmail]);
  });

  it('excludes saved and same-paste duplicates and keeps separate deadlines and organizations', () => {
    const later = email.replace('December 6, 2026', 'February 6, 2027');
    const otherOrganization = email.replace('Lantern Labs', 'Other Labs');
    const scan = runAutopilotScan([email, later, later, otherOrganization].join('\n\n'), [saved], now);
    expect(scan.stats).toMatchObject({ totalSegments: 4, parsed: 4, duplicates: 2, withDeadline: 4 });
    expect(scan.results.map(result => result.selected)).toEqual([false, true, false, true]);
    expect(scan.results[0].duplicateOf).toBe(saved.id);
    expect(scan.results[2].duplicateOf).toBe(scan.results[1].id);
  });

  it('keeps the complete same-title message when a newer paste also has an incomplete copy', () => {
    const incomplete = email.split('\n\n')[0];
    const scan = runAutopilotScan([incomplete, email].join('\n\n'), [], now);
    expect(scan.results.map(result => [result.isDuplicate, result.selected])).toEqual([[true, false], [false, true]]);
  });

  it('marks exact copies with missing organization and deadline as duplicates inside a paste', () => {
    const scan = runAutopilotScan('Subject: Winter role\n\nSubject: Winter role', [], now);
    expect(scan.results[0].selected).toBe(false);
    expect(scan.results[1]).toMatchObject({ isDuplicate: true, duplicateOf: scan.results[0].id });
  });

  it('normalizes forward prefixes, punctuation and Unicode without conflating employers', () => {
    const stored = { ...saved, title: 'Staż — Inżynier', organization: 'Élan Studio' };
    expect(detectDuplicate({ ...stored, title: 'Re: Fwd: STAŻ, INŻYNIER', organization: 'E\u0301lan  Studio' }, [stored]).isDuplicate).toBe(true);
    expect(detectDuplicate({ ...stored, organization: 'Élan Labs' }, [stored]).isDuplicate).toBe(false);
    expect(detectDuplicate({ ...stored, title: '⚡' }, [{ ...stored, title: '🎃' }]).isDuplicate).toBe(false);
  });

  it('uses a signaled deadline ahead of a nearer unrelated date and ignores send metadata', () => {
    const message = 'From: Lantern Labs <team@example.org>\r\nDate: Fri, 4 Dec 2026\r\nSubject: Winter\r\n Internship\r\n\r\nIntro event: December 5, 2026.\r\nApply by December 15, 2026.\r\n- Submit your resume';
    const { parsed, confidence } = parseEmailTextWithConfidence(message, now);
    expect(parsed.title).toBe('Winter Internship');
    expect(parsed.deadline).toBe(new Date(2026, 11, 15, 23, 59).toISOString());
    expect(parsed.requiredActions).toEqual(['Apply by December 15, 2026.', 'Submit your resume']);
    expect(confidence.deadline).toMatchObject({ detected: true, source: 'deadline wording' });
    expect(parseEmailTextWithConfidence(message.split('\r\n\r\n')[0], now).parsed.deadline).toBe('');
  });

  it('handles a deadline without a year and discards invalid dates and overflowing relative dates', () => {
    expect(parseEmailTextWithConfidence('Apply by Dec 15', now).parsed.deadline)
      .toBe(new Date(2026, 11, 15, 23, 59).toISOString());
    expect(parseEmailTextWithConfidence('Due February 30, 2027', now).parsed.deadline).toBe('');
    expect(parseEmailTextWithConfidence('Apply in 9999999999 weeks', now).parsed.deadline).toBe('');
  });

  it('keeps incomplete results editable without filling them with placeholder data', () => {
    const [result] = runAutopilotScan('Subject: Winter Internship', [], now).results;
    expect(result.selected).toBe(false);
    expect(toBatchOpportunity(result.parsed)).toBeNull();
    expect(toBatchOpportunity({ ...saved, deadline: 'bad-date' })).toBeNull();
    expect(toBatchOpportunity(saved)).toMatchObject({ source: 'email', deadline: saved.deadline });
  });

  it('reports unsupported encoded or multipart messages while scanning the plain-text email', () => {
    const multipart = 'Subject: Encoded\nContent-Type: multipart/alternative; boundary=example\n\n--example\nBody';
    const encoded = 'Subject: Encoded\nContent-Type: text/plain\nContent-Transfer-Encoding: base64\n\naGVsbG8=';
    const scan = runAutopilotScan([multipart, encoded, email].join('\n\n'), [], now);
    expect(scan.stats).toMatchObject({ unsupported: 2, totalSegments: 3, parsed: 1 });
    expect(scan.results[0].parsed.title).toBe('Winter Internship');
  });

  it('returns actionable recommendations and excludes closed existing records from overdue advice', () => {
    const { results } = runAutopilotScan([email, 'Subject: Need a deadline'].join('\n\n'), [], now);
    const expired = { ...saved, deadline: new Date(2026, 11, 3).toISOString() };
    const recommendations = generateActionRecommendations(results, [
      expired,
      { ...expired, id: 'closed', status: ApplicationStatus.ACCEPTED },
    ], now);
    expect(recommendations[0]).toMatch(/1 critical deadline/);
    expect(recommendations).toContain('1 opportunity needs required fields — open the edit form to complete them');
    expect(recommendations).toContain('1 existing opportunity is overdue — update status or remove');
  });

  it('bounds scan size without dropping part of the paste silently', () => {
    expect(() => runAutopilotScan('a'.repeat(MAX_AUTOPILOT_TEXT_LENGTH + 1), [], now)).toThrow('250,000 characters');
    expect(() => runAutopilotScan(Array(101).fill('Subject: Sample').join('\n'), [], now)).toThrow('100 emails');
  });
});
