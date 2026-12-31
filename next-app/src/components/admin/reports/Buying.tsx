import { Card, Lines, Stats, Table, money, muted } from '@/components/admin/reports/ui';
import { buyingReport, type ReportPurchase } from '@/lib/business-report';
import { dayText, type ReportPeriod } from '@/lib/report-periods';

const grams = (value: number) => `${value.toLocaleString('en-US', { maximumFractionDigits: 2 })} g`;

export default function Buying({ purchases, period, today }: { purchases: readonly ReportPurchase[]; period: ReportPeriod; today: string }) {
  const report = buyingReport(purchases, period);
  const over = period.ranges[period.ranges.length - 1].to < today;
  const noWeight = report.metals.reduce((total, row) => total + row.noWeight, 0);
  return (
    <div className="mt-6 grid gap-5">
      <p className="text-sm font-semibold">{period.label}{over ? '' : ', so far'}</p>
      <Stats items={[
        { label: 'Spent on buying', value: money(report.spent) },
        { label: 'Buy receipts', value: String(report.count) },
        { label: 'Average receipt', value: money(report.count > 0 ? report.spent / report.count : 0) },
        { label: 'Voided, not counted', value: String(report.voids) },
      ]} />
      <div className="grid items-start gap-5 md:grid-cols-2">
        <Card title="How you paid sellers">
          {report.paid.length > 0 ? <Lines rows={[...report.paid, { label: 'Total', amount: report.spent, sum: true }]} /> : <p className="mt-2 text-sm">Nothing bought in this period.</p>}
        </Card>
        <Card title="What you bought">
          {report.metals.length > 0 ? (
            <Table
              head={['Metal', 'Weight', 'Paid']}
              rows={report.metals.map((row) => ({ key: row.label, cells: [row.label, row.grams > 0 ? grams(row.grams) : '', money(row.amount)] }))}
              total={['Total', '', money(report.spent)]}
            />
          ) : <p className="mt-2 text-sm">Nothing bought in this period.</p>}
          {noWeight > 0 && <p className="mt-3 text-sm" style={muted}>{noWeight} {noWeight === 1 ? 'line has' : 'lines have'} no weight typed, so the grams are low.</p>}
        </Card>
      </div>
      {purchases.length > 0 && <p className="text-sm" style={muted}>Buy Receipts began {dayText(purchases[0].day)}. Anything bought before that, or without a receipt, is not here.</p>}
    </div>
  );
}
