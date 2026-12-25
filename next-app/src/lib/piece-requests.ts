import {
  inferProductJewelryType,
  normalizeProductMetalType,
  type Product,
} from '@/types/product';

/**
 * "Tell me when one like this comes in" (owner, 2026-12-25): what a shopper on
 * a SOLD piece is waiting for, how it is worded, and which new pieces match.
 *
 * Pure rules only; the database and the email live in `piece-requests-server.ts`.
 * ⛔ Nothing here or there sends by itself: the owner presses "Email them".
 */

export type PieceRequestScope = 'close' | 'any';
export type PieceLanguage = 'en' | 'es';

/** What a request looks for. A null type means "any piece in this metal". */
export interface PieceWant {
  metal: string;
  type: string | null;
  /** Only on a close request, and never both: the maker wins over the link style. */
  brand: string | null;
  link: string | null;
}

export type PieceRequestProduct = Pick<
  Product,
  'title' | 'title_es' | 'chain_type' | 'tags' | 'tags_es' | 'jewelry_type' | 'category' | 'metal_type' | 'brand'
>;

const tidy = (value: string | null | undefined) => String(value ?? '').trim().replace(/\s+/g, ' ');
const same = (a: string | null | undefined, b: string | null | undefined) => tidy(a).toLowerCase() === tidy(b).toLowerCase();

/** "Cuban link", "Cuban Link" and "Cuban" are one style; "Other" is none. */
export function linkStyleKey(value: string | null | undefined): string | null {
  const key = tidy(value).toLowerCase().replace(/\s+(link|chain)$/, '');
  return key && key !== 'other' ? key : null;
}

function pieceFacts(product: PieceRequestProduct) {
  const type = inferProductJewelryType(product);
  return {
    metal: normalizeProductMetalType(product.metal_type, product.category),
    type: type === 'Other' ? null : type,
    brand: tidy(product.brand) || null,
    link: linkStyleKey(product.chain_type) ? tidy(product.chain_type) : null,
  };
}

/** What a request made from `product` looks for. `close` is null when nothing sets the piece apart. */
export function wantFromProduct(product: PieceRequestProduct): { any: PieceWant; close: PieceWant | null } {
  const { metal, type, brand, link } = pieceFacts(product);
  const any: PieceWant = { metal, type, brand: null, link: null };
  if (brand) return { any, close: { ...any, brand } };
  if (link) return { any, close: { ...any, link } };
  return { any, close: null };
}

export function pieceMatches(want: PieceWant, product: PieceRequestProduct): boolean {
  const piece = pieceFacts(product);
  if (!same(want.metal, piece.metal)) return false;
  if (want.type && !typeCovers(want.type, piece.type)) return false;
  if (want.brand && !same(want.brand, piece.brand)) return false;
  if (want.link && linkStyleKey(want.link) !== linkStyleKey(piece.link)) return false;
  return true;
}

/** "Any silver spoon" takes a berry spoon. ⛔ Spoon and fork only: a napkin ring is not a ring. */
function typeCovers(want: string, piece: string | null): boolean {
  if (!piece) return false;
  if (same(want, piece)) return true;
  const wide = want.toLowerCase();
  return (wide === 'spoon' || wide === 'fork') && piece.toLowerCase().endsWith(` ${wide}`);
}

/** One row per person and thing wanted: asking twice updates, never doubles. */
export function wantKey(want: PieceWant): string {
  return [want.metal, want.type, want.brand, linkStyleKey(want.link)].map((part) => tidy(part).toLowerCase()).join('|');
}

// Wording --------------------------------------------------------------------

/** Spanish: singular, plural, feminine? Typed-in types come from the catalog as of 2026-12-25. */
const SPANISH_TYPES: Record<string, [string, string, boolean]> = {
  necklace: ['collar', 'collares', false],
  bracelet: ['pulsera', 'pulseras', true],
  ring: ['anillo', 'anillos', false],
  pendant: ['dije', 'dijes', false],
  charm: ['charm', 'charms', false],
  earrings: ['aretes', 'aretes', false],
  brooch: ['broche', 'broches', false],
  cufflinks: ['gemelos', 'gemelos', false],
  watch: ['reloj', 'relojes', false],
  coin: ['moneda', 'monedas', true],
  bullion: ['lingote', 'lingotes', false],
  silverware: ['cubertería', 'cubertería', true],
  spoon: ['cuchara', 'cucharas', true],
  'berry spoon': ['cuchara para frutas', 'cucharas para frutas', true],
  'serving spoon': ['cuchara de servir', 'cucharas de servir', true],
  'salt spoon': ['cucharita para sal', 'cucharitas para sal', true],
  'souvenir spoon': ['cuchara de recuerdo', 'cucharas de recuerdo', true],
  ladle: ['cucharón', 'cucharones', false],
  fork: ['tenedor', 'tenedores', false],
  'serving fork': ['tenedor de servir', 'tenedores de servir', false],
  'fish fork': ['tenedor para pescado', 'tenedores para pescado', false],
  'cold meat fork': ['tenedor para carnes frías', 'tenedores para carnes frías', false],
  'olive fork': ['tenedor para aceitunas', 'tenedores para aceitunas', false],
  knife: ['cuchillo', 'cuchillos', false],
  'fish server': ['pala para pescado', 'palas para pescado', true],
  'serving set': ['juego de servir', 'juegos de servir', false],
  'sugar tongs': ['pinzas para azúcar', 'pinzas para azúcar', true],
  tray: ['bandeja', 'bandejas', true],
  coaster: ['posavasos', 'posavasos', false],
  mug: ['taza', 'tazas', true],
  creamer: ['jarrita para crema', 'jarritas para crema', true],
  'coffee pot': ['cafetera', 'cafeteras', true],
  'salt cellar': ['salero', 'saleros', false],
  'napkin ring': ['servilletero', 'servilleteros', false],
  'trinket box': ['cajita', 'cajitas', true],
};
const SPANISH_PIECE: [string, string, boolean] = ['pieza', 'piezas', true];
const SPANISH_METALS: Record<string, string> = {
  gold: 'de oro', silver: 'de plata', platinum: 'de platino', palladium: 'de paladio', 'mixed metal': 'de metal mixto',
};

