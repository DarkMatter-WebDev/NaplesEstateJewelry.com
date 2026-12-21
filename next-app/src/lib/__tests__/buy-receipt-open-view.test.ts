import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { BuyReceiptRow } from '../buy-receipts';

// next/font cannot run under vitest: the paper only needs a class name.
vi.mock('@/lib/signature-font', () => ({ signatureFont: { className: 'sig' } }));

import BuyReceiptDetail from '../../components/admin/buy-receipts/BuyReceiptDetail';

// Owner, 2026-12-20 (mockup 1, "Build it"): a receipt opened from the Log shows as the SAME form it was
// filled in on — every box, the ◇ ones too — locked; Edit unlocks it; the paper is behind "Printed copy".

const base: BuyReceiptRow = {
  id: '00000000-0000-4000-8000-000000000001', seq: 142, receipt_number: 'BUY-00142', status: 'recorded',
  seller_name: 'Jane M Sample', seller_last_name: 'Sample', seller_first_name: 'Jane', seller_middle_name: 'M',
  seller_phone: '(239) 555-0142', seller_email: null, seller_street: '1 Example Rd', seller_apt: null,
  seller_city: 'Naples', seller_state: 'FL', seller_zip: '34109', seller_id_type: 'Driver license', seller_id_last4: '0000',
  seller_id_number: 'S000-000-00-000-0', seller_id_issued_by: 'FL', seller_country: 'US', seller_dob: '1958-01-02',
  seller_gender: 'F', seller_race: 'W', seller_height_in: 64, seller_weight_lb: 135, seller_hair: 'GRY', seller_eyes: 'BLU',
  seller_employer: 'Retired', seller_work_phone: null, seller_marks: 'Small tattoo, left wrist',
  seller_id_photo_path: null, seller_thumbprint_path: null,
  items: [{ qty: 1, description: '14k rope chain', amount: 860, type: 'chain', metal: 'yellow_gold', karat: '14K', grams: 18.4 }],
  total: 860, payments: [{ method: 'check', reference: '2214', amount: 860 }], notes: null, seller_language: 'en',
  print_requested_at: null, print_requested_by: null, print_copies_plain: 0, print_copies_with_id: 1, print_copies_seller: 1,
  emailed_at: null, emailed_to: null, print_claimed_at: null, print_claimed_by: null, printed_at: null, print_count: 0,
  void_reason: null, voided_at: null, voided_by: null, duplicated_from: null, created_by: null, created_by_email: null,
  updated_by_email: null, created_at: '2026-12-18T16:12:00Z', updated_at: '2026-12-18T16:12:00Z',
};

const render = (row: BuyReceiptRow) => renderToStaticMarkup(createElement(BuyReceiptDetail, { adminBasePath: '/admin', initialReceipt: row }));
const selected = (html: string, label: string) => new RegExp(`<option value="[^"]*" selected="">${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</option>`).test(html);

describe('buy receipt opened from the Log', () => {
  it('shows every box of the form, the never-printed ones included, locked', () => {
    const html = render(base);
    expect(html).toContain('<fieldset disabled="" class="brs-view-set">');
    // The ◇ boxes the printed copy leaves out.
    expect(selected(html, '5&#x27; 04&quot;')).toBe(true);
    expect(selected(html, 'Gray')).toBe(true);
    expect(selected(html, 'Blue')).toBe(true);
    expect(selected(html, 'White')).toBe(true);
    expect(selected(html, 'Female')).toBe(true);
    expect(html).toContain('value="135"');
    expect(html).toContain('value="Retired"');
    expect(html).toContain('value="Small tattoo, left wrist"');
    expect(html).toContain('value="S000-000-00-000-0"');
    expect(html).toContain('value="Sample"');
    // Nothing to add or remove while locked; the photo strips have no buttons.
    expect(html).not.toContain('+ Add item');
    expect(html).not.toContain('Remove row 1');
    expect(html).not.toContain('Add another payment method');
    expect(html).not.toContain('Choose a photo');
    expect(html).not.toContain('Choose a file');
    // The paper is one tap away, and Edit is offered.
    expect(html).toContain('Printed copy');
    expect(html).toMatch(/<button type="button" class="gold-button text-xs">Edit<\/button>/);
    expect(html).not.toContain('SHOP COPY');
  });

  it('opens a void receipt locked, with no Edit', () => {
    const html = render({ ...base, status: 'void', void_reason: 'Typed twice', voided_at: '2026-12-19T10:00:00Z' });
    expect(html).toContain('<fieldset disabled="" class="brs-view-set">');
    expect(html).toContain('A void receipt cannot be changed.');
    expect(html).not.toMatch(/>Edit</);
  });

  it('shows a Trade-in receipt with its credit line, and its Edit still goes to the Trade-in screen', () => {
    const html = render({
      ...base,
      total: 1000,
      payments: [
        { method: 'trade_credit' as never, reference: 'NEJ-1001', amount: 700, order_id: 'order-1' },
        { method: 'cash', reference: null, amount: 300 },
      ],
    });
    expect(html).toContain('Trade-in credit toward this sale');
    expect(html).toContain('value="700.00"');
    expect(html).toContain('href="/admin/instant-sale/trade?edit=order-1"');
    expect(selected(html, 'Cash')).toBe(true);
  });
});
