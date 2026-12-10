/**
 * eBay / Etsy sales on Admin → Orders (owner, 2026-11-16: "a simple record
 * letting me know it sold, when, and how much.. no need to record buyer data";
 * option B — mixed into the orders list with an eBay / Etsy chip).
 *
 * PURE and client-safe: turns `marketplace_sale_events` rows (one per order
 * line, written by the sales sweep — lib/marketplace-sales-sweep.ts) into one
 * record per marketplace order. These are NOT `orders` rows: no receipts, no
 * tax totals, no buyer. Tests: lib/__tests__/marketplace-sale-records.test.ts.
 */
export type MarketplaceChannel = 'ebay' | 'etsy';

export interface MarketplaceSaleEventRow {
  channel: string;
  external_order_id: string;
  external_line_id: string;
  product_id: string | null;
  quantity: number | null;
  sale_price: number | string | null;
  /** The site's own price when the sale was applied (supabase/marketplace-sale-site-price-2026-12.sql); absent on older rows. */
  site_price?: number | string | null;
  outcome: string | null;
  title?: string | null;
  sold_at?: string | null;
  marketplace_status?: string | null;
  /** In the Orders Recycle Bin (supabase/marketplace-sale-hide-2026-11.sql). */
  deleted_at?: string | null;
  /** "Delete Forever": never shown again; the row stays as the sweep's "already seen" marker. */
  purged_at?: string | null;
  created_at: string;
}

export interface MarketplaceSaleRecord {
  /** Stable key: channel + marketplace order id. */
  key: string;
  channel: MarketplaceChannel;
  externalOrderId: string;
  /** One title per order line ("Item" when the marketplace sent none). */
  items: string[];
  /** When the marketplace order was placed (falls back to when the site saw it). */
  soldAt: string;
  /** Sum of line prices × quantity, before shipping and fees; null when no line had a price. */
  total: number | null;
  /**
   * The same items at the SITE's own prices when the sale was applied (the
   * marketplace price above includes that marketplace's markup). Null when no
   * line recorded one — sales before 2026-12-09, and record-only fill-ins.
   */
  siteTotal: number | null;
  status: 'sold' | 'refunded' | 'cancelled';
}

export const MARKETPLACE_LABEL: Record<MarketplaceChannel, string> = { ebay: 'eBay', etsy: 'Etsy' };

/** The seller's own order page on the marketplace (the owner signs in there to see the buyer). */
export function marketplaceOrderUrl(channel: MarketplaceChannel, externalOrderId: string): string {
  const id = encodeURIComponent(externalOrderId);
  return channel === 'ebay'
    ? `https://www.ebay.com/mesh/ord/details?mode=SH&orderid=${id}`
    : `https://www.etsy.com/your/orders/sold?order_id=${id}`;
}

const NAMED_ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };

/** Etsy sends listing titles HTML-encoded ("&quot;Esmeralda&quot;"); React would show the codes literally. */
export function decodeTitleEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === '#') {
      const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : match;
    }
    return NAMED_ENTITIES[code.toLowerCase()] ?? match;
  });
}

