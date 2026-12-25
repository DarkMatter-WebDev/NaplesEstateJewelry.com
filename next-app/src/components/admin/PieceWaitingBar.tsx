'use client';

import { useEffect, useRef, useState } from 'react';
import type { WaitingMatch } from '@/lib/piece-requests-server';

/** Pieces to look up now; `n` changes on every save so the same piece is looked up again. */
export type WaitingCheck = { ids: string[]; n: number };

const people = (count: number) => (count === 1 ? '1 person' : `${count} people`);

/**
 * "2 people are waiting for one like this", above Products (owner, mockup 1,
 * 2026-12-25). Shows after a piece is saved, and stays (also over a reload, for
 * pieces added after the person asked) until one of the two buttons is pressed.
 * ⛔ Nothing is emailed without "Email them".
 */
export default function PieceWaitingBar({ check }: { check: WaitingCheck | null }) {
  const [matches, setMatches] = useState<WaitingMatch[]>([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; ok: boolean } | null>(null);
  const answered = useRef(new Set<string>());

  useEffect(() => {
    let current = true;
    const query = check ? `?${check.ids.map((id) => `productId=${encodeURIComponent(id)}`).join('&')}` : '';
    void fetch(`/api/admin/piece-requests${query}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { matches?: WaitingMatch[] } | null) => {
        if (!current || !data?.matches) return;
        const found = data.matches.filter((match) => !answered.current.has(match.productId) || check);
        // A saved piece goes first; its old entry goes away even when nobody is left.
        setMatches((old) => [...found, ...old.filter((match) => !found.some((f) => f.productId === match.productId) && !check?.ids.includes(match.productId))]);
        if (found.length) setNote(null);
      })
      .catch(() => {});
    return () => { current = false; };
  }, [check]);

  useEffect(() => {
    if (!note?.ok) return;
    const timer = setTimeout(() => setNote(null), 6000);
    return () => clearTimeout(timer);
  }, [note]);

  const match = matches[0];

  async function answer(action: 'email' | 'not_match') {
    if (!match || busy) return;
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch('/api/admin/piece-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: match.productId, requestIds: match.people.map((person) => person.id), action }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) throw new Error(data?.error ?? 'That did not go through. Try again.');
      if (action === 'email' && data.failed > 0) {
        throw new Error(`${data.sent ? `Emailed ${people(data.sent)}. ` : ''}${people(data.failed)} not emailed: ${data.reason ?? 'try again'}`);
      }
      answered.current.add(match.productId);
      setMatches((old) => old.filter((item) => item.productId !== match.productId));
      if (action === 'email') {
        setNote({ ok: true, text: data.sent ? `Emailed ${people(data.sent)} about ${match.title}.` : 'Nobody left to email. They were already told, or stopped.' });
      }
    } catch (error) {
      setNote({ ok: false, text: error instanceof Error ? error.message : 'That did not go through. Try again.' });
    } finally {
      setBusy(false);
    }
  }

  if (!match && !note) return null;
  return (
    <section aria-label="People waiting for a piece" className="mb-5 flex-none">
      {note && (
        <p role="status" className="mb-2 text-sm font-semibold" style={{ color: note.ok ? '#12633f' : 'var(--color-error)' }}>{note.text}</p>
      )}
      {match && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3.5" style={{ borderColor: '#d4af37', background: '#fffdf3' }}>
          <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
            <strong className="block text-[0.95rem]" style={{ color: 'var(--color-on-surface)' }}>
              {people(match.people.length)} {match.people.length === 1 ? 'is' : 'are'} waiting for one like this
            </strong>
            <span className="block truncate text-xs font-semibold" style={{ color: 'var(--color-on-surface)' }} title={match.title}>{match.title}</span>
            <span className="block text-xs text-pretty" style={{ color: 'var(--color-on-surface-variant)' }}>
              {match.people.slice(0, 4).map((person) => person.name).join(' · ')}
              {match.people.length > 4 && ` · ${match.people.length - 4} more`}
            </span>
          </div>
          <button type="button" className="outline-button flex-1 text-xs sm:flex-none" disabled={busy} onClick={() => void answer('not_match')}>Not a match</button>
          <button type="button" className="gold-button flex-1 text-xs sm:flex-none" disabled={busy} onClick={() => void answer('email')}>
            {busy ? 'Working…' : 'Email them'}
          </button>
        </div>
      )}
    </section>
  );
}
