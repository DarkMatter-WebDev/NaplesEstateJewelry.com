import { trackingUrl } from '@/lib/order-lookup';
import {
  carrierStamp, easternDayKey, easyPostCarrier, formatScanPlace, formatTrackingNumber, sameTrackingNumber, scanInstant, scanLocalParts,
  type OrderTrackingRow,
} from '@/lib/shipment-tracking';
import type { Order } from '@/types/sales';

/**
 * What a customer sees under My Account → Orders (owner, 2026-12-27, orders
 * mockup 1). Pure half; the reads are in `account-orders-server.ts`.
 */

/** Payments that really happened (or are held). Anything else is an unfinished checkout and is not listed. */
export const LISTED_PAYMENT_STATUSES = ['paid', 'partially_refunded', 'refunded', 'authorized', 'voided'] as const;

export type OrderTone = 'active' | 'done' | 'closed';
export type OrderStep = { label: string; date: string | null; done: boolean };
export type OrderProgress = {
  tone: OrderTone;
  /** "On its way" */
  label: string;
  /** The list line: "On its way · USPS", "Delivered Nov 9". */
  line: string;
  /** Empty when steps make no sense (cancelled, refunded, under review). */
  steps: OrderStep[];
  /** "Fort Myers, FL" — the latest scan, while it travels. */
  place: string | null;
  carrier: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
};

export type AccountOrder = Pick<Order,
  'id' | 'order_number' | 'customer_name' | 'customer_email' | 'customer_phone' | 'subtotal' | 'tax' | 'shipping_fee' | 'discount' | 'total'
  | 'payment_status' | 'shipping_method' | 'shipping_address' | 'billing_address' | 'customer_notes' | 'refund_amount' | 'created_at' | 'order_items'
> & { invoice_number: string | null; progress: OrderProgress };

type ProgressOrder = Pick<Order, 'payment_status' | 'order_status' | 'fulfillment_status' | 'shipping_method' | 'shipping_carrier' | 'tracking_number' | 'created_at'>;
export type TrackingScan = Pick<OrderTrackingRow,
  'tracking_number' | 'carrier' | 'status' | 'last_event_at' | 'last_event_city' | 'last_event_state' | 'delivered_at' | 'created_at'>;

const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
};

/** "Dec 22" / "22 dic", with the year when asked. No Intl, so server and browser always agree. */
export function shortDay(dayKey: string | null | undefined, isEs: boolean, withYear = false): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dayKey ?? '');
  if (!match) return null;
  const month = MONTHS[isEs ? 'es' : 'en'][Number(match[2]) - 1];
  const day = Number(match[3]);
  if (isEs) return `${day} ${month}${withYear ? ` ${match[1]}` : ''}`;
  return `${month} ${day}${withYear ? `, ${match[1]}` : ''}`;
}

/** The day an order was placed, in the shop's own time zone. */
export function orderDay(createdAt: string, isEs: boolean, withYear = false): string | null {
  const ms = Date.parse(createdAt);
  return Number.isNaN(ms) ? null : shortDay(easternDayKey(ms), isEs, withYear);
}

