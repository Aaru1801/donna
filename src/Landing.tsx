import { DotOrb } from './donna/DotOrb';
import { TopShell } from './donna/ui';
import { href } from './router';

// The app's landing page (app/src/Landing.tsx) plus what a public site needs: the prizes, the demo video,
// how to try it, and who built it. The app's row of accelerator logos is left out: here it would read as an endorsement.

const BASE = import.meta.env.BASE_URL;
// Dusk over layered ridges. Photo by Mohammad Alizade on Unsplash (free license), as in the app.
const HERO_PHOTO = 'https://images.unsplash.com/photo-1536257104079-aa99c6460a5a?auto=format&fit=crop&w=2400&q=70';
const PHOTO_CREDIT = 'https://unsplash.com/photos/silhouette-photo-of-mountain-during-golden-hour-62t_kKa2YlA';
const REPO = 'https://github.com/yinbri/donna';

const FACTS = [
  { value: '3', unit: 'min', label: 'Voice screen, about what they built' },
  { value: '3', unit: 'judges', label: 'Panel scores every call' },
  { value: '12', unit: 's', label: 'To check any score against the tape' },
  { value: '0', unit: '', label: 'Invites sent without your approval' },
];

// Each logo is the company's own site icon (public/logos/), shown small next to its name.
const BUILT_WITH: Array<[string, string, string]> = [
  ['ElevenLabs', 'elevenlabs.svg', 'Donna’s voice, the call transcript and the audio behind every ▶'],
  ['Wasp', 'wasp.svg', 'The whole app: candidate flow, founder view, server and database'],
  ['Alter', 'alter.svg', 'Holds the calendar grant, so no invite goes out without the founder'],
  ['TraceRoot', 'traceroot.png', 'A span for each pipeline step, from research to approval'],
  ['Codevisor', 'codevisor.png', 'Ran parallel coding agents for part of the build'],
  ['Fiber AI', 'fiber.png', 'Applicant research, using only what the candidate typed'],
];

/** A small company logo that sits inline in a line of text. */
const Logo = ({ file }: { file: string }) => (
  <img className="inline-logo" src={`${BASE}logos/${file}`} alt="" width={16} height={16} />
);

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 17L17 7M9 7h8v8" />
  </svg>
);

const Trophy = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z" />
    <path d="M17 5h3v2a4 4 0 0 1-4 4M7 5H4v2a4 4 0 0 0 4 4" />
  </svg>
);

function Preview() {
  return (
    <div className="hero-preview" aria-label="Example of what a founder sees after a screen">
      <div className="hp-orb">
        <DotOrb size={200} active level={0.3} />
        <span className="hp-caption">Donna is on a call with Sam</span>
      </div>
      <div className="hp-card">
        <div className="hp-head">
          <span>Sam Rivera · Founding Engineer</span>
          <span className="pill pill-pass">Advance</span>
        </div>
        <ul className="hp-scores">
          <li>
            <span>Shipped real systems</span>
            <b>8</b>
            <i className="hp-play">▶ 0:21</i>
          </li>
          <li>
            <span>Depth on own project</span>
            <b>8</b>
            <i className="hp-play">▶ 0:58</i>
          </li>
          <li>
            <span>Communication</span>
            <b>7</b>
            <i className="hp-play">▶ 0:43</i>
          </li>
        </ul>
        <div className="hp-approve">
          <span>Book a 30 min intro on Thu 2:00?</span>
          <span className="hp-btns">
            <em>Deny</em>
            <strong>Approve</strong>
          </span>
        </div>
      </div>
    </div>
  );
}

