'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppIcon } from '@/components/AppIcon';
import type { AdminToday, TodayKey } from '@/lib/admin-today';
import { formatUsdPrice } from '@/lib/pricing';

const REFRESH_MS = 60_000;
const LINE = '1px solid #f0e8d0';

const pathFor = (key: TodayKey) =>
  key === 'offers' || key === 'messages' ? `/${key}` : `/orders?waiting=${key}`;

/**
 * "Today" beside Filters on Admin → Products (owner, mockup 2, 2026-12-25).
 * ⛔ Always starts closed, on every width; the red flag alone says something is
 * waiting. On a phone the wrapper is `contents`, so the panel is a row of the
 * toolbar; on a computer it hangs from the button, over the list.
 */
export default function AdminTodayButton({ adminBasePath }: { adminBasePath: string }) {
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState<AdminToday | null>(null);
  const [failed, setFailed] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const check = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/today', { cache: 'no-store' });
      if (!res.ok) throw new Error();
      setToday(await res.json() as AdminToday);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    const checkIfSeen = () => { if (document.visibilityState === 'visible') void check(); };
    const first = window.setTimeout(checkIfSeen, 0);
    const timer = window.setInterval(checkIfSeen, REFRESH_MS);
    document.addEventListener('visibilitychange', checkIfSeen);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', checkIfSeen);
    };
  }, [check]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    // Only where it covers the list: on a phone closing it would move the page under the finger.
    const onPress = (event: PointerEvent) => {
      if (window.matchMedia('(min-width: 768px)').matches && !wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPress);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPress);
    };
  }, [open]);

  const waiting = today?.waiting ?? 0;
  // Never checked is not the same as nothing waiting.
  const flag = waiting > 0 ? (waiting > 99 ? '99+' : String(waiting)) : failed && !today ? '!' : null;
  const spoken = waiting > 0 ? `Today, ${waiting} waiting` : flag ? 'Today, could not check' : 'Today';

  return (
    <div ref={wrapper} className="contents md:relative md:block">
      <button
        ref={button}
        type="button"
        onClick={() => { if (!open) void check(); setOpen(!open); }}
        className="outline-button admin-tool-button relative inline-flex items-center gap-2 text-sm flex-shrink-0"
        style={open ? { background: '#fff6d8', borderColor: '#b8860b' } : undefined}
        aria-expanded={open}
        aria-controls="admin-today"
        aria-label={spoken}
      >
        Today
        <AppIcon name="expand_more" aria-hidden="true" style={{ fontSize: '17px', lineHeight: 1, transform: open ? 'rotate(180deg)' : undefined }} />
        {flag && (
          <span
            aria-hidden="true"
            className="absolute grid place-items-center"
            style={{
              top: '-7px', right: '-4px', minWidth: '20px', height: '20px', padding: '0 5px', borderRadius: '999px',
              background: '#b3261e', color: '#fff', fontSize: '11.5px', fontWeight: 700, letterSpacing: 0, lineHeight: 1,
              boxShadow: '0 0 0 2px #fafaf8',
            }}
          >
            {flag}
          </span>
        )}
      </button>

      {open && (
        <section
          id="admin-today"
          aria-label="Today"
          className="w-full border px-4 py-3 md:absolute md:right-0 md:top-full md:z-40 md:mt-2.5 md:w-[340px]"
          style={{ borderColor: '#e0d6bb', background: '#fffdf6', borderRadius: '16px', boxShadow: '0 16px 40px rgba(60,46,10,.16)' }}
        >
          <div className="flex items-baseline justify-between pb-2">
            <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '17px', fontWeight: 700 }}>Today</h2>
            <span className="text-xs" style={{ color: '#6d6656' }}>{today?.day}</span>
          </div>
          {failed && (
            <p role="status" className="py-2.5 text-sm font-semibold" style={{ borderTop: LINE, color: '#b3261e' }}>
              Could not check just now.{' '}
              <button type="button" onClick={() => void check()} className="underline">Try again</button>
            </p>
          )}
          {!today && !failed && <p className="py-2.5 text-sm" style={{ borderTop: LINE, color: '#6d6656' }}>Checking…</p>}
          {today && today.items.length === 0 && !failed && (
            <p className="py-2.5 text-sm font-semibold" style={{ borderTop: LINE, color: '#12633f' }}>✓ Nothing is waiting on you</p>
          )}
          {today && today.items.length > 0 && (
            <ul>
              {today.items.map(({ key, label, count, timeLeft }) => (
                <li key={key} style={{ borderTop: LINE }}>
                  <Link
                    href={`${adminBasePath}${pathFor(key)}`}
                    className="-mx-2 flex min-h-11 items-center gap-2.5 rounded-lg px-2 text-sm font-semibold transition-colors hover:bg-[#fbf3da] active:bg-[#f6e9bf] md:min-h-10"
                    style={{ color: '#1a1c1b' }}
                  >
                    <span
                      className="grid place-items-center text-xs font-bold"
                      style={{
                        minWidth: '24px', height: '24px', padding: '0 5px', borderRadius: '999px',
                        ...(timeLeft ? { background: '#735c00', color: '#fff' } : { background: '#f1ead6', color: '#735c00' }),
                      }}
                    >
                      {count}
                    </span>
                    <span className="flex-1">{label}</span>
                    {timeLeft && <span className="whitespace-nowrap text-xs font-bold" style={{ color: '#b3261e' }}>{timeLeft}</span>}
                    <span aria-hidden="true" style={{ color: '#a08c4a' }}>›</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {today && (
            <div className="flex flex-wrap justify-between gap-x-3 pt-2 text-[13px]" style={{ borderTop: LINE, color: '#4d4635' }}>
              <span>
                <b style={{ color: '#1a1c1b' }}>Sold</b> {formatUsdPrice(today.sold.amount)}
                {today.sold.count > 0 && ` · ${today.sold.count} ${today.sold.count === 1 ? 'sale' : 'sales'}`}
              </span>
              <span>
                <b style={{ color: '#1a1c1b' }}>Bought</b> {today.bought} {today.bought === 1 ? 'receipt' : 'receipts'}
              </span>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
