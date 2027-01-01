'use client';

import { useEffect, useState } from 'react';
import SpanishTranslateButtons from '@/components/admin/SpanishTranslateButtons';
import { addDays, showroomTodayIso, weekdayOf } from '@/lib/appointment-request';
import type { StoreHoursSchedule } from '@/lib/business-location';
import {
  CLOSURE_DEFAULT_NOTICE_DAYS,
  CLOSURE_LABEL_MAX,
  CLOSURE_MAX_NOTICE_DAYS,
  CLOSURE_NOTE_MAX,
  LONG_CLOSURE_DAYS,
  byPriority,
  closureStatus,
  closureWords,
  dateLabel,
  daysInRange,
  mentionsTravel,
  nextOpenDay,
  noticeStart,
  overlappingClosures,
  readClosureInput,
  shippingWords,
  specialHoursLabel,
  toPublicClosures,
  type StoreClosure,
} from '@/lib/store-closures';

/**
 * Admin Settings, "Closures & special hours" (owner, 2026-12-31, mockup 3),
 * right under Store Hours. Rules and wording: `lib/store-closures.ts`.
 */
interface Draft {
  id: string | null;
  startDate: string;
  endDate: string;
  kind: 'closed' | 'custom';
  opens: string;
  closes: string;
  labelEn: string;
  labelEs: string;
  privateNote: string;
  noticeDays: string;
  shippingPaused: boolean;
}

const EMPTY: Draft = {
  id: null, startDate: '', endDate: '', kind: 'closed', opens: '10:00', closes: '13:00', labelEn: '', labelEs: '',
  privateNote: '', noticeDays: String(CLOSURE_DEFAULT_NOTICE_DAYS), shippingPaused: false,
};

const LINE = '1px solid var(--color-outline-variant)';
const MUTED = { color: 'var(--color-on-surface-variant)' };
const FIELD = { width: '100%', border: LINE, padding: '0.5rem 0.625rem', fontSize: '0.875rem', background: '#fff', color: 'var(--color-on-surface)' };

const shortDates = (c: Pick<StoreClosure, 'startDate' | 'endDate'>) => {
  const year = `, ${c.endDate.slice(0, 4)}`;
  return c.startDate === c.endDate
    ? `${dateLabel(c.startDate, false, true)}${year}`
    : `${dateLabel(c.startDate, false, true)} – ${dateLabel(c.endDate, false, true)}${year}`;
};
const titleOf = (c: StoreClosure) => c.labelEn || (c.kind === 'closed' ? 'Temporarily closed' : 'Special hours');

/** What customers will read, worked out with the same code the site uses. */
function previewOf(draft: Draft, all: StoreClosure[], schedule: StoreHoursSchedule) {
  const read = readClosureInput(draft);
  if ('error' in read) return null;
  const entry: StoreClosure = { ...read.input, id: draft.id ?? 'new', privateNote: '', endedAt: null, updatedAt: '9999' };
  const today = showroomTodayIso();
  const others = all.filter((c) => c.id !== entry.id);
  const from = noticeStart(entry) < today ? today : noticeStart(entry);
  const seen = entry.endDate < today ? [] : toPublicClosures([...others, entry], schedule, from)
    .filter((c) => c.startDate === entry.startDate && c.endDate === entry.endDate && c.kind === entry.kind);
  const shown = seen[0] ?? null;
  return {
    entry,
    from,
    isOver: entry.endDate < today,
    shown,
    // On its first day, so "Orders ship starting" is included.
    shipping: [false, true].map((isEs) => (shown ? shippingWords([shown], entry.startDate < today ? today : entry.startDate, isEs)?.title ?? null : null)),
    overlaps: overlappingClosures(others, entry, null),
    opensClosedDay: entry.kind === 'custom'
      ? [...new Set(daysInRange(entry.startDate, entry.endDate).map(weekdayOf).filter((day) => !schedule[day].open))]
      : [],
  };
}

