'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  EMPTY_WIRE_DETAILS,
  composeWireInstructions,
  wireDetailsComplete,
  wireDetailsProblem,
  type WireDetails,
} from '@/lib/wire-details';

/**
 * Admin → Settings → Wire transfer details (owner, mockup 1 approved
 * 2026-12-11). The ONE place the bank details live: the Remote sale form
 * prefills them when "Wire transfer" is ticked, and the owner can tweak that
 * one invoice without changing these. Explicit Save, like Store hours. Stored
 * as jsonb in `shop_settings.wire_instructions`
 * (supabase/remote-sales-wire-2026-12.sql); until that runs, Save says so.
 */
export default function AdminWireDetailsPanel() {
  const [details, setDetails] = useState<WireDetails>(EMPTY_WIRE_DETAILS);
  const [saved, setSaved] = useState<WireDetails>(EMPTY_WIRE_DETAILS);
  const [hasSaved, setHasSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/admin/wire-details');
        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error(data?.error || 'Could not load the wire details.');
        if (!cancelled && data?.details) {
          setDetails(data.details);
          setSaved(data.details);
          setHasSaved(Boolean(data.saved));
        }
      } catch (err) {
        if (!cancelled) setNotice({ text: err instanceof Error ? err.message : 'Could not load the wire details.', ok: false });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const set = (patch: Partial<WireDetails>) => setDetails((current) => ({ ...current, ...patch }));
  const dirty = useMemo(() => JSON.stringify(details) !== JSON.stringify(saved), [details, saved]);
  const problem = useMemo(() => wireDetailsProblem({
    ...details,
    routingNumber: details.routingNumber.replace(/[\s-]/g, ''),
    accountNumber: details.accountNumber.replace(/[\s-]/g, ''),
  }), [details]);
  const preview = wireDetailsComplete(details) ? composeWireInstructions(details) : '';

  const save = async () => {
    if (saving || problem) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/wire-details', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ details }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'Could not save the wire details.');
      setDetails(data.details ?? details);
      setSaved(data.details ?? details);
      setHasSaved(true);
      setNotice({ text: 'Saved. Used on the next invoice you send.', ok: true });
      window.setTimeout(() => setNotice(null), 6000);
    } catch (err) {
      setNotice({ text: err instanceof Error ? err.message : 'Could not save the wire details.', ok: false });
    } finally {
      setSaving(false);
    }
  };

  const disabled = loading || saving;
  const field = (
    key: keyof WireDetails,
    label: string,
    options: { optional?: boolean; placeholder?: string; inputMode?: 'numeric' | 'text'; hint?: string } = {},
  ) => (
    <label className="block">
      <span className="form-label" style={{ color: 'var(--color-primary)' }}>
        {label}
        {options.optional && <span style={{ color: 'var(--color-on-surface-variant)', letterSpacing: '0.06em' }}> optional</span>}
      </span>
      <input
        className="form-field"
        value={details[key] ?? ''}
        onChange={(e) => set({ [key]: e.target.value } as Partial<WireDetails>)}
        placeholder={options.placeholder}
        inputMode={options.inputMode}
        autoComplete="off"
        disabled={disabled}
      />
      {options.hint && <span className="mt-1 block text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>{options.hint}</span>}
    </label>
  );

  return (
    <section className="mt-6 border bg-white" style={{ borderColor: 'var(--color-outline-variant)' }}>
      <div className="border-b px-5 py-4" style={{ borderColor: 'var(--color-outline-variant)' }}>
        <h2 className="text-xl font-bold" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>
          Wire transfer details
        </h2>
        <p className="mt-1 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
          Printed on a Remote sale invoice when you tick Wire transfer. Edit it once here; the form prefills it so
          you can tweak one invoice without changing this.
        </p>
      </div>
      <div className="p-5 flex flex-col gap-4">
        {notice && (
          <div
            className="px-3 py-2 text-xs font-medium"
            role={notice.ok ? 'status' : 'alert'}
            style={{
              background: notice.ok ? 'color-mix(in srgb, var(--color-primary) 10%, transparent)' : 'color-mix(in srgb, var(--color-error) 10%, transparent)',
              border: `1px solid ${notice.ok ? 'color-mix(in srgb, var(--color-primary) 28%, transparent)' : 'color-mix(in srgb, var(--color-error) 28%, transparent)'}`,
              color: notice.ok ? 'var(--color-primary)' : 'var(--color-error)',
              fontFamily: 'var(--font-label)',
            }}
          >
            {notice.text}
          </div>
        )}
        {!loading && !hasSaved && (
          <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
            Nothing saved yet. Until then the Remote sale form has no bank details to prefill — you would type them per invoice.
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {field('bankName', 'Bank name', { placeholder: 'Your Bank, N.A.' })}
          {field('accountName', 'Account name', { placeholder: 'As the bank has it' })}
          {field('routingNumber', 'Routing number (ABA)', { inputMode: 'numeric', placeholder: '9 digits' })}
          {field('accountNumber', 'Account number', { inputMode: 'numeric' })}
          {field('bankAddress', 'Bank address', { optional: true, placeholder: 'Some banks ask the sender for it' })}
          {field('note', 'Note on the invoice', { optional: true, placeholder: 'e.g. Domestic wires only · please allow one business day' })}
        </div>
        <div>
          <span className="text-[0.65rem] uppercase" style={{ letterSpacing: '0.06em', color: 'var(--color-on-surface-variant)', fontFamily: 'var(--font-label)' }}>
            As it prints
          </span>
          <pre
            className="mt-1 whitespace-pre-wrap rounded-lg border px-3 py-2 text-sm"
            style={{ borderColor: 'var(--color-outline-variant)', background: 'var(--color-surface-container-low)', color: 'var(--color-on-surface)', fontFamily: 'inherit' }}
          >
            {preview || (problem ?? '—')}
          </pre>
          <span className="mt-1 block text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
            Amount and Reference (the order number) are added per invoice.
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void save()}
            disabled={disabled || Boolean(problem) || !dirty}
            className="px-5 py-2 text-xs font-bold uppercase"
            style={{
              background: disabled || problem || !dirty ? 'var(--color-outline-variant)' : '#a98208',
              color: '#fff',
              letterSpacing: '0.04em',
              fontFamily: 'var(--font-label)',
              cursor: disabled || problem || !dirty ? 'not-allowed' : 'pointer',
            }}
          >
            {saving ? 'Saving…' : 'Save wire details'}
          </button>
          {!loading && dirty && !saving && (
            <span className="text-xs" style={{ color: problem ? 'var(--color-error)' : 'var(--color-on-surface-variant)' }}>
              {problem ?? 'Unsaved changes'}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
