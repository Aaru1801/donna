import CALL from './call.json';
// Site build: transcript times and the call length come from the stitched call audio (call.json).
const T = (i: number) => Math.round(CALL.turns[i].start * 10) / 10;
export const CALL_SECS = Math.round(CALL.total);

// Demo data for the video, copied from the Donna app so every screen shows what the app shows for it:
// - app/src/server/fixtures.ts: the "Acme (demo)" role and Sam Rivera's dossier, call, scorecard and invite
// - app/src/server/demoCandidates.ts: the seven other demo candidates (scores, panel, status, call length)
// - app/src/server/operations.ts and integrations/alter.ts: the timeline and invite wording
// Everyone here is made up. Sam's GitHub handle reads as a demo persona so it points at no real account.

export type Recommendation = 'PASS' | 'MAYBE' | 'REJECT';
export type CandidateStatus =
  | 'APPLIED'
  | 'RESEARCHING'
  | 'READY'
  | 'CALLING'
  | 'EVALUATING'
  | 'AWAITING_APPROVAL'
  | 'BOOKED'
  | 'REJECTED';

export interface Turn {
  i: number;
  role: 'agent' | 'user';
  text: string;
  t: number;
}
export interface Persona {
  name: string;
  score: number;
  rationale: string;
}
export interface Criterion {
  name: string;
  score: number;
  evidenceTurn: number;
  quote: string;
}
export interface Evaluation {
  recommendation: Recommendation;
  overall: number;
  personas: Persona[];
  criteria: Criterion[];
  redFlags: string[];
  standoutQuote: string;
  feedback: { strengths: [string, string]; sharpen: string };
}
export interface Dossier {
  summary: string;
  topProject: string;
  highlights: string[];
  claimsToVerify: string[];
  tailoredQuestions: string[];
  sources: { fiber: boolean; ploid: boolean; github: boolean };
}

export const ROLE = {
  id: 'role-demo-founding-eng',
  title: 'Founding Engineer',
  companyName: 'Acme (demo)',
  founderName: 'Alex',
  rubric: ['Shipped real systems', 'Depth on own project', 'Communication'],
  isOfficialPosting: false,
};

/** Shown in the address bar only. */
export const URL_ID = 'cmhx4q7a20007oh3l';

