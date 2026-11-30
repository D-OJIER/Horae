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

// Decided once per page load: the breaking splash shows on the first open of a session only.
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

  // On a session's first open the breaking splash plays instead of the seal; the seal returns
  // with the first change of view or realm.
  const [breaking, setBreaking] = useState(BREAK_ON_OPEN);
  const sealKey = `${tab}-${shownRealm}-${charonDue}`;
  const [firstSealKey] = useState(sealKey);
  const [moved, setMoved] = useState(false);
  if (!moved && sealKey !== firstSealKey) setMoved(true);
  const showSeal = !BREAK_ON_OPEN || moved;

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
      {breaking ? <Breaking onDone={() => setBreaking(false)} /> : null}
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
