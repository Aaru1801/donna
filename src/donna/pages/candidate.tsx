import React, { useEffect, useRef, useState } from 'react';
import * as player from '../../audio';
import { go, href } from '../../router';
import CALL from '../call.json';
import { ROLE, SAM, fmtDuration } from '../data';
import { DotOrb } from '../DotOrb';
import { CompanyLogo, Steps, TopShell } from '../ui';

// Candidate-side pages, ported from app/src/candidate/*.tsx (via the demo video's copies) with the same
// markup. This demo is filled in as Sam Rivera, a made-up candidate, and the call is a recording.

const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12l5 5 9-10" />
  </svg>
);

export function ApplyPage() {
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    player.preload(); // start fetching the call audio while the visitor reads
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent || busy) return;
    setBusy(true);
    window.setTimeout(() => go('/research'), 450);
  };

  return (
    <TopShell active="candidate">
      <div className="narrow">
        <Steps at={0} />
        <p className="eyebrow">Step 1 of 4</p>
        <h1 className="title">Take a 3-minute screen with Donna</h1>
        <p className="lede small">
          Donna is an AI recruiting coordinator. She'll look at what you've built, ask you three questions about it, and give
          you feedback right after.
        </p>
        <p className="demo-note">
          This demo is filled in as Sam Rivera, a made-up candidate, and the call you'll hear is a recording. Tick the box to
          continue.
        </p>

        <form className="form" onSubmit={submit}>
          <fieldset className="roles">
            <legend className="label">Role</legend>
            <div className="role-grid">
              <label className="role-card on">
                <input type="radio" name="role" checked readOnly />
                <CompanyLogo company={ROLE.companyName} />
                <span className="role-text">
                  <strong>{ROLE.companyName}</strong>
                  <span>{ROLE.title} · unofficial</span>
                </span>
                <span className="role-check" aria-hidden="true">
                  <Check />
                </span>
              </label>
            </div>
          </fieldset>

          <div className="field-row">
            <label className="field">
              <span className="label">Name</span>
              <input value={SAM.name} readOnly />
            </label>
            <label className="field">
              <span className="label">Email</span>
              <input value={SAM.email} readOnly />
            </label>
          </div>
          <div className="field-row">
            <label className="field">
              <span className="label">GitHub username</span>
              <input value={SAM.githubUser} readOnly />
            </label>
            <label className="field">
              <span className="label">LinkedIn URL</span>
              <input value="" placeholder="linkedin.com/in/…" readOnly />
            </label>
          </div>

          <label className="consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>
              I understand Donna is an AI interviewer, the call is recorded and scored, my public profile will be looked up
              using only what I entered here, and my first name and highlights may be shown to the company's founder.
            </span>
          </label>

          <button className="btn btn-primary btn-wide" type="submit" disabled={!consent || busy}>
            {busy ? 'Starting…' : 'Continue'}
          </button>
          <p className="fineprint">Unofficial hackathon demo. This is not an application to the company.</p>
        </form>
      </div>
    </TopShell>
  );
}

type StepKey = 'fiber' | 'github' | 'ploid' | 'questions';
type StepState = 'wait' | 'run' | 'ok' | 'skip';
const LABELS: Record<StepKey, string> = {
  fiber: 'Looking up your work history (Fiber AI)',
  github: 'Reading your GitHub',
  ploid: 'Cross-checking your public profile (Ploid)',
  questions: 'Writing questions about what you built',
};

/** Research runs every step at once; when the dossier lands, each step shows whether its source was used. */
export function ResearchPage() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const a = window.setTimeout(() => setDone(true), 2200);
    const b = window.setTimeout(() => go('/call'), 3700);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, []);
  const src = SAM.dossier.sources;
  const steps: Record<StepKey, StepState> = done
    ? { fiber: src.fiber ? 'ok' : 'skip', github: src.github ? 'ok' : 'skip', ploid: src.ploid ? 'ok' : 'skip', questions: 'ok' }
    : { fiber: 'run', github: 'run', ploid: 'run', questions: 'run' };
  return (
    <TopShell active="candidate">
      <div className="narrow center">
        <Steps at={1} />
        <DotOrb size={180} active level={0.25} />
        <h1 className="title">Researching you, {SAM.first}</h1>
        <div className="thread narrow-thread">
          <p className="user-msg">{[SAM.name, `github.com/${SAM.githubUser}`, `${ROLE.title} at ${ROLE.companyName}`].join(' · ')}</p>
          <p className="donna-msg">Thanks, {SAM.first}. I'm looking at your public work so I can ask about things you actually built.</p>
        </div>
        <section className="research-card" aria-label="Research steps">
          <div className="research-card-head">{done ? 'Research done' : 'Researching you'}</div>
          <ul className="research-steps">
            {(Object.keys(LABELS) as StepKey[]).map((k) => (
              <li key={k} className={`rs rs-${steps[k]}`}>
                <i>{steps[k] === 'ok' ? '✓' : steps[k] === 'skip' ? '–' : ''}</i>
                {LABELS[k]}
                {steps[k] === 'skip' && <span className="muted"> · skipped</span>}
              </li>
            ))}
          </ul>
        </section>
        <p className="fineprint">I only look up what you typed. Nothing is shared outside this screen.</p>
      </div>
    </TopShell>
  );
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
type Phase = 'ready' | 'connecting' | 'live' | 'ending';