export const SAM = {
  id: 'candidate-fixture-001',
  name: 'Sam Rivera',
  first: 'Sam',
  email: 'sam@example.com',
  githubUser: 'samrivera-demo',
  durationSecs: CALL_SECS,
  dossier: {
    summary:
      'Third-year Waterloo CS student. Two internships on backend infrastructure; maintains an open-source rate limiter with about 400 GitHub stars.',
    topProject: 'a Redis-backed rate limiter library',
    highlights: [
      'Backend intern on a payments team, worked on idempotency keys',
      'Open-source rate limiter, about 400 stars, used in two other projects',
      'Hackathon winner with a voice-controlled spreadsheet',
    ],
    claimsToVerify: [
      'Says the rate limiter handles 50k requests per second',
      'Lists Kubernetes experience but no repo uses it',
    ],
    tailoredQuestions: [
      'Your rate limiter claims 50k requests per second. How did you measure that, and what broke first?',
      'On the payments team, what went wrong with idempotency keys and how did you find out?',
      'If you joined tomorrow, what would you want to own in your first two weeks?',
    ],
    sources: { fiber: true, ploid: false, github: true },
  } satisfies Dossier,
  transcript: [
    {
      i: 0,
      role: 'agent',
      t: T(0),
      text: 'Hi Sam, this is Donna, an AI assistant calling for Alex at Acme. This call is recorded. I saw your Redis rate limiter. Got a few minutes for a quick screen?',
    },
    { i: 1, role: 'user', t: T(1), text: 'Yeah, for sure.' },
    {
      i: 2,
      role: 'agent',
      t: T(2),
      text: 'Your README says it handles 50k requests a second. How did you measure that, and what broke first?',
    },
    {
      i: 3,
      role: 'user',
      t: T(3),
      text: 'I load tested with k6 against a single Redis node. The first thing that broke was the Lua script, because I was doing a sorted set trim on every call, so p99 jumped. I moved to a fixed window with a token bucket fallback and it went from about 12k to 50k.',
    },
    { i: 4, role: 'agent', t: T(4), text: 'Nice. On the payments team, what went wrong with idempotency keys?' },
    {
      i: 5,
      role: 'user',
      t: T(5),
      text: "Honestly I mostly read the code. I think there was some issue with retries but I wasn't really on that part.",
    },
    { i: 6, role: 'agent', t: T(6), text: "Fair enough. What's one thing you'd want to own in your first two weeks?" },
    {
      i: 7,
      role: 'user',
      t: T(7),
      text: "The API gateway. I'd want to put real rate limiting and tracing in front of it, because that's where I've actually built stuff, and I'd write down what I find in the first week before changing anything.",
    },
    { i: 8, role: 'agent', t: T(8), text: "Thanks Sam, I'll pass my notes to Alex." },
  ] satisfies Turn[],
  evaluation: {
    recommendation: 'PASS',
    overall: 7.6,
    personas: [
      {
        name: 'Principal Engineer',
        score: 8.5,
        rationale: 'Clear, specific account of a real performance bottleneck and the fix, with numbers.',
      },
      {
        name: 'YC Founder',
        score: 8,
        rationale: "Knows what they'd own on day one and would write things down before changing them.",
      },
      {
        name: 'BS Detector',
        score: 6,
        rationale:
          'The 50k claim held up under a follow-up. Was candid about not working on idempotency, which cuts a resume line.',
      },
    ],
    criteria: [
      {
        name: 'Shipped real systems',
        score: 8,
        evidenceTurn: 3,
        quote:
          'The first thing that broke was the Lua script, because I was doing a sorted set trim on every call, so p99 jumped.',
      },
      {
        name: 'Depth on own project',
        score: 9,
        evidenceTurn: 3,
        quote: 'I moved to a fixed window with a token bucket fallback and it went from about 12k to 50k.',
      },
      {
        name: 'Communication',
        score: 6,
        evidenceTurn: 5,
        quote: "Honestly I mostly read the code. I think there was some issue with retries but I wasn't really on that part.",
      },
    ],
    redFlags: [
      'Resume lists idempotency work on the payments team; on the call they said they mostly read the code.',
    ],
    standoutQuote: "I'd write down what I find in the first week before changing anything.",
    feedback: {
      strengths: [
        'You explained a real bottleneck and your fix with concrete numbers.',
        'You had a clear, grounded plan for your first two weeks.',
      ],
      sharpen:
        "Only list resume work you can talk about in depth; the idempotency line invited a question you couldn't answer.",
    },
  } satisfies Evaluation,
};

/** One row per candidate for the founder's ranked table and sidebar. */
export interface RosterEntry {
  id: string;
  name: string;
  topProject: string;
  status: CandidateStatus;
  recommendation: Recommendation;
  overall: number;
  personas: number[];
  criteria: number[];
  standoutQuote: string;
  durationSecs: number;
}

