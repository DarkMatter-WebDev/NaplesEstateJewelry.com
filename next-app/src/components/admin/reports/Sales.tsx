import { Card, Lines, Stats, Table, money, muted } from '@/components/admin/reports/ui';
import { comparedWith, salesReport, type ReportMarketplaceSale, type ReportSale, type Row } from '@/lib/business-report';
import type { ReportPeriod } from '@/lib/report-periods';

export default function Sales({ sales, market, period, today }: {
  sales: readonly ReportSale[];
  market: readonly ReportMarketplaceSale[];
  period: ReportPeriod;
  today: string;
}) {
  const report = salesReport(sales, market, period);
  const over = period.ranges[period.ranges.length - 1].to < today;
  const first = [...sales.filter((sale) => !sale.deleted), ...market].reduce((day, sale) => (sale.day < day ? sale.day : day), today);
  const list = (title: string, rows: Row[]) => (
    <Card title={title}>
      {rows.length > 0 ? <Lines rows={[...rows, { label: 'Total', amount: report.total, sum: true }]} /> : <p className="mt-2 text-sm">No sales in this period.</p>}
    </Card>
  );
  return (
    <div className="mt-6 grid gap-5">
      <p className="text-sm font-semibold">{period.label}{over ? '' : ', so far'}</p>
      <Stats items={[
        { label: 'Sales, without tax', value: money(report.total) },
        { label: 'Paid orders', value: String(report.count) },
        { label: 'Average sale', value: money(report.count > 0 ? report.total / report.count : 0) },
        { label: 'Money given back', value: money(-report.refunds || 0), note: 'Refunds and lost PayPal disputes. Not taken off the sales.' },
      ]} />
      <div className="grid items-start gap-5 md:grid-cols-2">
        {list('Where it sold', report.where)}
        {list('How they paid', report.paid)}
        {list('What sold', report.what)}
        <Card title="Compared with">
          <Table
            head={['Period', 'Sales', 'Change']}
            rows={comparedWith(period).map((other) => {
              const recorded = other.ranges[0].from >= `${first.slice(0, 7)}-01`;
              const before = salesReport(sales, market, other).total;
              const change = before > 0 ? Math.round(((report.total - before) / before) * 100) : null;
              return {
                key: other.key,
                cells: [other.label, recorded || before > 0 ? money(before) : <span key="none" style={muted}>Not recorded</span>,
                  change == null ? '' : `${change > 0 ? '+' : ''}${change}%`.replace('-', '−')],
              };
            })}
          />
        </Card>
      </div>
      <p className="text-sm" style={muted}>
        eBay and Etsy count at the item price, before their fees.
        {report.withoutPrice > 0 ? ` ${report.withoutPrice} of them came without a price and count as $0.` : ''} “What sold” is read from each item’s name.
      </p>
    </div>
  );
}
