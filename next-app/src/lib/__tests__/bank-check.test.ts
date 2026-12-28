import { describe, expect, it } from 'vitest';
import { bankCheck, deviceLabel } from '@/lib/bank-check';
import type { PaymentChecks } from '@/lib/payment-review';
import { toPublicOrderView } from '@/lib/order-lookup';
import { buyerChose, describeShippingService, mayBeRegisteredMail, shippedBy } from '@/lib/shipping-service';

const checks = (source: string, threeDS: [string | null, string | null, string | null] | null) => ({
  source, threeDS: threeDS && { enrollment: threeDS[0], authentication: threeDS[1], liabilityShift: threeDS[2] },
}) as unknown as PaymentChecks;

describe('bankCheck', () => {
  it('says yes only when the bank itself confirmed the buyer', () => {
    expect(bankCheck(checks('card', ['Y', 'Y', 'POSSIBLE']), 'approve').tone).toBe('yes');
    expect(bankCheck(checks('card', ['Y', 'A', 'POSSIBLE']), 'approve')).toMatchObject({ tone: 'no', title: 'Bank verified: no' });
    expect(bankCheck(checks('card', ['Y', 'Y', 'NO']), 'approve').tone).toBe('no');
  });
  it('tells "not run" from "didn’t finish"', () => {
    expect(bankCheck(checks('card', null), 'approve').text).toBe('This card’s bank didn’t check the buyer. That’s common with U.S. cards. On an expensive piece, call the buyer before you approve.');
    expect(bankCheck(checks('card', ['N', null, 'NO']), 'approve').text).toContain('common with U.S. cards');
    expect(bankCheck(checks('card', ['Y', 'U', 'UNKNOWN']), 'accept').text).toBe('The bank’s check didn’t finish. Call the buyer before you accept.');
    expect(bankCheck(checks('card', null), null).text).not.toContain('call');
  });
  it('does not apply to accounts and wallets, and never guesses an old order', () => {
    expect(bankCheck(checks('paypal', null), 'approve').text).toContain('PayPal checked the buyer');
    expect(bankCheck(checks('venmo', null), 'approve').text).toContain('Venmo checked the buyer');
    expect(bankCheck(checks('apple_pay', null), 'approve').tone).toBe('none');
    expect(bankCheck(null, 'approve').title).toBe('Bank verified: not recorded');
  });
});

describe('deviceLabel', () => {
  it.each([
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1', 'iPhone · Safari'],
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0', 'Windows computer · Edge'],
    ['Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36', 'Android phone · Chrome'],
    ['curl/8', null],
    [null, null],
  ])('%s', (ua, label) => expect(deviceLabel(ua)).toBe(label));
});

describe('shippedBy', () => {
  const order = { shipping_method: 'shipping', fulfillment_status: 'shipped', shipping_carrier: 'UPS', tracking_number: '1Z999AA10123456784' };
  it('needs a shipped order with a carrier', () => {
    expect(shippedBy(order)).toEqual({ carrier: 'UPS', tracking: '1Z999AA10123456784' });
    expect(shippedBy({ ...order, fulfillment_status: 'pending' })).toBeNull();
    expect(shippedBy({ ...order, shipping_carrier: ' ' })).toBeNull();
    expect(shippedBy({ ...order, shipping_method: 'pickup' })).toBeNull();
    expect(shippedBy({ ...order, shipping_carrier: 'USPS', tracking_number: '9400111899223344556677' })?.tracking).toBe('9400 1118 9922 3344 5566 77');
  });
  it('drops Registered Mail only when the carrier rules it out', () => {
    expect(mayBeRegisteredMail('USPS')).toBe(true);
    expect(mayBeRegisteredMail('USPS Priority Express')).toBe(false);
    expect(mayBeRegisteredMail('UPS')).toBe(false);
  });
  it('the customer lookup stops saying Registered Mail once it went by UPS', () => {
    const placed = { ...order, shipping_fee: 99, subtotal: 6500, total: 6599, order_items: [], created_at: '2026-12-15T16:20:00Z' };
    const kind = (extra: object) => toPublicOrderView({ ...placed, ...extra } as never).deliveryKind;
    expect(kind({})).toBe('priority');
    expect(kind({ shipping_carrier: 'USPS' })).toBe('registered');
    expect(kind({ fulfillment_status: 'pending' })).toBe('registered');
  });
  it('names no choice the buyer never made', () => {
    expect(buyerChose({ kind: 'unknown', label: 'Shipping', detail: '' } as ReturnType<typeof describeShippingService>)).toBeNull();
  });
});
