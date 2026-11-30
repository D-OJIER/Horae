import { useState } from 'react';
import { SpinDialog, type SpinPreset } from '../components/SpinDialog';
import { ThreadRow } from '../components/ThreadRow';
import { Empty, Header, Section, Stepper } from '../components/ui';
import type { Thread } from '../domain/types';
import { useHorae } from '../context';
import { useViewedDay } from './useViewedDay';

const byHour = (a: Thread, b: Thread) =>
  Number(a.cutAt !== null) - Number(b.cutAt !== null) ||
  (a.horaSlot ?? 99) - (b.horaSlot ?? 99) ||
  a.createdAt - b.createdAt;

const SUBTITLE = {
  odyssey: 'What must happen today',
  olympus: 'What was done on this day',
  underworld: 'Threads failed on this day',
  chaos: 'Everything spun for this day',
} as const;
const SECTION = { odyssey: 'Threads', olympus: 'Completed', underworld: 'Failed threads', chaos: 'All threads' } as const;
const EMPTY = {
  odyssey: 'Nothing in progress for this Dawn.',
  olympus: 'Nothing completed on this day yet.',
  underworld: 'No thread fell on this day.',
  chaos: 'Nothing spun for this day.',
} as const;

export function Dawn() {
  const { threads, today, realm, inView, pullToDawn, fastForwardMidnight, resetClock, offsetDays } = useHorae();
  const { day, stepper } = useViewedDay();
  const [preset, setPreset] = useState<SpinPreset | null>(null);
  const [showLethe, setShowLethe] = useState(false);
  const odyssey = realm === 'odyssey';

  const dayThreads = threads
    .filter((t) => t.level !== 'season' && t.date === day && inView(t))
    .sort(byHour);
  // Missions without a date: a Labour's threads not pulled down yet, and missions spun with no deadline.
  const unplanned = threads.filter((t) => t.realm === 'olympus' && t.level !== 'season' && t.date === null && t.cutAt === null);
  const origin = (t: Thread) =>
    t.parentId === null ? 'no deadline' : `from ${threads.find((x) => x.id === t.parentId)?.title ?? 'a Labour'}`;
  const forgotten = threads.filter((t) => t.realm === 'lethe');

  return (
    <>
      <Header
        index="II"
        title="Dawn"
        subtitle={SUBTITLE[realm]}
      />
      <Stepper {...stepper} />

      <Section
        title={SECTION[realm]}
        action={
          odyssey && day >= today ? (
            <button className="btn small" onClick={() => setPreset({ level: 'dawn', date: day })}>
              + Spin
            </button>
          ) : null
        }
      >
        {dayThreads.length === 0 ? (
          <Empty>{EMPTY[realm]}</Empty>
        ) : (
          dayThreads.map((t) => <ThreadRow key={t.id} thread={t} />)
        )}
      </Section>

      {odyssey && day >= today ? (
        <Section title="Waiting without a day">
          {unplanned.length === 0 ? (
            <Empty>Nothing waiting. Spin a mission with no deadline, or threads from a Labour in the Season view.</Empty>
          ) : (
            unplanned.map((t) => (
              <div key={t.id} className="thread s-active">
                <div className="thread-main">
                  <div style={{ flex: 1 }}>
                    {t.title}
                    <span className="thread-meta">{origin(t)}</span>
                  </div>
                  <button className="btn small" onClick={() => pullToDawn(t.id, day)}>
                    Pull down
                  </button>
                </div>
              </div>
            ))
          )}
        </Section>
      ) : null}

      {realm === 'underworld' ? (
        <Section
          title={`Lethe archive (${forgotten.length})`}
          action={
            <button className="btn quiet small" aria-expanded={showLethe} onClick={() => setShowLethe((s) => !s)}>
              {showLethe ? 'Hide' : 'Show'}
            </button>
          }
        >
          {showLethe
            ? forgotten.length === 0
              ? <Empty>Nothing forgotten.</Empty>
              : forgotten.map((t) => <ThreadRow key={t.id} thread={t} showDate />)
            : null}
        </Section>
      ) : null}

      <Section title="Demo">
        <p className="note">Move the clock forward to watch unfinished threads descend and Charon arrive.</p>
        <div className="row">
          <button className="btn ghost small" onClick={fastForwardMidnight}>
            ☾ Fast-forward to midnight
          </button>
          {offsetDays !== 0 ? (
            <button className="btn quiet small" onClick={resetClock}>
              Back to the real date
            </button>
          ) : null}
        </div>
      </Section>

      {preset ? <SpinDialog preset={preset} onClose={() => setPreset(null)} /> : null}
    </>
  );
}