/** The voice screen: the ready screen, then the recorded call, with the orb following the voices. */
export function CallPage() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [t, setT] = useState(0);
  const [muted, setMuted] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const leave = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      player.stop();
      player.setMuted(false);
      window.clearTimeout(leave.current);
    },
    [],
  );

  useEffect(() => {
    if (phase !== 'live') return;
    let raf = 0;
    const tick = () => {
      setT(player.time());
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const finish = (delay: number) => {
    player.stop();
    setPhase('ending');
    leave.current = window.setTimeout(() => go('/done'), delay);
  };

  const start = () => {
    setError(null);
    setPhase('connecting');
    player
      .play(0, null, () => finish(1600))
      .then(() => setPhase('live'))
      .catch(() => {
        setPhase('ready');
        setError("Your browser didn't start the audio. Check that sound is allowed for this site, then press Start call again.");
      });
  };

  if (phase === 'ready' || phase === 'connecting') {
    return (
      <TopShell active="candidate">
        <div className="narrow center call">
          <Steps at={2} />
          <DotOrb size={240} />
          <h1 className="title">Ready when you are</h1>
          <p className="muted">
            Donna will ask {SAM.first} about {SAM.dossier.topProject} for the {ROLE.title} role. The recording runs about a minute, so
            turn your sound on.
          </p>
          <div className="call-actions">
            <button className="btn btn-primary btn-wide" onClick={start} disabled={phase === 'connecting'}>
              {phase === 'connecting' ? 'Connecting…' : 'Start call'}
            </button>
          </div>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <p className="fineprint">Donna is an AI. The call is recorded and scored. In this demo you listen in on a recorded screen.</p>
        </div>
      </TopShell>
    );
  }

  const heard = SAM.transcript.filter((x) => CALL.turns[x.i].start <= t);
  const current = heard[heard.length - 1];
  const inTurn = !!current && t < CALL.turns[current.i].start + CALL.turns[current.i].dur;
  const speaking = phase === 'live' && inTurn && current.role === 'agent';
  const samLine = phase === 'live' && inTurn && current.role === 'user' ? current : undefined;
  const lastAgent = [...heard].reverse().find((l) => l.role === 'agent');
  const total = 3;
  const asked = Math.min(total, Math.max(0, heard.filter((l) => l.role === 'agent' && l.text.trim().endsWith('?')).length - 1));

  return (
    <TopShell active="candidate">
      <div className="narrow call call-live">
        <div className="call-bar">
          <span className="rec-pill">
            <i aria-hidden="true" />
            Recording
          </span>
          <span className="time-pill">
            {clock(t)} / {clock(180)}
          </span>
        </div>

        <div className="call-stage">
          <DotOrb size={240} active={phase === 'live'} getLevel={player.level} />
          <div className="call-now" aria-live="polite">
            <span className="muted small">{phase === 'ending' ? 'Wrapping up…' : speaking ? 'Donna is speaking' : 'Listening'}</span>
            {lastAgent && (
              <p className="call-line" key={lastAgent.i}>
                {lastAgent.text}
              </p>
            )}
            {samLine && (
              <p className="call-caption" key={`sam${samLine.i}`}>
                <b>{SAM.first}</b> {samLine.text}
              </p>
            )}
          </div>
          <div className="q-progress" role="img" aria-label={`Question ${Math.max(1, asked)} of ${total}`}>
            {Array.from({ length: total }, (_, k) => (
              <i key={k} className={k < asked ? 'on' : ''} />
            ))}
          </div>
        </div>

        {showTranscript && (
          <ol className="live-transcript">
            {heard.slice(-6).map((l) => (
              <li key={l.i} className={l.role}>
                <span className="who-label">{l.role === 'agent' ? 'Donna' : SAM.first}</span>
                {l.text}
              </li>
            ))}
          </ol>
        )}

        {phase === 'live' && (
          <div className="call-controls">
            <button
              className={`round-btn ${muted ? 'on' : ''}`}
              onClick={() => {
                player.setMuted(!muted);
                setMuted(!muted);
              }}
              aria-label={muted ? 'Unmute' : 'Mute'}
              aria-pressed={muted}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M11 5 6 9H3v6h3l5 4z" />
                {muted ? <path d="m16 9 5 6M21 9l-5 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />}
              </svg>
            </button>
            <button
              className={`round-btn ${showTranscript ? 'on' : ''}`}
              onClick={() => setShowTranscript(!showTranscript)}
              aria-label={showTranscript ? 'Hide transcript' : 'Show transcript'}
              aria-pressed={showTranscript}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" rx="3" />
                <path d="M7 10h4M7 14h7M14 10h3" />
              </svg>
            </button>
            <button className="round-btn end" onClick={() => finish(1200)} aria-label="End call">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </TopShell>
  );
}

export function DonePage() {
  const f = SAM.evaluation.feedback;
  return (
    <TopShell active="candidate">
      <div className="narrow center">
        <Steps at={3} />
        <DotOrb size={140} />
        <h1 className="title">Thanks, {SAM.first}.</h1>
        <p className="muted">
          Donna passed her notes to {ROLE.founderName} at {ROLE.companyName}. If they want to meet, you'll get a calendar invite.
          Nothing is sent without their approval.
        </p>
        <div className="screen-card">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4" />
          </svg>
          <span>
            <strong>Voice screen · {fmtDuration(SAM.durationSecs)}</strong>
            <small>
              Sent to {ROLE.founderName} at {ROLE.companyName}
            </small>
          </span>
        </div>
        <div className="feedback">
          <div>
            <span className="label">What came through</span>
            <ul>
              {f.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <div>
            <span className="label">One thing to sharpen</span>
            <p>{f.sharpen}</p>
          </div>
        </div>
        <p className="fineprint">No score is shown to candidates. Unofficial hackathon demo.</p>
        <div className="row gap">
          <a className="btn btn-primary" href={href('/')}>
            Done
          </a>
          <a className="btn btn-ghost" href={href('/founder/sam')}>
            See the founder view →
          </a>
        </div>
      </div>
    </TopShell>
  );
}
