'use client';

import { useEffect, useRef, useState } from 'react';
import { formatReceiptDateTime, type BuyReceiptRow } from '@/lib/buy-receipts';
import {
  FINDERPAWN_CREATE_TICKET_URL,
  buildFinderPawnTicket,
  finderPawnBookmarkletHref,
  finderPawnClipboardText,
  finderPawnMissing,
} from '@/lib/finderpawn';
import { setFinderPawnDone } from './buy-receipt-client';

/**
 * The FinderPawn card on a saved receipt (owner, 2026-12-04, mockup 2):
 * "Copy for FinderPawn" puts the ticket on the clipboard; the owner opens
 * FinderPawn's Create Ticket page and clicks the "Fill FinderPawn" bookmark,
 * then checks the page and presses Submit there themselves. "Done in
 * FinderPawn" marks the receipt as entered — the Log's filter reads it.
 *
 * ⛔ The copied ticket holds the full ID number: it goes to this computer's
 * clipboard only, never to any server.
 */

const hintStyle = { color: 'var(--color-on-surface-variant)' } as const;
const cardStyle = { borderColor: 'var(--color-outline-variant)' } as const;

/**
 * The draggable bookmark. React blocks a `javascript:` address in `href`, so it
 * is set on the element after it renders.
 */
function BookmarkLink() {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    ref.current?.setAttribute('href', finderPawnBookmarkletHref());
  }, []);
  return (
    <a
      ref={ref}
      className="lift-tile inline-block cursor-grab rounded-md border border-dashed px-3 py-1 text-sm font-semibold"
      style={{ borderColor: 'var(--color-primary)', background: '#fff6d6', color: 'var(--color-primary)' }}
      onClick={(event) => {
        // Clicked here it would only say "open FinderPawn first": it is meant to be dragged.
        event.preventDefault();
        window.alert('Drag this button up to your bookmarks bar (do not click it here). Then use it on FinderPawn’s Create Ticket page.');
      }}
      title="Drag me to the bookmarks bar"
    >
      🖊 Fill FinderPawn
    </a>
  );
}

export default function FinderPawnCard({ receipt, onChanged }: { receipt: BuyReceiptRow; onChanged: (receipt: BuyReceiptRow) => void }) {
  const [note, setNote] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const missing = finderPawnMissing(receipt);
  const done = Boolean(receipt.finderpawn_entered_at);

  async function copy() {
    const text = finderPawnClipboardText(buildFinderPawnTicket(receipt));
    try {
      await navigator.clipboard.writeText(text);
      setNote({ text: `${receipt.receipt_number} copied.`, ok: true });
    } catch {
      setNote({ text: 'The browser would not copy. Click the page once and press the button again.', ok: false });
    }
  }

  async function toggleDone(next: boolean) {
    if (busy) return;
    setBusy(true);
    const result = await setFinderPawnDone(receipt.id, next);
    setBusy(false);
    if ('error' in result) {
      setNote({ text: result.error, ok: false });
      return;
    }
    onChanged(result.receipt);
  }

  return (
    <div className="grid gap-3 border bg-white p-4 text-sm" style={cardStyle}>
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-bold" style={{ color: 'var(--color-primary)' }}>FinderPawn</span>
        <span className="flex-1" />
        <label className="flex cursor-pointer items-center gap-2" title="Tick once the ticket is submitted on FinderPawn">
          <input
            type="checkbox"
            className="h-4 w-4"
            style={{ accentColor: 'var(--color-primary)' }}
            checked={done}
            disabled={busy}
            onChange={(event) => void toggleDone(event.target.checked)}
          />
          <span>
            Done in FinderPawn
            {done && receipt.finderpawn_entered_at && (
              <span style={hintStyle}> · {formatReceiptDateTime(receipt.finderpawn_entered_at)}</span>
            )}
          </span>
        </label>
        <button type="button" className="gold-button text-xs" onClick={() => void copy()}>
          Copy for FinderPawn
        </button>
      </div>

      {missing.length > 0 && (
        <p className="rounded-md border px-3 py-2" style={{ borderColor: '#e9d7a0', background: '#fbf5dd' }}>
          <strong>Missing for FinderPawn:</strong> {missing.join(', ')} — press Edit to add them (Copy still works; FinderPawn will ask for them).
        </p>
      )}

      {note && (
        <p role={note.ok ? 'status' : 'alert'} className="rounded-md border px-3 py-2" style={note.ok ? { borderColor: '#bfd8b8', background: '#eef6ea' } : { borderColor: 'var(--color-error)', color: 'var(--color-error)' }}>
          {note.ok ? (
            <>
              <strong>✓ {note.text}</strong> In FinderPawn open{' '}
              <a href={FINDERPAWN_CREATE_TICKET_URL} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-4 hover:opacity-80">
                Create Ticket
              </a>{' '}
              → click <strong>🖊 Fill FinderPawn</strong> in your bookmarks bar. Check it, add photos there if you want, then press Submit yourself.
            </>
          ) : (
            note.text
          )}
        </p>
      )}

      <div>
        <button type="button" className="text-xs font-bold underline-offset-4 transition-colors hover:underline hover:text-[var(--color-primary)]" style={hintStyle} aria-expanded={setupOpen} onClick={() => setSetupOpen((open) => !open)}>
          {setupOpen ? '▾' : '▸'} Set up the bookmark (once per computer)
        </button>
        {setupOpen && (
          <ol className="mt-2 grid list-decimal gap-1 pl-5" style={hintStyle}>
            <li>Show the bookmarks bar: <strong>Ctrl+Shift+B</strong>.</li>
            <li>
              Drag this button onto the bar: <BookmarkLink />
            </li>
            <li>It never presses Submit and never touches photos — it only types in what was copied.</li>
          </ol>
        )}
      </div>
    </div>
  );
}