/** Words that are already plural: one of them is still "earrings". */
const isPlural = (type: string) => /(earrings|cufflinks|tongs|shears)$/i.test(type);

function pluralEnglish(type: string): string {
  if (isPlural(type) || /^(bullion|silverware)$/i.test(type)) return type;
  if (/knife$/i.test(type)) return type.replace(/fe$/i, 'ves');
  if (/(ch|sh|s|x)$/i.test(type)) return `${type}es`;
  return `${type}s`;
}

const englishMetal = (metal: string) => (/^(non-metal|other)$/i.test(metal) ? '' : metal.toLowerCase().replace('mixed metal', 'mixed-metal'));
const words = (...parts: (string | null | undefined)[]) => parts.map(tidy).filter(Boolean).join(' ');
const spanish = (type: string | null) => (type ? SPANISH_TYPES[type.toLowerCase()] ?? [type.toLowerCase(), type.toLowerCase(), false] as [string, string, boolean] : SPANISH_PIECE);
const spanishMetal = (metal: string) => SPANISH_METALS[metal.toLowerCase()] ?? '';

/** Link styles read "Cuban link"; a one-word style that is a kind of piece ("Tennis", "Bead") stays as typed. */
const linkWords = (link: string | null) => (link ? tidy(link).replace(/\s+(link|chain)$/i, (end) => end.toLowerCase()) : null);

/** The words the Spanish listings use: "pulsera de oro tipo cubano". Any other style stays as typed, in brackets. */
const SPANISH_LINKS: Record<string, string> = {
  cuban: 'tipo cubano', figaro: 'tipo Fígaro', rope: 'tipo cuerda', box: 'tipo caja', byzantine: 'tipo bizantino',
  cable: 'tipo cable', rolo: 'tipo rolo', 'anchor / gucci': 'tipo ancla / Gucci', tennis: 'tipo tenis', snake: 'tipo serpiente',
};
const spanishLink = (link: string | null) => (link ? SPANISH_LINKS[linkStyleKey(link) ?? ''] ?? `(${linkWords(link)})` : null);

/** The choice and the admin's list: "Gold Cuban link bracelets", "Tiffany & Co. gold bracelets", "Any gold bracelet". */
export function wantLabel(want: PieceWant, language: PieceLanguage = 'en'): string {
  const close = Boolean(want.brand || want.link);
  if (language === 'es') {
    const [one, many] = spanish(want.type);
    const metal = spanishMetal(want.metal);
    if (!close) return isPlural(want.type ?? '') ? sentence(words('cualquier par de', one, metal)) : sentence(words('cualquier', one, metal));
    return sentence(want.brand ? words(many, metal, 'de', want.brand) : words(many, metal, spanishLink(want.link)));
  }
  const type = want.type?.toLowerCase() ?? 'piece';
  const metal = englishMetal(want.metal);
  if (!close) return sentence(words('any', metal, type));
  if (want.brand) return words(want.brand, metal, pluralEnglish(type));
  return sentence(words(metal, linkWords(want.link), pluralEnglish(type)));
}

/** The middle of a sentence: "when a gold bracelet comes in". Names what was asked for. */
export function wantPhrase(want: PieceWant, language: PieceLanguage = 'en'): string {
  return onePiece(want, language);
}

/** The email's subject and heading: "A gold bracelet just came in". Says what the NEW piece is. */
export function arrivalHeading(product: PieceRequestProduct, language: PieceLanguage = 'en'): string {
  const { metal, type } = pieceFacts(product);
  const piece = onePiece({ metal, type, brand: null, link: null }, language);
  if (language === 'es') return `${isPlural(type ?? '') ? 'Acaban de llegar' : 'Acaba de llegar'} ${piece}`;
  return `${sentence(piece)} just came in`;
}

/** The line above that heading (owner, 2026-12-25: "remind them that we are emailing since they asked us"). */
export const ARRIVAL_REMINDER = {
  en: 'You asked us to watch for this',
  es: 'Nos pidió estar atentos a esto',
} as const;

function onePiece(want: PieceWant, language: PieceLanguage): string {
  const plural = isPlural(want.type ?? '');
  if (language === 'es') {
    const [one, , feminine] = spanish(want.type);
    const article = plural ? (feminine ? 'unas' : 'unos') : feminine ? 'una' : 'un';
    const extra = want.brand ? `de ${want.brand}` : spanishLink(want.link);
    return words(article, one, spanishMetal(want.metal), extra);
  }
  const rest = words(want.brand, englishMetal(want.metal), linkWords(want.link), want.type?.toLowerCase() ?? 'piece');
  if (plural) return `a pair of ${rest}`;
  return `${/^[aeiou]/i.test(rest) ? 'an' : 'a'} ${rest}`;
}

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
