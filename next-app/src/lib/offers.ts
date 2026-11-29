import {
  calculateFlSalesTax,
  chargesFlSalesTax,
  formatCheckoutCurrency,
  round2,
} from '@/lib/checkout-pricing';
import {
  getCheckoutShippingFee,
  getCheckoutShippingOption,
  isCheckoutShippingMethod,
} from '@/lib/checkout-shipping';
import { formatLengthChip, formatWeight } from '@/lib/product-spec-chips';
import { formatProductPurityLabel } from '@/types/product';

/**
 * "Make an Offer" on the site shop — the pure rules (owner, 2026-10-15,
 * mockup v2). Shared by the buyer pages, the routes, the admin and the tests.
 *
 * The model is eBay's: the buyer's offer HOLDS the full amount (offer +
 * shipping + tax) through PayPal; the owner's Accept charges that hold at once,
 * so a buyer cannot back out of an accepted offer. Decline, 72 hours or the
 * item selling another way releases the hold. A counter releases the hold and
 * sends the buyer a private link to buy at the counter price for 72 hours.
 *
 * ⛔ No automatic accept, decline or floor price — every offer reaches the
 * owner and is their decision (same rule as eBay Best Offer, 2026-10-14).
 */

/** How long the owner has to answer — PayPal's full 3-day guaranteed hold. */
export const OFFER_WINDOW_HOURS = 72;
/**
 * How long a counter-offer's Buy-now link works when nothing else is chosen.
 * Since 2026-11-29 the owner picks it per counter (lib/link-hours.ts, 1–720
 * whole hours); this is the picker's starting choice and the default for an
 * older page that does not send one.
 */
export const COUNTER_WINDOW_HOURS = 72;
/**
 * Buyer counter-backs (owner, 2026-11-29: "allow them to counteroffer back,
 * like ebay's back and forth… dont let them counteroffer the same or lower than
 * previous offers"). A counter-back is a NEW offer with its own PayPal hold,
 * linked to the one it answers (parent_offer_id); its amount must be above the
 * buyer's last offer — with NO upper limit (2026-11-29 (2): "if they want to
 * offer more than my counter, let them"). At most this many per negotiation;
 * after that the counter page says "call or text us".
 */
export const OFFER_COUNTER_BACKS_MAX = 3;

/**
 * "Cancel Buy link" (owner, 2026-11-29): the link ends at once — status
 * 'counter_expired' with this mark in `notified_status`, so no new status (and
 * no SQL) is needed and "Reopen link" still works if the owner changes their
 * mind. The card then reads "Link cancelled".
 */
export const LINK_CANCELLED_MARK = 'counter_cancelled';

export function isCancelledLink(offer: { status: string; notified_status?: string | null }): boolean {
  return offer.status === 'counter_expired' && offer.notified_status === LINK_CANCELLED_MARK;
}
/** A pending offer whose PayPal window was never approved is closed after this. */
export const OFFER_ABANDON_AFTER_MINUTES = 180;
export const OFFER_MESSAGE_MAX = 500;
/** The owner's message to a buyer on a counter or a decline (both live in `counter_note`). */
export const OWNER_NOTE_MAX = 300;
/** @deprecated name kept for older imports — the same limit as OWNER_NOTE_MAX. */
export const COUNTER_NOTE_MAX = OWNER_NOTE_MAX;

const HOUR_MS = 60 * 60 * 1000;

/**
 * Two kinds of row share product_offers (supabase/availability-check-2026-11.sql):
 *  - `offer`: Make an Offer — a PayPal HOLD the owner accepts, counters or declines.
 *  - `availability`: Check Availability (owner, 2026-11-05) on an item another
 *    dealer holds — NO payment. The owner checks with the dealer, then either
 *    sends a private Buy link at today's price (the counter-offer link, status
 *    'countered') or a "this piece has sold" email (status 'declined').
 */
export type OfferKind = 'offer' | 'availability';

export function normalizeOfferKind(value: unknown): OfferKind {
  return value === 'availability' ? 'availability' : 'offer';
}

/** How long an availability Buy link holds the piece when nothing else is chosen (the picker's start, 2026-11-29). */
export const AVAILABILITY_LINK_HOURS = 48;

