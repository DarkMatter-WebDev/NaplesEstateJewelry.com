'use client';

import { useState } from 'react';
import type { CSSProperties } from 'react';
import { formatCurrency } from '@/types/sales';
import type { OrderGift } from '@/lib/order-gift';
import { addressFields } from '@/lib/order-edit';
import { describeShippingService } from '@/lib/shipping-service';
import {
  DEFAULT_WEIGHT_OZ,
  defaultInsuredValue,
  estimateInsuranceFee,
  INSURANCE_MAX_VALUE,
  LABEL_PACKAGES,
  LABEL_SIGNATURES,
  labelBlocker,
  labelDefaultsFor,
  labelTotal,
  preselectRate,
  validateLabelQuote,
  type LabelOrderRow,
  type LabelPackageKey,
  type LabelQuoteResult,
  type LabelShipDay,
  type LabelSignatureKey,
  type OrderLabelRow,
} from '@/lib/order-labels';
import type { OrderTrackingRow } from '@/lib/shipment-tracking';

// "USPS label" in the order page's Fulfillment block (owner, 2026-12-13,
// mockup 1 approved: "yes, build it"). Before a label: the address from the
// order, insured value + signature + ship date, the package tiles preset from
// the shipping method the customer paid for, Get USPS rates → Buy label.
// After: the Bought badge, the PDF, the void link. The shipped email stays the
// owner's click — the same dialog Mark Shipped opens (onBought opens it).

export interface LabelOrderView extends LabelOrderRow {
  shipping_fee: number | string | null;
  payment_method?: string | null;
  customer_sends_label?: boolean | null;
}

export interface BoughtLabel {
  label: OrderLabelRow;
  order: { fulfillment_status: 'shipped'; shipping_carrier: string; tracking_number: string };
  tracking: OrderTrackingRow | null;
}

interface Props {
  order: LabelOrderView;
  gift: OrderGift | null;
  initialLabel: OrderLabelRow | null;
  /** EasyPost connected (EASYPOST_API_KEY set). */
  enabled: boolean;
  keyMode: 'test' | 'production' | 'unknown' | null;
  onBought: (result: BoughtLabel) => void;
  onVoided: (orderReset: boolean) => void;
}

const BORDER = 'var(--color-outline-variant)';
const GOLD = 'var(--color-primary)';
const MUTED = 'var(--color-on-surface-variant)';

const pillStyle = (on: boolean): CSSProperties => ({
  border: `1px solid ${on ? GOLD : BORDER}`,
  boxShadow: on ? `inset 0 0 0 1px ${GOLD}` : undefined,
  background: on ? '#fffdf5' : 'var(--color-surface-container-lowest)',
  borderRadius: 999,
  padding: '0.45rem 0.9rem',
  fontSize: '0.8rem',
  fontWeight: on ? 600 : 400,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  color: 'var(--color-on-surface)',
});

const tileStyle = (on: boolean): CSSProperties => ({
  border: `1px solid ${on ? GOLD : BORDER}`,
  boxShadow: on ? `inset 0 0 0 1px ${GOLD}` : undefined,
  background: on ? '#fffdf5' : 'var(--color-surface-container-lowest)',
  borderRadius: 'var(--radius-lg)',
  padding: '12px 14px',
  textAlign: 'left',
  cursor: 'pointer',
  position: 'relative',
  color: 'var(--color-on-surface)',
});

function money(value: number | string | null | undefined): string {
  return formatCurrency(Number(value) || 0);
}

function shortDay(iso: string | null, days: number | null): string | null {
  if (iso) {
    const [y, m, d] = iso.split('-').map(Number);
    if (y && m && d) return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
  }
  if (days != null) return `${days} day${days === 1 ? '' : 's'}`;
  return null;
}

function boughtWhen(iso: string): string {
  return new Date(iso).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });
}