export function orderProgress(order: ProgressOrder, scan: TrackingScan | null, isEs: boolean): OrderProgress {
  const say = (en: string, es: string) => (isEs ? es : en);
  const carrier = order.shipping_carrier?.trim() || null;
  const number = order.tracking_number?.trim() || null;
  const base = { place: null, carrier: null, trackingNumber: null, trackingUrl: null };
  const plain = (tone: OrderTone, label: string): OrderProgress => ({ ...base, tone, label, line: label, steps: [] });

  if (order.payment_status === 'refunded' || order.order_status === 'refunded') return plain('closed', say('Refunded', 'Reembolsado'));
  if (order.payment_status === 'voided') return plain('closed', say('Cancelled, not charged', 'Cancelado, sin cobro'));
  if (order.order_status === 'cancelled' || order.fulfillment_status === 'cancelled') return plain('closed', say('Cancelled', 'Cancelado'));
  if (order.payment_status === 'authorized') return plain('active', say('Payment in review', 'Pago en revisión'));

  const steps = (labels: Array<[string, string | null]>, done: number): OrderStep[] =>
    labels.map(([label, date], index) => ({ label, date: index < done ? date : null, done: index < done }));
  const placed: [string, string | null] = [say('Order placed', 'Pedido hecho'), orderDay(order.created_at, isEs)];
  const preparing = say('Preparing your order', 'Preparando su pedido');
  const onItsWay = say('On its way', 'En camino');
  const deliveredWord = say('Delivered', 'Entregado');
  const pickedUp = order.fulfillment_status === 'picked_up';
  const sent = order.fulfillment_status === 'shipped';

  if (order.shipping_method === 'pickup') {
    const label = pickedUp ? say('Picked up at our store', 'Recogido en la tienda') : preparing;
    return {
      ...base, tone: pickedUp ? 'done' : 'active', label, line: label,
      steps: steps([placed, [say('Preparing', 'En preparación'), null], [say('Picked up', 'Recogido'), null]], pickedUp ? 3 : 1),
    };
  }
  if (order.shipping_method === 'local_delivery') {
    const label = pickedUp ? deliveredWord : sent ? onItsWay : preparing;
    return {
      ...base, tone: pickedUp ? 'done' : 'active', label, line: label,
      steps: steps([placed, [onItsWay, null], [deliveredWord, null]], pickedUp ? 3 : sent ? 2 : 1),
    };
  }

  if (!sent) {
    // A shipping order handed over in the store instead.
    const label = pickedUp ? say('Picked up at our store', 'Recogido en la tienda') : preparing;
    return {
      ...base, tone: pickedUp ? 'done' : 'active', label, line: label,
      steps: pickedUp ? [] : steps([placed, [say('Shipped', 'Enviado'), null], [onItsWay, null], [deliveredWord, null]], 1),
    };
  }

  // A scan row for an older tracking number says nothing about this package.
  const live = scan && sameTrackingNumber(scan.tracking_number, number) ? scan : null;
  const stamp = (raw: string | null) => carrierStamp(raw, live?.carrier ?? carrier);
  const scanDay = (raw: string | null) => shortDay(scanLocalParts(stamp(raw))?.day, isEs);
  // Known only when we began following the package before its latest scan.
  const followedAt = live?.created_at ? Date.parse(live.created_at) : NaN;
  const shippedDay = followedAt <= scanInstant(stamp(live?.last_event_at ?? null)) ? shortDay(easternDayKey(followedAt), isEs) : null;

  const status = live?.status ?? null;
  const isDelivered = status === 'delivered';
  const moving = status === 'in_transit' || status === 'out_for_delivery' || status === 'available_for_pickup';
  const trouble = status === 'return_to_sender' || status === 'failure';
  const label = isDelivered ? deliveredWord
    : status === 'out_for_delivery' ? say('Out for delivery', 'En reparto')
    : status === 'available_for_pickup' ? say('Ready for pickup at the carrier', 'Listo para recoger en la oficina de envío')
    : status === 'in_transit' ? onItsWay
    : trouble ? say('Delivery needs attention, please call us', 'Hay un problema con la entrega, llámenos')
    : say('Shipped', 'Enviado');
  const deliveredDay = isDelivered ? scanDay(live?.delivered_at ?? live?.last_event_at ?? null) : null;
  const carrierName = carrier ? easyPostCarrier(carrier) === 'DHLExpress' ? 'DHL' : easyPostCarrier(carrier) ?? carrier : null;
  return {
    tone: isDelivered ? 'done' : 'active',
    label,
    line: isDelivered ? [label, deliveredDay].filter(Boolean).join(' ') : trouble || !carrierName ? label : `${label} · ${carrierName}`,
    steps: trouble ? [] : steps([
      placed,
      [say('Shipped', 'Enviado'), shippedDay],
      [status === 'out_for_delivery' ? label : onItsWay, moving ? scanDay(live?.last_event_at ?? null) : null],
      [deliveredWord, deliveredDay],
    ], isDelivered ? 4 : moving ? 3 : 2),
    place: moving ? formatScanPlace(live?.last_event_city, live?.last_event_state, null) : null,
    carrier: carrierName,
    trackingNumber: number ? formatTrackingNumber(number) : null,
    trackingUrl: trackingUrl(carrier, number),
  };
}

/** `ilike` with the address taken literally: "_" and "%" are ordinary characters in an email. */
export function literalLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

/**
 * The email whose guest orders this account may see, or null. ⛔ Only an address
 * the customer has CONFIRMED: order pages show a name, a home address and what
 * was bought. Never for an admin: store sales are often entered under the shop's
 * own email and are not the owner's purchases.
 */
export function guestOrderEmail(user: { email?: string | null; email_confirmed_at?: string | null }, isAdmin: boolean): string | null {
  const email = user.email?.trim().toLowerCase() ?? '';
  return !isAdmin && user.email_confirmed_at && email.includes('@') ? email : null;
}

/** A path on this site from `?next=`, or null. Rejects other sites, including "//x" and "/\x". */
export function safeNextPath(raw: string | null | undefined): string | null {
  return raw && /^\/(?![/\\])[^\\\s]*$/.test(raw) ? raw : null;
}