export function availabilityLinkExpiresAt(sentAt: Date, hours: number = AVAILABILITY_LINK_HOURS): Date {
  return new Date(sentAt.getTime() + hours * HOUR_MS);
}

/** The admin's words for an availability request's status (the offer words would mislead). */
export const AVAILABILITY_STATUS_LABELS: Partial<Record<OfferStatus, string>> = {
  open: 'Waiting for you',
  countered: 'Buy link sent',
  counter_bought: 'Bought',
  counter_expired: 'Link expired',
  counter_answered: 'Link replaced',
  declined: 'Not available',
  expired: 'Not answered in time',
  item_sold: 'Item sold',
};

export function offerStatusLabel(status: OfferStatus, kind: OfferKind = 'offer'): string {
  return (kind === 'availability' ? AVAILABILITY_STATUS_LABELS[status] : null) ?? OFFER_STATUS_LABELS[status];
}

/** The text to the owner's cell when someone asks (mockup 1). Plain words, one message. */
export function ownerAvailabilityTextBody(input: {
  title: string;
  inventoryNumber: string | null;
  listedPrice: number | null;
  customerName: string;
  adminUrl: string;
}): string {
  const item = input.inventoryNumber ? `${input.title} (#${input.inventoryNumber})` : input.title;
  const listed = input.listedPrice ? `, listed ${formatCheckoutCurrency(input.listedPrice)}` : '';
  return `NEJ availability check: ${item}${listed}. ${input.customerName}. Answer: ${input.adminUrl}`;
}

export const OFFER_STATUSES = [
  'pending',
  'open',
  'accepted',
  'declined',
  'expired',
  'countered',
  'counter_bought',
  'counter_expired',
  // The buyer answered the counter with a counter-back (2026-11-29); the link stopped.
  'counter_answered',
  'item_sold',
  'failed',
  'abandoned',
] as const;
export type OfferStatus = (typeof OFFER_STATUSES)[number];

export function isOfferStatus(value: unknown): value is OfferStatus {
  return typeof value === 'string' && (OFFER_STATUSES as readonly string[]).includes(value);
}

/** The admin's words for each status (Offers page). */
export const OFFER_STATUS_LABELS: Record<OfferStatus, string> = {
  pending: 'Waiting for PayPal',
  open: 'Open',
  accepted: 'Accepted',
  declined: 'Declined',
  expired: 'Expired',
  countered: 'Countered',
  counter_bought: 'Bought at counter',
  counter_expired: 'Counter expired',
  counter_answered: 'They countered back',
  item_sold: 'Item sold',
  failed: 'Payment failed',
  abandoned: 'Not completed',
};

/** The filter chips on Admin → Offers, and which statuses each shows. */
export const OFFER_FILTERS = ['open', 'countered', 'accepted', 'declined', 'expired', 'all'] as const;
export type OfferFilter = (typeof OFFER_FILTERS)[number];

export const OFFER_FILTER_LABELS: Record<OfferFilter, string> = {
  open: 'Open',
  countered: 'Countered',
  accepted: 'Accepted',
  declined: 'Declined',
  expired: 'Expired',
  all: 'All',
};

export function statusesForFilter(filter: OfferFilter): OfferStatus[] {
  switch (filter) {
    case 'open':
      return ['open'];
    case 'countered':
      return ['countered'];
    case 'accepted':
      return ['accepted', 'counter_bought'];
    case 'declined':
      return ['declined'];
    case 'expired':
      return ['expired', 'counter_expired', 'item_sold', 'failed'];
    case 'all':
      // A pending row never had money held and an abandoned one never will.
      return OFFER_STATUSES.filter((status) => status !== 'pending' && status !== 'abandoned');
  }
}

/**
 * The PayPal reference (reference_id / custom_id) on an offer's PayPal order.
 *
 * ⛔ Never the bare offer id. The PayPal webhook reads a uuid-shaped custom_id
 * as an ORDER id (`app/api/paypal/webhook/route.ts` → `uuidLike`); a bare offer
 * uuid there would send the capture event looking for an order that does not
 * exist. With the prefix it falls back to the PayPal order id, which the
 * accepted offer's order carries.
 */
export function offerPayPalReference(offerId: string): string {
  return `offer-${offerId}`;
}

