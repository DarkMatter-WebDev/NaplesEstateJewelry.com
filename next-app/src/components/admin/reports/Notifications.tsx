'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { headline, muted } from '@/components/admin/reports/ui';
import { splitNotices, type ClearedNotice, type ReportNotice } from '@/lib/report-notices';

/** "Notifications" on Taxes due (owner, 2026-12-31, mockup 1). Clearing hides the message and never changes a figure. */
export default function Notifications({ notices, cleared }: {
  notices: readonly ReportNotice[];
  /** Null = supabase/report-notices-2026-12.sql has not been run. */
  cleared: readonly ClearedNotice[] | null;
}) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [saving, setSaving] = useState<string | null>(null);
  const [showCleared, setShowCleared] = useState(false);
  const [error, setError] = useState('');
  const lists = splitNotices(notices, cleared ?? []);
  const busy = saving !== null || refreshing;

  async function save(key: string, clear: boolean) {
    setSaving(key);
    setError('');
    try {
      const response = await fetch('/api/admin/reports/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, cleared: clear }),
      });
      if (response.ok) startRefresh(() => router.refresh());
      else setError(((await response.json().catch(() => null)) as { error?: string } | null)?.error ?? 'It was not saved. Please try again.');
    } catch {
      setError('No connection. Please try again.');
    }
    setSaving(null);
  }

  const row = (notice: ReportNotice, clearedAt?: string) => (
    <li key={notice.key} className="flex items-center justify-between gap-3.5 border-t py-3 text-sm" style={{ borderColor: '#e6d3a0' }}>
      <div className="min-w-0">
        <p className="font-semibold">{notice.title}</p>
        <p style={muted}>
          {clearedAt
            ? `Cleared ${new Date(clearedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/New_York' })}`
            : notice.detail}
        </p>
        {notice.link && (
          <p className="[overflow-wrap:anywhere]">
            <Link className="font-semibold underline underline-offset-2" style={{ color: 'var(--color-primary)' }} href={notice.link.href}>{notice.link.text}</Link>
            {notice.link.note ? `: ${notice.link.note}` : ''}
          </p>
        )}
      </div>
      {cleared && (
        <button
          type="button"
          className="outline-button shrink-0 text-sm disabled:opacity-50 print:hidden"
          disabled={busy}
          aria-label={`${clearedAt ? 'Put back' : 'Clear'}: ${notice.title}${notice.link ? `, ${notice.link.text}` : ''}`}
          onClick={() => void save(notice.key, !clearedAt)}
        >
          {saving === notice.key ? 'Saving…' : clearedAt ? 'Put back' : 'Clear'}
        </button>
      )}
    </li>
  );

  return (
    <section className="min-w-0 border p-4 md:p-6" style={{ borderColor: '#d9a520', background: '#fff7e3' }}>
      <h2 className="text-xl font-bold" style={headline}>
        Notifications
        {lists.open.length > 0 && (
          <span className="ml-2 inline-block rounded-full px-2.5 py-0.5 align-[3px] text-xs font-bold text-white" style={{ background: 'var(--color-primary)', fontFamily: 'var(--font-body)' }}>{lists.open.length}</span>
        )}
      </h2>
      <p className="mb-3 mt-1 text-xs" style={muted}>
        {lists.open.length === 0 ? 'Nothing to look at for these dates.' : 'Look these over before you file.'}
        <span className="print:hidden">{cleared ? ' Clearing one hides it here and never changes your numbers.' : ' “Clear” turns on after report-notices-2026-12.sql is run in Supabase.'}</span>
      </p>
      {lists.open.length > 0 && <ul>{lists.open.map((notice) => row(notice))}</ul>}
      {error && <p role="alert" className="mb-3 text-sm font-semibold" style={{ color: 'var(--color-error)' }}>{error}</p>}
      {lists.cleared.length > 0 && (
        <div className="border-t pt-3 print:hidden" style={{ borderColor: '#d9a520' }}>
          <button type="button" className="flex w-full items-center justify-between gap-3 text-sm hover:opacity-80" aria-expanded={showCleared} onClick={() => setShowCleared(!showCleared)}>
            <span className="font-semibold">Cleared ({lists.cleared.length})</span>
            <span className="font-semibold underline underline-offset-2" style={{ color: 'var(--color-primary)' }}>{showCleared ? 'Hide' : 'Show'}</span>
          </button>
          {showCleared && <ul className="mt-3">{lists.cleared.map((notice) => row(notice, notice.clearedAt))}</ul>}
        </div>
      )}
    </section>
  );
}
