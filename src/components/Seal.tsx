import type { CSSProperties } from 'react';
import { inscription } from '../domain/runes';

export type SealKind = 'season' | 'dawn' | 'hora' | 'rites' | 'charon';

/*
 * Elder Futhark, drawn as strokes so each rune can be carved in like the rest of the seal.
 * Every rune sits in an 8 × 16 cell (x 0–8, y 0–16, top at y 0), its stave on the centre line.
 */
const RUNE_PATHS: Record<string, string> = {
  ᚨ: 'M4 0V16M4 0L8 4M4 5L8 9', // ansuz · A
  ᛒ: 'M2 0V16M2 0L7 4L2 8L7 12L2 16', // berkanan · B
  ᚲ: 'M7 3L2 8L7 13', // kaunan · C, K
  ᛞ: 'M0 0V16M8 0V16M0 0L8 16M8 0L0 16', // dagaz · D
  ᛖ: 'M1 16V0L4 5L7 0V16', // ehwaz · E
  ᚷ: 'M0 0L8 16M8 0L0 16', // gebo · G
  ᚺ: 'M1 0V16M7 0V16M1 5L7 11', // hagalaz · H
  ᛁ: 'M4 0V16', // isaz · I
  ᛚ: 'M3 0V16M3 0L8 5', // laguz · L
  ᛗ: 'M0 0V16M8 0V16M0 0L8 8M8 0L0 8', // mannaz · M
  ᚾ: 'M4 0V16M1 5L7 11', // naudiz · N
  ᛟ: 'M4 0L8 5L1 16M4 0L0 5L7 16', // othala · O
  ᛈ: 'M1 0V16M1 0L5 4L8 1M1 16L5 12L8 15', // perthro · P
  ᚱ: 'M2 0V16M2 0L7 4L2 8L7 16', // raido · R
  ᛊ: 'M6 0L2 7L6 9L2 16', // sowilo · S
  ᛏ: 'M4 0V16M0 4L4 0L8 4', // tiwaz · T
  ᚢ: 'M1 16V0L7 5V16', // uruz · U
  ᚹ: 'M2 0V16M2 0L7 4L2 8', // wunjo · V, W
  '᛫': 'M5.4 8A1.4 1.4 0 1 1 2.6 8A1.4 1.4 0 1 1 5.4 8', // separator dot
};

/** Each seal is inscribed with a Latin motto in Elder Futhark, going round the whole ring. */
const MOTTOS: Record<SealKind, string> = {
  season: 'OMNIA TEMPUS HABENT', // everything has its season
  dawn: 'AURORA MUSIS AMICA', // dawn is a friend to the Muses
  hora: 'UTERE HORA', // use the hour
  rites: 'GUTTA CAVAT LAPIDEM', // the drop wears away the stone
  charon: 'MEMENTO MORI', // remember you will die
};
const RINGS = Object.fromEntries(Object.entries(MOTTOS).map(([k, m]) => [k, inscription(m)])) as Record<SealKind, string[]>;

/** Runes stand on a band between r 150 and r 170, midway between the rings at r 140 and r 180: the same size on every seal, tops facing out. */
const RUNE_SCALE = 1.25;
const RUNE_TOP = -170;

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
  const ring = RINGS[kind];
  return (
    <div className="seal" aria-hidden>
      <svg viewBox="-200 -200 400 400">
        <g className="seal-body">
          <path pathLength={1} className="draw heavy" d={circle(192)} />
          <path pathLength={1} className="draw" d={circle(180)} style={{ '--d': '0.05s' } as CSSProperties} />
          <g className="runes">
            {ring.map((rune, i) => (
              <path
                key={i}
                pathLength={1}
                className={rune === '᛫' ? 'draw rune separator' : 'draw rune'}
                d={RUNE_PATHS[rune]}
                // Evenly round the full circle: mark i at i/n of a turn, so the last meets the first.
                transform={`rotate(${f((i * 360) / ring.length)}) translate(${-4 * RUNE_SCALE} ${RUNE_TOP}) scale(${RUNE_SCALE})`}
                style={{ '--d': `${f(0.06 + (i / ring.length) * 0.3)}s` } as CSSProperties}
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