/** "1,100", "$1,100.50", 1100 → 1100 / 1100.5. Null when not a positive amount. */
export function parseOfferAmount(input: unknown): number | null {
  if (typeof input === 'number') {
    return Number.isFinite(input) && input > 0 ? round2(input) : null;
  }
  if (typeof input !== 'string') return null;
  const cleaned = input.replace(/[$,\s]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) && value > 0 ? round2(value) : null;
}

export type OfferAmountProblem = 'missing' | 'too_low' | 'not_below_price';

/**
 * The only checks on an amount: it is a real amount, at least $1, and below the
 * item's current price (at or above it, the buyer should simply buy it). No
 * floor — the owner's ruling.
 */
export function offerAmountProblem(amount: number | null, listedPrice: number | null): OfferAmountProblem | null {
  if (amount == null) return 'missing';
  if (amount < 1) return 'too_low';
  if (listedPrice != null && listedPrice > 0 && amount >= listedPrice) return 'not_below_price';
  return null;
}

export function offerAmountMessage(problem: OfferAmountProblem, listedPrice: number | null, isEs: boolean): string {
  const price = listedPrice != null ? formatCheckoutCurrency(listedPrice) : null;
  switch (problem) {
    case 'missing':
      return isEs ? 'Escriba el monto de su oferta.' : 'Enter the amount of your offer.';
    case 'too_low':
      return isEs ? 'La oferta debe ser de al menos $1.00.' : 'An offer must be at least $1.00.';
    case 'not_below_price':
      return isEs
        ? `Su oferta debe ser menor que ${price}. A ese precio, simplemente agréguelo a su carrito.`
        : `Your offer must be below ${price}. At that price, just add it to your cart.`;
  }
}

/**
 * A declined card on the offer's hold box (2026-10-29): nothing charged AND
 * nothing held, try again. Shown for our server's `card_declined` and for a
 * card PayPal refused before our server saw it.
 */
export function offerDeclinedMessage(isEs: boolean): string {
  return isEs
    ? 'Su tarjeta fue rechazada. NO se le cobró ni se retuvo nada. Pruebe con otra tarjeta o con PayPal arriba, o llámenos al (239) 404-8505.'
    : 'Your card was declined. You were NOT charged and nothing is held. Try another card or PayPal above, or call (239) 404-8505.';
}

export type OfferTotals = {
  subtotal: number;
  shippingFee: number;
  tax: number;
  total: number;
};

/**
 * What an offer holds (and charges if accepted): the offer as the merchandise
 * subtotal, the checkout's own shipping tier for that subtotal, and Florida tax
 * on merchandise + shipping when it applies. The SAME arithmetic as
 * `buildOrderDraft` (lib/checkout-pricing.ts) with the price replaced by the
 * offer, so the hold and the order written on Accept agree to the cent.
 * Null when the shipping method is unknown or not offered at this subtotal.
 */
export function computeOfferTotals(
  amount: number,
  shippingMethod: string,
  shippingState: string | null | undefined,
): OfferTotals | null {
  if (!(amount > 0) || !isCheckoutShippingMethod(shippingMethod)) return null;
  const subtotal = round2(amount);
  const shippingFee = getCheckoutShippingFee(shippingMethod, subtotal);
  if (shippingFee === null) return null;
  const tax = chargesFlSalesTax(shippingMethod, shippingState) ? calculateFlSalesTax(subtotal, shippingFee) : 0;
  return { subtotal, shippingFee, tax, total: round2(subtotal + shippingFee + tax) };
}

export function offerExpiresAt(authorizedAt: Date): Date {
  return new Date(authorizedAt.getTime() + OFFER_WINDOW_HOURS * HOUR_MS);
}

export function counterExpiresAt(sentAt: Date, hours: number = COUNTER_WINDOW_HOURS): Date {
  return new Date(sentAt.getTime() + hours * HOUR_MS);
}

/** Whole hours left, rounded down, never negative (the Offers page clock). */
export function hoursLeft(expiresAt: string | Date | null | undefined, now: Date = new Date()): number {
  if (!expiresAt) return 0;
  const end = typeof expiresAt === 'string' ? Date.parse(expiresAt) : expiresAt.getTime();
  if (!Number.isFinite(end)) return 0;
  return Math.max(0, Math.floor((end - now.getTime()) / HOUR_MS));
}

