import { useEffect, useRef, useState } from 'react';
import { useHorae } from '../context';
import { FUTHARK_ORDER, RUNE_PATHS } from './runePaths';

export type HoroView = 'season' | 'dawn' | 'hora' | 'rites';

const TAU = Math.PI * 2;
/** Point on a circle; angle 0 is twelve o'clock, clockwise. */
const pt = (r: number, a: number) => [r * Math.sin(a), -r * Math.cos(a)] as const;
const f = (n: number) => n.toFixed(2);

function arc(r: number, a0: number, a1: number): string {
  const [x0, y0] = pt(r, a0);
  const [x1, y1] = pt(r, a1);
  return `M${f(x0)} ${f(y0)}A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${f(x1)} ${f(y1)}`;
}

function tick(r0: number, r1: number, a: number): string {
  const [x0, y0] = pt(r0, a);
  const [x1, y1] = pt(r1, a);
  return `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`;
}

/** A full circle starting at twelve o'clock and running clockwise, so dashes measure progress. */
const fromTop = (r: number) => `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}`;

const triangle = (r: number, rot: number) =>
  [0, 1, 2].map((i) => pt(r, rot + (i * TAU) / 3).map(f).join(' ')).join('L');

/** The wall-clock time, ticking on the real second (every minute when motion is reduced). */
function useClock(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = reduced ? 60_000 : 1000;
    let id = 0;
    const tick = () => {
      setNow(new Date());
      id = window.setTimeout(tick, step - (Date.now() % step));
    };
    id = window.setTimeout(tick, step - (Date.now() % step));
    return () => window.clearTimeout(id);
  }, []);
  return now;
}

// Ring radii, outermost first, each ring with its own ancient numbering just inside it.
const R_SEC = 194;
const R_SEC_MARK = 169;
const R_MIN = 150;
const R_MIN_MARK = 131;
const R_HOUR = 108;
const R_HOUR_MARK = 85;
const R_HALF = 62;

/** Hours in Roman numerals, XII at the top. */
const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
/** Minutes in Greek numerals with the keraia, every five: 60 (ξ′) at the top, as Greek had no zero. */
const GREEK = ['ξ′', 'ε′', 'ι′', 'ιε′', 'κ′', 'κε′', 'λ′', 'λε′', 'μ′', 'με′', 'ν′', 'νε′'];
const RUNE_MARK_SCALE = 0.95;

/** The sun for the morning half of the day: a disc with eight turning rays. */
const SUN = (
  <g className="sun">
    <circle r="13" />
    <g className="rays">
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={tick(19, 28, (i * TAU) / 8)} />
      ))}
    </g>
  </g>
);
/** The crescent for the evening half, rocking slowly. */
const MOON = (
  <g className="moon">
    <path d="M8 -21A22 22 0 1 0 8 21A16.5 16.5 0 1 1 8 -21Z" />
    <circle r="2.2" cx="-27" cy="-15" className="star" />
    <circle r="1.6" cx="24" cy="18" className="star" />
  </g>
);

/**
 * The Horologion: Horae's signature object, a clock drawn as four rings, each with its own
 * ancient numbering. From the outside in: sixty seconds filling round, marked by the first
 * twelve runes of the Elder Futhark; an arc sweeping through the minutes, marked in Greek
 * numerals; twelve hour segments lighting up, marked in Roman numerals; and the half of the
 * day (morning or evening), with a sun or a crescent at the centre. It tilts toward the pointer.
 */
