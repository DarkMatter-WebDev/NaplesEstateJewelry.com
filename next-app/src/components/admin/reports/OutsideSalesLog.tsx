'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, money, muted } from '@/components/admin/reports/ui';
import { LEAD_PHOTO_TIERS, shrinkPhotoFile } from '@/lib/lead-photo-prep';
import { PAID_BY_LABELS, SALE_MAX_PAYMENTS, SALE_SHEET_BUCKET, SALE_SHEET_MAX_BYTES, SALE_SHEET_TYPES, paidByText, sameCompany, type OutsideSale } from '@/lib/outside-sales';
import { parseTypedAmount } from '@/lib/business-report';
import { dayText } from '@/lib/report-periods';
import { createClient } from '@/lib/supabase/client';

const ROUTE = '/api/admin/reports/outside-sales';
/** Not a name anyone can save: names are trimmed. */
const NEW_COMPANY = ' new';
const NO_PAYMENT = { method: '', reference: '', amount: '' };
const gold = { color: 'var(--color-primary)' };

/** The answer's error text, or null when it worked. */
async function send(url: string, init: RequestInit): Promise<string | null> {
  try {
    const response = await fetch(url, init);
    if (response.ok) return null;
    const answer = (await response.json().catch(() => null)) as { error?: string } | null;
    return answer?.error ?? 'It did not work. Please try again.';
  } catch {
    return 'No connection. Please try again.';
  }
}

/** Straight from the browser to the private folder: a scanned PDF can be larger than one request to our server may be. */
async function uploadSheet(file: File): Promise<{ path: string } | { error: string }> {
  let sheet = file;
  if (file.type !== 'application/pdf') {
    try {
      sheet = await shrinkPhotoFile(file, LEAD_PHOTO_TIERS[0]);
    } catch {
      return { error: 'That file could not be opened. Use a photo or a PDF.' };
    }
  }
  const extension = SALE_SHEET_TYPES[sheet.type];
  if (!extension) return { error: 'That file could not be opened. Use a photo or a PDF.' };
  if (sheet.size > SALE_SHEET_MAX_BYTES) return { error: 'That file is over 10 MB. Take a photo of the sheet instead.' };
  const path = `${crypto.randomUUID()}.${extension}`;
  const { error } = await createClient().storage.from(SALE_SHEET_BUCKET).upload(path, sheet, { contentType: sheet.type });
  if (error) console.error('[reports] sheet upload failed', error);
  return error ? { error: 'The sheet did not upload. Please try again.' } : { path };
}

