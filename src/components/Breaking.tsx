import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { parseQuote, plainQuote, QUOTES, type Quote } from '../domain/quotes';
import { RUNE_LETTERS, RUNE_PATHS } from './runePaths';

/*
 * The breaking splash: on the first open of a session a quote appears with its unknowable
 * words redacted behind flickering runes. Cracks spread from the redaction, the screen
 * splits into shards that fall away, and the redacted shard goes last with its runes flaring.
 *
 * Timeline (ms from mount): hold 0–1700 · crack 1700–1950 · fall 1950–2480 · gone at 2500.
 * Reduced motion: hold 0–1300 · fade 1300–1700. A tap or any key skips at once.
 * The app renders underneath from the start; the splash never holds it back past 2.5s.
 */

const HOLD = 1700;
const CRACK = 250;
const LIMIT = 2500;
const CALM_HOLD = 1300;
const CALM_FADE = 400;
const SKIP_FADE = 180;
const FLICKER_MS = 85;

const reducedMotion = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

const pick = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)];
const randomRunes = (n: number) => Array.from({ length: n }, () => pick(RUNE_LETTERS));

type Phase = 'hold' | 'crack' | 'fall' | 'fade' | 'gone';
type Pt = [number, number];
interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Shard {
  points: Pt[];
  /** Centroid, used as the spin origin. */
  c: Pt;
  core: boolean;
  delay: number;
  dx: number;
  dy: number;
  rot: number;
}

// ---- Geometry -------------------------------------------------------------

const centroid = (ps: Pt[]): Pt => [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length];
const polar = (o: Pt, r: number, a: number): Pt => [o[0] + r * Math.cos(a), o[1] + r * Math.sin(a)];
const jitter = (v: number, amount: number) => v * (1 + (Math.random() * 2 - 1) * amount);

/** An angular shard hugging a redaction bar, a little larger than the bar. */
function coreShard(r: Rect): Pt[] {
  const p = Math.max(10, r.h * 0.35);
  return [
    [r.x - p, r.y + r.h * 0.35],
    [r.x + r.w * 0.18, r.y - p],
    [r.x + r.w + p * 0.6, r.y - p * 0.5],
    [r.x + r.w + p, r.y + r.h * 0.7],
    [r.x + r.w * 0.82, r.y + r.h + p],
    [r.x - p * 0.5, r.y + r.h + p * 0.6],
  ];
}

/**
 * Radial cracks from the origin, cut by two jagged rings, give three shards per wedge;
 * each redaction gets a shard of its own on top. Shards farther out fall first.
 */
function breakScreen(origin: Pt, bars: Rect[], w: number, h: number): { shards: Shard[]; cracks: string[] } {
  const R = Math.hypot(w, h) * 1.05;
  const k = w < 600 ? 8 : 10;
  const start = Math.random() * Math.PI * 2;
  const angles = Array.from({ length: k + 1 }, (_, i) => start + ((i + (i > 0 && i < k ? (Math.random() - 0.5) * 0.55 : 0)) * Math.PI * 2) / k);
  const r1 = R * (0.16 + Math.random() * 0.06);
  const r2 = R * (0.42 + Math.random() * 0.1);

  // Each boundary ray has jittered points at r1 and r2, shared by the wedges either side.
  const rays = angles.map((a) => ({ a, p1: polar(origin, jitter(r1, 0.18), a), p2: polar(origin, jitter(r2, 0.12), a), p3: polar(origin, R, a) }));
  const mid = (a: number, b: number) => (a + b) / 2;

  const shards: Shard[] = [];
  const cracks: string[] = [];
  const line = (ps: Pt[]) => 'M' + ps.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L');
  const push = (points: Pt[], ring: number) => {
    const c = centroid(points);
    const out = Math.atan2(c[1] - origin[1], c[0] - origin[0]);
    const fling = 60 + ring * 50;
    shards.push({
      points,
      c,
      core: false,
      delay: (2 - ring) * 35 + Math.random() * 40,
      dx: Math.cos(out) * fling + (Math.random() - 0.5) * 120,
      dy: h * (0.9 + Math.random() * 0.4) + Math.sin(out) * fling,
      rot: (Math.random() - 0.5) * (ring === 0 ? 220 : 120),
    });
  };

  for (let i = 0; i < k; i++) {
    const A = rays[i];
    const B = rays[i + 1];
    const m = mid(A.a, B.a);
    const k1 = polar(origin, jitter(r1, 0.22), m);
    const k2 = polar(origin, jitter(r2, 0.1), m);
    push([origin, A.p1, k1, B.p1], 0);
    push([A.p1, A.p2, k2, B.p2, B.p1, k1], 1);
    push([A.p2, A.p3, B.p3, B.p2, k2], 2);
    cracks.push(line([origin, A.p1, A.p2, A.p3]));
    cracks.push(line([A.p1, k1, B.p1]), line([A.p2, k2, B.p2]));
  }

  for (const bar of bars) {
    const points = coreShard(bar);
    shards.push({ points, c: centroid(points), core: true, delay: 250, dx: (Math.random() - 0.5) * 90, dy: h * 1.1, rot: (Math.random() - 0.5) * 70 });
    cracks.push(line([...points, points[0]]));
  }
  return { shards, cracks };
}

