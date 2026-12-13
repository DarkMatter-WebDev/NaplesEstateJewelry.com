import { describe, expect, it } from 'vitest';
import {
  defaultInsuredValue,
  estimateInsuranceFee,
  labelBlocker,
  labelCarrierText,
  labelDefaultsFor,
  labelTotal,
  orderGoodsValue,
  packagesFor,
  preselectRate,
  serviceCarrier,
  upsNeedsHandoff,
  upsPreferredService,
  sortLabelRates,
  validateLabelQuote,
  type LabelOrderRow,
  type LabelRateOption,
} from '@/lib/order-labels';

const order: LabelOrderRow = {
  id: 'o1',
  order_number: 'NEJ-1',
  customer_name: 'James Peterson',
  customer_email: 'j@example.com',
  customer_phone: '(386) 314-8173',
  payment_status: 'paid',
  fulfillment_status: 'pending',
  shipping_method: 'shipping',
  shipping_carrier: null,
  tracking_number: null,
  shipping_address: { line1: '131 Cunningham Dr', city: 'New Smyrna Beach', state: 'FL', postal_code: '32168', country: 'United States' },
  subtotal: 599,
  discount: 0,
};

describe('labelDefaultsFor', () => {
  it('presets Express 1–2 Day Insured as the padded envelope with an adult signature', () => {
    expect(labelDefaultsFor('express')).toEqual({ packageKey: 'padded_envelope', service: 'Express', signature: 'adult' });
  });
  it('presets Insured Shipping as the small box, Priority, signature', () => {
    expect(labelDefaultsFor('priority')).toEqual({ packageKey: 'small_box', service: 'Priority', signature: 'signature' });
  });
  it('falls back to a Priority padded envelope for anything else', () => {
    expect(labelDefaultsFor('unknown').service).toBe('Priority');
    expect(labelDefaultsFor('customer_label').packageKey).toBe('padded_envelope');
  });
});

describe('insurance', () => {
  it('is 1% with a $1 minimum', () => {
    expect(estimateInsuranceFee(599)).toBe(5.99);
    expect(estimateInsuranceFee(50)).toBe(1);
    expect(estimateInsuranceFee(0)).toBe(0);
  });
  it('defaults the insured value to the items minus the discount, capped at $5,000', () => {
    expect(defaultInsuredValue({ subtotal: 599, discount: 0 })).toBe(599);
    expect(defaultInsuredValue({ subtotal: 650, discount: 51 })).toBe(599);
    expect(defaultInsuredValue({ subtotal: 9000 })).toBe(5000);
    expect(defaultInsuredValue({ subtotal: null })).toBe(0);
  });
});

describe('labelBlocker', () => {
  it('allows a paid shipping order with a US address', () => {
    expect(labelBlocker(order)).toBeNull();
  });
  it('refuses unpaid, pickup, recycled, $5,000+ and incomplete-address orders', () => {
    expect(labelBlocker({ ...order, payment_status: 'pending' })).toMatch(/not paid/);
    expect(labelBlocker({ ...order, shipping_method: 'pickup' })).toMatch(/shipping orders/);
    expect(labelBlocker({ ...order, deleted_at: '2026-12-01' })).toMatch(/Recycle Bin/);
    expect(labelBlocker({ ...order, subtotal: 5000 })).toMatch(/Registered Mail/);
    expect(labelBlocker({ ...order, shipping_address: { line1: '1 Main' } })).toMatch(/shipping address/);
    expect(labelBlocker({ ...order, shipping_address: { ...order.shipping_address, country: 'Canada' } })).toMatch(/US addresses/);
  });
  it('reads the older address_line1 / zip shape too', () => {
    expect(labelBlocker({ ...order, shipping_address: { address_line1: '1 Main St', city: 'Naples', state: 'FL', zip: '34109' } })).toBeNull();
  });
});

describe('validateLabelQuote', () => {
  const good = { packageKey: 'padded_envelope', weightOz: 8, signature: 'adult', shipDay: 'today', insuredValue: 599 };
  it('accepts a flat-rate package without dimensions', () => {
    const result = validateLabelQuote(good);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.input.lengthIn).toBeNull();
  });
  it('needs the box size for an own box', () => {
    const result = validateLabelQuote({ ...good, packageKey: 'own_box' });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.problem.field).toBe('lengthIn');
    const sized = validateLabelQuote({ ...good, packageKey: 'own_box', lengthIn: 8, widthIn: 6, heightIn: 4 });
    expect(sized.ok).toBe(true);
  });
  it('refuses a missing weight, a bad signature, a bad day and an over-cap value', () => {
    expect(validateLabelQuote({ ...good, weightOz: 0 }).ok).toBe(false);
    expect(validateLabelQuote({ ...good, signature: 'maybe' }).ok).toBe(false);
    expect(validateLabelQuote({ ...good, shipDay: 'friday' }).ok).toBe(false);
    expect(validateLabelQuote({ ...good, insuredValue: 5001 }).ok).toBe(false);
    expect(validateLabelQuote(null).ok).toBe(false);
  });
});

