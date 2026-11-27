import React, { useEffect, useRef, useState } from 'react';
import * as player from '../../audio';
import { go, href } from '../../router';
import { useTheme } from '../../theme';
import { answer, people } from '../answers';
import CALL from '../call.json';
import {
  DENIAL,
  INVITE,
  PANEL_SPLIT,
  ROLE,
  ROSTER,
  SAM,
  SLOT_LABEL,
  eventsFor,
  fmtDuration,
  ranked,
  spread,
  threads,
  type ApprovalStage,
  type CandidateStatus,
  type EventKind,
  type RosterEntry,
  type TimelineEvent,
} from '../data';
import { DotOrb } from '../DotOrb';
import { Avatar, BrandMark, Card, Meter, RailShell, RecBadge, SourceBadges, StatusDot } from '../ui';

// Founder pages, ported from app/src/founder/{FounderSidebar,FounderHome,AskDonna,CandidatePage,ApprovalCard,
// Timeline}.tsx with the same markup, for the "Acme (demo)" role. Only Sam has a full candidate page here.

export type Stage = ApprovalStage | 'rejected';
export interface Booking {
  stage: Stage;
  /** The founder pressed "Try without approval" and saw it blocked. */
  tried: boolean;
}
type SetBooking = React.Dispatch<React.SetStateAction<Booking>>;

const samStatus = (b: Booking): CandidateStatus =>
  b.stage === 'approved' ? 'BOOKED' : b.stage === 'rejected' ? 'REJECTED' : 'AWAITING_APPROVAL';
const statusOf = (c: RosterEntry, b: Booking) => (c.id === SAM.id ? samStatus(b) : c.status);
const NOT_IN_DEMO = 'Only Sam’s screen is in this demo';

const ICONS = {
  overview: 'M3.5 3.5h5v5h-5zM11.5 3.5h5v5h-5zM3.5 11.5h5v5h-5zM11.5 11.5h5v5h-5z',
  link: 'M8.5 11.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5l-1 1M11.5 8.5a3.5 3.5 0 0 0-5 0L4 11a3.5 3.5 0 0 0 5 5l1-1',
  rail: 'M3 5.5A2.5 2.5 0 0 1 5.5 3h9A2.5 2.5 0 0 1 17 5.5v9a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 3 14.5zM8 3v14',
  chevrons: 'm7 7.5 3-3 3 3M7 12.5l3 3 3-3',
  sun: 'M10 13.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM10 1.5v1.5M10 17v1.5M3.99 3.99l1.06 1.06M14.95 14.95l1.06 1.06M1.5 10H3M17 10h1.5M3.99 16.01l1.06-1.06M14.95 5.05l1.06-1.06',
  moon: 'M16.5 11.8A7 7 0 1 1 8.2 3.5a5.6 5.6 0 0 0 8.3 8.3z',
} as const;

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg className="rail-icon" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <path d={ICONS[name]} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function useCollapsed(): [boolean, () => void] {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('donna.rail.collapsed') === '1';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem('donna.rail.collapsed', collapsed ? '1' : '0');
    } catch {
      // private mode
    }
  }, [collapsed]);
  return [collapsed, () => setCollapsed((c) => !c)];
}

/** Copies the candidate screen link (this site's #/apply), like the app's "Share screen link". */
function useShareLink(): [boolean, () => void] {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    const url = `${location.origin}${location.pathname}#/apply`;
    navigator.clipboard?.writeText(url).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      },
      () => go('/apply'),
    );
  };
  return [copied, copy];
}

/** The sidebar's one-line status per candidate (threadStatus in FounderSidebar.tsx). */
function threadStatus(c: RosterEntry, b: Booking): { text: string; tone: 'pass' | 'maybe' | 'muted' | 'accent' } {
  const isSam = c.id === SAM.id;
  if (isSam && b.stage === 'approved') return { text: 'Interview booked', tone: 'pass' };
  if (statusOf(c, b) === 'REJECTED') return { text: 'Closed', tone: 'muted' };
  if (spread(c.personas) >= PANEL_SPLIT) return { text: 'Panel split · needs you', tone: 'maybe' };
  if (c.status === 'AWAITING_APPROVAL') {
    return { text: isSam && b.stage !== 'none' ? 'Waiting on your approval' : 'Ready to book', tone: 'accent' };
  }
  return { text: 'Ready to call', tone: 'muted' };
}