function isPast(value: string | null | undefined, now: Date): boolean {
  if (!value) return true;
  const time = Date.parse(value);
  return !Number.isFinite(time) || time <= now.getTime();
}

/** An offer the owner can still accept, counter or decline. */
export function isOfferLive(offer: { status: string; expires_at: string | null }, now: Date = new Date()): boolean {
  return offer.status === 'open' && !isPast(offer.expires_at, now);
}

/** A counter whose Buy-now link still works. */
export function isCounterLive(
  offer: { status: string; counter_expires_at: string | null },
  now: Date = new Date(),
): boolean {
  return offer.status === 'countered' && !isPast(offer.counter_expires_at, now);
}

export type CounterAmountProblem = 'missing' | 'not_above_offer' | 'not_below_price' | 'not_below_last_counter';

/**
 * A counter sits strictly between the buyer's offer and today's price — and,
 * on a counter-back (2026-11-29), below the owner's own last counter, so the
 * price only ever comes down to meet them. When the counter-back already
 * reached or passed that last counter (allowed since 2026-11-29 (2)), there is
 * nothing to come down from: only today's price caps the next counter (the
 * owner would normally just Accept).
 */
export function counterAmountProblem(
  counter: number | null,
  offerAmount: number,
  listedPrice: number | null,
  lastCounter: number | null = null,
): CounterAmountProblem | null {
  if (counter == null) return 'missing';
  if (counter <= offerAmount) return 'not_above_offer';
  if (lastCounter != null && lastCounter > offerAmount && counter >= lastCounter) return 'not_below_last_counter';
  if (listedPrice != null && listedPrice > 0 && counter >= listedPrice) return 'not_below_price';
  return null;
}

export function counterAmountMessage(
  problem: CounterAmountProblem,
  offerAmount: number,
  listedPrice: number | null,
  lastCounter: number | null = null,
): string {
  switch (problem) {
    case 'missing':
      return 'Enter the counter-offer amount.';
    case 'not_above_offer':
      return `The counter must be above their offer of ${formatCheckoutCurrency(offerAmount)}.`;
    case 'not_below_last_counter':
      return `The counter must be below your last counter of ${formatCheckoutCurrency(lastCounter ?? 0)}.`;
    case 'not_below_price':
      return `The counter must be below today's price of ${formatCheckoutCurrency(listedPrice ?? 0)}.`;
  }
}

/**
 * The highest price the owner's next counter may be: below today's price, and
 * below their last counter while the buyer's offer is still under it.
 */
export function counterCeiling(listedPrice: number | null, lastCounter: number | null, offerAmount: number = 0): number | null {
  const caps = [listedPrice, lastCounter != null && lastCounter > offerAmount ? lastCounter : null]
    .filter((value): value is number => value != null && value > 0);
  return caps.length ? Math.min(...caps) : null;
}

export type CounterBackProblem = 'missing' | 'not_above_last';

/**
 * A buyer's counter-back (2026-11-29): more than every offer they already made
 * (the last one is the highest — each had to beat the one before). No upper
 * limit (owner, 2026-11-29 (2): "dont limit their counteroffer to be less than
 * my counter... if they want to offer more than my counter, let them").
 */
export function counterBackProblem(amount: number | null, lastBuyerOffer: number): CounterBackProblem | null {
  if (amount == null) return 'missing';
  if (amount <= lastBuyerOffer) return 'not_above_last';
  return null;
}

export function counterBackMessage(problem: CounterBackProblem, lastBuyerOffer: number, isEs: boolean): string {
  const last = formatCheckoutCurrency(lastBuyerOffer);
  switch (problem) {
    case 'missing':
      return isEs ? 'Escriba el monto de su contraoferta.' : 'Enter the amount of your counter-offer.';
    case 'not_above_last':
      return isEs
        ? `Su contraoferta tiene que ser mayor que su última oferta de ${last}.`
        : `Your counter-offer has to be more than your last offer of ${last}.`;
  }
}

/** Counter-backs the buyer still has, from the round of the offer the owner countered (1 = first offer). */
export function counterBacksLeft(round: number): number {
  return Math.max(0, OFFER_COUNTER_BACKS_MAX - (Math.max(1, round) - 1));
}

/** One step of a negotiation, oldest first: "Mary $1,200 → You $1,450 → Mary $1,325". */
export type OfferThreadStep = { who: 'buyer' | 'owner'; amount: number };

