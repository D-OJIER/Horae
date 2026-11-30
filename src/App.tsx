import { useEffect, useState } from 'react';
import { useHorae } from './context';
import { HoraeProvider } from './state';
import { Charon } from './views/Charon';
import { Dawn } from './views/Dawn';
import { Hora } from './views/Hora';
import { Rites } from './views/Rites';
import { Horologion } from './components/Horologion';
import { Seal } from './components/Seal';
import { Breaking } from './components/Breaking';
import { firstOpenOfSession } from './session';
import { ViewGlyph } from './components/Glyphs';
import { Season } from './views/Season';

const TABS = [
  { id: 'season', label: 'Season' },
  { id: 'dawn', label: 'Dawn' },
  { id: 'hora', label: 'Hora' },
  { id: 'rites', label: 'Rites' },
] as const;
type Tab = (typeof TABS)[number]['id'];

// Decided once per page load: is this the first open of the session (breaking splash on load)?
const BREAK_ON_OPEN = firstOpenOfSession();

// Tabs live in the URL hash, so the app works from any sub-path (GitHub Pages) with no server rewrites.
const tabFromHash = (): Tab => {
  const h = window.location.hash.replace('#', '');
  return TABS.some((t) => t.id === h) ? (h as Tab) : 'dawn';
};

function Shell() {
  const { realm, theme, charonDue } = useHorae();
  const [tab, setTab] = useState<Tab>(tabFromHash);

  useEffect(() => {
    const onHash = () => setTab(tabFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.title = charonDue ? 'Charon’s crossing · Horae' : `${TABS.find((t) => t.id === tab)!.label} · Horae`;
  }, [tab, charonDue]);

  // Charon's screen always belongs to the Underworld.
  const shownRealm = charonDue ? 'underworld' : realm;

  // The breaking splash plays on a session's first open and every time you cross into Chaos.
  // It takes the place of the seal for that view; the seal returns with the next change.
  const sealKey = `${tab}-${shownRealm}-${charonDue}`;
  const [breakCount, setBreakCount] = useState(BREAK_ON_OPEN ? 1 : 0);
  const [breaking, setBreaking] = useState(BREAK_ON_OPEN);
  const [sealSkip, setSealSkip] = useState<string | null>(BREAK_ON_OPEN ? sealKey : null);
  const [lastRealm, setLastRealm] = useState(shownRealm);
  if (shownRealm !== lastRealm) {
    // Adjusting state during render: React re-renders at once with these values.
    setLastRealm(shownRealm);
    if (shownRealm === 'chaos') {
      setBreakCount((n) => n + 1);
      setBreaking(true);
      setSealSkip(sealKey);
    }
  }
  const showSeal = sealKey !== sealSkip;

  // The browser chrome follows the chosen theme.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0c0b10' : '#ece6da');
    document.documentElement.style.colorScheme = theme;
    // What shows past the page edges (iOS overscroll, under the browser's toolbars) matches the theme.
    document.documentElement.style.backgroundColor = theme === 'dark' ? '#0c0b10' : '#ece6da';
    document.body.style.backgroundColor = theme === 'dark' ? '#0c0b10' : '#ece6da';
  }, [theme]);

  return (
    <div className="app" data-theme={theme} data-realm={shownRealm}>
      <div className="grain" aria-hidden />
      {/* A seal is drawn and broken whenever the view or the realm changes. */}
      {showSeal ? <Seal key={sealKey} kind={charonDue ? 'charon' : tab} /> : null}
      {breaking ? <Breaking key={breakCount} onDone={() => setBreaking(false)} /> : null}
      {charonDue ? (
        <Charon />
      ) : (
        <>
          <Horologion view={tab} />
          <main className="page" key={`${tab}-${shownRealm}`}>
            {tab === 'season' ? <Season /> : tab === 'dawn' ? <Dawn /> : tab === 'hora' ? <Hora /> : <Rites />}
          </main>
          <nav className="tabbar" aria-label="Views">
            {TABS.map((t) => (
              <a key={t.id} href={`#${t.id}`} aria-current={t.id === tab ? 'page' : undefined}>
                <ViewGlyph view={t.id} />
                {t.label}
              </a>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <HoraeProvider>
      <Shell />
    </HoraeProvider>
  );
}