export default function OrderLabelPurchase({ order, gift, initialLabel, enabled, keyMode, onBought, onVoided }: Props) {
  const service = describeShippingService(order);
  const defaults = labelDefaultsFor(service.kind);
  const [label, setLabel] = useState<OrderLabelRow | null>(initialLabel);
  const [packageKey, setPackageKey] = useState<LabelPackageKey>(defaults.packageKey);
  const [weight, setWeight] = useState(String(DEFAULT_WEIGHT_OZ));
  const [dims, setDims] = useState({ l: '', w: '', h: '' });
  const [signature, setSignature] = useState<LabelSignatureKey>(defaults.signature);
  const [shipDay, setShipDay] = useState<LabelShipDay>('today');
  const [insuredValue, setInsuredValue] = useState(defaultInsuredValue(order).toFixed(2));
  const [quote, setQuote] = useState<LabelQuoteResult | null>(null);
  const [rateId, setRateId] = useState<string | null>(null);
  const [busy, setBusy] = useState<'rates' | 'buy' | 'void' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmVoid, setConfirmVoid] = useState(false);

  const blocker = labelBlocker(order);
  const address = addressFields(order.shipping_address);
  const recipient = (gift?.recipientName?.trim()) || order.customer_name || 'Customer';
  const insured = Math.min(INSURANCE_MAX_VALUE, Math.max(0, Number(insuredValue) || 0));
  const insuranceFee = estimateInsuranceFee(insured);
  const rate = quote ? quote.rates.find((r) => r.id === rateId) ?? null : null;
  const total = rate ? Math.round((rate.amount + insuranceFee) * 100) / 100 : null;
  const shipped = order.fulfillment_status === 'shipped';

  const input = {
    packageKey,
    weightOz: Number(weight),
    lengthIn: dims.l ? Number(dims.l) : null,
    widthIn: dims.w ? Number(dims.w) : null,
    heightIn: dims.h ? Number(dims.h) : null,
    signature,
    shipDay,
    insuredValue: insured,
  };

  /** Any change to what USPS prices clears the quote; the buy must use rates for THESE choices. */
  function change<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setQuote(null);
      setRateId(null);
      setError(null);
    };
  }

  async function getRates() {
    const checked = validateLabelQuote(input);
    if (!checked.ok) {
      setError(checked.problem.message);
      return;
    }
    setBusy('rates');
    setError(null);
    try {
      const response = await fetch(`/api/admin/orders/${order.id}/label/rates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(checked.input),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.shipmentId) {
        setError(result?.error ?? 'Could not get USPS rates.');
        return;
      }
      const next = result as LabelQuoteResult;
      setQuote(next);
      setRateId(preselectRate(next.rates, defaults.service)?.id ?? null);
    } catch {
      setError('Could not reach the site to get rates.');
    } finally {
      setBusy(null);
    }
  }

  async function buy() {
    if (!quote || !rate) return;
    setBusy('buy');
    setError(null);
    try {
      const response = await fetch(`/api/admin/orders/${order.id}/label`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...input, shipmentId: quote.shipmentId, rateId: rate.id }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.label) {
        setError(result?.error ?? 'Could not buy the label.');
        return;
      }
      const bought = result as BoughtLabel;
      setLabel(bought.label);
      setQuote(null);
      setRateId(null);
      onBought(bought);
      if (bought.label.label_url) window.open(bought.label.label_url, '_blank', 'noopener');
    } catch {
      setError('Could not reach the site to buy the label.');
    } finally {
      setBusy(null);
    }
  }

  async function voidLabel() {
    setBusy('void');
    setError(null);
    try {
      const response = await fetch(`/api/admin/orders/${order.id}/label`, { method: 'DELETE' });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.label) {
        setError(result?.error ?? 'Could not void the label.');
        return;
      }
      setLabel(null);
      setConfirmVoid(false);
      onVoided(Boolean(result.orderReset));
    } catch {
      setError('Could not reach the site to void the label.');
    } finally {
      setBusy(null);
    }
  }

  const heading = (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <span className="form-label">
        USPS label
        {label && (
          <span className="ml-2 inline-block rounded-full px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-widest" style={{ background: '#e8f1e8', color: '#1f5e2a' }}>
            Bought · {boughtWhen(label.bought_at)}
          </span>
        )}
        {keyMode === 'test' && (
          <span className="ml-2 inline-block rounded px-1.5 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider" style={{ background: '#fff4cc', color: '#8a6d00' }}>
            EasyPost test key · labels are not real
          </span>
        )}
      </span>
      <span className="text-xs" style={{ color: MUTED }}>
        {label
          ? `${money(labelTotal(label))} charged to EasyPost · ${label.easypost_shipment_id}`
          : 'Bought through EasyPost on your USPS account · ships from 6240 Shirley St Ste 104'}
      </span>
    </div>
  );

  // ---- After buying ---------------------------------------------------------
  if (label) {
    return (
      <div className="mt-4 border-t pt-4" style={{ borderColor: BORDER }}>
        {heading}
        <div className="mt-3 flex flex-wrap gap-2">
          {label.label_url && (
            <a href={label.label_url} target="_blank" rel="noopener noreferrer" className="gold-button text-sm">
              Open label (PDF)
            </a>
          )}
          <button
            type="button"
            className="outline-button text-sm"
            onClick={() => { if (label.tracking_number) void navigator.clipboard?.writeText(label.tracking_number); }}
          >
            Copy tracking number
          </button>
        </div>
        <p className="mt-3 text-xs leading-relaxed" style={{ color: MUTED }}>
          {label.service_label ?? 'USPS'} · {LABEL_PACKAGES.find((p) => p.key === label.package_key)?.label ?? label.predefined_package ?? 'own box'} · {Number(label.weight_oz) || 0} oz
          {Number(label.insurance_value) > 0 ? ` · insured ${money(label.insurance_value)} (${money(label.insurance_fee)})` : ' · not insured'}
          {' · '}{LABEL_SIGNATURES.find((s) => s.key === label.signature)?.label ?? 'No signature'}
          {label.ship_date ? ` · ship date ${label.ship_date}` : ''}
          <br />
          Postage {money(label.postage)} · 4 × 6 in, thermal or letter paper · hand it to the counter or schedule a pickup in the USPS app.
        </p>
        {!confirmVoid ? (
          <p className="mt-2 text-xs" style={{ color: MUTED }}>
            <button type="button" className="font-bold uppercase tracking-wider underline underline-offset-2" style={{ color: GOLD }} onClick={() => setConfirmVoid(true)}>
              Void this label
            </button>
            {' '}· refund to your EasyPost balance if USPS never scans it. Voiding clears the tracking number and un-ships the order.
          </p>
        ) : (
          <div className="mt-3 grid gap-3 border px-4 py-3 text-sm" style={{ borderColor: BORDER, background: 'var(--color-surface-container-low)' }}>
            <span>Void this label and ask USPS for the refund? The order goes back to not shipped.</span>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="gold-button text-sm disabled:opacity-50" disabled={busy === 'void'} onClick={() => void voidLabel()}>
                {busy === 'void' ? 'Voiding…' : 'Yes, void it'}
              </button>
              <button type="button" className="outline-button text-sm" onClick={() => setConfirmVoid(false)}>Keep the label</button>
            </div>
          </div>
        )}
        {error && <p className="mt-2 text-sm" style={{ color: 'var(--color-error)' }}>{error}</p>}
      </div>
    );
  }

  // ---- Before buying --------------------------------------------------------
  const unavailable = !enabled
    ? 'EasyPost is not connected (Admin → Settings → Delivery Tracking), so labels cannot be bought here.'
    : blocker;

  return (
    <div className="mt-4 border-t pt-4" style={{ borderColor: BORDER }}>
      {heading}
      {unavailable ? (
        <p className="mt-2 text-sm" style={{ color: MUTED }}>{unavailable}</p>
      ) : (
        <>
          {shipped && (
            <p className="mt-2 text-sm" style={{ color: MUTED }}>
              This order is already marked Shipped{order.tracking_number ? ` with tracking ${order.tracking_number}` : ''}. Buying a label here replaces that with the new number.
            </p>
          )}
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div>
              <span className="form-label">Ship to <span className="normal-case tracking-normal font-normal">· from the order</span></span>
              <div className="mt-1.5 rounded-xl border px-3.5 py-3 text-sm leading-snug" style={{ borderColor: BORDER, background: 'var(--color-surface-container-low)' }}>
                <b>{recipient}</b>{gift?.recipientName ? <span style={{ color: MUTED }}> (gift recipient)</span> : null}<br />
                {address.line1}{address.line2 ? <><br />{address.line2}</> : null}<br />
                {address.city}, {address.state} {address.postalCode}
                <div className="mt-1 text-xs" style={{ color: quote ? (quote.address.verified ? '#1f5e2a' : 'var(--color-error)') : MUTED }}>
                  {quote ? (quote.address.verified ? '✓ USPS-verified' : `⚠ ${quote.address.message}`) : 'USPS checks it when you get the rates'}
                  {order.customer_phone ? ` · phone ${order.customer_phone}` : ''} · fix with Edit order
                </div>
              </div>
            </div>
            <div>
              <span className="form-label">Insured value &amp; signature</span>
              <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                <label className="flex items-center gap-1 text-sm">
                  <span>$</span>
                  <input
                    className="form-field"
                    style={{ width: 120 }}
                    inputMode="decimal"
                    value={insuredValue}
                    onChange={(e) => { setInsuredValue(e.target.value); setError(null); }}
                    onBlur={() => setInsuredValue(insured.toFixed(2))}
                  />
                </label>
                <span className="text-xs" style={{ color: MUTED }}>items total · EasyPost insurance, 1% ($1 min), up to $5,000 · $0 = none</span>
              </div>
              <div className="mt-1 text-xs" style={{ color: 'var(--color-error)' }}>
                Not covered by EasyPost: bullion, coins, ingots and loose stones — insure those at the counter.
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {LABEL_SIGNATURES.map((option) => (
                  <button key={option.key} type="button" className="lift-tile" style={pillStyle(signature === option.key)} onClick={() => change(setSignature)(option.key)}>
                    {option.label}
                  </button>
                ))}
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                <span className="form-label">Ship date</span>
                {(['today', 'tomorrow'] as const).map((day) => (
                  <button key={day} type="button" className="lift-tile" style={pillStyle(shipDay === day)} onClick={() => change(setShipDay)(day)}>
                    {day === 'today' ? 'Today' : 'Tomorrow'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <span className="form-label mt-4 block">Package <span className="normal-case tracking-normal font-normal">· preset from {service.label}</span></span>
          <div className="mt-1.5 grid grid-cols-2 gap-2.5 md:grid-cols-3">
            {LABEL_PACKAGES.map((option) => {
              const on = packageKey === option.key;
              return (
                <button key={option.key} type="button" className="lift-tile" style={tileStyle(on)} onClick={() => change(setPackageKey)(option.key)}>
                  {on && (
                    <span className="absolute right-3 top-2.5 flex h-[18px] w-[18px] items-center justify-center rounded-full text-[12px] text-white" style={{ background: GOLD }}>✓</span>
                  )}
                  <span className="block pr-6 text-sm font-semibold" style={{ textWrap: 'balance' }}>{option.label}</span>
                  <span className="mt-1 block text-xs" style={{ color: MUTED }}>{option.detail}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
            <label className="flex items-center gap-1.5 text-sm">
              <input className="form-field" style={{ width: 80 }} inputMode="decimal" value={weight} onChange={(e) => change(setWeight)(e.target.value)} />
              <span>oz</span>
            </label>
            {packageKey === 'own_box' ? (
              <label className="flex items-center gap-1.5 text-sm">
                {(['l', 'w', 'h'] as const).map((side, index) => (
                  <span key={side} className="flex items-center gap-1.5">
                    {index > 0 && <span>×</span>}
                    <input className="form-field" style={{ width: 64 }} inputMode="decimal" placeholder={side.toUpperCase()} value={dims[side]} onChange={(e) => change(setDims)({ ...dims, [side]: e.target.value })} />
                  </span>
                ))}
                <span>in</span>
              </label>
            ) : (
              <span className="text-xs" style={{ color: MUTED }}>weight · flat‑rate still needs one</span>
            )}
            <button type="button" className="gold-button text-sm disabled:opacity-50 sm:ml-auto" disabled={busy !== null} onClick={() => void getRates()}>
              {busy === 'rates' ? 'Asking USPS…' : quote ? 'Get USPS rates again' : 'Get USPS rates'}
            </button>
          </div>

          {quote && (
            <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <span className="form-label">Rates · USPS commercial, your account</span>
                <div className="mt-1.5 overflow-hidden rounded-xl border" style={{ borderColor: BORDER }}>
                  {quote.rates.map((option, index) => {
                    const on = option.id === rateId;
                    const when = shortDay(option.deliveryDate, option.deliveryDays);
                    return (
                      <button
                        key={option.id}
                        type="button"
                        className="grid w-full grid-cols-[22px_1fr_auto] items-center gap-3 px-3.5 py-3 text-left text-sm"
                        style={{ borderTop: index ? `1px solid ${BORDER}` : undefined, background: on ? '#fffdf5' : 'var(--color-surface-container-lowest)', color: 'var(--color-on-surface)' }}
                        onClick={() => setRateId(option.id)}
                      >
                        <span className="h-4 w-4 rounded-full" style={{ border: `1.5px solid ${on ? GOLD : 'var(--color-outline)'}`, boxShadow: on ? `inset 0 0 0 4px #fff, inset 0 0 0 9px ${GOLD}` : undefined }} />
                        <span><b>{option.serviceLabel}</b>{when ? <span style={{ color: MUTED }}> · {option.guaranteed ? 'guaranteed ' : ''}{when}</span> : null}</span>
                        <span className="font-semibold whitespace-nowrap">{money(option.amount)}</span>
                      </button>
                    );
                  })}
                </div>
                {quote.messages.length > 0 && (
                  <p className="mt-2 text-xs" style={{ color: MUTED }}>{quote.messages.join(' ')}</p>
                )}
                <p className="mt-2 text-xs" style={{ color: MUTED }}>Flat‑rate prices are the same commercial prices PayPal shows. Registered Mail ($5,000+) stays at the counter.</p>
              </div>
              <div>
                <span className="form-label">This label</span>
                <div className="mt-1.5 text-sm">
                  <div className="flex justify-between gap-3 py-1"><span>{rate?.serviceLabel ?? 'Pick a rate'}{rate ? `, ${LABEL_PACKAGES.find((p) => p.key === packageKey)?.label.toLowerCase()}` : ''}</span><span className="font-semibold whitespace-nowrap">{rate ? money(rate.amount) : '—'}</span></div>
                  <div className="flex justify-between gap-3 py-1"><span>EasyPost insurance{insured > 0 ? ` · ${money(insured)}` : ''}</span><span className="font-semibold whitespace-nowrap">{insured > 0 ? money(insuranceFee) : '—'}</span></div>
                  <div className="mt-1 flex justify-between gap-3 border-t pt-2 text-base font-bold" style={{ borderColor: BORDER }}><span>Total</span><span className="whitespace-nowrap">{total != null ? money(total) : '—'}</span></div>
                  <div className="flex justify-between gap-3 py-1 text-xs" style={{ color: MUTED }}><span>Customer paid for shipping</span><span>{money(order.shipping_fee)}</span></div>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  <button type="button" className="gold-button text-sm disabled:opacity-50" disabled={!rate || busy !== null} onClick={() => void buy()}>
                    {busy === 'buy' ? 'Buying…' : total != null ? `Buy label · ${money(total)}` : 'Buy label'}
                  </button>
                  <span className="text-xs" style={{ color: MUTED }}>then the order is marked Shipped with the tracking number</span>
                </div>
                <p className="mt-2 text-xs" style={{ color: MUTED }}>Signature fees are inside the rate. The exact insurance charge is EasyPost&apos;s and is saved with the label.</p>
              </div>
            </div>
          )}

          {error && <p className="mt-3 text-sm" style={{ color: 'var(--color-error)' }}>{error}</p>}
          <p className="mt-3.5 rounded-xl border px-3.5 py-2.5 text-xs" style={{ borderColor: BORDER, background: 'var(--color-surface-container-low)', color: 'var(--color-on-surface)' }}>
            <b>Bought the label in PayPal instead?</b> Nothing changes: Mark Shipped and paste the number as today.
          </p>
        </>
      )}
    </div>
  );
}