export default function AdminClosuresPanel() {
  const [closures, setClosures] = useState<StoreClosure[]>([]);
  const [schedule, setSchedule] = useState<StoreHoursSchedule | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [savedLabel, setSavedLabel] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [showPast, setShowPast] = useState(false);
  const [saved, setSaved] = useState<{ notes: string[]; marketplaces: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/admin/store-closures');
        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error(data?.error || 'The closures could not be loaded.');
        if (!cancelled) {
          setClosures(data.closures);
          setSchedule(data.schedule);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'The closures could not be loaded.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const send = async (path: string, method: string, body?: unknown): Promise<string[] | null> => {
    setBusy(true);
    setError(null);
    setSaved(null);
    try {
      const res = await fetch(`/api/admin/store-closures${path}`, {
        method,
        headers: { 'content-type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || 'That did not save. Try again.');
      setClosures(data.closures);
      setSchedule(data.schedule);
      setConfirmId(null);
      return data.notes ?? [];
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That did not save. Try again.');
      return null;
    } finally {
      setBusy(false);
    }
  };

  const today = showroomTodayIso();
  const live = closures.filter((c) => closureStatus(c, today) !== 'past').sort((a, b) => a.startDate.localeCompare(b.startDate));
  const past = closures.filter((c) => closureStatus(c, today) === 'past');
  const preview = draft && schedule ? previewOf(draft, closures, schedule) : null;
  const ranked = byPriority(closures);

  const open = (next: Draft) => {
    setDraft(next);
    setSavedLabel(next.labelEn);
    setSaved(null);
    setError(null);
    setConfirmId(null);
  };
  const edit = (c: StoreClosure) => open({
    id: c.id, startDate: c.startDate, endDate: c.endDate, kind: c.kind, opens: c.opens ?? EMPTY.opens, closes: c.closes ?? EMPTY.closes,
    labelEn: c.labelEn, labelEs: c.labelEs, privateNote: c.privateNote, noticeDays: String(c.noticeDays), shippingPaused: c.shippingPaused,
  });
  const patch = (next: Partial<Draft>) => setDraft((current) => (current ? { ...current, ...next } : current));

  const save = async () => {
    if (!draft) return;
    const read = readClosureInput(draft);
    if ('error' in read) { setError(read.error); return; }
    const notes = await send(draft.id ? `/${draft.id}` : '', draft.id ? 'PATCH' : 'POST', read.input);
    if (!notes) return;
    setDraft(null);
    setSaved({
      notes,
      marketplaces: read.input.shippingPaused
        || (read.input.kind === 'closed' && addDays(read.input.startDate, LONG_CLOSURE_DAYS - 1) <= read.input.endDate),
    });
  };

  const row = (c: StoreClosure) => {
    const status = closureStatus(c, today);
    const running = status === 'showing' && c.startDate <= today;
    const ships = c.shippingPaused && schedule
      ? nextOpenDay(c.endDate, schedule, ranked, (day) => ranked.some((o) => o.shippingPaused && o.startDate <= day && day <= o.endDate))
      : null;
    return (
      <div key={c.id} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3" style={{ border: LINE, opacity: status === 'past' ? 0.75 : 1 }}>
        <div className="min-w-0 flex-1 text-sm" style={{ color: 'var(--color-on-surface)', minWidth: '14rem' }}>
          <p className="flex flex-wrap items-center gap-2 font-bold">
            {status !== 'past' && (
              <span
                className="rounded-sm px-2 py-0.5 text-xs font-semibold"
                style={status === 'showing' ? { background: '#1b6b45', color: '#fff' } : { background: '#f7efd7', color: '#735c00' }}
              >
                {status === 'showing' ? 'Showing now' : `From ${dateLabel(noticeStart(c), false, true).slice(5)}`}
              </span>
            )}
            <span className="break-words">{titleOf(c)}</span>
          </p>
          <p className="mt-0.5">
            {c.kind === 'custom' && c.opens && c.closes ? `Open ${specialHoursLabel(c.opens, c.closes, false)}` : 'Closed'} · {shortDates(c)}
            {c.endedAt && ' · ended early'}
          </p>
          <p className="mt-0.5 break-words text-xs" style={MUTED}>
            {c.shippingPaused ? `Shipping paused${ships ? `, orders ship starting ${dateLabel(ships, false, true)}` : ''}` : 'Online orders ship as usual'}
            {c.privateNote && ` · Private note: ${c.privateNote}`}
          </p>
        </div>
        {confirmId === c.id ? (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span>Delete this entry for good?</span>
            <button type="button" className="admin-line-button" data-solid="" disabled={busy} onClick={() => void send(`/${c.id}`, 'DELETE')}>Delete</button>
            <button type="button" className="admin-line-button" disabled={busy} onClick={() => setConfirmId(null)}>Keep</button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <button type="button" className="admin-line-button" disabled={busy} onClick={() => edit(c)}>Edit</button>
            {running && (
              <button type="button" className="admin-line-button" disabled={busy} onClick={() => void send(`/${c.id}`, 'PATCH', { action: 'end' })}>
                {c.kind === 'closed' ? 'Reopen now' : 'End now'}
              </button>
            )}
            <button type="button" className="admin-line-button" disabled={busy} onClick={() => setConfirmId(c.id)}>Delete</button>
          </div>
        )}
      </div>
    );
  };

  const label = (text: string) => <span className="mb-1 block text-xs font-semibold" style={MUTED}>{text}</span>;
  const travel = draft && (mentionsTravel(draft.labelEn) || mentionsTravel(draft.labelEs));

  return (
    <section className="mt-6 border bg-white" style={{ borderColor: 'var(--color-outline-variant)' }}>
      <div className="border-b px-5 py-4" style={{ borderColor: 'var(--color-outline-variant)' }}>
        <h2 className="text-xl font-bold" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>
          Closures &amp; special hours
        </h2>
        <p className="mt-1 text-xs" style={MUTED}>
          Holidays, days off and short days. Each one changes only its own dates. All dates are Naples time.
        </p>
      </div>
      <div className="flex flex-col gap-4 p-5">
        {error && (
          <p role="alert" className="px-3 py-2 text-sm font-semibold" style={{ border: '1px solid var(--color-error)', color: 'var(--color-error)' }}>{error}</p>
        )}
        {loading && <p className="text-sm" style={MUTED}>Loading…</p>}
        {!loading && schedule && live.length === 0 && !draft && <p className="text-sm" style={MUTED}>Nothing planned. The weekly hours apply every day.</p>}
        {live.map(row)}

        {saved && (
          <div role="status" className="px-4 py-3 text-sm" style={{ background: '#eef5f0', border: '1px solid #b9d3c4', color: 'var(--color-on-surface)' }}>
            <p className="font-bold" style={{ color: '#1b6b45' }}>Saved. To do by hand:</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5">
              <li>
                Add the same dates to{' '}
                <a href="https://business.google.com/locations" target="_blank" rel="noopener noreferrer" className="font-semibold underline">Google Business Profile</a>
                {' '}(Edit profile, Hours, Special hours).
              </li>
              {saved.marketplaces && (
                <>
                  <li>Check <a href="https://www.ebay.com/sh/ovw" target="_blank" rel="noopener noreferrer" className="font-semibold underline">eBay</a> handling time, or turn on time away.</li>
                  <li>Check <a href="https://www.etsy.com/your/shops/me/dashboard" target="_blank" rel="noopener noreferrer" className="font-semibold underline">Etsy</a> processing time, or its vacation setting.</li>
                </>
              )}
            </ul>
            {saved.notes.map((note) => <p key={note} className="mt-2">{note}</p>)}
          </div>
        )}

        {!draft && schedule && (
          <div>
            <button type="button" className="admin-line-button" data-solid="" disabled={busy} onClick={() => open(EMPTY)}>
              Add a closure or special hours
            </button>
          </div>
        )}

        {draft && schedule && (
          <form
            className="flex flex-col gap-4 p-4"
            style={{ border: LINE, background: '#fcfbf8' }}
            onSubmit={(event) => { event.preventDefault(); void save(); }}
          >
            <h3 className="text-lg font-bold" style={{ fontFamily: 'var(--font-headline)' }}>{draft.id ? 'Edit entry' : 'New entry'}</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <label>
                {label('First day')}
                <input
                  type="date" required value={draft.startDate} style={FIELD}
                  onChange={(event) => {
                    const startDate = event.target.value;
                    patch({ startDate, endDate: !draft.endDate || draft.endDate < startDate || draft.endDate === draft.startDate ? startDate : draft.endDate });
                  }}
                />
              </label>
              <label>
                {label('Last day')}
                <input type="date" required min={draft.startDate || undefined} value={draft.endDate} style={FIELD} onChange={(event) => patch({ endDate: event.target.value })} />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Closed or special hours">
              {(['closed', 'custom'] as const).map((kind) => (
                <label
                  key={kind}
                  className="flex cursor-pointer items-center gap-2 px-3 py-2.5 text-sm font-semibold hover:bg-[#f7efd7] focus-within:outline-2 focus-within:outline-[#735c00]"
                  style={draft.kind === kind ? { border: '1px solid #735c00', background: '#f7efd7', color: '#735c00' } : { border: LINE, background: '#fff' }}
                >
                  <input type="radio" name="closure-kind" className="sr-only" checked={draft.kind === kind} onChange={() => patch({ kind })} />
                  {kind === 'closed' ? 'Closed all day' : 'Special hours'}
                </label>
              ))}
            </div>
            {draft.kind === 'custom' && (
              <div className="grid grid-cols-2 gap-3">
                <label>{label('Opens')}<input type="time" required value={draft.opens} style={FIELD} onChange={(event) => patch({ opens: event.target.value })} /></label>
                <label>{label('Closes')}<input type="time" required value={draft.closes} style={FIELD} onChange={(event) => patch({ closes: event.target.value })} /></label>
              </div>
            )}
            <div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label>
                  {label('Public label, English (optional)')}
                  <input type="text" maxLength={CLOSURE_LABEL_MAX} value={draft.labelEn} style={FIELD} placeholder="New Year's Day" onChange={(event) => patch({ labelEn: event.target.value })} />
                </label>
                <label>
                  {label('Public label, Spanish')}
                  <input type="text" lang="es" maxLength={CLOSURE_LABEL_MAX} value={draft.labelEs} style={FIELD} placeholder="Año Nuevo" onChange={(event) => patch({ labelEs: event.target.value })} />
                </label>
              </div>
              <div className="mt-3">
                <SpanishTranslateButtons
                  key={draft.id ?? 'new'}
                  kind="closure"
                  english={{ label: draft.labelEn }}
                  spanish={{ label: draft.labelEs }}
                  savedEnglish={{ label: draft.id ? savedLabel : draft.labelEn }}
                  disabled={busy}
                  onChange={(words) => patch({ labelEs: words.label })}
                />
              </div>
              <p className="mt-2 text-xs" style={travel ? { color: 'var(--color-error)', fontWeight: 600 } : MUTED}>
                {travel
                  ? 'This label mentions travel. It tells strangers the shop is empty, so please use another reason.'
                  : 'Blank says "Temporarily closed". For safety, never mention travel or vacation here.'}
              </p>
            </div>
            <label>
              {label('Private note, only you see it')}
              <input type="text" maxLength={CLOSURE_NOTE_MAX} value={draft.privateNote} style={FIELD} onChange={(event) => patch({ privateNote: event.target.value })} />
            </label>
            <div className="grid items-end gap-3 sm:grid-cols-2">
              <label>
                {label('Show the notice this many days before')}
                <input type="number" required min={0} max={CLOSURE_MAX_NOTICE_DAYS} step={1} value={draft.noticeDays} style={FIELD} onChange={(event) => patch({ noticeDays: event.target.value })} />
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 pb-2 text-sm">
                <input type="checkbox" checked={draft.shippingPaused} onChange={(event) => patch({ shippingPaused: event.target.checked })} style={{ accentColor: '#735c00', width: '1.15rem', height: '1.15rem' }} />
                Shipping paused
              </label>
            </div>

            {preview?.shown && (
              <div className="px-4 py-3 text-sm" style={{ borderLeft: '3px solid #d4af37', background: '#f7f5f0' }}>
                <p className="text-xs font-semibold" style={MUTED}>
                  {preview.from === today ? 'Customers will see, as soon as you save' : `Customers will see, from ${dateLabel(preview.from, false)}`}
                </p>
                {[false, true].map((isEs, index) => {
                  const words = closureWords(preview.shown!, preview.from, isEs);
                  return (
                    <p key={index} className="mt-1" lang={isEs ? 'es' : undefined}>
                      {words.main}{words.reopening ? `. ${words.reopening}` : '.'}
                      {preview.shipping[index] && ` ${preview.shipping[index]}.`}
                    </p>
                  );
                })}
              </div>
            )}
            {preview?.isOver && <p className="text-sm font-semibold" style={{ color: '#854f0b' }}>These dates are over, so customers will not see it.</p>}
            {preview && preview.overlaps.length > 0 && (
              <p className="px-4 py-3 text-sm" style={{ background: '#fbf1e6', border: '1px solid #e0c3a0', color: '#633806' }}>
                <b>These dates overlap another entry:</b> {preview.overlaps.map((c) => `${titleOf(c)}, ${shortDates(c)}`).join('; ')}.{' '}
                {preview.entry.kind === 'closed' || preview.overlaps.some((c) => c.kind === 'closed')
                  ? 'If you save both, a shared day shows as closed.'
                  : 'If you save both, the one saved last decides a shared day.'}
              </p>
            )}
            {preview && preview.opensClosedDay.length > 0 && (
              <p className="px-4 py-3 text-sm" style={{ background: '#fbf1e6', border: '1px solid #e0c3a0', color: '#633806' }}>
                These dates include {preview.opensClosedDay.join(', ')}, when you are normally closed. It will show as open with these hours.
              </p>
            )}

            <div className="flex items-center gap-3">
              <button type="submit" className="admin-line-button" data-solid="" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
              <button type="button" className="admin-line-button" disabled={busy} onClick={() => { setDraft(null); setError(null); }}>Cancel</button>
            </div>
          </form>
        )}

        {past.length > 0 && (
          <div className="flex flex-col gap-3">
            <button type="button" className="self-start text-xs underline underline-offset-4 hover:no-underline" style={{ ...MUTED, cursor: 'pointer' }} aria-expanded={showPast} onClick={() => setShowPast(!showPast)}>
              Past entries ({past.length})
            </button>
            {showPast && past.map(row)}
          </div>
        )}
      </div>
    </section>
  );
}
