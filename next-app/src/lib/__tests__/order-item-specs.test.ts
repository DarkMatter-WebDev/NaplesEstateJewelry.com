import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { editItemsPayload, saleItemsFromEdit } from '@/components/admin/instant-sale/sale-edit-form';
import { describeChanges, editStateFromOrder, type EditItem, type OrderRowForEdit } from '@/lib/order-edit';
import { orderItemSpecs } from '@/lib/order-item-specs';

// Item specs on the order page and in the reopened sale form (owner, 2026-12-31).
describe('order item specs', () => {
  it('says what was saved, and nothing when nothing was', () => {
    expect(orderItemSpecs({ metal_snapshot: 'Gold', purity_snapshot: '14', gram_weight_snapshot: 18.4, item_year_snapshot: 1950 })).toBe('Gold · 14K · 18.4 g · Ca. 1950');
    expect(orderItemSpecs({ metal_snapshot: null, purity_snapshot: '14K', gram_weight_snapshot: null })).toBe('14K');
    expect(orderItemSpecs({ metal_snapshot: null, purity_snapshot: null, gram_weight_snapshot: 0 })).toBe('');
  });

  const line = (metal: string | null): EditItem => ({
    id: 'line-1', productId: null, title: 'Ring', price: 300, quantity: 1, discount: 0, bullion: false, removed: false, inventoryNumber: null,
    details: { metal, purity: '950', gramWeight: 5, photoUrl: null },
  });

  it('a reopened "Other" piece stays Other, never Gold, and saving it untouched changes nothing', () => {
    for (const metal of [null, 'Palladium', 'Gold']) {
      const cards = saleItemsFromEdit([line(metal)], []);
      expect(cards[0]).toMatchObject({ metal: metal === 'Gold' ? 'Gold' : 'Other', purity: '950', gramWeight: '5' });
      expect(editItemsPayload([line(metal)], cards)).toEqual([line(metal)]);
    }
  });

  it('a reopened trade reads its buy receipt as the signed-in admin: the service role has no grant on it', () => {
    expect(readFileSync('src/lib/sale-edit-server.ts', 'utf8')).not.toMatch(/service\s*\.from\('buy_receipts'\)/);
    expect(readFileSync('src/app/[locale]/admin/instant-sale/trade/page.tsx', 'utf8')).toContain('loadSaleForEdit(createServiceClient(), editId, await createClient())');
  });

  it('a photo added to a listed piece is saved; untouched sends nothing; Remove goes back to the listing’s', () => {
    const listing = 'https://x/listing.webp';
    const own = 'https://x/own.webp';
    const piece = (photoUrl: string | null, listingPhoto?: string | null): EditItem => ({ ...line('Gold'), productId: 'prod-1', details: { metal: 'Gold', purity: '950', gramWeight: 5, photoUrl }, ...(listingPhoto !== undefined ? { listingPhoto } : {}) });
    const save = (before: EditItem, patch: object) => editItemsPayload([before], [{ ...saleItemsFromEdit([before], [])[0], ...patch }])[0].details;

    expect(saleItemsFromEdit([piece(listing, listing)], [])[0].photoUrl).toBeNull();
    expect(saleItemsFromEdit([piece(own, listing)], [])[0]).toMatchObject({ photoUrl: own, selected: { image_urls: [listing] } });
    for (const before of [piece(listing, listing), piece(own, listing), piece(listing), piece(null, listing), piece(null, null)]) {
      expect(save(before, {})).toBeUndefined();
    }
    expect(save(piece(listing, listing), { photoUrl: own })).toEqual({ metal: 'Gold', purity: '950', gramWeight: 5, photoUrl: own });
    expect(save(piece(own, listing), { photoUrl: null })?.photoUrl).toBe(listing);
    expect(save(piece(own, null), { photoUrl: null })?.photoUrl).toBeNull();
    // Another piece picked on the card: the first one's photo does not follow, a new photo does.
    const other = { selected: { id: 'prod-9', title: 'Signet' } };
    expect(save(piece(own, listing), other)).toBeUndefined();
    expect(save(piece(own, listing), { ...other, photoUrl: 'https://x/new.webp' })?.photoUrl).toBe('https://x/new.webp');

    const state = (item: EditItem) => ({ ...editStateFromOrder({ order_items: [] } as unknown as OrderRowForEdit, null), items: [item] });
    const changed = { ...piece(own), details: { metal: 'Silver', purity: null, gramWeight: null, photoUrl: own } };
    expect(describeChanges(state(piece(listing)), state(changed)).map((change) => change.label)).toEqual(['Photo · Ring']);
  });

  it('a metal picked in the form is saved; Other is saved as no metal', () => {
    const [card] = saleItemsFromEdit([line('Gold')], []);
    expect(editItemsPayload([line('Gold')], [{ ...card, metal: 'Silver' }])[0].details?.metal).toBe('Silver');
    expect(editItemsPayload([line('Gold')], [{ ...card, metal: 'Other' }])[0].details?.metal).toBeNull();
  });
});
