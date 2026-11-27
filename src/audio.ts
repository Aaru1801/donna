import CALL from './donna/call.json';

/**
 * One <audio> element for the whole site, playing the stitched demo call (public/media/call.mp3,
 * built by scripts/build-call-audio.py). The live call plays it from the start; each ▶ receipt
 * plays a slice of it, the way the app seeks into the stored call recording.
 */

const SRC = `${import.meta.env.BASE_URL}media/call.mp3`;
let el: HTMLAudioElement | null = null;
let stopAt: number | null = null;
let onEnd: (() => void) | null = null;
let raf = 0;

export function preload(): void {
  if (el) return;
  el = new Audio(SRC);
  el.preload = 'auto';
  el.addEventListener('ended', end);
  // Background tabs pause requestAnimationFrame but keep playing audio; timeupdate (~4 a second) still stops a receipt there.
  el.addEventListener('timeupdate', () => {
    if (el && stopAt !== null && el.currentTime >= stopAt) end();
  });
}

function end() {
  const done = onEnd;
  stop();
  done?.();
}

function watch() {
  cancelAnimationFrame(raf);
  const loop = () => {
    if (!el || el.paused) return;
    if (stopAt !== null && el.currentTime >= stopAt) return end();
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
}

/** Play from `from` to `to` seconds (null: to the end). `done` runs when it stops by itself, not on stop(). */
export async function play(from: number, to: number | null, done?: () => void): Promise<void> {
  preload();
  const a = el!;
  stop();
  stopAt = to;
  onEnd = done ?? null;
  a.currentTime = from;
  await a.play();
  watch();
}

export function stop(): void {
  cancelAnimationFrame(raf);
  if (el && !el.paused) el.pause();
  stopAt = null;
  onEnd = null;
}

export const time = () => (el ? el.currentTime : 0);

export function setMuted(muted: boolean): void {
  preload();
  el!.muted = muted;
}

/** Donna's orb level, 0..1: the loudness envelope of the turn that is playing (30 values a second). */
export function level(): number {
  if (!el || el.paused) return 0;
  const t = el.currentTime;
  const turn = CALL.turns.find((x) => t >= x.start && t < x.start + x.dur);
  if (!turn) return 0;
  return Math.min(1, (turn.env[Math.floor((t - turn.start) * CALL.envRate)] ?? 0) * 2);
}
