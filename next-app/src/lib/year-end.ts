import {
  buyingReport, salesReport, savedStockValue, yearEndReport,
  type ReportMarketplaceSale, type ReportPurchase, type ReportSale, type SavedStockPiece, type StockPiece, type YearEndNumbers, type YearEndReport,
} from '@/lib/business-report';
import { outsideSalesReport, type OutsideSale } from '@/lib/outside-sales';
import { parseReportPeriod } from '@/lib/report-periods';

interface Saved { lists: { day: string; pieces: SavedStockPiece[] }[]; numbers: Map<number, YearEndNumbers> }

/**
 * One year for the accountant. Dec 31 stock is what the owner typed, else the
 * saved list once every piece on it has a cost. Jan 1 stock is what was typed,
 * else last year's Dec 31.
 */
export function yearEndOf(input: {
  year: number;
  sales: readonly ReportSale[];
  market: readonly ReportMarketplaceSale[];
  /** Null = the log is not turned on yet. */
  outside: readonly OutsideSale[] | null;
  purchases: readonly ReportPurchase[];
  stock: readonly Pick<StockPiece, 'id' | 'cost'>[];
  saved: Saved | null;
  labels: { postage: number; insurance: number };
}): { report: YearEndReport; numbers: YearEndNumbers; closingFrom: string; openingFrom: string } {
  const { year, sales, market, outside, purchases, stock, saved, labels } = input;
  const costs = new Map(stock.map((piece) => [piece.id, piece.cost]));
  const closingOf = (of: number): { value: number | null; from: string } => {
    const typed = saved?.numbers.get(of)?.closingStock;
    if (typed != null) return { value: typed, from: 'What you typed' };
    const list = saved?.lists.find((entry) => entry.day === `${of}-12-31`);
    if (!list) return { value: null, from: 'Your count, at what you paid' };
    const value = savedStockValue(list.pieces, costs);
    return value.missing > 0
      ? { value: null, from: `${value.missing} of ${value.count} pieces on the saved list have no cost` }
      : { value: value.value, from: `The saved list, ${value.count} pieces on the website` };
  };
  const period = parseReportPeriod(String(year))!;
  const numbers = saved?.numbers.get(year) ?? {};
  const closing = closingOf(year);
  const before = closingOf(year - 1);
  const outsideOf = outsideSalesReport(outside ?? [], period);
  const all = salesReport(sales, market, period);
  return {
    numbers,
    closingFrom: closing.from,
    openingFrom: numbers.openingStock != null ? 'What you typed' : before.value != null ? 'Last year’s Dec 31 stock' : 'You type this once',
    report: yearEndReport({
      sales: all,
      market: salesReport([], market, period).total,
      outside: outsideOf.total,
      // Once the log has sales, a blank box means there were no others.
      otherSales: numbers.otherSales ?? (outsideOf.sales.length > 0 ? 0 : null),
      buying: buyingReport(purchases, period),
      opening: numbers.openingStock ?? before.value,
      closing: closing.value,
      otherPurchases: numbers.otherPurchases ?? 0,
      ...labels,
    }),
  };
}
