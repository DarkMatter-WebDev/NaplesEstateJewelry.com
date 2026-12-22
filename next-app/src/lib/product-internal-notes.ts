// Internal notes + My cost on the item editor (owner, 2026-12-21 (8), mockup option B).
//
// Both live in private product columns that already existed: `internal_notes`
// and `cost_basis`. Neither column can be read by shoppers or signed-in
// customers (column grants, supabase/products-internal-columns-authenticated-2026-07.sql),
// and both are stripped from the eBay / Etsy / Instagram / Deepfield feeds.
// `cost_basis` also fills "Your cost" on the Offers page.
//
// The editor shows them only behind an "Internal notes — admin only" box. The
// box opens ticked when the item already has either one; unticking clears both
// when the item is saved (re-ticking before Save brings the text back).

type InternalFields = {
  internal_notes?: string | null;
  cost_basis?: number | null;
};

/** True when the item already carries a private note or a cost. */
export function hasInternalDetails(product: InternalFields | null | undefined): boolean {
  if (!product) return false;
  return Boolean(product.internal_notes?.trim()) || product.cost_basis != null;
}

/** "340", "$1,250.5" → 340 / 1250.5 (to the cent); blank or not a positive-or-zero number → null. */
export function parseCostInput(value: string): number | null {
  const cleaned = value.replace(/[$,\s]/g, '');
  if (!cleaned) return null;
  const numeric = Number(cleaned);
  if (!Number.isFinite(numeric) || numeric < 0) return null;
  return Math.round((numeric + Number.EPSILON) * 100) / 100;
}

/** What Save writes for the two private fields: as typed when the box is ticked, both cleared when it is not. */
export function resolveInternalFields(
  product: InternalFields,
  boxTicked: boolean,
): { internal_notes: string | null; cost_basis: number | null } {
  if (!boxTicked) return { internal_notes: null, cost_basis: null };
  return {
    internal_notes: product.internal_notes?.trim() ? product.internal_notes : null,
    cost_basis: product.cost_basis ?? null,
  };
}
