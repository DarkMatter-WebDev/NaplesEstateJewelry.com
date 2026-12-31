/** Saved with the order, shown in its Summary box (`loadOrderPageFacts`). */
export interface OrderPageFacts {
  /** Null = paid with no date saved; undefined = could not be read. */
  paidAt?: string | null;
  /** The day a wire landed, `2026-12-11`: it wins, as in Reports. */
  wireDay: string | null;
  discountCode: string | null;
  fromOffer: boolean;
  /** A Trade-in sale: the customer's own pieces, from the buy receipt. */
  tradeItems: { title: string; specs: string; amount: number }[];
  /** The invoice or payment link sent for this order. */
  invoice: { ways: string[]; expiresAt: string; sentCount: number; lastSentAt: string | null; message: string | null } | null;
}
