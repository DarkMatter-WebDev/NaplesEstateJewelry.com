import OutsideSalesLog from '@/components/admin/reports/OutsideSalesLog';
import { Card, NotRun, Stats, money, muted } from '@/components/admin/reports/ui';
import { outsideSalesReport, type OutsideSale } from '@/lib/outside-sales';
import type { ReportPeriod } from '@/lib/report-periods';

export default function OutsideSales({ sales, period, today }: {
  /** Null = supabase/reports-year-end-2026-12.sql has not been run. */
  sales: readonly OutsideSale[] | null;
  period: ReportPeriod;
  today: string;
}) {
  if (!sales) return <div className="mt-6"><Card title="Refinery and dealer sales"><NotRun what="This log" /></Card></div>;
  const report = outsideSalesReport(sales, period);
  const over = period.ranges[period.ranges.length - 1].to < today;
  return (
    <div className="mt-6 grid gap-5">
      <p className="text-sm font-semibold">{period.label}{over ? '' : ', so far'}</p>
      <Stats items={[{ label: 'Paid to you', value: money(report.total) }, { label: 'Sales', value: String(report.sales.length) }]} />
      <OutsideSalesLog
        sales={report.sales}
        elsewhere={sales.length - report.sales.length}
        companies={[...new Set(sales.map((sale) => sale.company))].sort((a, b) => a.localeCompare(b))}
        today={today}
      />
      <p className="text-sm" style={muted}>These count in Year-end, and in Taxes due as exempt sales. Keep each company’s own resale certificate. Leave out a sale that is already in Orders, or it counts twice.</p>
    </div>
  );
}