function SaleForm({ sale, companies, today, onDone }: { sale: OutsideSale | null; companies: string[]; today: string; onDone: (saved: boolean) => void }) {
  const [id] = useState(() => sale?.id ?? crypto.randomUUID());
  // Opens on the company used most; a typed name only for a new one.
  const [company, setCompany] = useState(sale?.company ?? companies[0] ?? '');
  const [typing, setTyping] = useState(companies.length === 0);
  const [switched, setSwitched] = useState(false);
  const [soldOn, setSoldOn] = useState(sale?.soldOn ?? '');
  const [amount, setAmount] = useState(sale?.amount.toFixed(2) ?? '');
  const [payments, setPayments] = useState<{ method: string; reference: string; amount: string }[]>(() => (sale?.payments.length
    ? sale.payments.map((payment) => ({ method: payment.method, reference: payment.reference ?? '', amount: payment.amount.toFixed(2) }))
    : [NO_PAYMENT]));
  const [sheet, setSheet] = useState(sale?.sheet ?? null);
  const [file, setFile] = useState<File | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(work: () => Promise<string | null>) {
    setBusy(true);
    setError('');
    const problem = await work();
    setBusy(false);
    if (problem) setError(problem);
    else onDone(true);
  }

  const save = () => run(async () => {
    const uploaded = file ? await uploadSheet(file) : null;
    if (uploaded && 'error' in uploaded) return uploaded.error;
    const problem = await send(ROUTE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, company: typing ? sameCompany(company, companies, sale?.company) : company, soldOn, amount, payments, sheet: uploaded?.path ?? sheet }),
    });
    // Kept when the answer was lost on the way: the sale may point at it.
    if (problem && uploaded && !problem.startsWith('No connection')) void createClient().storage.from(SALE_SHEET_BUCKET).remove([uploaded.path]);
    return problem;
  });

  const listed = sale && !companies.includes(sale.company) ? [sale.company, ...companies] : companies;
  const pick = (value: string) => {
    if (value !== NEW_COMPANY) return setCompany(value);
    // On a saved sale the name stays in the box, so a typo can be fixed.
    if (!sale) setCompany('');
    setTyping(true);
    setSwitched(true);
  };
  const backToList = () => { setCompany(sale?.company ?? companies[0]); setTyping(false); };

  const split = payments.length > 1;
  const setPayment = (index: number, patch: Partial<typeof NO_PAYMENT>) => setPayments(payments.map((payment, i) => (i === index ? { ...payment, ...patch } : payment)));
  const paid = payments.reduce((total, payment) => total + Math.round((parseTypedAmount(payment.amount) ?? 0) * 100), 0) / 100;
  const matches = paid > 0 && paid === parseTypedAmount(amount);

  const inputClass = 'mt-1 w-full min-w-0 rounded-lg border bg-white px-3 py-2 text-sm font-normal';
  const border = { borderColor: 'var(--color-outline-variant)' };
  return (
    <form className="mt-3 print:hidden" onSubmit={(event) => { event.preventDefault(); void save(); }}>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="min-w-0">
          <label className="block text-sm font-semibold">Company
            {typing
              ? <input required autoFocus={switched} maxLength={80} autoComplete="off" className={inputClass} style={border} value={company} onChange={(event) => setCompany(event.target.value)} />
              : (
                <select autoFocus={switched} className={inputClass} style={border} value={company} onChange={(event) => pick(event.target.value)}>
                  {listed.map((name) => <option key={name} value={name}>{name}</option>)}
                  <option value={NEW_COMPANY}>+ New company</option>
                </select>
              )}
          </label>
          {typing && companies.length > 0 && <button type="button" className="mt-1 text-sm font-semibold underline underline-offset-2" style={gold} onClick={backToList}>Back to the list</button>}
        </div>
        <label className="min-w-0 text-sm font-semibold">Date
          <input type="date" required max={today} className={inputClass} style={border} value={soldOn} onChange={(event) => setSoldOn(event.target.value)} />
        </label>
        <label className="min-w-0 text-sm font-semibold">Amount they paid you
          <input required inputMode="decimal" placeholder="$" autoComplete="off" className={inputClass} style={border} value={amount} onChange={(event) => setAmount(event.target.value)} />
        </label>
      </div>
      {payments.map((payment, index) => (
        <div key={index} className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className="min-w-0 text-sm font-semibold">{split ? `Payment ${index + 1}` : 'Paid by'}
            <select required className={inputClass} style={border} value={payment.method} onChange={(event) => setPayment(index, { method: event.target.value })}>
              <option value="" disabled>Choose</option>
              {Object.entries(PAID_BY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          {payment.method === 'check'
            ? (
              <label className="min-w-0 text-sm font-semibold">Check number
                <input inputMode="numeric" maxLength={30} placeholder="Optional" autoComplete="off" className={inputClass} style={border} value={payment.reference} onChange={(event) => setPayment(index, { reference: event.target.value })} />
              </label>
            )
            : split && <span className="hidden sm:block" />}
          {split && (
            <div className="min-w-0">
              <label className="block text-sm font-semibold">Amount
                <input required inputMode="decimal" placeholder="$" autoComplete="off" className={inputClass} style={border} value={payment.amount} onChange={(event) => setPayment(index, { amount: event.target.value })} />
              </label>
              <button type="button" className="mt-1 text-sm font-semibold underline underline-offset-2" style={gold} aria-label={`Remove payment ${index + 1}`} onClick={() => setPayments(payments.filter((_, i) => i !== index))}>Remove</button>
            </div>
          )}
        </div>
      ))}
      {split && <p role="status" className="mt-2 text-sm font-semibold" style={{ color: matches ? '#235c2a' : '#a3261b' }}>Payments add up to {money(paid)}{matches ? '' : `, but the sale is ${money(parseTypedAmount(amount) ?? 0)}`}.</p>}
      {payments.length < SALE_MAX_PAYMENTS && <button type="button" className="mt-2 text-sm font-semibold underline underline-offset-2" style={gold} onClick={() => setPayments([...payments, NO_PAYMENT])}>+ Another payment</button>}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <label className="outline-button relative cursor-pointer text-sm focus-within:outline focus-within:outline-2 focus-within:outline-offset-2">
          {file || sheet ? 'Change their sheet' : 'Add their sheet'}
          <input type="file" accept="image/*,application/pdf" className="sr-only" disabled={busy} onChange={(event) => { setFile(event.target.files?.[0] ?? null); event.target.value = ''; }} />
        </label>
        <span className="min-w-0 break-all" style={muted}>{file ? file.name : sheet ? 'Sheet saved' : 'Optional. A photo or PDF.'}</span>
        {(file || sheet) && <button type="button" className="font-semibold underline underline-offset-2" style={gold} disabled={busy} onClick={() => { setFile(null); setSheet(null); }}>Remove</button>}
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-semibold" style={{ color: '#a3261b' }}>{error}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="submit" className="gold-button text-sm" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        <button type="button" className="outline-button text-sm" disabled={busy} onClick={() => onDone(false)}>Cancel</button>
        {sale && (
          <button type="button" className="outline-button text-sm" disabled={busy} onClick={() => (deleting ? void run(() => send(`${ROUTE}?id=${id}`, { method: 'DELETE' })) : setDeleting(true))}>
            {deleting ? 'Yes, delete it for good' : 'Delete'}
          </button>
        )}
      </div>
    </form>
  );
}

export default function OutsideSalesLog({ sales, elsewhere, companies, today }: {
  sales: OutsideSale[];
  /** Saved sales outside the picked period. */
  elsewhere: number;
  companies: string[];
  today: string;
}) {
  const router = useRouter();
  /** A sale's id, `new`, or nothing open. */
  const [open, setOpen] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const show = (id: string | null) => { setOpen(id); setSaved(false); };
  const done = (changed: boolean) => {
    setOpen(null);
    setSaved(changed);
    if (changed) router.refresh();
  };
  const form = (sale: OutsideSale | null) => <SaleForm key={sale?.id ?? 'new'} sale={sale} companies={companies} today={today} onDone={done} />;
  return (
    <>
      {open === 'new'
        ? <Card title="Add a sale" tone="main">{form(null)}</Card>
        : (
          <div className="flex flex-wrap items-center gap-3 print:hidden">
            <button type="button" className="gold-button text-sm" onClick={() => show('new')}>Add a sale</button>
            <span role="status" className="text-sm font-semibold" style={{ color: '#235c2a' }}>{saved ? 'Saved.' : ''}</span>
          </div>
        )}
      <Card title="Every sale">
        {sales.length === 0 && <p className="mt-2 text-sm">None in this period.</p>}
        <ul className="mt-2">
          {sales.map((sale) => (
            <li key={sale.id} className="py-3 text-sm" style={{ borderTop: '1px solid #ece5d2' }}>
              <div className="flex items-start gap-3 tabular-nums">
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold">{sale.company}</p>
                  <p className="break-words" style={muted}>{[dayText(sale.soldOn), paidByText(sale.payments)].filter(Boolean).join(' · ')}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-semibold">{money(sale.amount)}</p>
                  <p className="flex justify-end gap-4 font-semibold print:hidden" style={gold}>
                    {sale.sheet && <a className="underline underline-offset-2" href={`${ROUTE}?sheet=${sale.sheet}`} target="_blank" rel="noreferrer">Sheet</a>}
                    <button type="button" className="underline underline-offset-2" aria-label={`Edit ${sale.company}, ${dayText(sale.soldOn)}`} onClick={() => show(open === sale.id ? null : sale.id)}>Edit</button>
                  </p>
                </div>
              </div>
              {open === sale.id && form(sale)}
            </li>
          ))}
        </ul>
        {elsewhere > 0 && <p className="mt-2 text-sm" style={muted}>{elsewhere} more in other periods. Change the dates above to see {elsewhere === 1 ? 'it' : 'them'}.</p>}
      </Card>
    </>
  );
}
