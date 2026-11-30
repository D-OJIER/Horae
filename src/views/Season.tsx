import { useState } from 'react';
import { FallenActions, ThreadRow } from '../components/ThreadRow';
import { SpinDialog, type SpinPreset } from '../components/SpinDialog';
import { Empty, Header, ProgressBar, Section, Stepper } from '../components/ui';
import { labourProgress } from '../domain/rules';
import { addMonths, formatDay, formatMonth, monthOf } from '../domain/time';
import { threadState } from '../domain/rules';
import type { Thread } from '../domain/types';
import { useHorae } from '../context';

function LabourCard({ labour, onSpinChild }: { labour: Thread; onSpinChild(): void }) {
  const { threads, cut, uncut } = useHorae();
  const [open, setOpen] = useState(false);
  const { done, total } = labourProgress(labour, threads);
  const isCut = labour.cutAt !== null;
  const children = threads
    .filter((t) => t.parentId === labour.id && t.realm !== 'lethe')
    .sort((a, b) => (a.date ?? '9').localeCompare(b.date ?? '9'));

  return (
    <article className={`labour s-${threadState(labour)}`}>
      <div>
        <p className="note">
          due {formatDay(labour.date!)}
        </p>
        <h3 className={isCut ? 'cut' : ''}>{labour.title}</h3>
      </div>
      <ProgressBar done={done} total={total} />
      <p className="note">{total === 0 ? 'No threads yet' : `${done} of ${total} threads cut`}</p>
      {labour.realm === 'underworld' ? <FallenActions thread={labour} /> : null}
      {open ? children.map((c) => <ThreadRow key={c.id} thread={c} showDate />) : null}
      {labour.realm === 'olympus' ? (
        <div className="row">
          <button className="btn small" onClick={onSpinChild}>
            Spin a thread from this Labour
          </button>
          <button className="btn quiet small" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? 'Hide threads' : `Show threads (${children.length})`}
          </button>
          <button className="btn ghost small" onClick={() => (isCut ? uncut(labour.id) : cut(labour.id))}>
            {isCut ? 'Restore Labour' : 'Cut this Labour'}
          </button>
        </div>
      ) : null}
    </article>
  );
}

const SUBTITLE = {
  odyssey: 'Labours in progress this month',
  olympus: 'Labours completed this month',
  underworld: 'Labours that slipped this month',
  chaos: 'Every Labour of the month, whatever its fate',
} as const;
const SECTION = { odyssey: 'Labours', olympus: 'Completed Labours', underworld: 'Slipped Labours', chaos: 'All Labours' } as const;
const EMPTY = {
  odyssey: 'No Labours in progress this Season. Spin one to begin.',
  olympus: 'No Labour completed this month yet.',
  underworld: 'No Labour slipped this month.',
  chaos: 'No Labours this month.',
} as const;

export function Season() {
  const { threads, today, realm, inView } = useHorae();
  const [month, setMonth] = useState(() => monthOf(today));
  const [preset, setPreset] = useState<SpinPreset | null>(null);

  const inMonth = (t: Thread) => t.date !== null && monthOf(t.date) === month;
  const labours = threads
    .filter((t) => t.level === 'season' && inView(t) && inMonth(t))
    .sort((a, b) => a.date!.localeCompare(b.date!));
  const fallen = threads.filter((t) => t.realm === 'underworld' && t.level !== 'season' && inMonth(t));
  const odyssey = realm === 'odyssey';

  return (
    <>
      <Header
        index="I"
        title="Season"
        subtitle={SUBTITLE[realm]}
      />
      <Stepper
        label={formatMonth(month)}
        onPrev={() => setMonth(addMonths(month, -1))}
        onNext={() => setMonth(addMonths(month, 1))}
        onReset={month === monthOf(today) ? undefined : () => setMonth(monthOf(today))}
        resetLabel="This month"
      />

      <Section
        title={SECTION[realm]}
        action={
          odyssey ? (
            <button className="btn small" onClick={() => setPreset({ level: 'season' })}>
              + Spin a Labour
            </button>
          ) : null
        }
      >
        {labours.length === 0 ? (
          <Empty>{EMPTY[realm]}</Empty>
        ) : (
          labours.map((l) => (
            <LabourCard
              key={l.id}
              labour={l}
              onSpinChild={() => setPreset({ level: 'dawn', date: null, parentId: l.id, parentTitle: l.title })}
            />
          ))
        )}
      </Section>

      {realm === 'underworld' ? (
        <Section title="Failed threads this month">
          {fallen.length === 0 ? <Empty>Nothing fell this month.</Empty> : fallen.map((t) => <ThreadRow key={t.id} thread={t} showDate />)}
        </Section>
      ) : null}

      {preset ? <SpinDialog preset={preset} onClose={() => setPreset(null)} /> : null}
    </>
  );
}
