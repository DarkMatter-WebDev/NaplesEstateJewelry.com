'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { muted } from '@/components/admin/reports/ui';

interface Piece { id: string; number: string; title: string; quantity: number; sold: boolean }

const FIRST = 10;

/** "My cost" boxes for the pieces that have none. Each saves by itself; the figures above follow once you are done. */
export default function CostList({ pieces }: { pieces: Piece[] }) {
  const router = useRouter();
  const [all, setAll] = useState(false);
  const [states, setStates] = useState<Record<string, 'saving' | 'saved' | string>>({});
  const savedCount = Object.values(states).filter((state) => state === 'saved').length;

  async function save(id: string, value: string) {
    if (!value.trim()) return;
    const mark = (state: string) => setStates((current) => ({ ...current, [id]: state }));
    mark('saving');
    try {
      const response = await fetch('/api/admin/reports/cost', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: id, cost: value }),
      });
      const answer = (await response.json().catch(() => null)) as { error?: string } | null;
      mark(response.ok ? 'saved' : answer?.error ?? 'Not saved. Please try again.');
    } catch {
      mark('No connection. Please try again.');
    }
  }

  return (
    <div className="mt-3 print:hidden">
      <ul>
        {(all ? pieces : pieces.slice(0, FIRST)).map((piece) => {
          const state = states[piece.id];
          const problem = state && state !== 'saving' && state !== 'saved' ? state : null;
          return (
            <li key={piece.id} className="flex items-center gap-3 py-2 text-sm" style={{ borderBottom: '1px solid #ecd9a6' }}>
              <label className="min-w-0 flex-1" htmlFor={`cost-${piece.id}`}>
                <span className="block break-words">{piece.title}</span>
                <span className="block text-xs" style={muted}>No. {piece.number}{piece.quantity > 1 ? `, ${piece.quantity} in stock, type the cost of one` : ''}{piece.sold ? ', sold' : ''}</span>
                {problem && <span role="alert" className="block text-xs font-semibold" style={{ color: '#a3261b' }}>{problem}</span>}
              </label>
              <span aria-live="polite" className="w-14 shrink-0 text-right text-xs font-semibold" style={{ color: '#235c2a' }}>{state === 'saving' ? 'Saving…' : state === 'saved' ? 'Saved' : ''}</span>
              <input
                id={`cost-${piece.id}`}
                inputMode="decimal"
                placeholder="$"
                autoComplete="off"
                className="w-24 shrink-0 rounded-lg border bg-white px-3 py-2 text-right"
                style={{ borderColor: 'var(--color-outline-variant)' }}
                onBlur={(event) => { if (event.target.value !== event.target.dataset.sent) { event.target.dataset.sent = event.target.value; void save(piece.id, event.target.value); } }}
                onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }}
              />
            </li>
          );
        })}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        {!all && pieces.length > FIRST && <button type="button" className="outline-button text-sm" onClick={() => setAll(true)}>Show all {pieces.length}</button>}
        {savedCount > 0 && <button type="button" className="gold-button text-sm" onClick={() => { setStates({}); router.refresh(); }}>Update the figures</button>}
      </div>
    </div>
  );
}
