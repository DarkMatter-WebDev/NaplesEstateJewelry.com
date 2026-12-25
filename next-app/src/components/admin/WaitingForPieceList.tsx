'use client';

import { useState } from 'react';
import Link from 'next/link';

export interface WaitingPerson {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  spanish: boolean;
  want: string;
  from: string;
  fromHref: string | null;
  image: string | null;
  date: string;
  status: 'Waiting' | 'Emailed' | 'Stopped';
}

/** The "Waiting for a piece" tab on Subscribers (owner, mockup 1, 2026-12-25). */
export default function WaitingForPieceList({ initialPeople }: { initialPeople: WaitingPerson[] }) {
  const [list, setList] = useState(initialPeople);
  const [asking, setAsking] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const quiet = { color: 'var(--color-on-surface-variant)' } as const;

  async function remove(id: string) {
    setBusy(true);
    setError('');
    const res = await fetch(`/api/admin/piece-requests?id=${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return setError('Not removed. Try again.');
    setAsking(null);
    setList((old) => old.filter((person) => person.id !== id));
  }

  if (list.length === 0) {
    return (
      <p className="rounded-2xl border bg-white px-5 py-8 text-center text-sm text-balance" style={{ borderColor: 'var(--color-outline-variant)', ...quiet }}>
        Nobody is waiting yet. People ask from the button on a sold piece.
      </p>
    );
  }
  return (
    <>
      {error && <p role="alert" className="mb-3 text-sm font-semibold" style={{ color: 'var(--color-error)' }}>{error}</p>}
      <ul className="rounded-2xl border bg-white px-4 py-1 md:px-5" style={{ borderColor: 'var(--color-outline-variant)' }}>
        {list.map((person, index) => (
          <li
            key={person.id}
            className="grid grid-cols-[46px_minmax(0,1fr)_auto] items-start gap-x-3.5 gap-y-1.5 py-3 md:grid-cols-[46px_minmax(0,1.2fr)_minmax(0,1fr)_4rem_7rem_9rem] md:items-center"
            style={index ? { borderTop: '1px solid #eee7d3' } : undefined}
          >
            {person.image
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={person.image} alt="" loading="lazy" width={46} height={46} className="h-[46px] w-[46px] rounded-lg border object-contain" style={{ borderColor: '#eee7d3' }} />
              : <span />}
            <div className="min-w-0 text-sm">
              <strong className="block text-[0.95rem] [overflow-wrap:anywhere]">{person.name === person.email ? <a className="underline-offset-2 hover:underline" href={`mailto:${person.email}`}>{person.email}</a> : person.name}{person.spanish && <span className="font-normal" style={quiet}> · Spanish</span>}</strong>
              <span className="block text-balance">{person.want}</span>
              {person.name !== person.email && <a className="block truncate underline-offset-2 hover:underline" style={quiet} href={`mailto:${person.email}`}>{person.email}</a>}
              {person.phone && <a className="block w-fit whitespace-nowrap font-semibold underline-offset-2 hover:underline" style={{ color: 'var(--color-primary)' }} href={`tel:${person.phone}`}>{person.phone}</a>}
            </div>
            <div className="col-start-2 min-w-0 text-sm md:col-start-auto">
              <span className="block text-xs" style={quiet}>Asked from<span className="md:hidden"> · {person.date}</span></span>
              {person.fromHref
                ? <Link className="line-clamp-2 underline-offset-2 hover:underline" href={person.fromHref} target="_blank">{person.from}</Link>
                : <span className="line-clamp-2">{person.from}</span>}
            </div>
            <span className="hidden whitespace-nowrap text-sm md:block" style={quiet}>{person.date}</span>
            <span
              className="col-start-3 row-start-1 justify-self-end rounded-full px-3 py-0.5 text-center text-sm font-bold md:col-start-auto md:row-start-auto md:w-full"
              style={person.status === 'Waiting' ? { background: '#fff2c4', color: '#735c00' } : { background: '#eceae4', color: '#4d4635' }}
            >
              {person.status}
            </span>
            <div className="col-start-2 col-end-4 flex justify-start gap-3 text-sm md:col-auto md:justify-end">
              {asking === person.id ? (
                <>
                  <button type="button" className="py-1 font-bold underline underline-offset-2" style={{ color: 'var(--color-error)' }} disabled={busy} onClick={() => void remove(person.id)}>{busy ? 'Removing…' : 'Yes, remove'}</button>
                  <button type="button" className="py-1 underline underline-offset-2" disabled={busy} onClick={() => setAsking(null)}>Keep</button>
                </>
              ) : (
                <button type="button" className="py-1 underline underline-offset-2" style={quiet} aria-label={`Remove ${person.name}`} onClick={() => setAsking(person.id)}>Remove</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