export function Landing() {
  return (
    <TopShell landing>
      <div className="landing">
        <section className="hero" style={{ ['--hero-photo' as string]: `url(${HERO_PHOTO})` }}>
          <div className="hero-inner">
            <div className="awards" aria-label="Hackathon prizes">
              <span className="award">
                <Trophy /> Best Use of <Logo file="elevenlabs.svg" /> ElevenLabs
              </span>
              <span className="award">
                <Trophy /> Best Project Built with <Logo file="wasp.svg" /> Wasp
              </span>
              <span className="awards-event">
                <Logo file="yc.png" /> YC Startups × <Logo file="elevenlabs.svg" /> ElevenLabs Hackathon · Waterloo 2026
              </span>
            </div>
            <h1 className="hero-title">
              A recruiter you can <span>check in 12 seconds.</span>
            </h1>
            <p className="hero-lede">
              Donna researches every applicant, runs a short voice screen, and has a three-person panel grade the call. Nothing
              reaches your calendar until you say so.
            </p>
            <div className="landing-actions">
              <a href={href('/apply')} className="btn btn-hero">
                Take a screen{' '}
                <span className="btn-arrow">
                  <Arrow />
                </span>
              </a>
              <a href={href('/founder')} className="btn btn-hero-ghost">
                Open founder view
              </a>
            </div>
            <Preview />
          </div>
        </section>

        <section className="l-section">
          <h2 className="l-title">
            Every score plays <span>the moment that earned it.</span>
          </h2>
          <div className="flow" aria-label="Candidate to Donna to founder">
            <div className="flow-node">
              <div className="flow-vis">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
                </svg>
              </div>
              <span>Candidate applies</span>
            </div>
            <i className="flow-line" />
            <div className="flow-node flow-hub">
              <div className="flow-vis">
                <DotOrb size={132} />
              </div>
              <span>Donna screens</span>
            </div>
            <i className="flow-line" />
            <div className="flow-node">
              <div className="flow-vis">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="16" rx="3" />
                  <path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4" />
                </svg>
              </div>
              <span>You approve</span>
            </div>
          </div>
          <a href={href('/founder/sam')} className="btn btn-hero">
            See the receipts{' '}
            <span className="btn-arrow">
              <Arrow />
            </span>
          </a>
        </section>

        <section className="facts" aria-label="How Donna works">
          {FACTS.map((f) => (
            <div key={f.label} className="fact">
              <span className="fact-value">
                {f.value}
                <span>{f.unit}</span>
              </span>
              <span className="fact-label">{f.label}</span>
            </div>
          ))}
        </section>

        <section className="l-section" id="try">
          <h2 className="l-title">
            Try it here. <span>No sign-up.</span>
          </h2>
          <div className="try-grid">
            <a className="try-card" href={href('/apply')}>
              <span className="try-kicker">As a candidate</span>
              <strong>Take a screen</strong>
              <p>Go through Sam Rivera’s application and listen in on the voice screen with Donna.</p>
              <span className="try-go">
                Start <Arrow />
              </span>
            </a>
            <a className="try-card" href={href('/founder')}>
              <span className="try-kicker">As a founder</span>
              <strong>Open the founder view</strong>
              <p>See every screen ranked, ask Donna who to meet, and press ▶ to hear the moment behind a score.</p>
              <span className="try-go">
                Open <Arrow />
              </span>
            </a>
          </div>
          <p className="l-note">
            This site runs in your browser with made-up candidates and a recorded call. The real Donna is a Wasp app that talks
            to a live ElevenLabs agent and needs API keys, and its code is on GitHub.
          </p>
        </section>

        <section className="l-section" id="video">
          <h2 className="l-title">
            Two minutes, <span>start to finish.</span>
          </h2>
          <div className="video-frame">
            <video controls preload="metadata" playsInline poster={`${BASE}media/poster.jpg`} src={`${BASE}media/donna-demo.mp4`}>
              <a href={`${BASE}media/donna-demo.mp4`}>Download the demo video</a>
            </video>
          </div>
          <p className="l-note">
            One candidate applies, takes the voice screen, and gets an interview once the founder approves. Every voice in it is
            ElevenLabs.
          </p>
        </section>

        <section className="l-section" id="hackathon">
          <h2 className="l-title l-title-wide">
            Built in a day <span>at the YC Startups × ElevenLabs Hackathon.</span>
          </h2>
          <div className="prize-grid">
            <div className="prize">
              <Trophy />
              <strong>Best Use of ElevenLabs</strong>
              <p>Donna’s voice screen, the call transcript and the audio behind every ▶ run on ElevenLabs.</p>
            </div>
            <div className="prize">
              <Trophy />
              <strong>Best Project Built with Wasp</strong>
              <p>The candidate flow, the founder view and the server are one Wasp app.</p>
            </div>
          </div>
          <div className="built-with" aria-label="Built with">
            {BUILT_WITH.map(([name, logo, what]) => (
              <div key={name} className="bw">
                <strong>
                  <img className="bw-logo" src={`${BASE}logos/${logo}`} alt="" width={20} height={20} loading="lazy" />
                  {name}
                </strong>
                <span>{what}</span>
              </div>
            ))}
          </div>
          <p className="team">Made by Brian Yin, Sam Wang, Aarav Bhargava and Randeep Pal.</p>
          <a href={REPO} className="btn btn-hero" target="_blank" rel="noreferrer">
            See the code on GitHub{' '}
            <span className="btn-arrow">
              <Arrow />
            </span>
          </a>
        </section>

        <footer className="l-foot">
          <p>Unofficial hackathon demo. The candidates and the company in the demo are made up.</p>
          <p>
            Photo by{' '}
            <a href={PHOTO_CREDIT} target="_blank" rel="noreferrer">
              Mohammad Alizade
            </a>{' '}
            on Unsplash
          </p>
        </footer>
      </div>
    </TopShell>
  );
}