/** An earlier offer in a negotiation, as the thread read returns it. */
export type OfferThreadLink = { id: string; parentId: string | null; amount: number; counterAmount: number | null; round: number };

/**
 * The back-and-forth for the admin card: each earlier offer and the owner's
 * counter to it, then this offer (and this offer's counter, once sent). Null
 * for a first offer — the card then looks exactly as before.
 */
export function offerThreadSteps(
  ancestors: readonly OfferThreadLink[],
  current: { amount: number; counter_amount: number | null; status: string },
): OfferThreadStep[] | null {
  if (ancestors.length === 0) return null;
  const steps: OfferThreadStep[] = [];
  for (const link of ancestors) {
    steps.push({ who: 'buyer', amount: link.amount });
    if (link.counterAmount != null) steps.push({ who: 'owner', amount: link.counterAmount });
  }
  steps.push({ who: 'buyer', amount: current.amount });
  const countered = ['countered', 'counter_expired', 'counter_answered', 'counter_bought'].includes(current.status);
  if (countered && current.counter_amount != null) steps.push({ who: 'owner', amount: current.counter_amount });
  return steps;
}

/** 1100 of 1240 → 89. Null when there is no listed price to compare with. */
export function percentOfListed(amount: number, listedPrice: number | null): number | null {
  if (listedPrice == null || !(listedPrice > 0)) return null;
  return Math.round((amount / listedPrice) * 100);
}

/**
 * Whether the admin's words to the AI listing assistant are about offers at all.
 * The assistant may tick or untick "Accept offers" ONLY when the admin says so
 * (owner, 2026-10-15) — this is the deterministic guard behind the prompt rule:
 * without one of these words in what the admin said, the AI's value is dropped.
 */
export function mentionsOffers(text: string | null | undefined): boolean {
  if (!text) return false;
  return /\b(?:offers?|best offer|make offer|ofertas?)\b/i.test(text);
}

/**
 * Which buyer email a status sends. Null = none: accepted ones get the normal
 * PAID receipt; a failed charge is the owner's phone call ("not accepted" would
 * be untrue); an expired counter was dated in its own email.
 */
export type OfferBuyerEmail = 'received' | 'declined' | 'expired' | 'item_sold' | 'countered';

export function buyerEmailForStatus(status: OfferStatus): OfferBuyerEmail | null {
  switch (status) {
    case 'open':
      return 'received';
    case 'declined':
      return 'declined';
    case 'expired':
      return 'expired';
    case 'item_sold':
      return 'item_sold';
    case 'countered':
      return 'countered';
    default:
      return null;
  }
}

const EASTERN = 'America/New_York';

