import { Opportunity, OpportunityType, ApplicationStatus } from '@/types';
import { generateId } from './localStorage';
import { calculatePriority } from './priorityCalculator';

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(23, 59, 0, 0);
  return d.toISOString();
}

function makeOpp(
  partial: Omit<Opportunity, 'id' | 'createdAt' | 'updatedAt' | 'priority' | 'isPriorityManual'>,
): Opportunity {
  const now = new Date().toISOString();
  return {
    ...partial,
    id: generateId(),
    priority: calculatePriority(partial.deadline),
    isPriorityManual: false,
    isDemo: true,
    createdAt: now,
    updatedAt: now,
  };
}

export function generateDemoData(): Opportunity[] {
  return [
    // === CRITICAL (≤ 3 days) ===
    makeOpp({
      title: 'Google Summer of Code — Application Deadline',
      organization: 'Google',
      deadline: daysFromNow(1),
      type: OpportunityType.INTERNSHIP,
      status: ApplicationStatus.IN_PROGRESS,
      description:
        'Google Summer of Code is a global program focused on bringing more student developers into open source software development. Work on a 10-week programming project during the summer.',
      requiredActions: [
        'Submit project proposal via GSoC portal',
        'Attach resume and GitHub profile',
        'Write 1-2 page project plan',
        'Get mentor approval before submission',
      ],
      sourceUrl: 'https://summerofcode.withgoogle.com',
      notes: '⚠️ Demo data — deadline is illustrative',
      isDemo: true,
    }),

    makeOpp({
      title: 'HackMIT 2026 — Hacker Registration Closes',
      organization: 'MIT',
      deadline: daysFromNow(2),
      type: OpportunityType.HACKATHON,
      status: ApplicationStatus.NOT_STARTED,
      description:
        'HackMIT is one of the largest hackathons in the world. Build something in 24 hours and compete for prizes and recognition.',
      requiredActions: [
        'Complete hacker application form',
        'Submit GitHub profile link',
        'Select preferred track (AI, Sustainability, Health)',
      ],
      sourceUrl: 'https://hackmit.org',
      notes: '⚠️ Demo data — deadline is illustrative',
      isDemo: true,
    }),

    makeOpp({
      title: 'Jane Street Capital — Software Engineering Internship',
      organization: 'Jane Street',
      deadline: daysFromNow(3),
      type: OpportunityType.INTERNSHIP,
      status: ApplicationStatus.IN_PROGRESS,
      description:
        'Jane Street seeks curious and driven individuals for summer internships in software engineering. Work on real trading systems alongside experienced engineers.',
      requiredActions: [
        'Submit online application',
        'Complete the online assessment (90 min)',
        'Prepare for technical interview (Haskell/OCaml preferred)',
      ],
      contactEmail: 'campus@janestreet.com',
      notes: '⚠️ Demo data — deadline is illustrative',
      isDemo: true,
    }),

    // === HIGH (4-7 days) ===
    makeOpp({
      title: 'Palantir — Forward Deployed Software Engineer',
      organization: 'Palantir Technologies',
      deadline: daysFromNow(5),
      type: OpportunityType.JOB,
      status: ApplicationStatus.NOT_STARTED,
      description:
        'FDSEs work alongside clients to solve their hardest problems with Palantir software. You will help design, build, and deploy solutions in real-world environments.',
      requiredActions: [
        'Apply at palantir.com/careers',
        'Prepare 2 strong behavioral examples (STAR format)',
        'Complete a take-home coding challenge',
      ],
      sourceUrl: 'https://palantir.com/careers',
      notes: '⚠️ Demo data — deadline is illustrative',
      isDemo: true,
    }),

    makeOpp({
      title: 'NASA OSTEM — STEM Engagement Internship',
      organization: 'NASA',
      deadline: daysFromNow(5),
      type: OpportunityType.INTERNSHIP,
      status: ApplicationStatus.IN_PROGRESS,
      description:
        'Work with NASA scientists and engineers on real missions. The OSTEM internship program offers 10-16 week opportunities at NASA centers across the USA.',
      requiredActions: [
        'Create account at intern.nasa.gov',
        'Submit unofficial transcripts',
        'Write 500-word personal statement',
        'Request faculty recommendation letter',
      ],
      sourceUrl: 'https://intern.nasa.gov',
      notes: '⚠️ Demo data — deadline is illustrative',
      isDemo: true,
    }),

    makeOpp({
      title: 'Y Combinator — W2026 Batch Application',
      organization: 'Y Combinator',
      deadline: daysFromNow(7),
      type: OpportunityType.COMPETITION,
      status: ApplicationStatus.NOT_STARTED,
      description:
        'YC backs the most innovative early-stage startups. Apply to the Winter 2026 batch for $500K investment and 3 months of intensive startup support.',
      requiredActions: [
        'Complete application on apply.ycombinator.com',
        'Record 1-minute intro video',
        'Prepare product demo or prototype',
        'Co-founder agreements in place',
      ],
      sourceUrl: 'https://ycombinator.com/apply',
      notes: '⚠️ Demo data — deadline is illustrative',
      isDemo: true,
    }),

    makeOpp({
      title: 'MLH Global Hack Week — Registration',
      organization: 'Major League Hacking',
      deadline: daysFromNow(6),
      type: OpportunityType.HACKATHON,
      status: ApplicationStatus.SUBMITTED,
      description:
        'MLH Global Hack Week is a week-long celebration of hacking and building. Attend workshops, complete challenges, and earn prizes.',
      requiredActions: [
        'Register at mlh.io/ghw',
        'Join the Discord server',
        'Attend at least 3 daily workshops',
      ],
      sourceUrl: 'https://mlh.io',
      notes: '⚠️ Demo data — deadline is illustrative',
      isDemo: true,
    }),

    // === MEDIUM (8-14 days) ===
    makeOpp({
      title: 'Figma — Product Design Internship (Summer)',
      organization: 'Figma',
      deadline: daysFromNow(10),
      type: OpportunityType.INTERNSHIP,
      status: ApplicationStatus.NOT_STARTED,
      description:
        'Work on the Figma product alongside senior designers and engineers. Build features used by millions of designers worldwide.',
      requiredActions: [
        'Submit portfolio (3-5 case studies)',
        'Complete design challenge prompt',
        'Prepare for 3-round interview process',
      ],
      contactEmail: 'design-recruiting@figma.com',
      notes: '⚠️ Demo data — deadline is illustrative',
      isDemo: true,
    }),

    makeOpp({
      title: 'Knight-Hennessy Scholars Program — Application',
      organization: 'Stanford University',
      deadline: daysFromNow(12),
      type: OpportunityType.SCHOLARSHIP,
      status: ApplicationStatus.IN_PROGRESS,
      description:
        'The Knight-Hennessy Scholars program funds graduate education at Stanford University. Full funding for any graduate program, plus leadership development.',
      requiredActions: [
        'Submit application essays (3 prompts)',
        'Request 3 letters of recommendation',
        'Complete standardized test scores (GRE/GMAT)',
        'Submit undergraduate transcripts',
      ],
      sourceUrl: 'https://knight-hennessy.stanford.edu',
      notes: '⚠️ Demo data — deadline is illustrative',
      isDemo: true,
    }),

    makeOpp({
      title: 'Andreessen Horowitz — a16z Cultural Leadership Fund',
      organization: 'Andreessen Horowitz',
      deadline: daysFromNow(11),
      type: OpportunityType.FELLOWSHIP,
      status: ApplicationStatus.NOT_STARTED,
      description:
        'The a16z Cultural Leadership Fund connects Black professionals with leading companies in tech and venture capital through fellowships and direct investments.',
      requiredActions: [
        'Complete online application',
        'Write 2-page statement of purpose',
        'Provide two professional references',
      ],
      sourceUrl: 'https://a16z.com/cultural-leadership-fund',
      notes: '⚠️ Demo data — deadline is illustrative',
      isDemo: true,
    }),

    makeOpp({
      title: 'SpaceX — Software Engineer, Starlink Division',
      organization: 'SpaceX',
      deadline: daysFromNow(14),
      type: OpportunityType.JOB,
      status: ApplicationStatus.NOT_STARTED,
      description:
        "Work on the software systems powering the world's largest satellite constellation. Requires passion for the mission and willingness to work at an intense pace.",
      requiredActions: [
        'Apply via spacex.com/careers',
        'Technical phone screen (data structures focus)',
        'Onsite interview (5 rounds)',
      ],
      sourceUrl: 'https://spacex.com/careers',
      notes: '⚠️ Demo data — deadline is illustrative',
      isDemo: true,
    }),

    makeOpp({
      title: 'MIT Media Lab — NeCSys Research Fellowship',
      organization: 'MIT',
      deadline: daysFromNow(13),
      type: OpportunityType.FELLOWSHIP,
      status: ApplicationStatus.IN_PROGRESS,
      description:
        'Join the Network and Computer Systems group at MIT Media Lab to conduct cutting-edge research in distributed systems and human-computer interaction.',
      requiredActions: [
        'Email research statement to lab director',
        'Attach 2 writing samples or publications',
        'Schedule informational call',
      ],
      notes: '⚠️ Demo data — deadline is illustrative',
      isDemo: true,
    }),

    // === LOW (> 14 days) ===
    makeOpp({
      title: 'NSF Graduate Research Fellowship Program',
      organization: 'National Science Foundation',
      deadline: daysFromNow(30),
      type: OpportunityType.SCHOLARSHIP,
      status: ApplicationStatus.NOT_STARTED,
      description:
        'The NSF GRFP recognizes and supports outstanding graduate students in STEM. Provides 3 years of financial support and a $37,000 annual stipend.',
      requiredActions: [
        'Create account at research.gov',
        'Write Personal Statement (3 pages)',
        'Write Research Statement (2 pages)',
        'Request 3 reference letters',
        'Review NSF merit review criteria',
      ],
      sourceUrl: 'https://nsfgrfp.org',
      notes: '⚠️ Demo data — deadline is illustrative',
      isDemo: true,
    }),

    makeOpp({
      title: 'Stripe — New Grad Software Engineer',
      organization: 'Stripe',
      deadline: daysFromNow(21),
      type: OpportunityType.JOB,
      status: ApplicationStatus.INTERVIEW,
      description:
        'Stripe builds the economic infrastructure for the internet. New grad engineers join as full contributors from day one on products that process trillions of dollars.',
      requiredActions: [
        'Complete phone screen (passed)',
        'Prepare for onsite: 4 coding + 1 system design',
        'Review Stripe API documentation',
        'Prepare questions about team structure',
      ],
      sourceUrl: 'https://stripe.com/jobs',
      notes: 'Phone screen complete. Onsite scheduled. ⚠️ Demo data.',
      isDemo: true,
    }),

    makeOpp({
      title: 'Open Source: React Core — GSOC Project',
      organization: 'Meta Open Source',
      deadline: daysFromNow(45),
      type: OpportunityType.COMPETITION,
      status: ApplicationStatus.NOT_STARTED,
      description:
        'Contribute to the React core team during Google Summer of Code. Projects include performance improvements, documentation, and new feature development.',
      requiredActions: [
        'Make 1-2 starter contributions to React repo',
        'Identify a mentor in the community',
        'Draft project proposal',
        'Review React RFC process',
      ],
      sourceUrl: 'https://github.com/facebook/react',
      notes: '⚠️ Demo data — deadline is illustrative',
      isDemo: true,
    }),
  ];
}
