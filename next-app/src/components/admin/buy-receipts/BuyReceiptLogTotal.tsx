import ListTotal from '@/components/admin/ListTotal';
import type { BuyReceiptLogSummary } from '@/lib/buy-receipt-log';
import { formatCurrency } from '@/types/sales';

const count = (value: number, word: string) => `${value} ${word}${value === 1 ? '' : 's'}`;

/** "1 void and 2 drafts not counted", or nothing when every receipt counts. */
function leftOut({ voids, drafts }: BuyReceiptLogSummary): string {
  const parts = [voids > 0 ? `${voids} void` : null, drafts > 0 ? count(drafts, 'draft') : null].filter(Boolean);
  return parts.length > 0 ? ` · ${parts.join(' and ')} not counted` : '';
}

/**
 * "Total spent" under the Buy Receipts log (owner, 2026-12-22, mockup 1): every
 * receipt the filters match, on all pages, not only the rows on screen.
 */
export default function BuyReceiptLogTotal({ summary }: { summary: BuyReceiptLogSummary }) {
  const notes = [`${count(summary.counted, 'receipt')}${leftOut(summary)}`];
  if (summary.tradeCredit > 0) notes.push(`Includes ${formatCurrency(summary.tradeCredit)} in trade-in credit`);
  return <ListTotal title="Total spent" periodLabel={summary.periodLabel} amount={summary.spent} notes={notes} />;
}
