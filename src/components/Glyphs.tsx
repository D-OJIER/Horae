import type { ReactNode } from 'react';
import type { ViewRealm } from '../domain/rules';

/*
 * Small living glyphs drawn from alchemical and astronomical marks. Each moves slowly on its own
 * (see .glyph-* in index.css) and wakes up when its button is chosen.
 * All share a 24 × 24 box centred on 0 0, stroke-only, so they take the colour of their text.
 */

const TAU = Math.PI * 2;
const f = (n: number) => n.toFixed(2);
const polar = (r: number, a: number) => `${f(r * Math.sin(a))} ${f(-r * Math.cos(a))}`;

function Svg({ className, children }: { className: string; children: ReactNode }) {
  return (
    <svg className={`glyph ${className}`} viewBox="-12 -12 24 24" aria-hidden focusable="false">
      {children}
    </svg>
  );
}

/** Realm marks: a wake curling toward a star for the Odyssey, the sun for Olympus, a sinking crescent for the Underworld, eight arrows for Chaos. */
export function RealmGlyph({ realm }: { realm: ViewRealm }) {
  if (realm === 'odyssey')
    return (
      <Svg className="glyph-odyssey">
        <path className="wake" d="M-11 9Q-8 6.5 -5 9T1 9M-10 4C-5 4 -1 2 0 -2C1 -6 -3 -7 -4 -4C-5 -1 0 0 3 -3" />
        <path className="star solid" d="M7 -11L8 -8L11 -7L8 -6L7 -3L6 -6L3 -7L6 -8Z" />
      </Svg>
    );
  if (realm === 'olympus')
    return (
      <Svg className="glyph-olympus">
        <g className="rays">
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d={`M${polar(8, (i * TAU) / 8)}L${polar(11, (i * TAU) / 8)}`} />
          ))}
        </g>
        <circle r="5.5" />
        <circle r="1.4" className="solid" />
      </Svg>
    );
  if (realm === 'underworld')
    return (
      <Svg className="glyph-underworld">
        <g className="sink">
          <path d="M4 -8A9 9 0 1 0 4 8A7 7 0 1 1 4 -8Z" />
        </g>
        <path d="M-10 10H10" />
      </Svg>
    );
  return (
    <Svg className="glyph-chaos">
      <g className="whirl">
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i * TAU) / 8;
          return (
            <path
              key={i}
              d={`M0 0L${polar(10.5, a)}M${polar(7.5, a - 0.32)}L${polar(10.5, a)}L${polar(7.5, a + 0.32)}`}
            />
          );
        })}
      </g>
      <circle r="2" className="solid" />
    </Svg>
  );
}

export type ViewName = 'season' | 'dawn' | 'hora' | 'rites';

/** View marks, the same sigils the seals carry: star of months, rising sun, hourglass, bound rings. */
export function ViewGlyph({ view }: { view: ViewName }) {
  if (view === 'season')
    return (
      <Svg className="glyph-season">
        <path
          className="turn"
          d={
            Array.from({ length: 24 }, (_, i) => `${i ? 'L' : 'M'}${polar(i % 2 ? 6 : 11, (i * TAU) / 24)}`).join('') + 'Z'
          }
        />
        <circle r="2.2" />
      </Svg>
    );
  if (view === 'dawn')
    return (
      <Svg className="glyph-dawn">
        <g className="rise">
          <path d="M-6 5A6 6 0 0 1 6 5" />
          {[-2, -1, 0, 1, 2].map((k) => {
            const a = (k * Math.PI) / 5;
            return <path key={k} d={`M${f(8.5 * Math.sin(a))} ${f(5 - 8.5 * Math.cos(a))}L${f(11 * Math.sin(a))} ${f(5 - 11 * Math.cos(a))}`} />;
          })}
        </g>
        <path d="M-11 5H11M-7 9H7" />
      </Svg>
    );
  if (view === 'hora')
    return (
      <Svg className="glyph-hora">
        <g className="flip">
          <path d="M-7 -10H7L0 0ZM-7 10H7L0 0Z" />
          <path d="M-3 8H3L0 5Z" className="solid" />
        </g>
      </Svg>
    );
  return (
    <Svg className="glyph-rites">
      <g className="turn">
        {[0, 1, 2].map((i) => {
          const a = (i * TAU) / 3;
          return <circle key={i} r="5.6" cx={f(4 * Math.sin(a))} cy={f(-4 * Math.cos(a))} />;
        })}
      </g>
    </Svg>
  );
}

/** Light and dark: a disc whose shadow slides across it. */
export function ThemeGlyph({ dark }: { dark: boolean }) {
  return (
    <Svg className={`glyph-theme${dark ? ' is-dark' : ''}`}>
      <defs>
        <clipPath id="theme-disc">
          <circle r="8" />
        </clipPath>
      </defs>
      <circle r="8" />
      <g clipPath="url(#theme-disc)">
        <circle r="8" className="shade solid" />
      </g>
    </Svg>
  );
}
