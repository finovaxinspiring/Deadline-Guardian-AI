import { describe, it, expect } from 'vitest';
import { parseEmailText } from '@/utils/emailParser';
import { OpportunityType, ApplicationStatus } from '@/types';

const NOW = new Date('2024-01-15T12:00:00.000Z');

describe('parseEmailText', () => {
  it('extracts subject line from email header', () => {
    const email = `From: Google <careers@google.com>
Subject: Google SWE Internship Application
      
Hello, we are hiring.`;
    const result = parseEmailText(email, NOW);
    expect(result.title).toBe('Google SWE Internship Application');
  });

  it('extracts organization from From header', () => {
    const email = `From: Google Careers <no-reply@google.com>
Subject: Internship Opportunity`;
    const result = parseEmailText(email, NOW);
    expect(result.organization).toBe('Google Careers');
  });

  it('extracts organization from email domain when no display name', () => {
    const email = `From: no-reply@microsoft.com
Subject: Job Opportunity`;
    const result = parseEmailText(email, NOW);
    expect(result.organization?.toLowerCase()).toContain('microsoft');
  });

  it('detects hackathon type', () => {
    const email = `Subject: HackMIT 2024 Registration
Join us for the biggest hackathon of the year!`;
    const result = parseEmailText(email, NOW);
    expect(result.type).toBe(OpportunityType.HACKATHON);
  });

  it('detects internship type', () => {
    const email = `Subject: Summer Internship at Google
We are looking for interns to join our team.`;
    const result = parseEmailText(email, NOW);
    expect(result.type).toBe(OpportunityType.INTERNSHIP);
  });

  it('detects fellowship type', () => {
    const email = `Subject: NSF Fellowship Program
Applications are open for the fellowship program.`;
    const result = parseEmailText(email, NOW);
    expect(result.type).toBe(OpportunityType.FELLOWSHIP);
  });

  it('detects scholarship type', () => {
    const email = `Subject: Merit Scholarship Application
Apply for our annual scholarship today.`;
    const result = parseEmailText(email, NOW);
    expect(result.type).toBe(OpportunityType.SCHOLARSHIP);
  });

  it('extracts deadline date from email body', () => {
    const email = `Subject: Job Application
Please submit your application by December 20, 2025.`;
    const result = parseEmailText(email, NOW);
    expect(result.deadline).toBeTruthy();
    if (result.deadline) {
      const d = new Date(result.deadline);
      expect(d.getMonth()).toBe(11); // December
      expect(d.getDate()).toBe(20);
    }
  });

  it('extracts action items from bullet list', () => {
    const email = `Subject: Internship
Deadline: December 20, 2025

Please complete the following:
- Submit your resume
- Complete the coding challenge
- Apply via our portal`;
    const result = parseEmailText(email, NOW);
    expect(result.requiredActions).toBeDefined();
    expect(Array.isArray(result.requiredActions)).toBe(true);
    expect(result.requiredActions!.length).toBeGreaterThan(0);
  });

  it('extracts action items from numbered list', () => {
    const email = `Subject: Application Steps

1. Apply online
2. Submit portfolio
3. Complete assessment`;
    const result = parseEmailText(email, NOW);
    expect(result.requiredActions).toBeDefined();
    expect(result.requiredActions!.length).toBeGreaterThan(0);
  });

  it('sets default status to NOT_STARTED', () => {
    const result = parseEmailText('Subject: Test\nSome content here.', NOW);
    expect(result.status).toBe(ApplicationStatus.NOT_STARTED);
  });

  it('returns empty object for empty string', () => {
    const result = parseEmailText('', NOW);
    expect(Object.keys(result)).toHaveLength(0);
  });

  it('returns empty object for whitespace-only input', () => {
    const result = parseEmailText('   \n\n  ', NOW);
    expect(Object.keys(result)).toHaveLength(0);
  });

  it('handles full realistic email', () => {
    const email = `From: MIT Hackathon Team <team@hackmit.org>
Subject: HackMIT 2024 — Application Deadline Reminder

Hi hacker!

The deadline to apply for HackMIT 2024 is September 20, 2025.

To apply:
- Complete the application form
- Submit your GitHub profile
- Attend the kickoff event

Questions? Email us at help@hackmit.org

Best,
HackMIT Team`;
    const result = parseEmailText(email, NOW);
    expect(result.title).toBeTruthy();
    expect(result.type).toBe(OpportunityType.HACKATHON);
    expect(result.deadline).toBeTruthy();
    expect(result.requiredActions?.length).toBeGreaterThan(0);
  });

  it('caps required actions at 8', () => {
    const many = Array.from({ length: 15 }, (_, i) => `- Apply step ${i + 1}`).join('\n');
    const email = `Subject: Test\n${many}`;
    const result = parseEmailText(email, NOW);
    expect(result.requiredActions!.length).toBeLessThanOrEqual(8);
  });
});