export function Horologion({ view }: { view: HoroView }) {
  const { realm } = useHorae();
  const now = useClock();
  const hour = now.getHours();
  const minute = now.getMinutes();
  const second = now.getSeconds();
  const pm = hour >= 12;
  const hour12 = hour % 12;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let px = 0;
    let py = 0;
    const paint = () => {
      frame = 0;
      el.style.setProperty('--px', f(px));
      el.style.setProperty('--py', f(py));
    };
    const onPointer = (e: PointerEvent) => {
      px = (e.clientX / window.innerWidth) * 2 - 1;
      py = (e.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointer);
      cancelAnimationFrame(frame);
    };
  }, []);

  const gap = 0.045;

  return (
    <div ref={ref} className="horologion" data-view={view} data-realm={realm} data-half={pm ? 'pm' : 'am'} aria-hidden>
      <svg viewBox="-200 -200 400 400">
        <g className="face">
          {/* Sacred geometry behind the rings. */}
          <g className="geometry">
            <path d={`M${triangle(R_HOUR - 6, 0)}Z`} />
            <path d={`M${triangle(R_HOUR - 6, Math.PI)}Z`} />
          </g>

          {/* Seconds: sixty ticks fill round the minute; a bead marks the current one. */}
          <g className="ring ring-sec">
            {Array.from({ length: 60 }, (_, s) => (
              <path
                key={s}
                d={tick(s % 5 === 0 ? R_SEC - 12 : R_SEC - 7, R_SEC, (s * TAU) / 60)}
                className={s < second ? 'tick past' : s === second ? 'tick now' : 'tick'}
              />
            ))}
            <path d={`M0 ${-R_SEC - 4}l5 -9h-10Z`} className="index" transform={`rotate(${second * 6})`} />
            {FUTHARK_ORDER.map((rune, i) => {
              const [x, y] = pt(R_SEC_MARK, (i * TAU) / 12);
              return (
                <path
                  key={rune}
                  d={RUNE_PATHS[rune]}
                  className={i === Math.floor(second / 5) ? 'mark rune now' : 'mark rune'}
                  transform={`translate(${f(x - 4 * RUNE_MARK_SCALE)} ${f(y - 8 * RUNE_MARK_SCALE)}) scale(${RUNE_MARK_SCALE})`}
                />
              );
            })}
          </g>

          {/* Minutes: an arc sweeping clockwise from the top, over a faint track of sixty marks. */}
          <g className="ring ring-min">
            <circle r={R_MIN} className="track" />
            {Array.from({ length: 12 }, (_, m) => (
              <path key={m} d={tick(R_MIN - 9, R_MIN + 9, (m * TAU) / 12)} className="tick major" />
            ))}
            <path
              d={fromTop(R_MIN)}
              pathLength={3600}
              className="sweep"
              style={{ strokeDasharray: `${minute * 60 + second} 3600` }}
            />
            {GREEK.map((g, i) => {
              const [x, y] = pt(R_MIN_MARK, (i * TAU) / 12);
              return (
                <text key={g} x={f(x)} y={f(y)} className={i === Math.floor(minute / 5) ? 'mark greek now' : 'mark greek'}>
                  {g}
                </text>
              );
            })}
            <circle
              r="5"
              cx={f(pt(R_MIN, ((minute + second / 60) * TAU) / 60)[0])}
              cy={f(pt(R_MIN, ((minute + second / 60) * TAU) / 60)[1])}
              className="bead"
            />
          </g>

          {/* Hours: twelve segments; those passed this half-day are drawn, the current one lit. */}
          <g className="ring ring-hour">
            {Array.from({ length: 12 }, (_, h) => (
              <path
                key={h}
                d={arc(R_HOUR, (h * TAU) / 12 + gap, ((h + 1) * TAU) / 12 - gap)}
                className={h < hour12 ? 'seg past' : h === hour12 ? 'seg now' : 'seg'}
              />
            ))}
            {ROMAN.map((n, h) => {
              const [x, y] = pt(R_HOUR_MARK, (h * TAU) / 12);
              return (
                <text key={n} x={f(x)} y={f(y)} className={h === hour12 ? 'mark roman now' : 'mark roman'}>
                  {n}
                </text>
              );
            })}
          </g>

          {/* Morning or evening: the ring's two halves, the current one lit, and its sign at the centre. */}
          <g className="ring ring-half">
            <path d={arc(R_HALF, gap, Math.PI - gap)} className={pm ? 'half' : 'half now'} />
            <path d={arc(R_HALF, Math.PI + gap, TAU - gap)} className={pm ? 'half now' : 'half'} />
            <circle r={R_HALF - 11} className="track" />
          </g>
          <g className="sign">{pm ? MOON : SUN}</g>
        </g>
      </svg>
    </div>
  );
}
