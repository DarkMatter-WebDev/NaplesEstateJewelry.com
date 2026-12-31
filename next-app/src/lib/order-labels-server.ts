import 'server-only';

import type { SupabaseClient } from '@supabase/supabase-js';
import { ADDRESS } from '@/lib/business-location';
import {
  buyShipment,
  createShipment,
  easyPostApiKey,
  easyPostKeyMode,
  EasyPostError,
  refundShipment,
  retrieveShipment,
  type EasyPostAddress,
  type EasyPostRate,
  type EasyPostShipment,
} from '@/lib/easypost';
import { addressFields, addressLine } from '@/lib/order-edit';
import {
  estimateInsuranceFee,
  isOfferedService,
  labelBlocker,
  type LabelOrderRow,
  LABEL_PACKAGES,
  LABEL_SIGNATURES,
  type LabelCarrier,
  labelCarrierText,
  labelServiceLabel,
  sortLabelRates,
  type LabelQuoteInput,
  type LabelQuoteResult,
  type LabelRateOption,
  type OrderLabelRow,
} from '@/lib/order-labels';
import { registerOrderTracking, loadOrderTracking } from '@/lib/order-tracking-server';
import { easternDayKey } from '@/lib/shipment-tracking';
import type { OrderTrackingRow } from '@/lib/shipment-tracking';

// USPS labels bought from the order page (owner, 2026-12-13, mockup 1): the
// server half. Every call here runs behind requireAdmin() with the SERVICE
// client — `order_labels` is readable by admins and written only by the server
// (supabase/order-labels-2026-12.sql).
//
//   Get USPS rates ──► quoteOrderLabel ──► EasyPost shipment (rates, address check)
//   Buy label      ──► buyOrderLabel   ──► EasyPost buy ──► order_labels row
//                                      ──► orders: shipped + carrier + tracking
//                                      ──► registerOrderTracking (delivery emails)
//   Void this label──► voidOrderLabel  ──► EasyPost refund ──► row voided, order un-shipped
//
// ⛔ The buy re-reads the shipment from EasyPost and checks its `reference`
// is THIS order before paying, so a shipment id from another order (or
// another tab) can never be bought against the wrong order.

const TABLE = 'order_labels';
const SHOP_PHONE = '2394048505';
/**
 * The sender printed on the label (owner, 2026-12-31). ⛔ Never the business
 * name, or any word that says there is jewelry inside.
 */
const LABEL_SENDER = 'NEJ';

const ORDER_COLUMNS = 'id, order_number, customer_name, customer_email, customer_phone, payment_status, fulfillment_status, shipping_method, shipping_carrier, tracking_number, shipping_address, subtotal, discount, deleted_at';

export type LabelOutcome<T> = { ok: true; value: T } | { ok: false; error: string; status: number };

function fail<T>(error: string, status = 400): LabelOutcome<T> {
  return { ok: false, error, status };
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String((error as { message?: string })?.message ?? error);
}

/** `relation "public.order_labels" does not exist` — the SQL has not run. */
function isMissingTable(error: { code?: string; message?: string } | null | undefined): boolean {
  return Boolean(error && (error.code === '42P01' || /order_labels/.test(error.message ?? '') && /does not exist|schema cache/i.test(error.message ?? '')));
}

/** Whether the labels table exists (the page hides the block until the SQL runs). */
export async function orderLabelsReady(client: SupabaseClient): Promise<boolean> {
  const { error } = await client.from(TABLE).select('id').limit(1);
  return !isMissingTable(error);
}

