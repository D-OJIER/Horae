import { useEffect, useState } from 'react';
import { useHorae } from './context';
import { HoraeProvider } from './state';
import { Charon } from './views/Charon';
import { Dawn } from './views/Dawn';
import { Hora } from './views/Hora';
import { Rites } from './views/Rites';
import { Horologion } from './components/Horologion';
import { Seal } from './components/Seal';
import { ViewGlyph } from './components/Glyphs';
import { Season } from './views/Season';

const TABS = [
  { id: 'season', label: 'Season' },
  { id: 'dawn', label: 'Dawn' },
  { id: 'hora', label: 'Hora' },
  { id: 'rites', label: 'Rites' },
] as const;
type Tab = (typeof TABS)[number]['id'];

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
      <Seal key={`${tab}-${shownRealm}-${charonDue}`} kind={charonDue ? 'charon' : tab} />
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
