'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { YearEndField, YearEndNumbers } from '@/lib/business-report';

const FIELDS: { key: YearEndField; label: string; help?: string }[] = [
  { key: 'otherSales', label: 'Other sales not on this site', help: 'Not in Refinery and dealers. Type 0 if none' },
  { key: 'openingStock', label: 'Stock on Jan 1, at cost', help: 'Type 0 if you began this year' },
  { key: 'closingStock', label: 'Stock on Dec 31, at cost', help: 'Your full count. Used instead of the website list' },
  { key: 'otherPurchases', label: 'Bought another way', help: 'Stock with no buy receipt' },
  { key: 'paypalForm', label: 'PayPal 1099-K' },
  { key: 'zettleForm', label: 'Zettle 1099-K' },
  { key: 'ebayForm', label: 'eBay 1099-K' },
  { key: 'etsyForm', label: 'Etsy 1099-K' },
];

export default function YearEndNumbersForm({ year, numbers }: { year: number; numbers: YearEndNumbers }) {
  const router = useRouter();
  const [values, setValues] = useState(() => Object.fromEntries(FIELDS.map(({ key }) => [key, numbers[key]?.toFixed(2) ?? ''])));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/reports/year-end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ year, numbers: values }),
      });
      const answer = (await response.json().catch(() => null)) as { error?: string } | null;
      setMessage(response.ok ? { text: 'Saved.', ok: true } : { text: answer?.error ?? 'It was not saved. Please try again.', ok: false });
      if (response.ok) router.refresh();
    } catch {
      setMessage({ text: 'No connection. Please try again.', ok: false });
    }
    setSaving(false);
  }

  return (
    <form className="mt-3 print:hidden" onSubmit={(event) => { event.preventDefault(); void save(); }}>
      <div className="grid items-end gap-3 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <label key={field.key} className="text-sm font-semibold">
            {field.label}
            {field.help && <span className="block text-xs font-normal" style={{ color: 'var(--color-on-surface-variant)' }}>{field.help}</span>}
            <input
              inputMode="decimal"
              placeholder="$"
              className="mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm font-normal"
              style={{ borderColor: 'var(--color-outline-variant)' }}
              value={values[field.key]}
              onChange={(event) => setValues((current) => ({ ...current, [field.key]: event.target.value }))}
            />
          </label>
        ))}
      </div>
      {message && <p role="status" className="mt-3 text-sm font-semibold" style={{ color: message.ok ? '#235c2a' : '#a3261b' }}>{message.text}</p>}
      <button type="submit" className="gold-button mt-4 text-sm" disabled={saving}>{saving ? 'Saving…' : 'Save numbers'}</button>
    </form>
  );
}
