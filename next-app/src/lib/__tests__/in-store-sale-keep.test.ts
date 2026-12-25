import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { KEPT_SALE_MS, keptSaleHasContent, keptSaleSummary, parseKeptSale, sanitizeKeptSaleForm } from '@/lib/in-store-sale-keep';

const NOW = Date.UTC(2026, 11, 25, 18, 0); // 1:00 PM in Naples
const item = (over: Record<string, unknown> = {}) => ({ mode: 'unlisted', productId: null, title: '14K rope chain', metal: 'Gold', gramWeight: '', purity: '', price: '1160', photoUrl: null, bullion: false, ...over });
const typed = (over: Record<string, unknown> = {}) => ({ items: [item()], customer: { firstName: 'Dana', lastName: 'Sample', phone: '', email: '' }, ...over });
const stored = (form: unknown, savedAt = NOW - 1000, recordPressed = false) => JSON.stringify({ savedAt, recordPressed, form });

describe('kept In-store sale', () => {
  it('comes back as typed', () => {
    const kept = parseKeptSale(stored(typed({
      note: 'trade', emailCopy: true, receiptLanguage: 'es', discount: { kind: 'percent', value: '10' },
      payments: { paidBy: 'cash', split: true, lines: [{ method: 'cash', amount: '500', typed: true }, { method: 'zelle', amount: '', typed: false }], wire: { paidOn: '2026-12-24', memo: 'x' } },
      delivery: { method: 'ship', mailingOn: false, address: { line1: '1 Main St', line2: '', city: 'Naples', state: 'FL', zip: '34109' }, shipping: 'custom', customFee: '25' },
    })), NOW);
    expect(kept?.form.items[0]).toMatchObject({ mode: 'unlisted', title: '14K rope chain', price: '1160' });
    expect(kept?.form.payments).toEqual({ paidBy: 'cash', split: true, lines: [{ method: 'cash', amount: '500', typed: true }, { method: 'zelle', amount: '', typed: false }], wire: { paidOn: '2026-12-24', memo: 'x' } });
    expect(kept?.form.delivery).toMatchObject({ method: 'ship', shipping: 'custom', customFee: '25' });
    expect(kept?.form).toMatchObject({ note: 'trade', emailCopy: true, receiptLanguage: 'es', discount: { kind: 'percent', value: '10' } });
  });

  it('is gone after 24 hours, when blank, and when damaged', () => {
    expect(parseKeptSale(stored(typed(), NOW - KEPT_SALE_MS + 1), NOW)).not.toBeNull();
    expect(parseKeptSale(stored(typed(), NOW - KEPT_SALE_MS), NOW)).toBeNull();
    expect(parseKeptSale(stored({}), NOW)).toBeNull();
    expect(parseKeptSale('{oops', NOW)).toBeNull();
    expect(parseKeptSale(null, NOW)).toBeNull();
    expect(keptSaleHasContent(sanitizeKeptSaleForm({ items: [item({ title: '', price: '' })] }))).toBe(false);
  });

  it('never keeps a photo or anything from the ID on file', () => {
    const form = sanitizeKeptSaleForm(typed({
      items: [item({ photoUrl: 'https://x.supabase.co/storage/v1/object/public/product-images/sale-photos/a.webp' })],
      idFile: { idPhoto: { url: 'https://secret' } }, thumbprint: 'secret',
      tax: { enabled: true, photoPath: 'secret/cert.jpg', photoMime: 'image/jpeg' },
      itemPhotos: [1, 9], certificatePhoto: true,
    }));
    expect(form.items[0].photoUrl).toBeNull();
    expect(JSON.stringify(form)).not.toMatch(/secret|idFile|thumbprint|photoPath/);
    expect(form.itemPhotos).toEqual([1]);
    expect(form.certificatePhoto).toBe(true);
  });

  it('says who, how many, how much and when', () => {
    const kept = parseKeptSale(stored(typed({ items: [item(), item({ title: 'Ring', price: '300' })] }), Date.UTC(2026, 11, 25, 16, 42)), NOW)!;
    expect(keptSaleSummary(kept, new Date(NOW))).toEqual({ sale: 'Dana Sample · 2 items · $1,460.00', when: 'today 11:42 AM' });
    const late = parseKeptSale(stored(typed(), Date.UTC(2026, 11, 24, 21, 10)), NOW)!;
    expect(keptSaleSummary(late, new Date(NOW)).when).toBe('yesterday 4:10 PM');
  });

  it('remembers that Record was pressed, so a sale is not entered twice', () => {
    expect(parseKeptSale(stored(typed(), NOW - 1000, true), NOW)?.recordPressed).toBe(true);
  });

  it('is dropped when the sale is recorded, on Clear and on sign-out, and never used on an edit', () => {
    const src = (path: string) => readFileSync(join(process.cwd(), 'src', path), 'utf8').replace(/\r\n/g, '\n');
    const form = src('components/admin/InStoreSaleForm.tsx');
    expect(form).toContain('      dropKept();\n      const paper');
    expect(form).toContain('setPrintNote(null);\n    dropKept();');
    expect(form).toContain('const keeping = !edit && !recorded;');
    for (const path of ['components/admin/AdminShell.tsx', 'components/account/SignOutButton.tsx']) {
      expect(src(path)).toMatch(/auth\.signOut\(\);\n\s+forgetKeptSale\(\);/);
    }
  });
});
