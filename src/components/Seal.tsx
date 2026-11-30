import type { CSSProperties } from 'react';

export type SealKind = 'season' | 'dawn' | 'hora' | 'rites' | 'charon';

/*
 * Staves for the inscription ring. Each glyph sits in a 6 × 16 cell: a vertical stave with
 * branches, in the manner of carved runes, but drawn for Horae rather than copied from a script.
 */
const GLYPHS = [
  'M3 0V16M3 4L7 0',
  'M3 0V16M3 3L7 7L3 11',
  'M3 0V16M3 8L7 4M3 8L-1 4',
  'M0 0L6 16M6 0L0 16',
  'M3 0V16M0 5H6M0 11H6',
  'M3 0V16M3 0L7 4M3 6L7 10',
  'M0 4L3 0L6 4L3 8L0 4M3 8V16',
  'M0 0V16M6 0V16M0 4L6 12',
  'M3 0V16M3 16L0 12M3 16L6 12',
  'M3 0L6 8L3 16L0 8Z',
  'M0 0L6 6L0 12M6 4V16',
  'M3 0V16M-1 2L3 6L7 2',
];

/** Each seal carries its own inscription: the same staves, read from a different starting point. */
const OFFSET: Record<SealKind, number> = { season: 0, dawn: 3, hora: 6, rites: 9, charon: 5 };
const RUNES = 28;

const TAU = Math.PI * 2;
const f = (n: number) => n.toFixed(2);
const star = (points: number, outer: number, inner: number) =>
  Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * TAU;
    return `${i === 0 ? 'M' : 'L'}${f(r * Math.sin(a))} ${f(-r * Math.cos(a))}`;
  }).join('') + 'Z';
const circle = (r: number, cx = 0, cy = 0) =>
  `M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;

/** The sigil at the heart of each seal, named for what the view measures. */
const SIGILS: Record<SealKind, string[]> = {
  // Twelve months: a twelve-pointed star around the year's still centre.
  season: [star(12, 112, 74), circle(52), circle(10)],
  // A sun rising over the horizon line, seven rays for the days of the week.
  dawn: [
    'M-118 28H118',
    'M-62 28A62 62 0 0 1 62 28',
    ...Array.from({ length: 7 }, (_, i) => {
      const a = -Math.PI / 2 + ((i - 3) / 3) * (Math.PI / 2.4);
      return `M${f(78 * Math.cos(a))} ${f(28 + 78 * Math.sin(a))}L${f(112 * Math.cos(a))} ${f(28 + 112 * Math.sin(a))}`;
    }),
    'M-90 56H90M-56 82H56',
  ],
  // An hourglass of two triangles meeting at the present moment.
  hora: ['M-74 -104H74L0 0Z', 'M-74 104H74L0 0Z', 'M-96 -104H96M-96 104H96', circle(9), 'M-34 74H34L0 50Z'],
  // Three bound rings: what returns, returns again.
  rites: [0, 1, 2].map((i) => circle(54, 40 * Math.sin((i * TAU) / 3), -40 * Math.cos((i * TAU) / 3))).concat(circle(16)),
  // The ferryman's obol: a coin, a crescent, and the boat across it.
  charon: [circle(92), 'M30 -60A64 64 0 1 0 30 60A50 50 0 1 1 30 -60Z', 'M-70 30H70L52 50H-52Z', 'M0 -40V30'],
};

/**
 * The seal transition: on every change of view or realm a seal is drawn, pressed,
 * and then breaks open from the centre to reveal the new view.
 * Remount it (with a key) to play it again.
 */
export function Seal({ kind }: { kind: SealKind }) {
  const off = OFFSET[kind];
  return (
    <div className="seal" aria-hidden>
      <svg viewBox="-200 -200 400 400">
        <g className="seal-body">
          <path pathLength={1} className="draw heavy" d={circle(192)} />
          <path pathLength={1} className="draw" d={circle(180)} style={{ '--d': '0.05s' } as CSSProperties} />
          <g className="runes">
            {Array.from({ length: RUNES }, (_, i) => (
              <path
                key={i}
                pathLength={1}
                className="draw rune"
                d={GLYPHS[(i + off) % GLYPHS.length]}
                transform={`rotate(${(i * 360) / RUNES}) translate(-3.6 -168) scale(1.2)`}
                style={{ '--d': `${0.08 + i * 0.008}s` } as CSSProperties}
              />
            ))}
          </g>
          <path pathLength={1} className="draw" d={circle(140)} style={{ '--d': '0.1s' } as CSSProperties} />
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              className="notch"
              d="M-6 -140L0 -128L6 -140Z"
              transform={`rotate(${i * 45 + 22.5})`}
            />
          ))}
          <g className="sigil">
            {SIGILS[kind].map((d, i) => (
              <path key={i} pathLength={1} className="draw" d={d} style={{ '--d': `${0.14 + i * 0.04}s` } as CSSProperties} />
            ))}
          </g>
        </g>
        <circle r="192" className="ripple" />
      </svg>
    </div>
  );
}