// ---- Drawing ----------------------------------------------------------------

/** A black bar over unknowable words, filled with runes that never settle. */
function Redaction({ text, runes, glitch, flare }: { text: string; runes: string[]; glitch: boolean; flare: boolean }) {
  return (
    <span className={`redact${glitch ? ' glitch' : ''}${flare ? ' flare' : ''}`} data-redact>
      <span className="redact-word">{text}</span>
      <svg viewBox={`0 0 ${runes.length * 12} 20`} preserveAspectRatio="xMidYMid meet" aria-hidden focusable="false">
        {runes.map((r, i) => (
          <path key={i} d={RUNE_PATHS[r]} transform={`translate(${i * 12 + 2} 2)`} />
        ))}
      </svg>
    </span>
  );
}

interface SceneProps {
  quote: Quote;
  runes: string[][];
  glitch: number;
  flare: boolean;
}

/** The quote as it first appears. Every shard is a copy of this, clipped to its outline. */
const Scene = memo(function Scene({ quote, runes, glitch, flare }: SceneProps) {
  // Number the redactions in order, so each finds its own runes.
  const parts = parseQuote(quote.text);
  const index = parts.map((p, i) => (p.hidden ? parts.slice(0, i).filter((q) => q.hidden).length : -1));
  return (
    <div className="breaking-scene">
      <figure className="breaking-quote" aria-hidden>
        <blockquote>
          {parts.map((part, i) => {
            // Punctuation right after a redaction stays on its line ("[Word]," never breaks before the comma).
            const glued = (p: (typeof parts)[number] | undefined) => (p && !p.hidden ? (p.text.match(/^[,.;:!?’”)]+/)?.[0] ?? '') : '');
            if (!part.hidden) return <span key={i}>{part.text.slice(glued(i > 0 && parts[i - 1].hidden ? part : undefined).length)}</span>;
            return (
              <span key={i} className="nowrap">
                <Redaction text={part.text} runes={runes[index[i]]} glitch={glitch === index[i]} flare={flare} />
                {glued(parts[i + 1])}
              </span>
            );
          })}
        </blockquote>
        <figcaption>{quote.source}</figcaption>
      </figure>
    </div>
  );
});

// ---- The splash ----------------------------------------------------------------

