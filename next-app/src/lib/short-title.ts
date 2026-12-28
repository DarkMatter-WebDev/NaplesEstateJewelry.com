import type { Product } from '@/types/product';

/**
 * The small one-line title on a shop card (owner, 2026-12-28, "A + 1").
 *
 * Full titles run to about 77 characters and a phone card has room for about 28,
 * so the card shows `products.short_title` when the owner typed one in the item
 * editor, and otherwise a title worked out here from the full one. Nothing is
 * stored for the worked-out title, so it follows the full title when that changes.
 *
 * The metal, purity, weight, length and maker already have their own chip on the
 * card, which is why they are the first words to go.
 */
export const SHORT_TITLE_FIT = 28;
/** The editor box stops here: a longer one would be cut off on a phone card. */
export const SHORT_TITLE_MAX = 28;

type Locale = 'en' | 'es';

const collapse = (value: string) => value.replace(/\s+/g, ' ').replace(/^[\s,&/–—-]+|[\s,&/–—-]+$/g, '').trim();
const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const MEASURES = /(?<![\w-])(?:long\s+)?\d+(?:[.,]\d+)?\s*(?:mm|cm|ctw|ct|in|g)?\+?["”“']*(?![\w-])/gi;

// Metal words, as whole phrases ("18K Yellow & White Gold", "en Oro Amarillo 14K").
const METAL_EN = /\b(?:\d{1,2}K\s+)?(?:(?:yellow|white|rose|two-tone|tri-?color|bicolor)(?:\s*&\s*(?:yellow|white|rose))?\s+)?gold\b(?!-)(?:\s*&(?=\s))?|\b(?:sterling\s+|coin\s+)?silver\b(?!-)(?:\s+handle\b|\s*&(?=\s))?|\bplatinum\b|\b\d{1,2}K\b/gi;
const METAL_ES = /(?:\b(?:en|de)\s+)?\b(?:oro(?:\s+de\s+dos\s+tonos)?(?:\s+(?:amarillo|blanco|rosa|bicolor|tricolor))?(?:\s+y\s+(?:amarillo|blanco|rosa))?(?:\s+\d{1,2}K\s+y\s+diamantes(?:\s+naturales)?)?|plata(?:\s+(?:sterling|esterlina|moneda))?|platino)\b(?:\s+(?:de\s+)?\d{1,2}K\b)?|(?:\b(?:en|de)\s+)?\b\d{1,2}K\b/gi;

// Words a too-long title gives up first, in this order.
const DROP_EN = [
  /\b(?:mfg\.? co\.?)/gi, /\b(?:pair of|pair|set of \w+|semi-solid|solid|large|natural|single-strand|bezel-set|multi-gemstone)\b/gi,
  /\b(?:antique|vintage)\b/gi, /\b(?:italian|mexican|english|japanese|art nouveau|art deco|victorian|modernist)\b(?!-)/gi,
];
const DROP_ES = [
  /\bmfg\.? co\.?/gi, /\b(?:par de|semi-sólida|sólida|grande|natural(?:es)?|de una sola hilera|en hilo sencillo)(?!\p{L})/giu,
  /\b(?:antigu[oa]s?|vintage)\b/gi, /\b(?:italian[oa]s?|ingles(?:es)?|japonesas?|estilo|art nouveau|art deco|modernistas?|victorian[oa]s?)\b/gi,
];

const DANGLING_EN = /\s(?:and|of|for|with|the|&)$/i;
const DANGLING_ES = /\s(?:de|del|en|y|e|con|para|por|tipo|la|el|una?|dos|tres)$/i;

function trimDangling(value: string, pattern: RegExp): string {
  let next = collapse(value);
  while (pattern.test(next)) next = collapse(next.replace(pattern, ''));
  return next;
}

/** English names the piece last ("… Tennis Bracelet"), so words leave from the front. */
function dropFromFront(value: string): string {
  let words = value.split(' ');
  while (words.length > 2 && words.join(' ').length > SHORT_TITLE_FIT) {
    // "Mother & Child Heart Pendant" loses "Mother & Child" together, never half of it.
    const joined = /^(?:&|\/|and)$/i.test(words[1]) ? 3 : 1;
    if (words.length - joined < 1) break;
    words = words.slice(joined);
  }
  return words.join(' ');
}

/** Spanish names it first ("Pulsera de …"), so words leave from the end. */
function dropFromEnd(value: string): string {
  let next = value;
  while (next.length > SHORT_TITLE_FIT && next.includes(' ')) {
    next = trimDangling(next.slice(0, next.lastIndexOf(' ')), DANGLING_ES);
  }
  return next;
}

export function automaticShortTitle(fullTitle: string | null | undefined, locale: Locale, brand?: string | null): string {
  const full = collapse((fullTitle ?? '').replace(/["“”]/g, ' '));
  if (!full) return '';
  const es = locale === 'es';
  const dangling = es ? DANGLING_ES : DANGLING_EN;

  // Only the part that names the piece: before a dash, a comma or "with …".
  const beforeDash = full.split(/\s?[—–]\s|\s-\s/)[0];
  const beforeComma = beforeDash.split(/,\s/)[0];
  // "Ball, Tompkins & Black … Coffee Pot": that comma belongs to the maker's name.
  const clause = beforeComma.includes(' ') ? beforeComma : beforeDash;
  const lead = clause.split(es ? /\s(?:con|w\/)\s/i : /\s(?:with|w\/|by)\s/i)[0];
  const tidy = (value: string) => trimDangling(value, dangling);
  let short = tidy(lead.replace(es ? METAL_ES : METAL_EN, ' ').replace(MEASURES, ' '));
  // "Dije con Forma de Silla" says more than "Dije".
  if (es && !short.includes(' ')) short = tidy(clause.replace(METAL_ES, ' ').replace(MEASURES, ' '));
  if (!short) short = tidy(lead) || full;
  short = short.charAt(0).toUpperCase() + short.slice(1);

  for (const words of es ? DROP_ES : DROP_EN) {
    if (short.length <= SHORT_TITLE_FIT) return short;
    const next = tidy(short.replace(words, ' '));
    if (next) short = next;
  }
  // "Cabochon Earrings / Convertible Pendants": the first name is enough.
  if (short.length > SHORT_TITLE_FIT) short = tidy(short.split(' / ')[0]) || short;
  // The maker has its own tag on the photo.
  const maker = brand?.trim();
  if (maker && short.length > SHORT_TITLE_FIT) {
    const next = tidy(short.replace(new RegExp(`(?:\\b(?:de|por)\\s+)?${escapeRegExp(maker)}`, 'i'), ' '));
    if (next) short = next;
  }
  if (short.length > SHORT_TITLE_FIT) short = es ? dropFromEnd(short) : dropFromFront(short);
  return short;
}

/** What the box saves: null for an empty box or the automatic wording, so those keep following the title. */
export function normalizeShortTitle(
  value: string | null | undefined,
  fullTitle: string | null | undefined,
  locale: Locale,
  brand?: string | null,
): string | null {
  const typed = (value ?? '').replace(/\s+/g, ' ').trim().slice(0, SHORT_TITLE_MAX).trim();
  return !typed || typed === automaticShortTitle(fullTitle, locale, brand) ? null : typed;
}

export function shopCardShortTitle(
  product: Pick<Product, 'title' | 'title_es' | 'brand' | 'short_title' | 'short_title_es'>,
  locale: string,
): string {
  if (locale === 'es' && product.title_es) {
    return product.short_title_es?.trim() || automaticShortTitle(product.title_es, 'es', product.brand);
  }
  return product.short_title?.trim() || automaticShortTitle(product.title, 'en', product.brand);
}
