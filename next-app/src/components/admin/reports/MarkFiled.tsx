'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

/** "Mark as filed" on Taxes due. It only keeps a record here; it sends nothing to Florida. */
export default function MarkFiled({ period, label, today, amount, filed }: {
  period: string;
  label: string;
  today: string;
  /** What to send, `1041.30`. */
  amount: string;
  filed: { filedOn: string; amount: string; confirmation: string } | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [filedOn, setFiledOn] = useState(filed?.filedOn ?? today);
  const [sent, setSent] = useState(filed?.amount ?? amount);
  const [confirmation, setConfirmation] = useState(filed?.confirmation ?? '');

  async function send(request: () => Promise<Response>) {
    setSaving(true);
    setError('');
    try {
      const response = await request();
      if (!response.ok) {
        const answer = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(answer?.error ?? 'It was not saved. Please try again.');
      } else {
        setOpen(false);
        setRemoving(false);
        router.refresh();
      }
    } catch {
      setError('No connection. Please try again.');
    }
    setSaving(false);
  }

  const inputClass = 'mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm font-normal';
  const line = { borderColor: 'var(--color-outline-variant)' };

  if (!open) {
    return (
      <button type="button" className={`${filed ? 'outline-button' : 'gold-button'} text-sm`} onClick={() => setOpen(true)}>
        {filed ? 'Change' : 'Mark as filed'}
      </button>
    );
  }
  return (
    <form
      className="w-full rounded-2xl border bg-white p-4"
      style={line}
      onSubmit={(event) => {
        event.preventDefault();
        void send(() => fetch('/api/admin/reports/tax-return', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ period, filedOn, amount: sent, confirmation }),
        }));
      }}
    >
      <p className="font-semibold">Return for {label}</p>
      <div className="my-3 grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold">Date filed<input type="date" required max={today} className={inputClass} style={line} value={filedOn} onChange={(event) => setFiledOn(event.target.value)} /></label>
        <label className="text-sm font-semibold">Amount sent<input inputMode="decimal" required className={inputClass} style={line} value={sent} onChange={(event) => setSent(event.target.value)} /></label>
        <label className="text-sm font-semibold sm:col-span-2">Confirmation number<input className={inputClass} style={line} maxLength={80} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></label>
      </div>
      {error && <p role="alert" className="mb-3 text-sm font-semibold" style={{ color: '#a3261b' }}>{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="gold-button text-sm" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        <button type="button" className="outline-button text-sm" disabled={saving} onClick={() => { setOpen(false); setRemoving(false); setError(''); }}>Cancel</button>
        {filed && (
          <button
            type="button"
            className="outline-button text-sm"
            disabled={saving}
            onClick={() => (removing
              ? void send(() => fetch(`/api/admin/reports/tax-return?period=${encodeURIComponent(period)}`, { method: 'DELETE' }))
              : setRemoving(true))}
          >
            {removing ? 'Yes, take the mark off' : 'Not filed'}
          </button>
        )}
      </div>
    </form>
  );
}