function toMoney(value: number | string | null | undefined): number | null {
  if (value == null || value === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

/**
 * Group line rows into one record per marketplace order, newest first.
 * `productTitles` fills a title for rows written before the title column
 * existed. A row still 'pending' (a write that never finished) is skipped.
 */
export function buildMarketplaceSaleRecords(
  rows: readonly MarketplaceSaleEventRow[],
  productTitles: ReadonlyMap<string, string> = new Map(),
): MarketplaceSaleRecord[] {
  const byOrder = new Map<string, MarketplaceSaleRecord>();
  for (const row of rows) {
    if (row.channel !== 'ebay' && row.channel !== 'etsy') continue;
    if (row.outcome === 'pending') continue;
    const channel = row.channel as MarketplaceChannel;
    const key = `${channel}:${row.external_order_id}`;
    const quantity = Math.max(1, Math.floor(Number(row.quantity) || 1));
    const price = toMoney(row.sale_price);
    const sitePrice = toMoney(row.site_price);
    const title = decodeTitleEntities(row.title?.trim()
      || (row.product_id ? productTitles.get(row.product_id) : undefined)
      || 'Item');
    const soldAt = row.sold_at || row.created_at;
    const status = row.marketplace_status === 'refunded' || row.marketplace_status === 'cancelled' ? row.marketplace_status : 'sold';

    const existing = byOrder.get(key);
    if (!existing) {
      byOrder.set(key, {
        key,
        channel,
        externalOrderId: row.external_order_id,
        items: [quantity > 1 ? `${title} ×${quantity}` : title],
        soldAt,
        total: price != null ? Math.round(price * quantity * 100) / 100 : null,
        siteTotal: sitePrice != null ? Math.round(sitePrice * quantity * 100) / 100 : null,
        status,
      });
      continue;
    }
    existing.items.push(quantity > 1 ? `${title} ×${quantity}` : title);
    if (Date.parse(soldAt) < Date.parse(existing.soldAt)) existing.soldAt = soldAt;
    if (price != null) {
      existing.total = Math.round(((existing.total ?? 0) + price * quantity) * 100) / 100;
    }
    if (sitePrice != null) {
      existing.siteTotal = Math.round(((existing.siteTotal ?? 0) + sitePrice * quantity) * 100) / 100;
    }
    if (status !== 'sold') existing.status = status;
  }
  return Array.from(byOrder.values())
    .sort((a, b) => Date.parse(b.soldAt) - Date.parse(a.soldAt));
}

// ---------------------------------------------------------------------------
// Delete from the site (owner, 2026-11-18: "manually delete orders from eBay /
// Etsy ... so they just don't exist on the Naples Estate Jewelry site").
// ⛔ HIDE, never erase: the row is the sales sweep's only "already seen" mark
// (supabase/marketplace-sale-hide-2026-11.sql). Deleting never touches a
// product or the marketplace order.
// ---------------------------------------------------------------------------

/** Rows for the Orders list vs the Recycle Bin; "deleted forever" rows are in neither. */
export function splitMarketplaceRows<R extends MarketplaceSaleEventRow>(rows: readonly R[]): { active: R[]; trash: R[] } {
  const active: R[] = [];
  const trash: R[] = [];
  for (const row of rows) {
    if (row.purged_at) continue;
    (row.deleted_at ? trash : active).push(row);
  }
  return { active, trash };
}

export type MarketplaceHideAction = 'delete' | 'restore' | 'purge';
export const MARKETPLACE_HIDE_ACTIONS: readonly MarketplaceHideAction[] = ['delete', 'restore', 'purge'];
/** One request never changes more than this many marketplace orders. */
export const MAX_MARKETPLACE_HIDE_KEYS = 500;

/** `record.key` ("ebay:12-34567-89012") back to its parts; null for anything else. */
export function parseMarketplaceRecordKey(key: unknown): { channel: MarketplaceChannel; externalOrderId: string } | null {
  if (typeof key !== 'string') return null;
  const colon = key.indexOf(':');
  if (colon < 0) return null;
  const channel = key.slice(0, colon);
  const externalOrderId = key.slice(colon + 1).trim();
  if (channel !== 'ebay' && channel !== 'etsy') return null;
  if (!externalOrderId || externalOrderId.length > 100) return null;
  return { channel, externalOrderId };
}

/**
 * What one action writes, and which rows it may touch:
 * - delete  → into the Recycle Bin (only rows not already in it or gone);
 * - restore → back to the list (only Recycle Bin rows, never "deleted forever");
 * - purge   → "Delete Forever" (only Recycle Bin rows — the list's Delete comes first).
 */
export function marketplaceHidePlan(action: MarketplaceHideAction, nowIso: string): {
  patch: { deleted_at?: string | null; purged_at?: string };
  onlyInTrash: boolean;
} {
  if (action === 'delete') return { patch: { deleted_at: nowIso }, onlyInTrash: false };
  if (action === 'restore') return { patch: { deleted_at: null }, onlyInTrash: true };
  return { patch: { purged_at: nowIso }, onlyInTrash: true };
}

/** "eBay sale 12-345" / "3 eBay / Etsy sales" — for confirm boxes and messages. */
export function marketplaceSalesLabel(records: readonly Pick<MarketplaceSaleRecord, 'channel' | 'externalOrderId'>[]): string {
  if (records.length === 1) return `${MARKETPLACE_LABEL[records[0].channel]} sale ${records[0].externalOrderId}`;
  const channels = Array.from(new Set(records.map((r) => MARKETPLACE_LABEL[r.channel])));
  return `${records.length} ${channels.length === 1 ? channels[0] : 'eBay / Etsy'} sales`;
}

/** The Orders search box: order id, item titles, or the marketplace's name. */
export function marketplaceRecordMatches(record: MarketplaceSaleRecord, search: string): boolean {
  const term = search.trim().toLowerCase();
  if (!term) return true;
  return [record.externalOrderId, MARKETPLACE_LABEL[record.channel], ...record.items].join(' ').toLowerCase().includes(term);
}

export type OrdersListEntry<O> = { kind: 'order'; order: O; at: string } | { kind: 'marketplace'; record: MarketplaceSaleRecord; at: string };

/** Site orders and marketplace records in one list, newest first (site orders keep their own order among themselves). */
export function mergeOrdersAndMarketplace<O extends { created_at: string }>(
  orders: readonly O[],
  records: readonly MarketplaceSaleRecord[],
): OrdersListEntry<O>[] {
  const entries: OrdersListEntry<O>[] = [
    ...orders.map((order) => ({ kind: 'order' as const, order, at: order.created_at })),
    ...records.map((record) => ({ kind: 'marketplace' as const, record, at: record.soldAt })),
  ];
  return entries
    .map((entry, index) => ({ entry, index }))
    .sort((a, b) => (Date.parse(b.entry.at) - Date.parse(a.entry.at)) || (a.index - b.index))
    .map(({ entry }) => entry);
}
