import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

// Manual-price products only, so no live spot data is needed (as in checkout-discount-draft.test.ts).
vi.mock('@/lib/spot-price', () => ({
  fetchSpotData: async () => ({ source: 'live' as const, gold: 2400, silver: 30, fetchedAt: new Date().toISOString() }),
}));

import { cartShippingEstimate, cartShippingLabel, cartShippingNote, cartShippingPrice } from '../cart-shipping-estimate';
import { buildOrderDraft, isOrderDraftError } from '../checkout-pricing';

function fakeSupabase(price: number) {
  const product = {
    id: 'p1', category: 'rings', metal_type: 'gold', metal_variant: null, title: 'Test Ring', item_year: null,
    price_mode: 'manual', purity: '14k', weight_grams: 3, inventory_number: '1', sku: 'SKU1', gram_weight: 3,
    pricing_multiplier: null, status: 'available', images: [], image_urls: [],
    manual_price_label: `$${price.toLocaleString('en-US')}.00`, asking_price: price, quantity: 1,
  };
  return { from: () => ({ select: () => ({ in: async () => ({ data: [product], error: null }) }) }) } as never;
}

// The cart drawer's shipping drop-down and tax (owner, 2026-12-20, mockup 3 "Build it").

describe('cart drawer estimate', () => {
  it('prices a $517 cart the way the mockup showed', () => {
    const insured = cartShippingEstimate(517, null);
    expect(insured).toMatchObject({ method: 'priority-insured', fee: 29, tax: 32.76, total: 578.76, outsideFloridaTotal: 546 });
    expect(insured.options.map((o) => [o.value, o.fee])).toEqual([
      ['priority-insured', 29],
      ['express-overnight-insured', 55],
      ['local-pickup', 0],
    ]);
    expect(cartShippingEstimate(517, 'express-overnight-insured')).toMatchObject({ fee: 55, tax: 34.32, total: 606.32, outsideFloridaTotal: 572 });
    expect(cartShippingEstimate(517, 'local-pickup')).toMatchObject({ fee: 0, tax: 31.02, total: 548.02, outsideFloridaTotal: null });
  });

  it('drops Express at $5,000 and falls back to Insured (Registered Mail) if it was picked', () => {
    const big = cartShippingEstimate(6000, 'express-overnight-insured');
    expect(big.options.map((o) => o.value)).not.toContain('express-overnight-insured');
    expect(big).toMatchObject({ method: 'priority-insured', fee: 99 });
    expect(cartShippingNote('priority-insured', 6000, false, '6240 Shirley St')).toBe('USPS Registered Mail, fully insured, 2–10 business days.');
    expect(cartShippingNote('priority-insured', 4999, false, '6240 Shirley St')).toBe('USPS Priority Mail, fully insured.');
  });

  it('ignores a stored value that is not a method', () => {
    expect(cartShippingEstimate(100, 'carrier-pigeon').method).toBe('priority-insured');
  });

  it('matches what checkout charges a Florida address for the same cart and method', async () => {
    const cases = [['priority-insured', 517], ['express-overnight-insured', 2600], ['local-pickup', 517], ['priority-insured', 16000]] as const;
    for (const [method, price] of cases) {
      const draft = await buildOrderDraft(fakeSupabase(price), [{ productId: 'p1', quantity: 1 }], method, 'FL');
      expect(isOrderDraftError(draft)).toBe(false);
      if (isOrderDraftError(draft)) return;
      const estimate = cartShippingEstimate(draft.subtotal, method);
      expect([estimate.fee, estimate.tax, estimate.total]).toEqual([draft.shippingFee, draft.tax, draft.total]);
      // Outside Florida, checkout charges no tax: the drawer's second line.
      const outside = await buildOrderDraft(fakeSupabase(price), [{ productId: 'p1', quantity: 1 }], method, 'OH');
      expect(isOrderDraftError(outside)).toBe(false);
      if (isOrderDraftError(outside)) return;
      expect(estimate.outsideFloridaTotal ?? estimate.total).toBe(outside.total);
    }
  });

  it('labels: short names and whole-dollar prices', () => {
    expect(`${cartShippingLabel('priority-insured', false)} · ${cartShippingPrice(29, false)}`).toBe('Insured Shipping · $29');
    expect(`${cartShippingLabel('express-overnight-insured', false)} · ${cartShippingPrice(55, false)}`).toBe('Express 1–2 Day · $55');
    expect(`${cartShippingLabel('local-pickup', false)} · ${cartShippingPrice(0, false)}`).toBe('Local Pickup, Naples · Free');
    expect(cartShippingPrice(0, true)).toBe('Gratis');
  });

  it('the drawer and checkout share the one remembered choice', () => {
    const src = (file: string) => readFileSync(join(process.cwd(), 'src', file), 'utf8');
    const drawer = src('components/cart/CartDrawer.tsx');
    expect(drawer).toContain('useShippingChoice()');
    expect(drawer).toContain('cartShippingEstimate(subtotal, shippingChoice)');
    // The old estimate taxed the items alone, with no shipping, for every buyer.
    expect(drawer).not.toContain('calculateFlSalesTax(subtotal)');
    const checkout = src('components/checkout/CheckoutClient.tsx');
    expect(checkout).toContain('const [shippingChoice, setShippingMethod] = useShippingChoice();');
  });
});
