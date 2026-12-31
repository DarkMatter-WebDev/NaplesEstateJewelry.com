import CostList from '@/components/admin/reports/CostList';
import { Card, NotRun, Stats, Table, money, muted } from '@/components/admin/reports/ui';
import { profitReport, savedStockValue, stockReport, type ReportSale, type StockPiece } from '@/lib/business-report';
import { costsOf, type loadYearEndSaved } from '@/lib/business-report-server';
import { dayText, inReportPeriod, type ReportPeriod } from '@/lib/report-periods';

export default function Stock({ stock, sales, saved, period, today }: {
  stock: readonly StockPiece[];
  sales: readonly ReportSale[];
  saved: Awaited<ReturnType<typeof loadYearEndSaved>>;
  period: ReportPeriod;
  today: string;
}) {
  const report = stockReport(stock, today);
  const costs = costsOf(stock);
  const profit = profitReport(sales, costs, period);
  const soldNow = new Set(sales.filter((sale) => !sale.deleted && inReportPeriod(sale.day, period)).flatMap((sale) => sale.lines.map((line) => line.productId)));
  const missing = stock.filter((piece) => piece.cost == null && (piece.forSale || soldNow.has(piece.id)))
    .sort((a, b) => Number(b.forSale) - Number(a.forSale));
  return (
    <div className="mt-6 grid gap-5">
      <Stats items={[
        { label: 'Pieces for sale today', value: String(report.pieces) },
        { label: `Their cost, ${report.withCost} of ${report.pieces}`, value: money(report.cost) },
        { label: 'Asking prices', value: money(report.asking), note: report.withoutPrice > 0 ? `${report.withoutPrice} without a price` : undefined },
        {
          label: `Profit, ${period.label}`,
          value: profit.known > 0 ? money(profit.profit) : 'Needs costs',
          note: `${profit.known} of ${profit.known + profit.unknown} pieces sold have a cost. Without eBay and Etsy.`,
        },
      ]} />
      {missing.length > 0 && (
        <Card title={`“My cost” is missing on ${missing.length} ${missing.length === 1 ? 'piece' : 'pieces'}`} tone="look">
          <p className="mt-1 text-sm">Type what you paid for one. It saves when you leave the box. Only you can see it.</p>
          <CostList pieces={missing.map((piece) => ({
            id: piece.id, number: piece.number, title: piece.title, quantity: piece.quantity, sold: !piece.forSale,
          }))} />
        </Card>
      )}
      <div className="grid items-start gap-5 md:grid-cols-2">
        <Card title="How long pieces have been here">
          <Table
            head={['Listed', 'Pieces', 'Asking']}
            rows={report.ages.map((age) => ({ key: age.label, cells: [age.label, age.pieces, money(age.asking)] }))}
            total={['Total', report.pieces, money(report.asking)]}
          />
        </Card>
        <Card title="Year-end stock lists">
          <p className="mt-1 text-sm" style={muted}>Saved by itself every December 31. The pieces on it never change after that day. A cost you type later is still counted.</p>
          {!saved ? <NotRun what="The saved list" /> : saved.lists.length === 0 ? <p className="mt-3 text-sm">The first one is saved on December 31.</p> : (
            <Table
              head={['Day', 'Pieces', 'Cost', 'List']}
              rows={saved.lists.map((list) => {
                const value = savedStockValue(list.pieces, costs);
                return {
                  key: list.day,
                  cells: [dayText(list.day), value.count,
                    <>{money(value.value)}{value.missing > 0 && <span className="block text-xs" style={muted}>{value.missing} without a cost</span>}</>,
                    <a key="open" className="font-semibold underline underline-offset-2" style={{ color: 'var(--color-primary)' }} href={`/api/admin/reports/download?file=stock-list&day=${list.day}`} download>Download</a>],
                };
              })}
            />
          )}
        </Card>
      </div>
    </div>
  );
}
