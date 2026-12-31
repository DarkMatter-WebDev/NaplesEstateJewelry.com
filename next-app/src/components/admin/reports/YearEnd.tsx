import Link from 'next/link';
import YearEndNumbersForm from '@/components/admin/reports/YearEndNumbersForm';
import { Card, Lines, NotRun, Table, Tag, money, muted } from '@/components/admin/reports/ui';
import { bigCash, processedBy, type ReportMarketplaceSale, type ReportPurchase, type ReportSale, type StockPiece } from '@/lib/business-report';
import type { loadYearEndSaved } from '@/lib/business-report-server';
import type { OutsideSale } from '@/lib/outside-sales';
import { yearEndOf } from '@/lib/year-end';
import { dayText, type ReportPeriod } from '@/lib/report-periods';

export default function YearEnd({ sales, market, outside, purchases, stock, saved, labels, period, today, adminBasePath }: {
  sales: readonly ReportSale[];
  market: readonly ReportMarketplaceSale[];
  outside: readonly OutsideSale[] | null;
  purchases: readonly ReportPurchase[];
  stock: readonly StockPiece[];
  saved: Awaited<ReturnType<typeof loadYearEndSaved>>;
  labels: { postage: number; insurance: number };
  period: ReportPeriod;
  today: string;
  adminBasePath: string;
}) {
  const year = Number(period.key);
  const { report, numbers, closingFrom, openingFrom } = yearEndOf({ year, sales, market, outside, purchases, stock, saved, labels });
  const over = `${year}-12-31` < today;
  const site = processedBy(sales, market, period);
  const cash = bigCash(sales, period);
  const forms = [
    { key: 'paypal', label: 'PayPal', site: site.paypal, form: numbers.paypalForm },
    { key: 'zettle', label: 'Zettle card', site: site.zettle, form: numbers.zettleForm },
    { key: 'ebay', label: 'eBay', site: site.ebay, form: numbers.ebayForm },
    { key: 'etsy', label: 'Etsy', site: site.etsy, form: numbers.etsyForm },
  ];
  const files = [['summary', 'Summary'], ['sales', 'Every sale'], ['outside', 'Refineries and dealers'], ['purchases', 'Every purchase'], ['months', 'Tax by month'], ['stock', 'Stock today']] as const;
  const heading = 'mt-5 text-sm font-bold';
  return (
    <div className="mt-6 grid items-start gap-5 md:grid-cols-2">
      <div className="grid min-w-0 gap-5">
        <Card title={`${year} summary for your accountant`} tone="main">
          {!over && <p className="mt-1 text-sm" style={muted}>So far, up to today</p>}
          <h3 className={heading} style={{ color: 'var(--color-primary)' }}>Money in</h3>
          <Lines rows={[
            { label: 'Store and website sales', note: 'Without sales tax', amount: report.siteSales },
            { label: 'eBay and Etsy sales', note: 'Item prices, before their fees', amount: report.marketSales },
            { label: 'Refinery and dealer sales', note: 'From your log', amount: report.outside },
            { label: 'Other sales not on this site', note: 'What you typed', amount: report.otherSales },
            { label: 'Money given back', note: 'Refunds and lost PayPal disputes', amount: -report.refunds || 0 },
            { label: 'Net sales', amount: report.net, sum: true },
          ]} />
          <h3 className={heading} style={{ color: 'var(--color-primary)' }}>Cost of the pieces you sold</h3>
          <Lines rows={[
            { label: 'Stock on Jan 1', note: openingFrom, amount: report.opening },
            { label: 'Bought on Buy Receipts', amount: report.receipts },
            { label: 'Bought another way', note: 'What you typed', amount: report.otherPurchases },
            { label: 'Stock on Dec 31', note: closingFrom, amount: report.closing == null ? null : -report.closing || 0 },
            { label: 'Cost of goods sold', amount: report.goods, sum: true },
          ]} />
          <h3 className={heading} style={{ color: 'var(--color-primary)' }}>Costs this site knows</h3>
          <Lines rows={[
            { label: 'Shipping labels', amount: report.postage },
            { label: 'Shipping insurance', amount: report.insurance },
            { label: 'Left before other expenses', amount: report.left, sum: true },
          ]} />
        </Card>
      </div>
      <div className="grid min-w-0 gap-5">
        <Card title="Type the rest here">
          {saved ? <YearEndNumbersForm key={JSON.stringify(numbers)} year={year} numbers={numbers} /> : <NotRun what="Typing your own numbers" />}
        </Card>
        <Card title="Not on this site" tone="look">
          <p className="mt-1 text-sm">Your accountant needs these from you.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            <li>PayPal, Zettle, eBay and Etsy fees</li>
            <li>Rent, ads, insurance, phone and repairs</li>
            {purchases.length > 0 && year <= Number(purchases[0].day.slice(0, 4)) && <li>Anything bought before {dayText(purchases[0].day)}, when Buy Receipts began</li>}
            {report.otherSales == null && <li>Sales to refineries and dealers. Add them under Refinery and dealers.</li>}
            <li>Anyone you paid $2,000 or more for services. They may need a 1099-NEC.</li>
          </ul>
        </Card>
        <Card title="Check your 1099-K forms">
          <p className="mt-1 text-sm" style={muted}>The forms count the full amount, before fees and refunds, so they rarely match exactly. eBay’s and Etsy’s also count shipping. Card payments have no minimum. For the rest, a form comes only above $20,000 and 200 sales.</p>
          <Table
            head={['Paid through', 'On this site', 'On the form', 'Difference']}
            rows={forms.map((row) => ({
              key: row.key,
              cells: [row.label, money(row.site), row.form == null ? <span key="none" style={muted}>Not typed</span> : money(row.form), row.form == null ? '' : money(Math.round((row.form - row.site) * 100) / 100)],
            }))}
          />
        </Card>
        <Card title="Cash over $10,000">
          {cash.length === 0
            ? <p className="mt-2 text-sm">None in {year}. <Tag kind="ok">Nothing to file</Tag></p>
            : (
              <ul className="mt-2 space-y-2 text-sm">
                {cash.map((entry) => (
                  <li key={entry.orders[0].id}>
                    <Tag kind="late">{money(entry.amount)} in cash</Tag>{' '}
                    {entry.orders.map((order) => <Link key={order.id} className="mr-2 font-semibold underline underline-offset-2" style={{ color: 'var(--color-primary)' }} href={`${adminBasePath}/orders/${order.id}`}>{order.number}</Link>)}
                    <span className="block">IRS Form 8300 is due 15 days after the cash passed $10,000.</span>
                  </li>
                ))}
              </ul>
            )}
          <p className="mt-2 text-sm" style={muted}>Adds up one customer’s cash over 12 months, by email, phone or name. A sale with none of those is counted alone.</p>
        </Card>
        <Card title="Accountant pack">
          <p className="mt-1 text-sm" style={muted}>Files for a spreadsheet. No customer or seller names, only the refineries and dealers.</p>
          <div className="mt-3 flex flex-wrap gap-2 print:hidden">
            {files.map(([file, label]) => (
              <a key={file} className="outline-button text-sm" download href={file === 'sales' ? `/api/admin/reports/sales-tax?period=${year}` : `/api/admin/reports/download?file=${file}&period=${year}`}>{label}</a>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
