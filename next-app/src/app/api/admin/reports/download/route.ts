import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { requireAdmin } from '@/lib/admin-auth';
import { costsOf, loadLabelCosts, loadMarketSales, loadOutsideSales, loadPurchases, loadStock, loadYearEndSaved } from '@/lib/business-report-server';
import { csvResponse } from '@/lib/csv';
import { outsideSalesReport, paidByText } from '@/lib/outside-sales';
import { dayText, inReportPeriod, isDay, parseReportPeriod } from '@/lib/report-periods';
import { salesTaxReport } from '@/lib/sales-tax-report';
import { loadTaxSales } from '@/lib/sales-tax-report-server';
import { yearEndOf } from '@/lib/year-end';

/** The files of Admin → Reports, but the sales list (`../sales-tax`). No customer or seller names. */
export async function GET(request: Request) {
  const auth = await requireAdmin();
  if ('error' in auth) return auth.error;
  const params = new URL(request.url).searchParams;
  try {
    return (await makeFile(auth.supabase, params)) ?? NextResponse.json({ error: 'Pick a period.' }, { status: 400 });
  } catch (error) {
    console.error('[reports] download failed', error);
    return NextResponse.json({ error: 'The file could not be made. Please try again.' }, { status: 500 });
  }
}

async function makeFile(supabase: SupabaseClient, params: URLSearchParams): Promise<Response | null> {
  const file = params.get('file');
  if (file === 'stock') {
    const pieces = (await loadStock()).filter((piece) => piece.forSale);
    return csvResponse('stock-today', [
      ['Item no.', 'Piece', 'Metal', 'Quantity', 'What I paid (each)', 'Asking (each)', 'Listed'],
      ...pieces.map((piece) => [piece.number, piece.title, piece.metal, String(piece.quantity), piece.cost, piece.asking, piece.listed]),
    ]);
  }
  if (file === 'stock-list') {
    const day = params.get('day');
    if (!isDay(day)) return null;
    const [saved, stock] = await Promise.all([loadYearEndSaved(supabase), loadStock()]);
    const list = saved?.lists.find((entry) => entry.day === day);
    if (!list) return null;
    const costs = costsOf(stock);
    return csvResponse(`stock-list-${day}`, [
      ['Item no.', 'Piece', 'Metal', 'Quantity', 'What I paid (each)', 'Total cost'],
      ...list.pieces.map((piece) => {
        const cost = piece.cost ?? costs.get(piece.id) ?? null;
        return [String(piece.number ?? ''), piece.title, piece.metal, String(piece.quantity), cost, cost == null ? null : cost * piece.quantity];
      }),
    ]);
  }

  const period = parseReportPeriod(params.get('period'));
  if (!period) return null;
  if (file === 'purchases') {
    const purchases = (await loadPurchases(supabase)).filter((purchase) => purchase.status !== 'draft' && inReportPeriod(purchase.day, period));
    return csvResponse(`purchases-${period.key}`, [
      ['Date', 'Receipt', 'What', 'Weight in grams', 'Paid with', 'Total', 'Status'],
      ...purchases.map((purchase) => {
        const grams = purchase.items.reduce((total, item) => total + (item.grams ?? 0), 0);
        return [purchase.day, purchase.number, purchase.items.map((item) => (item.quantity > 1 ? `${item.quantity} x ${item.description}` : item.description)).join('; '),
          grams > 0 ? grams : null, purchase.payments.map((payment) => `${payment.label} ${payment.amount.toFixed(2)}`).join('; '), purchase.total,
          purchase.status === 'void' ? 'Voided, not counted' : ''];
      }),
    ]);
  }

  if (file === 'outside') {
    const { sales } = outsideSalesReport((await loadOutsideSales(supabase)) ?? [], period);
    return csvResponse(`refineries-and-dealers-${period.key}`, [
      ['Date', 'Company', 'Amount', 'Paid by', 'Sheet saved'],
      ...sales.map((sale) => [sale.soldOn, sale.company, sale.amount, paidByText(sale.payments), sale.sheet ? 'Yes' : 'No']),
    ]);
  }

  if (!/^\d{4}$/.test(period.key)) return null;
  const sales = await loadTaxSales(supabase);
  if (file === 'months') {
    const outside = (await loadOutsideSales(supabase)) ?? [];
    const months = Array.from({ length: 12 }, (_, index) => `${period.key}-${String(index + 1).padStart(2, '0')}`);
    return csvResponse(`tax-by-month-${period.key}`, [
      ['Month', 'Gross sales', 'Exempt', 'Taxable', 'Tax collected', 'Tax given back'],
      ...months.map((month) => {
        const row = salesTaxReport(sales, parseReportPeriod(month)!, false, outside);
        return [dayText(`${month}-01`, { month: 'long', year: 'numeric' }), row.gross, row.exempt, row.taxable, row.collected, row.refundedTax];
      }),
    ]);
  }
  if (file === 'summary') {
    const [market, outside, purchases, stock, saved, labels] = await Promise.all([loadMarketSales(), loadOutsideSales(supabase), loadPurchases(supabase), loadStock(), loadYearEndSaved(supabase), loadLabelCosts(supabase, period)]);
    const { report } = yearEndOf({ year: Number(period.key), sales, market, outside, purchases, stock, saved, labels });
    const row = (label: string, amount: number | null) => [label, amount ?? 'Not typed yet'];
    return csvResponse(`summary-${period.key}`, [
      [`Naples Estate Jewelry, ${period.key}`, ''],
      row('Store and website sales, without sales tax', report.siteSales),
      row('eBay and Etsy sales, item prices before fees', report.marketSales),
      row('Refinery and dealer sales', report.outside),
      row('Other sales not on this site', report.otherSales),
      row('Money given back', -report.refunds || 0),
      row('Net sales', report.net),
      row('Stock on January 1, at cost', report.opening),
      row('Bought on buy receipts', report.receipts),
      row('Bought another way', report.otherPurchases),
      row('Stock on December 31, at cost', report.closing),
      row('Cost of goods sold', report.goods),
      row('Shipping labels', report.postage),
      row('Shipping insurance', report.insurance),
      row('Left before other expenses', report.left),
    ]);
  }
  return null;
}