// Newest first, the order the app's listCandidates returns (createdAt desc): Sam just applied, then the
// seven demo candidates in reverse seed order. Call lengths use demoCandidates.ts's own formula.
export const ROSTER: RosterEntry[] = [
  {
    id: SAM.id,
    name: SAM.name,
    topProject: SAM.dossier.topProject,
    status: 'AWAITING_APPROVAL',
    recommendation: 'PASS',
    overall: 7.6,
    personas: [8.5, 8, 6],
    criteria: [8, 9, 6],
    standoutQuote: SAM.evaluation.standoutQuote,
    durationSecs: CALL_SECS,
  },
  {
    id: 'candidate-demo-kevin',
    name: 'Kevin Brooks',
    topProject: 'a Go billing service',
    status: 'REJECTED',
    recommendation: 'REJECT',
    overall: 3.6,
    personas: [5, 3, 3],
    criteria: [5, 4, 2],
    standoutQuote: '',
    durationSecs: 44,
  },
  {
    id: 'candidate-demo-ravi',
    name: 'Ravi Patel',
    topProject: 'a Kubernetes autoscaling operator',
    status: 'REJECTED',
    recommendation: 'REJECT',
    overall: 2.2,
    personas: [2, 3, 1.5],
    criteria: [2, 1, 4],
    standoutQuote: '',
    durationSecs: 40,
  },
  {
    id: 'candidate-demo-chloe',
    name: 'Chloe Martin',
    topProject: 'a React component library for a fintech dashboard',
    status: 'AWAITING_APPROVAL',
    recommendation: 'MAYBE',
    overall: 5.4,
    personas: [5, 6, 5],
    criteria: [6, 5, 6],
    standoutQuote: '',
    durationSecs: 41,
  },
  {
    id: 'candidate-demo-derek',
    name: 'Derek Vance',
    topProject: 'a Shopify upsell plugin, built by contractors',
    status: 'REJECTED',
    recommendation: 'REJECT',
    overall: 3.8,
    personas: [2, 7, 3],
    criteria: [3, 2, 7],
    standoutQuote: '',
    durationSecs: 46,
  },
  {
    id: 'candidate-demo-tyler',
    name: 'Tyler Nguyen',
    topProject: 'a tutorial Twitter clone',
    status: 'REJECTED',
    recommendation: 'REJECT',
    overall: 2.4,
    personas: [2, 3, 2],
    criteria: [1, 2, 4],
    standoutQuote: '',
    durationSecs: 42,
  },
  {
    id: 'candidate-demo-jordan',
    name: 'Jordan Blake',
    topProject: 'a to-do app built from a course',
    status: 'REJECTED',
    recommendation: 'REJECT',
    overall: 3.1,
    personas: [2.5, 4, 2],
    criteria: [2, 3, 4],
    standoutQuote: '',
    durationSecs: 43,
  },
  {
    id: 'candidate-demo-maya',
    name: 'Maya Okafor',
    topProject: 'pgslice-sync, a Postgres logical replication tool',
    status: 'AWAITING_APPROVAL',
    recommendation: 'PASS',
    overall: 9.1,
    personas: [9.5, 9, 8.5],
    criteria: [10, 9, 9],
    standoutQuote: "I'd keep the cursor next to the source now, and I wrote that up as issue 212 with the fix plan.",
    durationSecs: 91,
  },
];

export const PANEL_SPLIT = 3;
export const spread = (p: number[]) => Math.max(...p) - Math.min(...p);

/** The app's rankByFit with default preferences: weighted criteria average (all weights 1), stable sort. */
export function ranked(): Array<{ c: RosterEntry; fit: number }> {
  return ROSTER.map((c) => ({ c, fit: Math.round((c.criteria.reduce((s, x) => s + x, 0) / c.criteria.length) * 10) / 10 })).sort(
    (a, b) => b.fit - a.fit,
  );
}

/** The sidebar's thread list: sorted by panel overall. */
export const threads = () => [...ROSTER].sort((a, b) => b.overall - a.overall);

/** Ask Donna's answer to "Who should I meet this week?", from app/src/founder/donnaAnswers.ts. */
export function meetAnswer(): string {
  const go = [...ROSTER].sort((a, b) => b.overall - a.overall).filter((c) => c.recommendation === 'PASS');
  return `Meet ${go.map((c) => `${c.name} (${c.overall.toFixed(1)})`).join(' and ')}.\n${go
    .map((c) => `${c.name.split(' ')[0]}: "${c.standoutQuote}"`)
    .join('\n')}`;
}