describe('rates', () => {
  const rates: LabelRateOption[] = [
    { id: 'rate_g', service: 'GroundAdvantage', serviceLabel: 'Ground Advantage', amount: 7.2, deliveryDays: 3, deliveryDate: null, guaranteed: false },
    { id: 'rate_p', service: 'Priority', serviceLabel: 'Priority Mail', amount: 9.95, deliveryDays: 2, deliveryDate: null, guaranteed: false },
    { id: 'rate_e', service: 'Express', serviceLabel: 'Priority Mail Express', amount: 31.4, deliveryDays: 1, deliveryDate: '2026-12-15', guaranteed: true },
  ];
  it('sorts Express first and preselects the shipping method\'s service', () => {
    expect(sortLabelRates(rates).map((r) => r.service)).toEqual(['Express', 'Priority', 'GroundAdvantage']);
    expect(preselectRate(rates, 'Priority')?.id).toBe('rate_p');
    expect(preselectRate(rates.filter((r) => r.service !== 'Express'), 'Express')?.id).toBe('rate_g');
    expect(preselectRate([], 'Express')).toBeNull();
  });
  it('names the carrier for the order and totals a label', () => {
    expect(labelCarrierText('Express')).toBe('USPS Priority Mail Express');
    expect(labelCarrierText('Mystery')).toBe('USPS Mystery');
    expect(labelTotal({ postage: '31.40', insurance_fee: 5.99 })).toBe(37.39);
  });
});

describe('UPS (2026-12-13 (25): any value, remind)', () => {
  const good = { carrier: 'UPS', packageKey: 'own_box', weightOz: 8, lengthIn: 8, widthIn: 6, heightIn: 4, signature: 'signature', shipDay: 'today', insuredValue: 650 };
  it('takes only your own box', () => {
    expect(packagesFor('UPS').map((p) => p.key)).toEqual(['own_box']);
    expect(packagesFor('USPS').length).toBeGreaterThan(1);
    const flat = validateLabelQuote({ ...good, packageKey: 'padded_envelope' });
    expect(flat.ok).toBe(false);
    if (!flat.ok) expect(flat.problem.message).toMatch(/own box/);
    const ok = validateLabelQuote(good);
    expect(ok.ok && ok.input.carrier).toBe('UPS');
  });
  it('defaults an old client (no carrier) to USPS and refuses an unknown carrier', () => {
    const old = validateLabelQuote({ packageKey: 'padded_envelope', weightOz: 8, signature: 'adult', shipDay: 'today', insuredValue: 599 });
    expect(old.ok && old.input.carrier).toBe('USPS');
    expect(validateLabelQuote({ ...good, carrier: 'FedEx' }).ok).toBe(false);
  });
  it('has no $5,000 stop for UPS, but USPS keeps it', () => {
    expect(labelBlocker({ ...order, subtotal: 8299 }, 'UPS')).toBeNull();
    expect(labelBlocker({ ...order, subtotal: 8299 }, 'USPS')).toMatch(/Registered Mail/);
    expect(labelBlocker({ ...order, payment_status: 'pending' }, 'UPS')).toMatch(/not paid/);
  });
  it('needs the driver / Customer Center hand-off from $1,000 of goods (after the discount)', () => {
    expect(orderGoodsValue({ subtotal: 1050, discount: 100 })).toBe(950);
    expect(upsNeedsHandoff(orderGoodsValue({ subtotal: 1050, discount: 100 }))).toBe(false);
    expect(upsNeedsHandoff(1000)).toBe(true);
    expect(upsNeedsHandoff(8299)).toBe(true);
  });
  it('names the carrier for the emails and tracking, and preselects from what was paid for', () => {
    expect(labelCarrierText('2ndDayAir')).toBe('UPS 2nd Day Air');
    expect(labelCarrierText('Priority')).toBe('USPS Priority Mail');
    expect(serviceCarrier('Ground')).toBe('UPS');
    expect(serviceCarrier('Express')).toBe('USPS');
    expect(serviceCarrier(null)).toBe('USPS');
    expect(upsPreferredService('express')).toBe('NextDayAirSaver');
    expect(upsPreferredService('priority')).toBe('2ndDayAir');
  });
});
