// Age group, color and gender for the Google Merchant Center feed (owner,
// 2026-12-23). Google asks for all three on jewelry, watches and cufflinks
// ("Missing age group / color / gender"), and only there: silver tableware,
// boxes, coins and bullion get none of them.
//
// Nothing is guessed. A color comes from the item's own metal appearance; an
// item without one sends no color rather than a wrong one.

export type GoogleFeedAttributes = {
  ageGroup: 'adult';
  gender: 'unisex' | 'male' | 'female';
  color: string | null;
};

type AttributeRow = {
  title: string;
  product_type?: string | null;
  jewelry_type?: string | null;
  metal_variant?: string | null;
  metal_type?: string | null;
};

/** The LAST word of the item type decides: "Signet Ring" and "Pocket Watch" count. */
const WORN_TYPES = new Set([
  'necklace', 'choker', 'chain', 'bracelet', 'bangle', 'anklet', 'ring', 'band',
  'pendant', 'locket', 'charm', 'earring', 'brooch', 'pin', 'cufflink', 'watch',
]);

/** Rings that are not worn. */
const NOT_WORN = /\b(napkin|key)\s*rings?$/;

/** Google separates several colors with "/", the main one first. */
const VARIANT_COLORS: Record<string, string> = {
  yellow_gold: 'Gold',
  white_gold: 'White Gold',
  rose_gold: 'Rose Gold',
  bicolor_gold: 'Gold/White Gold',
  tricolor_gold: 'Gold/White Gold/Rose Gold',
  silver: 'Silver',
  vermeil: 'Gold',
  platinum: 'Platinum',
};

function isWorn(row: AttributeRow): boolean {
  const type = (row.product_type || row.jewelry_type || '').trim().toLowerCase();
  if (!type || NOT_WORN.test(type)) return false;
  const last = type.split(/\s+/).pop() ?? '';
  // "Earrings" -> earring, "Watches" / "Brooches" -> watch / brooch.
  return [last, last.replace(/s$/, ''), last.replace(/es$/, '')].some((word) => WORN_TYPES.has(word));
}

function feedColor(row: AttributeRow): string | null {
  const variant = (row.metal_variant ?? '').trim().toLowerCase();
  const metal = VARIANT_COLORS[variant]
    ?? ((row.metal_type ?? '').trim().toLowerCase() === 'silver' ? 'Silver' : null);

  // A pearl strand is filed under its CLASP's metal ("Pearl Necklace With 14K
  // Yellow Gold Clasp"), but the piece a shopper sees is pearl.
  if (/\bpearls?\b.*\bclasp\b/i.test(row.title)) return metal ? `Pearl/${metal}` : 'Pearl';

  if (variant === 'bicolor_gold' && /\brose\b/i.test(row.title)) {
    return /\bwhite\b/i.test(row.title) ? 'White Gold/Rose Gold' : 'Gold/Rose Gold';
  }
  return metal;
}

function feedGender(title: string): GoogleFeedAttributes['gender'] {
  const women = /\b(women['’]?s|woman['’]?s|lady['’]?s|ladies['’]?)(?!\w)/i.test(title);
  const men = /\b(men|man|gentlemen|gentleman)['’]?s(?!\w)/i.test(title);
  // "Unisex" unless the title itself names one (and only one).
  if (men && !women) return 'male';
  if (women && !men) return 'female';
  return 'unisex';
}

/** The three attributes for one item, or null when it is not worn. */
export function googleFeedAttributes(row: AttributeRow): GoogleFeedAttributes | null {
  if (!isWorn(row)) return null;
  return { ageGroup: 'adult', gender: feedGender(row.title), color: feedColor(row) };
}
