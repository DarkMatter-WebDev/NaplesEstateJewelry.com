import type { ReactNode } from 'react';
import Link from 'next/link';
import MarkFiled from '@/components/admin/reports/MarkFiled';
import { Card, Lines, Tag, money, muted, headline, orders } from '@/components/admin/reports/ui';
import type { ReportMarketplaceSale } from '@/lib/business-report';
import { addMonths, dayText, inReportPeriod, parseReportPeriod, type ReportPeriod } from '@/lib/report-periods';
import { FILING_SCHEDULE, MONTHLY_RETURNS_ABOVE, NO_TAX_LABELS, filingDates, filingPeriods, salesTaxReport, taxChecks, type TaxSale } from '@/lib/sales-tax-report';
import { outsideSalesReport, type OutsideSale } from '@/lib/outside-sales';
import type { FiledReturn } from '@/lib/sales-tax-report-server';

export default function TaxesDue({ sales, outside, market, filed, period, today, adminBasePath }: {
  sales: readonly TaxSale[];
  /** Null = supabase/reports-year-end-2026-12.sql has not been run. */
  outside: readonly OutsideSale[] | null;
  market: readonly ReportMarketplaceSale[];
  /** Null = supabase/reports-2026-12.sql has not been run. */
  filed: FiledReturn[] | null;
  period: ReportPeriod;
  today: string;
  adminBasePath: string;
}) {
  const log = outside ?? [];
  const resale = outsideSalesReport(log, period);
  const returns = filingPeriods(today);
  const filing = returns.find((entry) => entry.key === period.key) ?? null;
  const dates = filing && filingDates(filing);
  const filedRow = filed?.find((entry) => entry.period === period.key) ?? null;
  const over = period.ranges[period.ranges.length - 1].to < today;
  const late = Boolean(dates && !filedRow && today > dates.lastDay);
  const onTime = (entry: ReportPeriod, row: FiledReturn | null | undefined) => (row?.filed_on ?? today) <= filingDates(entry).lastDay;
  const report = salesTaxReport(sales, period, Boolean(filing && onTime(filing, filedRow)), log);
  const checks = taxChecks(sales, period);
  const changed = filedRow && (['send', 'gross', 'exempt'] as const).some((key) => Math.abs(Number(filedRow.figures?.[key] ?? 0) - report[key]) > 0.004);
  const marketplaceTotal = market
    .filter((sale) => sale.status === 'sold' && inReportPeriod(sale.day, period))
    .reduce((sum, sale) => sum + (sale.total ?? 0), 0);

  // The table below: one year, newest first, each return above its months.
  const year = period.ranges[period.ranges.length - 1].to.slice(0, 4);
  const firstDay = [...sales.map((sale) => sale.day), ...log.map((sale) => sale.soldOn)].reduce((first, day) => (day < first ? day : first), today);
  const months: string[] = [];
  for (let month = `${year}-12`; month >= `${year}-01`; month = addMonths(month, -1)) {
    if (month <= today.slice(0, 7) && month >= firstDay.slice(0, 7)) months.push(month);
  }
  const yearReport = salesTaxReport(sales, parseReportPeriod(year)!, false, log);
  const figureCells = (row: { gross: number; exempt: number; taxable: number }, last: ReactNode) => (
    <>
      <td className="hidden whitespace-nowrap px-2 py-2 text-right md:table-cell">{money(row.gross)}</td>
      <td className="hidden whitespace-nowrap px-2 py-2 text-right md:table-cell">{money(row.exempt)}</td>
      <td className="whitespace-nowrap px-2 py-2 text-right">{money(row.taxable)}</td>
      <td className="whitespace-nowrap px-2 py-2 text-right font-semibold">{last}</td>
    </>
  );
  const longDay = (day: string) => dayText(day, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <>
          <div className="mt-6 grid items-start gap-5 md:grid-cols-2">
            <div className="grid min-w-0 gap-5">
              <Card title={filing ? 'Sales tax to send to Florida' : 'Sales tax collected'} tone="main">
                <p className="mt-1 text-sm" style={muted}>{period.label}{over ? '' : ', so far'}</p>
                <p className="my-2 whitespace-nowrap text-[2.6rem] font-bold leading-tight md:text-[3.25rem]" style={{ ...headline, color: 'var(--color-primary)' }}>{money(report.send)}</p>
                {filing && dates && (filedRow ? (
                  <div className="text-sm">
                    <Tag kind="ok">Filed {dayText(filedRow.filed_on)}</Tag>
                    <p className="mt-2">Sent {money(Number(filedRow.amount_sent))}{filedRow.confirmation ? `. Confirmation number ${filedRow.confirmation}` : ''}</p>
                    {changed && <p className="mt-2 font-semibold" style={{ color: '#a3261b' }}>These sales changed after you filed. That day it was {money(Number(filedRow.figures.send))} to send, on {money(Number(filedRow.figures.gross))} of gross sales.</p>}
                  </div>
                ) : (
                  <div className="text-sm">
                    <Tag kind={late ? 'late' : 'due'}>{late ? 'Late since' : 'Due by'} {longDay(dates.lastDay)}</Tag>
                    <p className="mt-2" style={muted}>
                      {late
                        ? 'Florida adds a late charge of at least $50, plus interest. The allowance is gone.'
                        : `Paying online? Start it by 5 PM on ${longDay(dates.payBy)}. File even when nothing is due.`}
                    </p>
                  </div>
                ))}
                {!filing && (
                  <p className="text-sm" style={muted}>
                    {period.ranges[period.ranges.length - 1].to < `${FILING_SCHEDULE[0].from}-01`
                      ? `Before your first Florida return, which starts ${dayText(`${FILING_SCHEDULE[0].from}-01`)}.`
                      : 'Not a return by itself. Your returns are in the table below.'}
                  </p>
                )}
                <Lines rows={[
                  { label: 'Tax collected from customers', amount: report.collected },
                  { label: 'Tax given back on refunds', amount: -report.deduction || 0 },
                  ...(filing ? [{ label: 'Allowance for filing and paying online on time', note: '2.5% of the first $1,200, up to $30', amount: -report.allowance || 0 }] : []),
                  { label: filing ? 'Send to the state' : 'Tax left', amount: report.send, sum: true },
                ]} />
                {filing && over && filed && (
                  <div className="mt-4 flex flex-wrap gap-2 print:hidden">
                    <MarkFiled
                      key={filedRow?.filed_on ?? 'new'}
                      period={filing.key}
                      label={filing.label}
                      today={today}
                      amount={report.send.toFixed(2)}
                      filed={filedRow && { filedOn: filedRow.filed_on, amount: Number(filedRow.amount_sent).toFixed(2), confirmation: filedRow.confirmation ?? '' }}
                    />
                  </div>
                )}
                {filing && !filedRow && (
                  <p className="mt-3 text-xs print:hidden" style={muted}>
                    {!filed ? '“Mark as filed” turns on after reports-2026-12.sql is run in Supabase.'
                      : over ? '“Mark as filed” keeps the date, amount and confirmation number, with a copy of these figures. It sends nothing to Florida.'
                        : `You can mark it as filed from ${dayText(addMonths(period.ranges[0].to.slice(0, 7), 1) + '-01')}.`}
                  </p>
                )}
              </Card>

              <Card title="Needs a look before you file" tone="look">
                <ul className="mt-2 list-disc space-y-3 pl-5 text-sm">
                  {checks.map((check) => (
                    <li key={check.title}>
                      <b>{check.title}{check.orders.length > 1 ? ` (${check.orders.length})` : ''}.</b> {check.detail}
                      {check.orders.map((order) => (
                        <span key={order.id} className="block">
                          <Link className="font-semibold underline underline-offset-2" style={{ color: 'var(--color-primary)' }} href={`${adminBasePath}/orders/${order.id}`}>{order.number}</Link>
                          {order.note ? `: ${order.note}` : ''}
                        </span>
                      ))}
                    </li>
                  ))}
                  <li>
                    {resale.sales.length > 0
                      ? <><b>Refinery and dealer sales count as exempt ({money(resale.total)}).</b> Keep each company’s own resale certificate, good on the day of the sale.</>
                      : <><b>No refinery or dealer sales in this period.</b> If you had any, add them under <Link className="font-semibold underline underline-offset-2" style={{ color: 'var(--color-primary)' }} href={`?tab=outside&period=${encodeURIComponent(period.key)}`}>Refinery and dealers</Link>.{outside ? '' : ' It turns on after reports-year-end-2026-12.sql is run in Supabase.'}</>}
                  </li>
                  {filing && report.collected > MONTHLY_RETURNS_ABOVE && FILING_SCHEDULE.at(-1)!.months === 3 && (
                    <li><b>Florida may ask for monthly returns.</b> It can do that above {money(MONTHLY_RETURNS_ABOVE)} of tax in a year. Watch for a letter. The dates on this page must then change too.</li>
                  )}
                </ul>
              </Card>
            </div>

            <div className="grid min-w-0 gap-5">
              <Card title="What to type on the state’s form">
                <p className="mt-1 text-sm" style={muted}>Form DR-15, in the same order as the form</p>
                <Lines rows={[
                  { label: 'Line A, Gross sales', note: 'Everything sold, without the tax', amount: report.gross },
                  { label: 'Line A, Exempt sales', amount: report.exempt },
                  { label: 'Line A, Taxable amount', amount: report.taxable },
                  { label: 'Line A, Tax due', amount: report.collected },
                  { label: 'Line 6, Lawful deductions', note: 'Tax given back on returned pieces', amount: report.deduction },
                  ...(filing ? [
                    { label: 'Line 11, Collection allowance', amount: report.allowance },
                    { label: 'Line 14, Amount due with return', amount: report.send, sum: true },
                  ] : []),
                ]} />
              </Card>
              <Card title="Why some sales had no tax">
                {report.reasons.length > 0
                  ? <Lines rows={[
                    ...report.reasons.map((row) => ({ label: NO_TAX_LABELS[row.reason], note: row.reason === 'outside' ? `${row.orders} ${row.orders === 1 ? 'sale' : 'sales'}, from your log` : orders(row.orders), amount: row.amount })),
                    { label: 'Exempt sales', amount: report.exempt, sum: true },
                  ]} />
                  : <p className="mt-2 text-sm">Every sale in this period had tax.</p>}
                <p className="mt-3 text-sm" style={muted}>eBay and Etsy sales ({money(marketplaceTotal)}) are left out. They collect and send that tax themselves.</p>
              </Card>
            </div>
          </div>

          <div className="mt-5">
            <Card title={`All of ${year}`}>
              <table className="mt-3 w-full text-sm tabular-nums" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr className="text-xs" style={{ ...muted, borderBottom: '1px solid #ece5d2' }}>
                    <th className="py-2 pr-2 text-left">Month</th>
                    <th className="hidden px-2 py-2 text-right md:table-cell">Gross sales</th>
                    <th className="hidden px-2 py-2 text-right md:table-cell">Exempt</th>
                    <th className="px-2 py-2 text-right">Taxable</th>
                    <th className="px-2 py-2 text-right">Tax</th>
                  </tr>
                </thead>
                <tbody>
                  {months.flatMap((month) => {
                    const monthPeriod = parseReportPeriod(month)!;
                    const row = salesTaxReport(sales, monthPeriod, false, log);
                    // A return is headed above its newest month that is shown.
                    const entry = returns.find((candidate) => inReportPeriod(`${month}-01`, candidate));
                    const first = entry && (month === months[0] || !inReportPeriod(`${addMonths(month, 1)}-01`, entry));
                    const saved = entry && filed?.find((candidate) => candidate.period === entry.key);
                    const total = entry && first ? salesTaxReport(sales, entry, onTime(entry, saved), log) : null;
                    const last = entry && filingDates(entry).lastDay;
                    const link = (key: string, label: string) => <Link className="underline-offset-2 hover:underline" href={`?period=${key}`} scroll={false}>{label}</Link>;
                    return [
                      ...(entry && total && last ? [
                        <tr key={`${month}-return`} style={{ background: '#fffaea', borderBottom: '1px solid #ece5d2' }}>
                          <th scope="row" className="py-2 pl-2 pr-2 text-left font-semibold">
                            {link(entry.key, `Return, ${entry.label}`)}
                            <span className="mt-1 block">
                              {saved ? <Tag kind="ok">Filed</Tag> : today > last ? <Tag kind="late">Late</Tag> : <Tag kind="due">Due {dayText(last, { month: 'short', day: 'numeric' })}</Tag>}
                            </span>
                          </th>
                          {figureCells(total, <>{money(saved ? Number(saved.amount_sent) : total.send)}<span className="block text-xs font-normal" style={muted}>{saved ? 'sent' : 'to send'}</span></>)}
                        </tr>,
                      ] : []),
                      <tr key={month} style={{ borderBottom: '1px solid #ece5d2' }}>
                        <th scope="row" className={`py-2 pr-2 text-left font-normal ${entry ? 'pl-6' : ''}`}>
                          {link(month, dayText(`${month}-01`, { month: 'long' }))}
                          {!entry && <span className="block text-xs" style={muted}>Before your first return</span>}
                        </th>
                        {figureCells(row, money(row.send))}
                      </tr>,
                    ];
                  })}
                  <tr style={{ borderTop: '2px solid #b5890c', fontWeight: 700 }}>
                    <th scope="row" className="py-2 pr-2 text-left">Total</th>
                    {figureCells(yearReport, money(yearReport.send))}
                  </tr>
                </tbody>
              </table>
              <p className="mt-3 text-sm" style={muted}>The month and total rows show the tax before the allowance.</p>
            </Card>
          </div>
    </>
  );
}