/** "Sun Oct 18, 3:12 PM" (Eastern) — the deadline line in emails, texts and the admin. */
export function formatOfferDeadline(value: string | Date | null | undefined, isEs = false): string {
  if (!value) return '';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (!Number.isFinite(date.getTime())) return '';
  const parts = new Intl.DateTimeFormat(isEs ? 'es-US' : 'en-US', {
    timeZone: EASTERN,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '';
  const dayPeriod = part('dayPeriod').toUpperCase().replace(/\./g, '').replace(/\s+/g, '');
  return `${part('weekday').replace('.', '')} ${part('month').replace('.', '')} ${part('day')}, ${part('hour')}:${part('minute')} ${dayPeriod}`.trim();
}

export function shippingMethodLabel(method: string, isEs = false): string {
  const option = getCheckoutShippingOption(method);
  if (!option) return method;
  return isEs ? option.labelEs : option.labelEn;
}

/**
 * The text to the owner's cell when an offer arrives (owner's answer 5 on
 * 10-15: email + text). Plain words, one message.
 */
export function ownerOfferTextBody(input: {
  amount: number;
  title: string;
  inventoryNumber: string | null;
  listedPrice: number | null;
  customerName: string;
  shippingMethod: string;
  expiresAt: string | Date | null;
  adminUrl: string;
  /** A counter-back (2026-11-29): the owner's counter it answers. */
  yourCounter?: number | null;
}): string {
  const item = input.inventoryNumber ? `${input.title} (#${input.inventoryNumber})` : input.title;
  const listed = input.listedPrice ? `, listed ${formatCheckoutCurrency(input.listedPrice)}` : '';
  const delivery = input.shippingMethod === 'local-pickup' ? 'pickup' : 'shipping';
  const head = input.yourCounter != null
    ? `NEJ counter-back: ${formatCheckoutCurrency(input.amount)} on ${item} (your counter ${formatCheckoutCurrency(input.yourCounter)})`
    : `NEJ offer: ${formatCheckoutCurrency(input.amount)} on ${item}${listed}`;
  return `${head}. ${input.customerName}, ${delivery}. Answer by ${formatOfferDeadline(input.expiresAt)}: ${input.adminUrl}`;
}

/**
 * Deleting an old offer (owner mockup v4, 2026-10-15) — the ONE rule, used by
 * the page (which buttons show) and the server (which rows really go).
 *  - Open: never — PayPal is holding the buyer's money; Decline releases it.
 *  - Countered with a live link: never — the buyer's Buy-now link would die
 *    with no word to them. Once the 72 hours pass it can go.
 *  - A hold still held or whose release PayPal refused (`release_failed`, the
 *    sweep is retrying): not yet — the row is how the retry finds it.
 *  - Everything else (accepted, bought at counter, declined, expired, counter
 *    expired, item sold, payment failed, abandoned): yes. An accepted offer's
 *    order stays under Orders (`orders.offer_id` goes to null).
 * Null = deletable; otherwise the reason, in the owner's words.
 */
export function offerDeleteBlock(
  offer: { status: string; hold_status?: string | null; counter_expires_at?: string | null; kind?: string | null },
  now: Date = new Date(),
): string | null {
  const availability = offer.kind === 'availability';
  if (offer.status === 'open' || offer.status === 'pending') {
    return availability
      ? "Answer this request first — Not available closes it, then it can be deleted."
      : "Open offers can't be deleted — PayPal is holding the buyer's money. Decline releases it.";
  }
  if (offer.status === 'countered' && isCounterLive({ status: offer.status, counter_expires_at: offer.counter_expires_at ?? null }, now)) {
    return availability
      ? 'This Buy link is still live. It can be deleted once it runs out.'
      : "This counter's Buy-now link is still live. It can be deleted once it runs out.";
  }
  if (offer.hold_status === 'held' || offer.hold_status === 'release_failed') {
    return 'PayPal has not released this hold yet — it can be deleted once the release goes through.';
  }
  return null;
}

/** At most this many offers per delete. */
export const OFFER_DELETE_MAX = 500;

/** At most this many items per "Set all accept offers / no offers" run. */
export const BULK_ACCEPTS_OFFERS_MAX = 1000;

/**
 * The body of the bulk "Set all accept offers" / "Set all no offers" action
 * (Products → select → Actions, owner 2026-10-15): unique, non-empty product
 * ids and an explicit on/off.
 */
export function parseBulkAcceptsOffers(body: unknown): { productIds: string[]; enabled: boolean } | { error: string } {
  const input = body && typeof body === 'object' ? body as Record<string, unknown> : {};
  if (typeof input.enabled !== 'boolean') return { error: 'Say whether offers go on or off.' };
  const raw = Array.isArray(input.productIds) ? input.productIds : [];
  const productIds = Array.from(new Set(raw.filter((id): id is string => typeof id === 'string' && id.trim() !== '').map((id) => id.trim())));
  if (productIds.length === 0) return { error: 'Select at least one item.' };
  if (productIds.length > BULK_ACCEPTS_OFFERS_MAX) return { error: `Select at most ${BULK_ACCEPTS_OFFERS_MAX} items at a time.` };
  return { productIds, enabled: input.enabled };
}

/** The one line the Products page shows after the bulk action. */
export function bulkAcceptsOffersMessage(enabled: boolean, updated: number, openOffersLeft: number): string {
  const items = `${updated} ${updated === 1 ? 'item' : 'items'}`;
  if (enabled) return `Accept offers is on for ${items} — each shows Make an Offer on its page.`;
  const open = openOffersLeft > 0
    ? ` ${openOffersLeft} open ${openOffersLeft === 1 ? 'offer stays' : 'offers stay'} open until you answer ${openOffersLeft === 1 ? 'it' : 'them'} in Offers.`
    : '';
  return `Accept offers is off for ${items} — no Make an Offer button.${open}`;
}

/**
 * The buyer's name for the admin card: a word typed all in lower case gets a
 * capital first letter ("christopher surette" → "Christopher Surette"); a word
 * with any capital ("McDonald", "DeLuca") is left exactly as typed. Display
 * only — emails and orders keep what the buyer typed (owner, 2026-10-15).
 */
export function displayBuyerName(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((word) => (word === word.toLowerCase() ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(' ');
}

/** Bounded, single-spaced free text (the buyer's message, the owner's counter note). */
export function cleanOfferText(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value.replace(/\u0000/g, '').replace(/\s+/g, ' ').trim();
  return cleaned ? cleaned.slice(0, max) : null;
}

// ---------------------------------------------------------------------------
// Item details on the admin offer card (owner mockup 1, 2026-10-18): a small
// "Item details" button opens the item's specs, today's numbers and its
// description inside the card, so an offer can be judged without leaving it.
// ---------------------------------------------------------------------------

/** What the admin offers read sends per item for the "Item details" dropdown. */
export type OfferItemDetails = {
  category: 'Gold' | 'Silver' | string;
  purity: number | null;
  grams: number | null;
  /** Wearable length / ring size as the product page shows it (`7.75 in`, `Size: 7`). */
  length: string | null;
  /** Width as the product page shows it (`16.6 mm`), only for chains and bracelets. */
  width: string | null;
  /** "Bracelet", or "Bracelet · Charm" with the link / chain style. */
  type: string | null;
  year: number | null;
  description: string | null;
  /** Today's melt value; null without weight + purity, or while the spot feed is down. */
  melt: number | null;
  /** The spot price the melt was worked out from (per troy ounce), when it was. */
  spotPerOz: number | null;
  /** The owner's cost (products.cost_basis) — admin only. */
  cost: number | null;
  /** The ×N multiplier for a spot-priced item; null when priced by hand. */
  multiplier: number | null;
  /** The public product page, opened in a new tab. */
  productPath: string;
};

export type OfferItemChip = { label: string; tone: 'purity' | 'neutral' | 'measure' };

/** The spec chips, in the shop's order: purity · weight · length · width · type · year. */
export function offerItemChips(details: OfferItemDetails): OfferItemChip[] {
  const chips: OfferItemChip[] = [];
  // The shop's own chip formatters (lib/product-spec-chips.ts), so a chip here
  // reads exactly like the same item's chip on the shop card.
  const purity = formatProductPurityLabel(details.purity);
  if (purity) chips.push({ label: purity, tone: 'purity' });
  if (details.grams != null && details.grams > 0) chips.push({ label: formatWeight(details.grams), tone: 'neutral' });
  const length = formatLengthChip(details.length, false);
  if (length) chips.push({ label: length, tone: 'measure' });
  if (details.width) chips.push({ label: `${details.width.trim()} wide`, tone: 'measure' });
  if (details.type) chips.push({ label: details.type, tone: 'neutral' });
  if (details.year != null && details.year > 0) chips.push({ label: `ca. ${details.year}`, tone: 'neutral' });
  return chips;
}

/** "1.68" — the offer as a multiple of melt, two decimals, trailing zero dropped. */
export function formatMeltMultiple(amount: number, melt: number | null): string | null {
  if (melt == null || !(melt > 0) || !(amount > 0)) return null;
  return String(Number((amount / melt).toFixed(2)));
}

/**
 * The line under the three numbers: "This offer is 1.68× melt and $2,600 over
 * your cost." Either half drops out when its number is missing; null when both
 * are. Under cost reads "under your cost" (the card colours it red).
 */
export function offerValueLine(amount: number, melt: number | null, cost: number | null): {
  multiple: string | null;
  costDelta: number | null;
} | null {
  const multiple = formatMeltMultiple(amount, melt);
  const costDelta = cost != null && cost > 0 ? Math.round(amount - cost) : null;
  if (multiple == null && costDelta == null) return null;
  return { multiple, costDelta };
}

/** Whole dollars for the three number boxes ("$2,675"). */
export function formatWholeDollars(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Math.round(value));
}

/** Long descriptions start clamped with "Show all"; short ones show whole. */
export const OFFER_DESCRIPTION_CLAMP_CHARS = 220;