const FounderLayout: React.FC<{ onRole?: boolean; activeId?: string; booking: Booking; children: React.ReactNode }> = ({
  onRole = false,
  activeId,
  booking,
  children,
}) => {
  const [collapsed, toggleCollapsed] = useCollapsed();
  const [copied, copy] = useShareLink();
  const { theme, toggle } = useTheme();
  const company = ROLE.companyName;
  return (
    <RailShell>
      <div className={`founder-layout${collapsed ? ' collapsed' : ''}`}>
        <aside className="rail" aria-label="Founder navigation">
          <div className="rail-top">
            <a className="rail-brand" href={href('/')} aria-label="Donna home">
              <BrandMark />
              <span className="rail-hide">Donna</span>
            </a>
            <button className="rail-btn" onClick={toggleCollapsed} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
              <Icon name="rail" />
            </button>
          </div>

          <label className="rail-company" title={company}>
            <span className="rail-avatar" aria-hidden="true">
              {company[0]}
            </span>
            <select className="rail-company-select rail-hide" value={company} aria-label="Company" onChange={() => undefined}>
              <option>{company}</option>
            </select>
            <span className="rail-hide rail-chev" aria-hidden="true">
              <Icon name="chevrons" />
            </span>
          </label>

          <nav className="rail-nav" aria-label="Views">
            <a className="rail-item" href={href('/founder')} title="Overview">
              <Icon name="overview" />
              <span className="rail-hide">Overview</span>
              <span className="rail-count rail-hide">{ROSTER.length}</span>
            </a>
            <button type="button" className="rail-item" onClick={copy} title="Copy the candidate screen link">
              <Icon name="link" />
              <span className="rail-hide">{copied ? 'Link copied' : 'Share screen link'}</span>
            </button>
          </nav>

          <div className="rail-scroll rail-hide">
            <nav className="rail-section" aria-label="Roles">
              <span className="rail-label">Roles</span>
              <a className={`rail-item text${onRole && !activeId ? ' on' : ''}`} href={href('/founder')}>
                <span className="rail-text">{ROLE.title}</span>
                <span className="rail-count">{ROSTER.length}</span>
              </a>
            </nav>

            <nav className="rail-section" aria-label="Candidates">
              <span className="rail-label">Candidates</span>
              {threads().map((c) => {
                const s = threadStatus(c, booking);
                const on = c.id === activeId;
                const hot = s.tone === 'accent' || s.tone === 'maybe';
                const isSam = c.id === SAM.id;
                return (
                  <a
                    key={c.id}
                    className={`rail-item text${on ? ' on' : ''}${s.text === 'Closed' ? ' dim' : ''}${isSam ? '' : ' is-static'}`}
                    title={isSam ? `${c.name} · ${s.text}` : `${c.name} · ${s.text} (${NOT_IN_DEMO})`}
                    href={isSam ? href('/founder/sam') : undefined}
                  >
                    <Avatar id={c.id} name={c.name} size={22} />
                    <span className="rail-text">{c.name}</span>
                    {hot && <i className="rail-dot" aria-label={s.text} />}
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="rail-foot">
            <span className="rail-me" title={`${ROLE.founderName}, founder`}>
              <Avatar id="founder-demo-alex" name={ROLE.founderName} size={30} />
              <span className="rail-me-text rail-hide">
                <strong>{ROLE.founderName}</strong>
                <small>Founder · {company}</small>
              </span>
            </span>
            <button className="rail-btn" onClick={toggle} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} title="Toggle theme">
              <Icon name={theme === 'light' ? 'moon' : 'sun'} />
            </button>
          </div>
        </aside>
        <div className="founder-main">{children}</div>
      </div>
    </RailShell>
  );
};

function PanelBars({ personas }: { personas: number[] }) {
  return (
    <span className="panel-bars">
      {personas.map((p, k) => (
        <i key={k} style={{ height: `${Math.max(12, p * 10)}%` }} />
      ))}
    </span>
  );
}

const SUGGESTIONS = ['Who should I meet this week?', 'Where did the panel disagree?', 'Any red flags?', 'What needs me?'];
type Msg = { role: 'user' | 'donna'; text: string };

function AskDonna({ booking }: { booking: Booking }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState('');
  const [streaming, setStreaming] = useState<string | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearInterval(timer.current), []);
  useEffect(() => {
    viewport.current?.scrollTo({ top: viewport.current.scrollHeight });
  }, [msgs, streaming]);

  const ask = (q: string) => {
    if (!q.trim() || streaming !== null) return;
    const full = answer(q, people(samStatus(booking), booking.stage !== 'none' && booking.stage !== 'drafting'));
    setMsgs((m) => [...m, { role: 'user', text: q.trim() }]);
    setDraft('');
    setStreaming('');
    let n = 0;
    timer.current = window.setInterval(() => {
      n += 4;
      if (n >= full.length) {
        window.clearInterval(timer.current);
        setStreaming(null);
        setMsgs((m) => [...m, { role: 'donna', text: full }]);
      } else {
        setStreaming(full.slice(0, n));
      }
    }, 16);
  };

  const donna = (text: string, key: React.Key) => (
    <div className="ad-donna" key={key}>
      <span className="ad-avatar" aria-hidden="true">
        <i />
      </span>
      <div className="ad-text">{text}</div>
    </div>
  );

  return (
    <aside className="ask-donna" aria-label="Ask Donna">
      <header className="ad-head">
        <span className="ad-title">Ask Donna</span>
      </header>
      <div className="ad-thread">
        <div className="ad-viewport" ref={viewport}>
          {msgs.length === 0 && streaming === null ? (
            <div className="ad-empty">
              <DotOrb size={88} />
              <p className="ad-hello">Hi {ROLE.founderName}. Ask me about anyone I've screened.</p>
              <div className="ad-suggestions">
                {SUGGESTIONS.map((s) => (
                  <button key={s} className="ad-chip" onClick={() => ask(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {msgs.map((m, k) =>
                m.role === 'user' ? (
                  <div className="ad-user" key={k}>
                    {m.text}
                  </div>
                ) : (
                  donna(m.text, k)
                ),
              )}
              {streaming !== null && donna(streaming || '…', 'streaming')}
            </>
          )}
        </div>
        <form
          className="ad-composer"
          onSubmit={(e) => {
            e.preventDefault();
            ask(draft);
          }}
        >
          <input
            className="ad-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask about your candidates"
            aria-label="Ask Donna about your candidates"
          />
          <button className="ad-send" aria-label="Send" disabled={!draft.trim() || streaming !== null}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
          </button>
        </form>
      </div>
    </aside>
  );
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

/** /founder: the ranked table for the role, with Ask Donna docked on the right. */
export function RolePage({ booking }: { booking: Booking }) {
  const [copied, copy] = useShareLink();
  const list = ranked();
  const screened = ROSTER.filter((c) => c.durationSecs);
  const durations = screened.map((c) => c.durationSecs).sort((x, y) => x - y);
  const median = durations[Math.floor(durations.length / 2)];
  const needs = ROSTER.filter((c) => statusOf(c, booking) === 'AWAITING_APPROVAL').length;
  const booked = booking.stage === 'approved' ? 1 : 0;
  const strip = [
    { label: 'Screened', value: String(screened.length), note: 'calls with a panel score' },
    { label: 'Needs you', value: String(needs), note: 'approve or decide', hot: needs > 0 },
    { label: 'Booked', value: String(booked), note: 'intros on your calendar' },
    { label: 'Median call', value: fmtDuration(median), note: 'voice screen length' },
  ];
  return (
    <FounderLayout onRole booking={booking}>
      <div className="dash">
        <div className="dash-main">
          <header className="dash-head">
            <div>
              <h1 className="dash-title">
                {greeting()}, {ROLE.founderName}
              </h1>
              <p className="dash-sub">
                {ROLE.title}
                <span aria-hidden="true">·</span>
                {needs} {needs === 1 ? 'person needs' : 'people need'} you today
              </p>
            </div>
            <button className="btn" onClick={copy}>
              {copied ? 'Link copied' : 'Share screen link'}
            </button>
          </header>

          <div className="pipeline">
            {strip.map((s) => (
              <div key={s.label} className={`pipe${s.hot ? ' hot' : ''}`}>
                <span className="pipe-label">
                  {s.hot && <i aria-hidden="true" />}
                  {s.label}
                </span>
                <span className="pipe-value">{s.value}</span>
                <span className="pipe-note">{s.note}</span>
              </div>
            ))}
          </div>

          <section className="ranked">
            <header className="ranked-head">
              <h2>
                {ROLE.title} · ranked
                <span className="tab-note">general interest, not an official posting</span>
              </h2>
              <span className="rubric-chips">
                {ROLE.rubric.map((r) => (
                  <span key={r}>{r}</span>
                ))}
              </span>
            </header>
            <div role="table" aria-label="Ranked candidates">
              <div className="rk th" role="row">
                <span>#</span>
                <span>Candidate</span>
                <span>Donna says</span>
                <span>Panel</span>
                <span className="num">Score</span>
                <span>Status</span>
              </div>
              {list.map(({ c }, i) => {
                const isSam = c.id === SAM.id;
                return (
                  <button
                    key={c.id}
                    className={`rk${isSam ? ' rk-demo' : ''}`}
                    role="row"
                    aria-disabled={!isSam}
                    title={isSam ? `Open ${c.name}` : NOT_IN_DEMO}
                    onClick={() => isSam && go('/founder/sam')}
                  >
                    <span className="rank">{String(i + 1).padStart(2, '0')}</span>
                    <span className="who">
                      <Avatar id={c.id} name={c.name} />
                      <span className="who-text">
                        <strong>{c.name}</strong>
                        <small>{c.topProject}</small>
                      </span>
                    </span>
                    <span className="says">
                      <RecBadge rec={c.recommendation} />
                      {spread(c.personas) >= PANEL_SPLIT && <span className="split">split</span>}
                    </span>
                    <PanelBars personas={c.personas} />
                    <span className="num score">{c.overall.toFixed(1)}</span>
                    <span>
                      <StatusDot status={statusOf(c, booking)} />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <p className="fineprint">Unofficial hackathon demo. Every candidate here is made up. Open Sam Rivera to try the receipts.</p>
        </div>

        <AskDonna booking={booking} />
      </div>
    </FounderLayout>
  );
}

const TL_ICON: Record<EventKind, string> = {
  applied: '○',
  research_done: '◎',
  call_started: '◉',
  call_ended: '●',
  evaluated: '◆',
  booking_proposed: '◇',
  denied_attempt: '⊘',
  approved: '✓',
  rejected: '✕',
  invite_sent: '→',
};

/** Where each ▶ starts and stops inside its evidence turn, so it plays only the quoted sentence. */
const RECEIPTS: Array<{ from: number; to?: number }> = [
  { from: 3.6, to: 10.6 }, // turn 3, second sentence: "The first thing that broke was the Lua script…"
  { from: 11.0 }, // turn 3, last sentence: "I moved to a fixed window…"
  { from: 0 }, // turn 5, the whole answer
];

function timeline(b: Booking): TimelineEvent[] {
  const base: ApprovalStage = b.stage === 'rejected' ? (b.tried ? 'denied' : 'proposed') : b.stage;
  const ev = eventsFor(base).filter((e) => b.tried || e.kind !== 'denied_attempt');
  if (b.stage === 'rejected') ev.push({ id: 'e10', kind: 'rejected', at: '3:44 PM', detail: 'Founder rejected the interview. Nothing was sent.' });
  return ev;
}

type Playing = { crit: number | null; turn: number };

/** /founder/sam: Sam's scorecard with ▶ receipts, the hiring panel, and the approval flow. */
export function CandidatePage({ booking, setBooking }: { booking: Booking; setBooking: SetBooking }) {
  const [playing, setPlaying] = useState<Playing | null>(null);
  const token = useRef(0);
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    player.preload();
    return () => player.stop();
  }, []);

  const e = SAM.evaluation;
  const t = SAM.transcript;
  const split = spread(e.personas.map((p) => p.score)) >= PANEL_SPLIT;
  const { stage, tried } = booking;
  const approved = stage === 'approved';
  const rejected = stage === 'rejected';
  const hasApproval = stage !== 'none' && stage !== 'drafting';
  const open = hasApproval && !approved && !rejected;
  const busy = stage === 'drafting' ? 'propose' : stage === 'trying' ? 'try' : stage === 'booking' ? 'approve' : null;
  const events = timeline(booking);

  const scrollToTurn = (i: number) => {
    const list = listRef.current;
    const li = list?.querySelector<HTMLElement>(`[data-turn="${i}"]`);
    if (list && li) list.scrollTo({ top: li.offsetTop - list.offsetTop - 8, behavior: 'smooth' });
  };

  const playRange = (key: Playing, from: number, to: number) => {
    if (playing && playing.crit === key.crit && playing.turn === key.turn) {
      player.stop();
      setPlaying(null);
      return;
    }
    const mine = ++token.current;
    const clear = () => {
      if (token.current === mine) setPlaying(null);
    };
    setPlaying(key);
    scrollToTurn(key.turn);
    player.play(from, to, clear).catch(clear);
  };
  const playCriterion = (k: number) => {
    const turnNo = e.criteria[k].evidenceTurn;
    const turn = CALL.turns[turnNo];
    const r = RECEIPTS[k];
    playRange({ crit: k, turn: turnNo }, turn.start + r.from, turn.start + (r.to ?? turn.dur));
  };
  const playTurn = (i: number) => {
    const turn = CALL.turns[i];
    playRange({ crit: null, turn: i }, turn.start, turn.start + turn.dur);
  };

  const later = (ms: number, next: Partial<Booking>) => window.setTimeout(() => setBooking((b) => ({ ...b, ...next })), ms);
  const propose = () => {
    setBooking((b) => ({ ...b, stage: 'drafting' }));
    later(1100, { stage: 'proposed' });
  };
  const tryWithout = () => {
    setBooking((b) => ({ ...b, stage: 'trying' }));
    later(900, { stage: 'denied', tried: true });
  };
  const approve = () => {
    setBooking((b) => ({ ...b, stage: 'booking' }));
    later(1300, { stage: 'approved' });
  };
  const reject = () => setBooking((b) => ({ ...b, stage: 'rejected' }));

  return (
    <FounderLayout activeId={SAM.id} booking={booking}>
      <div className="candidate">
        <a className="back" href={href('/founder')}>
          ← {ROLE.title} · {ROLE.companyName}
        </a>

        <header className="cand-head">
          <div>
            <div className="cand-id">
              <Avatar id={SAM.id} name={SAM.name} size={56} />
              <h1 className="title">{SAM.name}</h1>
            </div>
            <p className="muted">
              {SAM.email} · github.com/{SAM.githubUser} · {fmtDuration(SAM.durationSecs)} call
            </p>
            <div className="row gap">
              <StatusDot status={samStatus(booking)} />
            </div>
          </div>
          <div className="verdict">
            <span className="big-score">{e.overall.toFixed(1)}</span>
            <div>
              <RecBadge rec={e.recommendation} />
              <div className="decide" aria-label="Donna's recommendation">
                {(['PASS', 'MAYBE', 'REJECT'] as const).map((r) => (
                  <span key={r} className={`chip ${e.recommendation === r ? 'on' : ''}`}>
                    {r === 'PASS' ? 'Advance' : r === 'MAYBE' ? 'Maybe' : 'Pass'}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </header>

        <div className="thread">
          <p className="user-msg">Brief me on {SAM.first}.</p>
          <div className="donna-msg">
            <p>{SAM.dossier.summary}</p>
            <p>One thing didn't hold up: {e.redFlags[0]}</p>
            <p className="muted">Don't take my word for it: press ▶ on any score to hear the moment behind it.</p>
          </div>
        </div>

        <div className="cand-grid">
          <div className="col">
            <Card title="Scorecard" aside={<span className="label muted">▶ plays the moment behind each score</span>}>
              <ul className="criteria">
                {e.criteria.map((cr, k) => {
                  const on = playing?.crit === k;
                  return (
                    <li key={cr.name} className={on ? 'is-playing' : ''}>
                      <button className="play" onClick={() => playCriterion(k)} aria-label={`${on ? 'Pause' : 'Play'} evidence for ${cr.name}`}>
                        {on ? '❚❚' : '▶'}
                      </button>
                      <div className="crit-body">
                        <div className="crit-top">
                          <strong>{cr.name}</strong>
                          <span className="crit-score">
                            <Meter value={cr.score} />
                            {cr.score}/10
                          </span>
                        </div>
                        <blockquote>“{cr.quote}”</blockquote>
                        <span className="label muted">
                          turn {cr.evidenceTurn} · {fmtDuration(t.find((x) => x.i === cr.evidenceTurn)?.t ?? 0)}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Card>

            <Card title="Hiring panel" aside={split ? <span className="split">panel split → needs you</span> : <span className="label muted">agrees</span>}>
              <div className="personas">
                {e.personas.map((p) => (
                  <div key={p.name} className="persona">
                    <span className="persona-score">{p.score.toFixed(1)}</span>
                    <strong>{p.name}</strong>
                    <p>{p.rationale}</p>
                  </div>
                ))}
              </div>
              <div className="flags">
                <span className="label">Red flags</span>
                <ul>
                  {e.redFlags.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
              <p className="fineprint">Scored by the ElevenLabs LLM against Donna's scoring guidelines. Every quote is checked against the transcript.</p>
            </Card>

            <Card title="Dossier" aside={<SourceBadges sources={SAM.dossier.sources} />}>
              <p className="summary">{SAM.dossier.summary}</p>
              <div className="dossier-grid">
                <div>
                  <span className="label">Opened with</span>
                  <p>{SAM.dossier.topProject}</p>
                </div>
                <div>
                  <span className="label">Highlights</span>
                  <ul>
                    {SAM.dossier.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="label">Claims to verify</span>
                  <ul>
                    {SAM.dossier.claimsToVerify.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <span className="label">Donna asked</span>
                  <ol>
                    {SAM.dossier.tailoredQuestions.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ol>
                </div>
              </div>
            </Card>
          </div>

          <div className="col side">
            <Card title="Interview" className={`approval ${approved ? 'is-approved' : ''}`} aside={<span className="label muted">via Alter</span>}>
              {!hasApproval && (
                <div className="approval-empty">
                  <p>Donna can hold a slot on your calendar and draft the invite. Nothing is sent until you approve.</p>
                  <button className="btn btn-primary" disabled={busy !== null} onClick={propose}>
                    {busy === 'propose' ? 'Drafting…' : 'Propose interview'}
                  </button>
                </div>
              )}

              {hasApproval && (
                <>
                  <div className="slot">
                    <span className="label">Proposed slot</span>
                    <strong>{SLOT_LABEL}</strong>
                  </div>
                  <div className="email">
                    <span className="label">Invite to {INVITE.to}</span>
                    <p className="email-subject">{INVITE.subject}</p>
                    <p className="email-body">{INVITE.body}</p>
                  </div>

                  {tried && (
                    <div className="denied" role="status">
                      <span className="denied-icon">⊘</span>
                      <div>
                        <strong>Blocked: Donna tried to book without your approval.</strong>
                        <p>{DENIAL.reason}</p>
                        <span className="label muted">
                          {DENIAL.time} · audit {DENIAL.auditRef}
                        </span>
                      </div>
                    </div>
                  )}

                  {open && (
                    <div className="approval-actions">
                      <button className="btn btn-primary" disabled={busy !== null} onClick={approve}>
                        {busy === 'approve' ? 'Booking…' : 'Approve & send'}
                      </button>
                      <button className="btn" disabled={busy !== null} onClick={reject}>
                        Reject
                      </button>
                      <button className="btn btn-ghost" disabled={busy !== null || tried} onClick={tryWithout}>
                        {busy === 'try' ? 'Trying…' : 'Try without approval'}
                      </button>
                    </div>
                  )}

                  {approved && (
                    <p className="done-line">
                      <span className="ok">✓</span> Approved. Invite sent to {INVITE.to}.
                    </p>
                  )}
                  {rejected && (
                    <p className="done-line">
                      <span className="muted">✕</span> Rejected. Nothing was sent.
                    </p>
                  )}
                  {(approved || rejected) && (
                    <button className="linkish demo-reset" onClick={() => setBooking({ stage: 'none', tried: false })}>
                      Reset the demo
                    </button>
                  )}
                </>
              )}
            </Card>

            <Card title="Transcript" className="transcript-card">
              <ol className="transcript" ref={listRef}>
                {t.map((turn) => {
                  const evidence = e.criteria.some((cr) => cr.evidenceTurn === turn.i);
                  const on = playing?.turn === turn.i;
                  return (
                    <li key={turn.i} data-turn={turn.i} className={`turn ${turn.role} ${on ? 'is-playing' : ''} ${evidence ? 'evidence' : ''}`}>
                      <span className="who-label">{turn.role === 'agent' ? 'Donna' : SAM.first}</span>
                      <span className="ts">{fmtDuration(turn.t)}</span>
                      <p>{turn.text}</p>
                      {evidence && turn.role === 'user' && (
                        <button className="mini-play" onClick={() => playTurn(turn.i)} aria-label={on && playing?.crit === null ? 'Pause this turn' : 'Play this turn'}>
                          {on && playing?.crit === null ? '❚❚' : '▶'}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ol>
            </Card>

            <Card title="What Donna did">
              <ol className="timeline">
                {[...events].reverse().map((ev) => (
                  <li key={ev.id} className={`tl tl-${ev.kind}`}>
                    <span className="tl-icon">{TL_ICON[ev.kind]}</span>
                    <span className="tl-detail">{ev.detail}</span>
                    <time className="label muted">{ev.at}</time>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </div>
      </div>
    </FounderLayout>
  );
}