export function Breaking({ onDone }: { onDone(): void }) {
  const [quote] = useState(() => pick(QUOTES));
  const parts = useMemo(() => parseQuote(quote.text).filter((p) => p.hidden), [quote]);
  const [calm] = useState(reducedMotion);
  const [runes, setRunes] = useState(() => parts.map((p) => randomRunes(Math.max(2, p.text.replace(/\s/g, '').length))));
  const [glitch, setGlitch] = useState(-1);
  const [phase, setPhase] = useState<Phase>('hold');
  const [broken, setBroken] = useState<{ shards: Shard[]; cracks: string[]; frozen: string[][] } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));

  // The timeline is set once on mount, so it reads the latest runes and callback through refs.
  const runesRef = useRef(runes);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    runesRef.current = runes;
    onDoneRef.current = onDone;
  });
  const finish = useCallback(() => {
    setPhase('gone');
    onDoneRef.current();
  }, []);

  // Runes flicker and never settle; now and then one bar glitches for a single frame.
  useEffect(() => {
    if (calm || parts.length === 0) return;
    const id = window.setInterval(() => {
      setRunes((rs) =>
        rs.map((r) => {
          const next = [...r];
          for (let n = 1 + Math.floor(Math.random() * 2); n > 0; n--) next[Math.floor(Math.random() * next.length)] = pick(RUNE_LETTERS);
          return next;
        }),
      );
      if (Math.random() < 0.07) {
        setGlitch(Math.floor(Math.random() * parts.length));
        requestAnimationFrame(() => requestAnimationFrame(() => setGlitch(-1)));
      }
    }, FLICKER_MS);
    return () => window.clearInterval(id);
  }, [calm, parts.length]);

  // The timeline, with a hard limit so the app is never held back.
  useLayoutEffect(() => {
    const t = timers.current;
    if (calm) {
      later(CALM_HOLD, () => setPhase('fade'));
      later(CALM_HOLD + CALM_FADE, finish);
    } else {
      later(HOLD, () => {
        const el = root.current;
        if (!el) return;
        const bars = [...el.querySelectorAll<HTMLElement>('[data-redact]')].map((b) => {
          const r = b.getBoundingClientRect();
          return { x: r.left, y: r.top, w: r.width, h: r.height };
        });
        const q = el.querySelector('blockquote')!.getBoundingClientRect();
        const origin: Pt = bars.length ? [bars[0].x + bars[0].w / 2, bars[0].y + bars[0].h / 2] : [q.left + q.width / 2, q.top + q.height / 2];
        // Without a redaction, the shard at the heart of the quote goes last.
        const heart = bars.length ? bars : [{ x: origin[0] - 40, y: origin[1] - 24, w: 80, h: 48 }];
        setBroken({ ...breakScreen(origin, heart, window.innerWidth, window.innerHeight), frozen: runesRef.current });
        setPhase('crack');
      });
      later(HOLD + CRACK, () => setPhase('fall'));
    }
    later(LIMIT, finish);
    return () => t.forEach((id) => window.clearTimeout(id));
  }, [calm, finish]);

  // A tap or any key skips straight to the app.
  useEffect(() => {
    const skip = () => {
      timers.current.forEach((id) => window.clearTimeout(id));
      setPhase('fade');
      later(SKIP_FADE, finish);
    };
    window.addEventListener('pointerdown', skip, { once: true });
    window.addEventListener('keydown', skip, { once: true });
    return () => {
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
    };
  }, [finish]);

  if (phase === 'gone') return null;
  const shattered = broken && (phase === 'crack' || phase === 'fall');

  return (
    <div
      ref={root}
      className={`breaking phase-${phase}${calm ? ' calm' : ''}`}
      style={{ '--skip-fade': `${SKIP_FADE}ms`, '--calm-fade': `${CALM_FADE}ms` } as CSSProperties}
    >
      {/* Screen readers hear the whole quote, nothing redacted. */}
      <p className="sr-only">
        {plainQuote(quote.text)} ({quote.source})
      </p>
      {shattered ? (
        <>
          {broken.shards.map((s, i) => (
            <div
              key={i}
              className={`shard${s.core ? ' core' : ''}`}
              aria-hidden
              style={
                {
                  clipPath: `polygon(${s.points.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',')})`,
                  transformOrigin: `${s.c[0].toFixed(1)}px ${s.c[1].toFixed(1)}px`,
                  '--dx': `${s.dx.toFixed(0)}px`,
                  '--dy': `${s.dy.toFixed(0)}px`,
                  '--rot': `${s.rot.toFixed(0)}deg`,
                  '--delay': `${s.delay.toFixed(0)}ms`,
                } as CSSProperties
              }
            >
              {/* Outer shards keep the runes as they were when it cracked; the core ones stay alive and flare. */}
              <Scene quote={quote} runes={s.core ? runes : broken.frozen} glitch={s.core ? glitch : -1} flare={s.core && phase === 'fall'} />
            </div>
          ))}
          <svg className="cracks" aria-hidden>
            {broken.cracks.map((d, i) => (
              <path key={i} d={d} pathLength={1} />
            ))}
          </svg>
        </>
      ) : (
        <Scene quote={quote} runes={runes} glitch={glitch} flare={false} />
      )}
    </div>
  );
}