export function fmtDuration(s: number): string {
  const m = Math.floor(s / 60);
  const r = Math.round(s % 60);
  return `${m}:${r.toString().padStart(2, '0')}`;
}

// The invite Donna drafts (alter.ts emailDraft with no DEMO_INVITE_TO set) and what Alter records.
/** Two weekdays from today at 3:00 PM, so the proposed slot is never in the past. */
export const SLOT_LABEL = (() => {
  const d = new Date();
  for (let added = 0; added < 2; ) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) added++;
  }
  return `${d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}, 3:00 PM`;
})();
export const INVITE = {
  to: SAM.email,
  subject: `Interview with ${ROLE.founderName} at ${ROLE.companyName}`,
  body: `Hi Sam, thanks for the chat with Donna. ${ROLE.founderName} would like to meet on ${SLOT_LABEL} ET about the ${ROLE.title} role. The calendar invite is attached. Reply here if that doesn't work.`,
};
const PROPOSAL_REF = 'apr_7Kq2mX9dLw';
const ATTEMPT_REF = 'apr_9Tn4bR2wQe';
export const DENIAL = {
  time: '3:43:12 PM',
  reason: 'Alter: approval required. Request held, not executed (status pending).',
  auditRef: ATTEMPT_REF,
};

export type EventKind =
  | 'applied'
  | 'research_done'
  | 'call_started'
  | 'call_ended'
  | 'evaluated'
  | 'booking_proposed'
  | 'denied_attempt'
  | 'approved'
  | 'rejected'
  | 'invite_sent';
export interface TimelineEvent {
  id: string;
  kind: EventKind;
  at: string;
  detail: string;
}

const BASE_EVENTS: TimelineEvent[] = [
  { id: 'e1', kind: 'applied', at: '3:31 PM', detail: `${SAM.name} applied for ${ROLE.title}` },
  { id: 'e2', kind: 'research_done', at: '3:31 PM', detail: SAM.dossier.summary },
  { id: 'e3', kind: 'call_started', at: '3:32 PM', detail: '' },
  { id: 'e4', kind: 'call_ended', at: '3:34 PM', detail: `9 turns, ${CALL_SECS}s` },
  {
    id: 'e5',
    kind: 'evaluated',
    at: '3:34 PM',
    detail: 'PASS, overall 7.6 (scored by the ElevenLabs LLM against the scoring guidelines)',
  },
];

export type ApprovalStage = 'none' | 'drafting' | 'proposed' | 'trying' | 'denied' | 'booking' | 'approved';

/** The candidate's timeline at each point of the approval flow. */
export function eventsFor(stage: ApprovalStage): TimelineEvent[] {
  const ev = [...BASE_EVENTS];
  const at = (s: ApprovalStage[]) => s.includes(stage);
  if (at(['proposed', 'trying', 'denied', 'booking', 'approved'])) {
    ev.push({
      id: 'e6',
      kind: 'booking_proposed',
      at: '3:42 PM',
      detail: `${SLOT_LABEL} ET held by Alter for founder approval (approval ${PROPOSAL_REF}, expires 3:57:41 PM)`,
    });
  }
  if (at(['denied', 'booking', 'approved'])) {
    ev.push({
      id: 'e7',
      kind: 'denied_attempt',
      at: '3:43 PM',
      detail: `Donna tried to book without approval. ${DENIAL.reason} [${ATTEMPT_REF}]`,
    });
  }
  if (at(['approved'])) {
    ev.push(
      {
        id: 'e8',
        kind: 'approved',
        at: '3:43 PM',
        detail: `Founder approved; Alter verified the approver and released the held write (approval ${PROPOSAL_REF}).`,
      },
      {
        id: 'e9',
        kind: 'invite_sent',
        at: '3:43 PM',
        detail: `Google Calendar event 5q0f7c2m9k3l1t8r6v created through Alter; invite emailed to ${SAM.email}.`,
      },
    );
  }
  return ev;
}
