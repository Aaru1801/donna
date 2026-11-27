import React from 'react';
import { href } from '../router';
import { useTheme } from '../theme';
import type { CandidateStatus, Recommendation } from './data';

// Shared pieces of the Donna UI, with the same markup and class names as the app
// (app/src/components/Shell.tsx, ui.tsx, candidate/Steps.tsx, CompanyLogo.tsx, founder/Avatar.tsx).

const MARK = Array.from({ length: 25 }, (_, k) => {
  const d = Math.hypot((k % 5) - 2, Math.floor(k / 5) - 2) / 2;
  return { d, size: d > 1.05 ? 0 : Math.max(0.35, 1 - d * 0.6) * 5, opacity: d > 1.05 ? 0 : Math.max(0.3, 1 - d * 0.6) };
});

export function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      {MARK.map((m, k) => (
        <i key={k} className={m.d < 0.6 ? 'hot' : ''} style={{ width: m.size, height: m.size, opacity: m.opacity }} />
      ))}
    </span>
  );
}

const Sun = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const Moon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
  </svg>
);

export function ThemeButton() {
  const { theme, toggle } = useTheme();
  return (
    <button className="icon-btn" onClick={toggle} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} title="Toggle theme">
      {theme === 'light' ? <Moon /> : <Sun />}
    </button>
  );
}

/** Shell with the top bar (candidate pages and the landing page). */
export const TopShell: React.FC<{ landing?: boolean; active?: 'candidate'; children: React.ReactNode }> = ({
  landing = false,
  active,
  children,
}) => (
  <div className={landing ? 'shell shell-landing' : 'shell'}>
    <nav className="topbar">
      <a className="brand" href={href('/')}>
        <BrandMark />
        Donna
      </a>
      <div className="nav-links">
        <a className={active === 'candidate' ? 'active' : undefined} href={href('/apply')}>
          Candidate
        </a>
        <a href={href('/founder')}>Founder</a>
        <ThemeButton />
      </div>
    </nav>
    <main className="page">{children}</main>
  </div>
);

/** Shell for founder pages, which bring their own full-height sidebar. */
export const RailShell: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="shell shell-rail">
    <main className="page page-rail">{children}</main>
  </div>
);

const STEPS = ['Apply', 'Research', 'Screen', 'Feedback'];
export function Steps({ at }: { at: number }) {
  return (
    <ol className="steps" aria-label="Progress">
      {STEPS.map((s, i) => (
        <li key={s} className={i < at ? 'done' : i === at ? 'now' : ''}>
          <i />
          {s}
        </li>
      ))}
    </ol>
  );
}

/** No logo is on file for the demo company, so the app shows its initial. */
export function CompanyLogo({ company }: { company: string }) {
  return (
    <span className="co-logo" aria-hidden="true">
      <b>{company.replace(/\(.*\)/, '').trim()[0]}</b>
    </span>
  );
}

export function RecBadge({ rec }: { rec?: Recommendation }) {
  if (!rec) return <span className="pill pill-muted">—</span>;
  const cls = rec === 'PASS' ? 'pill-pass' : rec === 'MAYBE' ? 'pill-maybe' : 'pill-reject';
  const label = rec === 'PASS' ? 'Advance' : rec === 'MAYBE' ? 'Maybe' : 'Pass';
  return <span className={`pill ${cls}`}>{label}</span>;
}

const STATUS_LABEL: Record<CandidateStatus, string> = {
  APPLIED: 'Applied',
  RESEARCHING: 'Researching',
  READY: 'Ready to call',
  CALLING: 'On a call',
  EVALUATING: 'Panel reviewing',
  AWAITING_APPROVAL: 'Needs you',
  BOOKED: 'Interview booked',
  REJECTED: 'Closed',
};

export function StatusDot({ status }: { status: CandidateStatus }) {
  return (
    <span className={`status status-${status.toLowerCase()}`}>
      <i />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function Card({
  title,
  aside,
  children,
  className = '',
}: {
  title?: React.ReactNode;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`card ${className}`}>
      {(title || aside) && (
        <header className="card-head">
          {title && <h3 className="label">{title}</h3>}
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}

export function SourceBadges({ sources }: { sources: { fiber: boolean; ploid: boolean; github: boolean } }) {
  const items: Array<[string, boolean]> = [
    ['Fiber AI', sources.fiber],
    ['GitHub', sources.github],
    ['Ploid', sources.ploid],
  ];
  return (
    <div className="sources">
      {items.map(([n, ok]) => (
        <span key={n} className={`source ${ok ? 'on' : 'off'}`}>
          <i />
          {n}
        </span>
      ))}
    </div>
  );
}

const DEMO_FACES = new Set([
  'candidate-demo-maya',
  'candidate-fixture-001',
  'candidate-demo-chloe',
  'candidate-demo-derek',
  'candidate-demo-kevin',
  'candidate-demo-jordan',
  'candidate-demo-tyler',
  'candidate-demo-ravi',
  'founder-demo-alex',
]);

function tint(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `hsl(${h} 70% 86%)`;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

/** Illustrated example headshots (DiceBear notionists, CC0) for the made-up demo people, as in the app. */
export function Avatar({ id, name, size = 34 }: { id?: string; name: string; size?: number }) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.38) };
  if (id && DEMO_FACES.has(id)) {
    return (
      <span className="headshot" style={{ ...style, background: tint(name) }} aria-hidden="true">
        <img src={`${import.meta.env.BASE_URL}avatars/${id}.svg`} alt="" />
      </span>
    );
  }
  return (
    <span className="headshot initials" style={style} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export function Meter({ value }: { value: number }) {
  return (
    <span className="meter" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} className={i < Math.round(value) ? 'on' : ''} />
      ))}
    </span>
  );
}