/** The order's live label (newest row still 'bought'), or null. */
export async function loadOrderLabel(client: SupabaseClient, orderId: string): Promise<OrderLabelRow | null> {
  const { data, error } = await client
    .from(TABLE)
    .select('*')
    .eq('order_id', orderId)
    .eq('status', 'bought')
    .order('bought_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return data as OrderLabelRow;
}

async function loadOrder(service: SupabaseClient, orderId: string): Promise<LabelOrderRow | null> {
  let result = await service.from('orders').select(`${ORDER_COLUMNS}, is_gift, gift_recipient_name`).eq('id', orderId).maybeSingle();
  if (result.error && /is_gift|gift_recipient_name/i.test(result.error.message)) {
    result = await service.from('orders').select(ORDER_COLUMNS).eq('id', orderId).maybeSingle();
  }
  if (result.error) throw new Error(`Could not load order ${orderId}: ${result.error.message}`);
  return (result.data as LabelOrderRow | null) ?? null;
}

function toAddress(order: LabelOrderRow): EasyPostAddress {
  const address = addressFields(order.shipping_address);
  const recipient = (order.is_gift && order.gift_recipient_name?.trim()) || order.customer_name?.trim() || 'Customer';
  return {
    name: recipient.slice(0, 50),
    street1: address.line1.slice(0, 50),
    street2: address.line2 ? address.line2.slice(0, 50) : null,
    city: address.city,
    state: address.state.length === 2 ? address.state.toUpperCase() : address.state,
    zip: address.postalCode,
    country: 'US',
    phone: order.customer_phone?.replace(/\D/g, '').slice(-10) || SHOP_PHONE,
    email: order.customer_email?.trim() || null,
    verify: ['delivery'],
  };
}

/** The return address on the label. Company only: carriers take a short company, and a name as well would print twice. */
export function labelFromAddress(): EasyPostAddress {
  return {
    company: LABEL_SENDER,
    street1: ADDRESS.street,
    street2: ADDRESS.suite,
    city: ADDRESS.locality,
    state: ADDRESS.region,
    zip: ADDRESS.postalCode,
    country: ADDRESS.country,
    phone: SHOP_PHONE,
  };
}

/** Tomorrow in Eastern time as YYYY-MM-DD (the label's ship date). */
export function shipDateFor(day: 'today' | 'tomorrow', nowMs: number = Date.now()): string {
  return easternDayKey(day === 'tomorrow' ? nowMs + 24 * 3600_000 : nowMs);
}

/** EasyPost's carrier name on a rate → ours ("USPS", "UPS", "UPSDAP" …; never FedEx etc.). */
function rateCarrier(name: string | null | undefined): LabelCarrier | null {
  const c = String(name ?? '').toUpperCase();
  if (c.includes('USPS')) return 'USPS';
  if (c.startsWith('UPS')) return 'UPS';
  return null;
}

/**
 * The EasyPost carrier account to price with. USPS: the owner's linked USPS
 * account (EASYPOST_USPS_CARRIER_ACCOUNT_ID). UPS: EasyPost's own UPS account
 * (EASYPOST_UPS_CARRIER_ACCOUNT_ID when set; unset = every account EasyPost
 * has switched on, and only UPS rates are kept).
 */
function carrierAccountFor(carrier: LabelCarrier): string | undefined {
  const raw = carrier === 'UPS' ? process.env.EASYPOST_UPS_CARRIER_ACCOUNT_ID : process.env.EASYPOST_USPS_CARRIER_ACCOUNT_ID;
  return raw?.trim() || undefined;
}

function rateOption(rate: EasyPostRate, carrier: LabelCarrier = 'USPS'): LabelRateOption | null {
  if (rateCarrier(rate.carrier) !== carrier || !isOfferedService(rate.service, carrier)) return null;
  const amount = Number(rate.rate);
  if (!Number.isFinite(amount)) return null;
  return {
    id: rate.id,
    service: rate.service,
    serviceLabel: labelServiceLabel(rate.service),
    amount: Math.round(amount * 100) / 100,
    deliveryDays: rate.delivery_days ?? rate.est_delivery_days ?? null,
    deliveryDate: rate.delivery_date ? rate.delivery_date.slice(0, 10) : null,
    guaranteed: Boolean(rate.delivery_date_guaranteed),
  };
}

/** The rates EasyPost returned, as the block shows them: one entry per service of THIS carrier, cheapest account first. */
export function labelRatesFrom(shipment: EasyPostShipment, carrier: LabelCarrier = 'USPS'): LabelRateOption[] {
  const seen = new Set<string>();
  return sortLabelRates((shipment.rates ?? []).map((rate) => rateOption(rate, carrier)).filter((r): r is LabelRateOption => r !== null))
    .filter((rate) => (seen.has(rate.service) ? false : (seen.add(rate.service), true)));
}

function addressSummary(address: EasyPostAddress | null | undefined, fallback: string): LabelQuoteResult['address'] {
  const delivery = address?.verifications?.delivery;
  const line = address ? addressLine({
    line1: address.street1 ?? '', line2: address.street2 ?? '', city: address.city ?? '', state: address.state ?? '', postalCode: address.zip ?? '', country: '',
  }) : fallback;
  if (!delivery) return { verified: false, message: 'USPS did not check this address.', line };
  if (delivery.success) return { verified: true, message: null, line };
  const message = delivery.errors?.map((e) => e.message).filter(Boolean).join(' ') || 'USPS could not verify this address.';
  return { verified: false, message, line };
}

/**
 * Create the EasyPost shipment for the owner's choices and return USPS's
 * rates. Nothing is bought; the shipment id comes back so the buy can use the
 * very rates shown.
 */
export async function quoteOrderLabel(service: SupabaseClient, orderId: string, input: LabelQuoteInput): Promise<LabelOutcome<LabelQuoteResult>> {
  if (!easyPostApiKey()) return fail('EasyPost is not connected (EASYPOST_API_KEY is not set).', 503);
  const order = await loadOrder(service, orderId);
  if (!order) return fail('Order not found.', 404);
  const blocker = labelBlocker(order, input.carrier);
  if (blocker) return fail(blocker, 409);
  if (await loadOrderLabel(service, orderId)) return fail('This order already has a label — void it first to buy another.', 409);

  const packageOption = LABEL_PACKAGES.find((p) => p.key === input.packageKey)!;
  const signature = LABEL_SIGNATURES.find((s) => s.key === input.signature)!;
  const carrierAccount = carrierAccountFor(input.carrier);

  let shipment: EasyPostShipment;
  try {
    shipment = await createShipment({
      to_address: toAddress(order),
      from_address: labelFromAddress(),
      parcel: {
        predefined_package: packageOption.predefinedPackage,
        weight: input.weightOz,
        length: input.lengthIn ?? undefined,
        width: input.widthIn ?? undefined,
        height: input.heightIn ?? undefined,
      },
      options: {
        delivery_confirmation: signature.easyPost,
        label_format: 'PDF',
        label_date: `${shipDateFor(input.shipDay)}T12:00:00-05:00`,
        print_custom_1: order.order_number,
      },
      reference: order.id,
      ...(carrierAccount ? { carrier_accounts: [carrierAccount] } : {}),
    });
  } catch (error) {
    return fail(`EasyPost: ${errorText(error)}`, error instanceof EasyPostError ? Math.max(error.status, 400) : 502);
  }

  const rates = labelRatesFrom(shipment, input.carrier);
  // Only this carrier's notes (pricing every account also brings other carriers' complaints).
  const messages = (shipment.messages ?? [])
    .filter((m) => !m.carrier || rateCarrier(m.carrier) === input.carrier)
    .map((m) => m.message)
    .filter((m): m is string => Boolean(m));
  if (rates.length === 0) {
    const why = messages[0] ? ` ${input.carrier} said: ${messages[0]}` : '';
    const setup = input.carrier === 'UPS'
      ? ' If UPS is not switched on in EasyPost (Dashboard → Carriers → UPS), switch it on and try again.'
      : '';
    return fail(`${input.carrier} returned no rates for this package.${why}${setup}`, 409);
  }
  return {
    ok: true,
    value: {
      shipmentId: shipment.id,
      rates,
      address: addressSummary(shipment.to_address, addressLine(addressFields(order.shipping_address))),
      insurance: { value: input.insuredValue, fee: estimateInsuranceFee(input.insuredValue) },
      messages,
    },
  };
}

export interface BuyLabelInput extends LabelQuoteInput {
  shipmentId: string;
  rateId: string;
}

export interface BuyLabelResult {
  label: OrderLabelRow;
  order: { fulfillment_status: 'shipped'; shipping_carrier: string; tracking_number: string };
  tracking: OrderTrackingRow | null;
}

function insuranceFeeFrom(shipment: EasyPostShipment): number {
  const fee = (shipment.fees ?? []).find((f) => f.type === 'InsuranceFee');
  const amount = Number(fee?.amount);
  return Number.isFinite(amount) ? Math.round(amount * 100) / 100 : 0;
}

/**
 * Buy the label the owner chose. Marks the order Shipped with the carrier and
 * tracking number, registers the package for the delivery emails (best-effort)
 * and returns the new row. The label route then emails the customer the
 * number (`sendLabelTrackingEmail`), unless the owner unticked it.
 */
export async function buyOrderLabel(service: SupabaseClient, orderId: string, input: BuyLabelInput, boughtBy: string | null): Promise<LabelOutcome<BuyLabelResult>> {
  if (!easyPostApiKey()) return fail('EasyPost is not connected (EASYPOST_API_KEY is not set).', 503);
  const order = await loadOrder(service, orderId);
  if (!order) return fail('Order not found.', 404);
  const blocker = labelBlocker(order, input.carrier);
  if (blocker) return fail(blocker, 409);
  if (await loadOrderLabel(service, orderId)) return fail('This order already has a label — void it first to buy another.', 409);

  let shipment: EasyPostShipment;
  try {
    shipment = await retrieveShipment(input.shipmentId);
  } catch (error) {
    return fail(`EasyPost: ${errorText(error)}`, 502);
  }
  if (shipment.reference !== order.id) return fail('That quote belongs to a different order — get the rates again.', 409);
  if (shipment.postage_label?.label_url) return fail('That quote was already bought — reload the page.', 409);
  const rate = (shipment.rates ?? []).find((r) => r.id === input.rateId);
  if (!rate || !rateOption(rate, input.carrier)) return fail('That rate is no longer offered — get the rates again.', 409);

  let bought: EasyPostShipment;
  try {
    bought = await buyShipment(shipment.id, rate.id, input.insuredValue > 0 ? input.insuredValue.toFixed(2) : null);
  } catch (error) {
    return fail(`EasyPost could not buy the label: ${errorText(error)}`, error instanceof EasyPostError ? Math.max(error.status, 400) : 502);
  }

  const trackingNumber = bought.tracking_code?.trim();
  const labelUrl = bought.postage_label?.label_pdf_url || bought.postage_label?.label_url || null;
  if (!trackingNumber) {
    return fail('EasyPost bought the label but returned no tracking number — check the EasyPost dashboard before buying again.', 502);
  }

  const packageOption = LABEL_PACKAGES.find((p) => p.key === input.packageKey)!;
  const row = {
    order_id: order.id,
    status: 'bought',
    mode: easyPostKeyMode() ?? bought.mode ?? null,
    easypost_shipment_id: bought.id,
    easypost_rate_id: rate.id,
    carrier: input.carrier,
    service: rate.service,
    service_label: labelServiceLabel(rate.service),
    tracking_number: trackingNumber,
    label_url: labelUrl,
    label_file_type: bought.postage_label?.label_file_type ?? (labelUrl?.toLowerCase().includes('.pdf') ? 'application/pdf' : null),
    postage: Number(bought.selected_rate?.rate ?? rate.rate),
    insurance_value: input.insuredValue,
    insurance_fee: input.insuredValue > 0 ? insuranceFeeFrom(bought) : 0,
    signature: input.signature,
    package_key: input.packageKey,
    predefined_package: packageOption.predefinedPackage,
    weight_oz: input.weightOz,
    length_in: input.lengthIn ?? null,
    width_in: input.widthIn ?? null,
    height_in: input.heightIn ?? null,
    ship_date: shipDateFor(input.shipDay),
    to_address: bought.to_address ?? shipment.to_address ?? null,
    bought_by: boughtBy,
  };
  const inserted = await service.from(TABLE).insert(row).select('*').single();
  if (inserted.error) {
    // The label IS bought; the owner must not buy a second one. Say so loudly.
    return fail(`The label was bought (tracking ${trackingNumber}) but could not be saved: ${inserted.error.message}. Paste the number with Mark Shipped; do not buy again.`, 500);
  }
  const label = inserted.data as OrderLabelRow;

  const carrierText = labelCarrierText(rate.service);
  const orderUpdate = await service
    .from('orders')
    .update({ fulfillment_status: 'shipped', shipping_carrier: carrierText, tracking_number: trackingNumber })
    .eq('id', order.id);
  if (orderUpdate.error) {
    return fail(`The label was bought and saved, but the order could not be marked Shipped: ${orderUpdate.error.message}. Use Mark Shipped with tracking ${trackingNumber}.`, 500);
  }

  // Register for the delivery emails now (the sweep does it anyway if this fails).
  let tracking: OrderTrackingRow | null = null;
  try {
    await registerOrderTracking(service, order.id);
    tracking = await loadOrderTracking(service, order.id);
  } catch {
    tracking = null;
  }

  return {
    ok: true,
    value: {
      label,
      order: { fulfillment_status: 'shipped', shipping_carrier: carrierText, tracking_number: trackingNumber },
      tracking,
    },
  };
}

export interface VoidLabelResult {
  label: OrderLabelRow;
  /** True when the order was un-shipped (its tracking number was this label's). */
  orderReset: boolean;
}

/**
 * Ask EasyPost/USPS to refund the label and un-ship the order. USPS refunds a
 * label it never scanned (within its window); a rejected refund still leaves
 * the row voided here — the owner sees the refund status on the row.
 */
export async function voidOrderLabel(service: SupabaseClient, orderId: string): Promise<LabelOutcome<VoidLabelResult>> {
  if (!easyPostApiKey()) return fail('EasyPost is not connected (EASYPOST_API_KEY is not set).', 503);
  const label = await loadOrderLabel(service, orderId);
  if (!label) return fail('This order has no label to void.', 404);

  let refundStatus: string | null = null;
  let refundError: string | null = null;
  try {
    const refunded = await refundShipment(label.easypost_shipment_id);
    refundStatus = refunded.refund_status ?? 'submitted';
  } catch (error) {
    // EasyPost refused (already scanned, already refunded, outside the window):
    // keep the label live so the owner can read why and decide.
    refundError = errorText(error);
    return fail(`EasyPost could not void the label: ${refundError}`, error instanceof EasyPostError ? Math.max(error.status, 400) : 502);
  }

  const updated = await service
    .from(TABLE)
    .update({ status: 'voided', voided_at: new Date().toISOString(), refund_status: refundStatus, refund_error: refundError })
    .eq('id', label.id)
    .select('*')
    .single();
  if (updated.error) return fail(`The refund was requested but the label row could not be updated: ${updated.error.message}`, 500);

  const order = await loadOrder(service, orderId);
  let orderReset = false;
  if (order && order.tracking_number && label.tracking_number && order.tracking_number.replace(/\s+/g, '') === label.tracking_number.replace(/\s+/g, '')) {
    const reset = await service
      .from('orders')
      .update({ fulfillment_status: 'pending', shipping_carrier: null, tracking_number: null })
      .eq('id', orderId);
    orderReset = !reset.error;
    // The tracking row for a voided label would otherwise linger as "pre-transit".
    await service.from('order_tracking').delete().eq('order_id', orderId);
  }
  return { ok: true, value: { label: updated.data as OrderLabelRow, orderReset } };
}
