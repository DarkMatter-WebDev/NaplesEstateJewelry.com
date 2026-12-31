'use client';

import { useState, useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { PERIOD_BUTTONS_CSS } from '@/components/admin/PeriodButtons';
import { addMonths, dayText, isDay, quarterOf } from '@/lib/report-periods';

/** The period row of Admin → Reports: quick buttons, picked months, custom dates. The period lives in the address. */
export default function ReportPeriodPicker({ tab, period, today, firstYear, yearsOnly }: {
  tab: string;
  period: string;
  today: string;
  firstYear: number;
  /** Year-end: one button for each year. */
  yearsOnly: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, startLoading] = useTransition();
  const month = today.slice(0, 7);
  const thisYear = Number(today.slice(0, 4));
  const quick = yearsOnly ? Array.from({ length: thisYear - firstYear + 1 }, (_, index) => ({ key: String(thisYear - index), label: String(thisYear - index) })) : [
    { key: quarterOf(month), label: 'This quarter' },
    { key: quarterOf(addMonths(month, -3)), label: 'Last quarter' },
    { key: month, label: 'This month' },
    { key: addMonths(month, -1), label: 'Last month' },
    { key: String(thisYear), label: 'This year' },
    { key: String(thisYear - 1), label: 'Last year' },
  ];
  const isQuick = quick.some((entry) => entry.key === period);
  const isDates = period.includes('_');
  const [open, setOpen] = useState<'months' | 'dates' | null>(null);
  const [year, setYear] = useState(Number(period.slice(0, 4)) || thisYear);
  const [picked, setPicked] = useState<string[]>(/^\d{4}-\d{2}(,|$)/.test(period) ? period.split(',') : []);
  const [from, setFrom] = useState(isDates ? period.split('_')[0] : `${month}-01`);
  const [to, setTo] = useState(isDates ? period.split('_')[1] : today);
  const datesOk = isDay(from) && isDay(to) && from <= to;

  const show = (key: string) => {
    setOpen(null);
    startLoading(() => router.push(`${pathname}?tab=${tab}&period=${encodeURIComponent(key)}`, { scroll: false }));
  };
  const button = (label: string, active: boolean, onClick: () => void, expanded?: boolean) => (
    <button key={label} type="button" className={`period-button${active ? ' is-active' : ''}`} aria-pressed={expanded === undefined ? active : undefined} aria-expanded={expanded} onClick={onClick}>
      {label}
    </button>
  );
  const inputClass = 'rounded-lg border bg-white px-3 py-2 text-sm';
  const line = { borderColor: 'var(--color-outline-variant)' };

  return (
    <div className="print:hidden" aria-busy={loading} style={{ opacity: loading ? 0.6 : 1 }}>
      <style>{PERIOD_BUTTONS_CSS}</style>
      <div className="period-row" role="group" aria-label="Show the report for">
        <span className="period-label">Show</span>
        {quick.map((entry) => button(entry.label, entry.key === period && !open, () => show(entry.key)))}
        {!yearsOnly && button('Pick months', open === 'months' || (!open && !isQuick && !isDates), () => setOpen(open === 'months' ? null : 'months'), open === 'months')}
        {!yearsOnly && button('Custom dates', open === 'dates' || (!open && isDates), () => setOpen(open === 'dates' ? null : 'dates'), open === 'dates')}
      </div>
      {open === 'months' && (
        <div className="mt-3 rounded-2xl border bg-white p-4" style={line}>
          <label className="text-sm font-semibold">
            Year{' '}
            <select className={`${inputClass} ml-1`} style={line} value={year} onChange={(event) => setYear(Number(event.target.value))}>
              {Array.from({ length: thisYear - firstYear + 1 }, (_, index) => thisYear - index).map((entry) => <option key={entry}>{entry}</option>)}
            </select>
          </label>
          <div className="my-3 flex flex-wrap gap-2">
            {Array.from({ length: 12 }, (_, index) => `${year}-${String(index + 1).padStart(2, '0')}`).map((entry) => {
              const on = picked.includes(entry);
              return button(dayText(`${entry}-01`, { month: 'short' }), on, () => setPicked(on ? picked.filter((key) => key !== entry) : [...picked, entry]));
            })}
          </div>
          <button type="button" className="gold-button text-sm" disabled={picked.length === 0} onClick={() => show([...picked].sort().join(','))}>
            {picked.length > 1 ? `Show ${picked.length} months` : 'Show month'}
          </button>
        </div>
      )}
      {open === 'dates' && (
        <div className="mt-3 flex flex-wrap items-end gap-3 rounded-2xl border bg-white p-4" style={line}>
          <label className="text-sm font-semibold">From<br /><input type="date" className={inputClass} style={line} value={from} onChange={(event) => setFrom(event.target.value)} /></label>
          <label className="text-sm font-semibold">To<br /><input type="date" className={inputClass} style={line} value={to} onChange={(event) => setTo(event.target.value)} /></label>
          <button type="button" className="gold-button text-sm" disabled={!datesOk} onClick={() => show(`${from}_${to}`)}>Show</button>
        </div>
      )}
    </div>
  );
}
