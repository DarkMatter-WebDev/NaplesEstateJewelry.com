import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { WHERE_LABELS, methodLabel } from '@/lib/business-report';
import { loadOutsideSales } from '@/lib/business-report-server';
import { csvResponse } from '@/lib/csv';
import { outsideSalesReport, paidByText } from '@/lib/outside-sales';
import { inReportPeriod, parseReportPeriod } from '@/lib/report-periods';
import { NO_TAX_LABELS, splitSale, taxInRefund, type NoTaxReason } from '@/lib/sales-tax-report';
import { loadTaxSales } from '@/lib/sales-tax-report-server';

/** "Download": every sale and refund behind the figures, for a spreadsheet. No customer names. */
export async function GET(request: Request) {
  const auth = await requireAdmin();
  if ('error' in auth) return auth.error;
  const period = parseReportPeriod(new URL(request.url).searchParams.get('period'));
  if (!period) return NextResponse.json({ error: 'Pick a period.' }, { status: 400 });

  let sales, outside;
  try {
    const [all, log] = await Promise.all([loadTaxSales(auth.supabase), loadOutsideSales(auth.supabase)]);
    sales = all.filter((sale) => !sale.deleted);
    outside = outsideSalesReport(log ?? [], period).sales;
  } catch (error) {
    console.error('[reports] download failed', error);
    return NextResponse.json({ error: 'The sales could not be read. Please try again.' }, { status: 500 });
  }
  const rows: { day: string; cells: (string | number)[] }[] = [];
  for (const sale of sales) {
    if (inReportPeriod(sale.day, period)) {
      const { taxable, exempt } = splitSale(sale);
      const why = (Object.keys(exempt) as NoTaxReason[]).map((reason) => NO_TAX_LABELS[reason]).join('; ');
      rows.push({ day: sale.day, cells: ['Sale', sale.number, sale.gross.toFixed(2), (sale.gross - taxable).toFixed(2), taxable.toFixed(2), sale.tax.toFixed(2), why, WHERE_LABELS[sale.where], sale.payments.map((payment) => methodLabel(payment.method)).join('; ')] });
    }
    for (const refund of sale.refunds) {
      if (!inReportPeriod(refund.day, period)) continue;
      const tax = Math.sign(refund.amount) * taxInRefund(sale, Math.abs(refund.amount));
      rows.push({ day: refund.day, cells: ['Refund', sale.number, (tax - refund.amount).toFixed(2), '', '', (-tax).toFixed(2), 'Given back', '', ''] });
    }
  }
  for (const sale of outside) {
    const amount = sale.amount.toFixed(2);
    rows.push({ day: sale.soldOn, cells: ['Refinery or dealer', sale.company, amount, amount, '0.00', '0.00', NO_TAX_LABELS.outside, 'Outside the shop', paidByText(sale.payments)] });
  }
  rows.sort((a, b) => a.day.localeCompare(b.day));
  return csvResponse(`sales-${period.key}`, [
    ['Date', 'Type', 'Order or company', 'Amount without tax', 'Exempt', 'Taxable', 'Tax', 'Why no tax', 'Where', 'Paid with'],
    ...rows.map((row) => [row.day, ...row.cells]),
  ]);
}
