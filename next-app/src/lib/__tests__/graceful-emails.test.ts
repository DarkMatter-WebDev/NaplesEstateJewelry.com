import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildFulfillmentUpdateEmailContent } from '@/lib/order-fulfillment-email';
import { inquiryGreetingName } from '@/lib/inquiry-confirmation';
import { buildOfferBuyerEmail, type OfferEmailInput } from '@/lib/offer-emails';
import { buildHoldReleasedEmail, buildPendingReviewEmail } from '@/lib/payment-review-emails';

/** Wording the owner approved from pictures, 2026-12-30. */
const offer: OfferEmailInput = {
  kind: 'declined', isEs: false, customerName: 'Andrea Woods', productTitle: '14K Rope Chain', productUrl: 'https://x/shop/1',
  amount: 450, total: 500, expiresAt: null,
};

describe('graceful customer emails', () => {
  it('offers: thanks first, and says sorry', () => {
    const declined = buildOfferBuyerEmail(offer);
    expect(declined.subject).toBe('Your offer on 14K Rope Chain');
    expect(declined.text).toContain('Thank you for your offer of $450.00 on 14K Rope Chain. We are not able to accept it this time, but we truly appreciate your interest.');
    const expired = buildOfferBuyerEmail({ ...offer, kind: 'expired' });
    expect(expired.subject).toBe('We are sorry we missed your offer on 14K Rope Chain');
    expect(expired.text).toContain('We are sorry that we were not able to answer your offer of $450.00 on 14K Rope Chain in time. If you are still interested, please call or text us.');
    expect(buildOfferBuyerEmail({ ...offer, kind: 'item_sold' }).text).toContain('We are sorry, but the piece sold while your offer was open.');
    expect(buildOfferBuyerEmail({ ...offer, isEs: true }).text).toContain('agradecemos mucho su interés');
    expect(buildOfferBuyerEmail({ ...offer, kind: 'expired', isEs: true }).subject).toBe('Lamentamos no haber respondido a tiempo a su oferta por 14K Rope Chain');
  });

  it('payment review: thanks and an apology, still "not charged"', () => {
    const base = { isEs: false, customerName: 'Andrea Woods', orderNumber: 'NEJ-1', amount: 450, payment: { cardBrand: null, cardLast4: null, source: 'paypal' } };
    expect(buildPendingReviewEmail(base).text).toContain('Once your order is approved, the payment is completed');
    expect(buildHoldReleasedEmail(base).text).toContain('Thank you for your order. We are sorry, but we were not able to approve it. The $450.00 hold on your PayPal has been released, and you were not charged.');
    expect(buildHoldReleasedEmail({ ...base, isEs: true }).text).toContain('Gracias por su pedido. Lo sentimos, pero no pudimos aprobarlo.');
  });

  it('order status: first name, warm words, one ending', () => {
    const order = { order_number: 'NEJ-1', customer_name: 'Andrea Woods', shipping_carrier: null, tracking_number: null };
    const packed = buildFulfillmentUpdateEmailContent(order, 'packed');
    expect(packed.text).toContain('Hi Andrea,');
    expect(packed.text).toContain('Your order has been carefully packed and is almost ready for you.');
    expect(packed.text).toContain('If you have any questions, please call or text us at (239) 404-8505.\nWarm regards,\nNaples Estate Jewelry');
    expect(packed.html).toContain('Warm regards,<br>Naples Estate Jewelry');
    expect(buildFulfillmentUpdateEmailContent(order, 'pending').text).toContain('We are preparing it with care.');
    expect(buildFulfillmentUpdateEmailContent(order, 'cancelled').text).toContain('We hope to help you find another piece soon.');
    const es = buildFulfillmentUpdateEmailContent(order, 'packed', { language: 'es' });
    expect(es.text).toContain('Hola, Andrea:');
    expect(es.html).toContain('Atentamente,<br>Naples Estate Jewelry');
    expect(buildFulfillmentUpdateEmailContent({ ...order, customer_name: '' }, 'packed').text).toContain('Hi there,');
  });

  it('a company name stays whole in the greeting', () => {
    expect(inquiryGreetingName('Woods Antiques LLC')).toBe('Woods Antiques LLC');
    expect(inquiryGreetingName('Andrea Woods')).toBe('Andrea');
  });

  it('tax certificates: never opens with a refusal', () => {
    const source = readFileSync(join(process.cwd(), 'src', 'lib', 'tax-exempt-server.ts'), 'utf8');
    expect(source).not.toContain("couldn't approve");
    expect(source.match(/thank you for sending your certificate/g)).toHaveLength(3);
  });
});
