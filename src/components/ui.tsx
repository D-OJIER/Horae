import type { CSSProperties, ReactNode } from 'react';
import { VIEW_REALMS } from '../domain/rules';
import { REALMS } from '../realms';
import { useHorae } from '../context';
import { RealmGlyph, ThemeGlyph } from './Glyphs';
import { SyncButton } from './SyncDialog';

/** View title, the realm switch (what state of mission you see) and the light/dark switch. */
export function Header({ index, title, subtitle }: { index: string; title: string; subtitle: string }) {
  const { realm, setRealm, theme, setTheme, offsetDays } = useHorae();
  const dark = theme === 'dark';
  return (
    <header className="header">
      <div className="header-top">
        <div className="heading">
          <p className="kicker">
            <span>{index}</span> {REALMS[realm].name}
          </p>
          <h1
            className="title"
            data-text={title}
            style={{ '--chars': Math.max(...title.split(/\s+/).map((w) => w.length)) } as CSSProperties}
          >
            {title}
          </h1>
          <p className="subtitle">{subtitle}</p>
        </div>
        <div className="header-tools">
          <button
            className="btn quiet small icon-only"
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={dark ? 'Light theme' : 'Dark theme'}
            onClick={() => setTheme(dark ? 'light' : 'dark')}
          >
            <ThemeGlyph dark={dark} />
          </button>
          <SyncButton />
        </div>
      </div>
      <div className="realms" role="group" aria-label="Realm">
        {VIEW_REALMS.map((r) => (
          <button key={r} className={`realm realm-${r}`} aria-pressed={r === realm} onClick={() => setRealm(r)}>
            <RealmGlyph realm={r} />
            <span className="realm-name">{REALMS[r].name}</span>
            <span className="realm-holds">{REALMS[r].holds}</span>
          </button>
        ))}
      </div>
      {offsetDays !== 0 ? <p className="note">Demo clock: +{offsetDays} day{offsetDays === 1 ? '' : 's'}</p> : null}
    </header>
  );
}

export function Stepper({
  label,
  onPrev,
  onNext,
  onReset,
  resetLabel = 'Today',
}: {
  label: string;
  onPrev(): void;
  onNext(): void;
  onReset?: () => void;
  resetLabel?: string;
}) {
  return (
    <div className="stepper">
      <button className="btn quiet small" onClick={onPrev} aria-label="Previous">
        ‹
      </button>
      <span className="label">{label}</span>
      <button className="btn quiet small" onClick={onNext} aria-label="Next">
        ›
      </button>
      {onReset ? (
        <button className="btn ghost small" onClick={onReset}>
          {resetLabel}
        </button>
      ) : null}
    </div>
  );
}

export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="section">
      <div className="section-head">
        <h2 className="section-title">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}

export function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${pct}%` }} />
    </div>
  );
}
