import { PANEL_SPLIT, ROLE, SAM, spread, type CandidateStatus, type Recommendation } from './data';
import { DEMO } from './people';

/**
 * Ask Donna's built-in answers, ported from app/src/founder/donnaAnswers.ts (the app's fallback when its
 * ElevenLabs chat agent is unset). No model call: Donna answers from the same candidate data the dashboard shows.
 */

export interface Person {
  name: string;
  status: CandidateStatus;
  topProject: string;
  hasApproval: boolean;
  evaluation: {
    recommendation: Recommendation;
    overall: number;
    personas: Array<{ name: string; score: number; rationale: string }>;
    criteria: Array<{ name: string; score: number; quote: string }>;
    redFlags: string[];
    standoutQuote: string;
  };
}

/** Sam (whose status follows the demo's approval flow) plus the seven seeded demo candidates. */
export function people(samStatus: CandidateStatus, samHasApproval: boolean): Person[] {
  return [
    { name: SAM.name, status: samStatus, topProject: SAM.dossier.topProject, hasApproval: samHasApproval, evaluation: SAM.evaluation },
    ...DEMO.map((d) => ({ name: d.name, status: d.status, topProject: d.dossier.topProject, hasApproval: false, evaluation: d.scorecard })),
  ];
}

// Donna never weighs these (AGENTS.md guardrails), so she says so instead of answering.
const PROTECTED =
  /\b(age|old|young|family|kids?|children|married|pregnan\w*|religio\w*|church|faith|health|disab\w*|race|ethnic\w*|origin|nationality|accent|gender|sexual\w*)\b/i;

const recLabel = (c: Person) =>
  c.evaluation.recommendation === 'PASS' ? 'Advance' : c.evaluation.recommendation === 'MAYBE' ? 'Maybe' : 'Pass';
const first = (c: Person) => c.name.split(' ')[0];
const noDot = (s: string) => s.replace(/[.\s]+$/, '');
const panelSpread = (c: Person) => spread(c.evaluation.personas.map((p) => p.score));

function profile(c: Person): string {
  const e = c.evaluation;
  const best = [...e.criteria].sort((a, b) => b.score - a.score)[0];
  return [
    `${c.name}: ${recLabel(c)}, ${e.overall.toFixed(1)} overall.`,
    `Built ${c.topProject}.`,
    best ? `Strongest on ${best.name.toLowerCase()} (${best.score}/10): "${best.quote}"` : '',
    `Panel: ${e.personas.map((p) => `${p.name} ${p.score}`).join(' · ')}.`,
    e.redFlags.length ? `Watch for: ${e.redFlags.map(noDot).join('; ')}.` : 'No red flags.',
  ]
    .filter(Boolean)
    .join('\n');
}

export function answer(question: string, candidates: Person[]): string {
  const q = question.toLowerCase();
  const scored = [...candidates].sort((a, b) => b.evaluation.overall - a.evaluation.overall);
  const forRole = ` for ${ROLE.title}`;

  if (PROTECTED.test(q)) {
    return "I don't look at that, and I don't ask about it on calls. I only score what people built and how they explain it.";
  }

  const named = candidates.find((c) => q.includes(c.name.toLowerCase()) || new RegExp(`\\b${first(c).toLowerCase()}\\b`).test(q));
  if (named) return profile(named);

  if (/disagree|split|panel|conflict/.test(q)) {
    const split = scored.filter((c) => panelSpread(c) >= PANEL_SPLIT);
    if (!split.length) return `The panel agreed on everyone${forRole}.`;
    return split
      .map((c) => {
        const ps = [...c.evaluation.personas].sort((a, b) => b.score - a.score);
        const hi = ps[0];
        const lo = ps[ps.length - 1];
        return `${c.name}: ${hi.name} gave ${hi.score} ("${hi.rationale}") but ${lo.name} gave ${lo.score} ("${lo.rationale}").`;
      })
      .join('\n\n');
  }

  if (/red flag|concern|worr|risk/.test(q)) {
    const flagged = scored.filter((c) => c.evaluation.redFlags.length);
    if (!flagged.length) return 'No red flags so far.';
    return flagged.map((c) => `${c.name}:\n${c.evaluation.redFlags.map((f) => `• ${f}`).join('\n')}`).join('\n\n');
  }

  if (/need|approv|wait|pending|me\b/.test(q)) {
    const waiting = candidates.filter((c) => c.status === 'AWAITING_APPROVAL');
    if (!waiting.length) return 'Nothing is waiting on you.';
    return `${waiting.length} waiting on you:\n${waiting
      .map((c) => `• ${c.name}: ${c.hasApproval ? 'intro is drafted, needs your Approve before anything is sent' : 'panel result needs your read'}`)
      .join('\n')}`;
  }

  if (/meet|best|top|advance|shortlist|who should|strongest|hire/.test(q)) {
    const go = scored.filter((c) => c.evaluation.recommendation === 'PASS');
    if (!go.length) return `No one is a clear advance yet${forRole}. Closest is ${scored[0].name} at ${scored[0].evaluation.overall.toFixed(1)}.`;
    return `Meet ${go.map((c) => `${c.name} (${c.evaluation.overall.toFixed(1)})`).join(' and ')}.\n${go
      .map((c) => `${first(c)}: "${c.evaluation.standoutQuote}"`)
      .join('\n')}`;
  }

  if (/how many|count|stats|summary|overview|today/.test(q)) {
    const booked = candidates.filter((c) => c.status === 'BOOKED').length;
    const waiting = candidates.filter((c) => c.status === 'AWAITING_APPROVAL').length;
    return `${scored.length} screened${forRole}, ${waiting} waiting on you, ${booked} booked.\nTop score: ${scored[0].name}, ${scored[0].evaluation.overall.toFixed(1)}.`;
  }

  return `I can answer from the screens I've run${forRole}. Try:\n• Who should I meet this week?\n• Where did the panel disagree?\n• Any red flags?\n• Tell me about ${first(scored[0])}`;
}
