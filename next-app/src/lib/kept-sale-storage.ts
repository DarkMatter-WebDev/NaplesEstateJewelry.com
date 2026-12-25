// The browser key of a kept In-store sale (lib/in-store-sale-keep.ts), on its
// own so the customer account's Sign Out can clear it without loading the sale code.
export const KEPT_SALE_KEY = 'nej-in-store-sale';

export function forgetKeptSale(): void {
  try {
    window.localStorage.removeItem(KEPT_SALE_KEY);
  } catch {
    // Nothing stored.
  }
}
