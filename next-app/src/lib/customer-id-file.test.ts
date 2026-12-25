import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { EMPTY_ID_FILE, idPictureLabel, type KeptIdRow } from './customer-id-file';
import { fillSaleAddress } from './customer-fill';
import { mergePeople, type LookupOrder, type LookupReceipt } from './customer-lookup';
import { isMissingKeptTable, loadIdFileForContact } from './customer-lookup-server';
import { eraseKeptPicture, keepIdFromReceipt } from './customer-id-keep-server';

const receipt = (over: Partial<LookupReceipt> = {}): LookupReceipt => ({
  id: 'r1', receipt_number: 'BUY-1', seller_name: 'Dana Sample', seller_first_name: 'Dana', seller_last_name: 'Sample',
  seller_phone: '(239) 555-0100', seller_email: null, seller_id_photo_path: null, seller_thumbprint_path: null,
  status: 'recorded', created_at: '2026-11-01T15:00:00Z', ...over,
});
const order = (over: Partial<LookupOrder> = {}): LookupOrder => ({
  id: 'o1', order_number: 'NEJ-1', customer_name: 'Dana Sample', customer_email: null, customer_phone: '239-555-0100',
  payment_method: 'in_store_cash', created_at: '2026-12-01T15:00:00Z', ...over,
});
const kept = (over: Partial<KeptIdRow> = {}): KeptIdRow => ({
  id: 'k1', name: 'Dana Sample', first_name: 'Dana', last_name: 'Sample', phone: '2395550100', email: null,
  id_photo_path: 'kept/k1/id-photo.webp', thumbprint_path: null, receipt_number: 'BUY-9', taken_at: '2026-10-01T15:00:00Z', ...over,
});

describe('the newest ID picture of each kind', () => {
  it('takes each from whichever receipt has it, void ones too, and a void one is not a visit', () => {
    const [p] = mergePeople([
      receipt({ id: 'new', created_at: '2026-12-10T00:00:00Z' }),
      receipt({ id: 'void', status: 'void', created_at: '2026-12-05T00:00:00Z', seller_id_photo_path: 'v.webp' }),
      receipt({ id: 'old', created_at: '2026-10-01T00:00:00Z', seller_id_photo_path: 'o.webp', seller_thumbprint_path: 't.webp' }),
    ], []);
    expect(p.idFile.idPhoto).toMatchObject({ id: 'void', path: 'v.webp' });
    expect(p.idFile.thumbprint).toMatchObject({ id: 'old', path: 't.webp' });
    expect(p.lastReceipt?.id).toBe('new');
    expect(p.visits).toHaveLength(2);
  });

  it('joins a kept picture to a buyer, and lists a person who has only that', () => {
    const [buyer] = mergePeople([], [order()], [kept()]);
    expect(buyer.idFile.idPhoto).toMatchObject({ kind: 'kept', id: 'k1' });
    const [alone] = mergePeople([], [], [kept()]);
    expect(alone).toMatchObject({ first: 'Dana', visits: [], lastReceipt: null });
    expect(mergePeople([receipt({ status: 'void', seller_id_photo_path: 'v.webp' })], [])).toEqual([]);
  });

  it('never gives one person the ID of another with the same name', () => {
    const people = mergePeople([receipt({ seller_phone: '(239) 555-0199', seller_id_photo_path: 'x.webp' })], [order()]);
    expect(people).toHaveLength(2);
    expect(people.find((p) => p.phone === '239-555-0100')?.idFile).toEqual(EMPTY_ID_FILE);
    const withVoid = mergePeople([receipt({ status: 'void', seller_phone: '(239) 555-0199', seller_id_photo_path: 'x.webp' })], [order()]);
    expect(withVoid[0].idFile).toEqual(EMPTY_ID_FILE);
  });

  it('labels a picture with its receipt and date', () => {
    expect(idPictureLabel({ receiptNumber: 'BUY-00031', at: '2026-11-09T17:00:00Z' })).toBe('BUY-00031 · Nov 9, 2026');
  });
});

describe('the mailing address', () => {
  const ship = { line1: '1 A St', line2: null, city: 'Naples', state: 'FL', postal_code: '34109' };
  const a = { line1: '1 A St', line2: '', city: 'Naples', state: 'FL', zip: '34109' };
  const none = { line1: '', line2: '', city: '', state: '', zip: '' };

  it('comes from a receipt before an order, and never from a gift', () => {
    expect(mergePeople([], [order({ shipping_address: ship })])[0].address).toEqual(a);
    expect(mergePeople([], [order({ shipping_address: ship, is_gift: true })])[0].address).toBeNull();
    const both = mergePeople([receipt({ seller_street: '2 B St', seller_city: 'Naples', seller_state: 'FL', seller_zip: '34102' })], [order({ shipping_address: ship })]);
    expect(both[0].address?.line1).toBe('2 B St');
  });

  it('fills as one piece, only over empty boxes or its own fill, and Clear takes it back', () => {
    expect(fillSaleAddress(none, a, null)).toEqual({ address: a, filled: a });
    const typed = { ...none, city: 'Miami' };
    expect(fillSaleAddress(typed, a, null)).toEqual({ address: typed, filled: null });
    expect(fillSaleAddress(a, null, a)).toEqual({ address: none, filled: null });
    expect(fillSaleAddress({ ...a, line1: '9 Z St' }, null, a).address.line1).toBe('9 Z St');
  });
});

/** Just enough of the Supabase client for the order page's lookup. */
function lookupClient(receipts: LookupReceipt[], keptRows: KeptIdRow[] | string) {
  const calls: string[] = [];
  const from = (table: string) => {
    const result = table === 'buy_receipts' ? { data: receipts, error: null, count: receipts.length }
      : typeof keptRows === 'string' ? { data: null, error: { message: keptRows }, count: null } : { data: keptRows, error: null, count: keptRows.length };
    const query: Record<string, unknown> = { then: (done: (value: unknown) => unknown) => Promise.resolve(result).then(done) };
    for (const step of ['select', 'in', 'order', 'range', 'ilike']) query[step] = (column: string) => { if (step === 'ilike') calls.push(`${table}.${column}`); return query; };
    return query;
  };
  return { client: { from } as never, calls };
}

describe("the order page's lookup", () => {
  it('goes by phone or email, never by name, and drops a near match', async () => {
    const { client, calls } = lookupClient([
      receipt({ id: 'other', seller_phone: '(239) 555-01009', seller_id_photo_path: 'wrong.webp', created_at: '2026-12-20T00:00:00Z' }),
      receipt({ id: 'mine', seller_id_photo_path: 'right.webp' }),
    ], []);
    const file = await loadIdFileForContact(client, { phone: '2395550100', email: null });
    expect(file.idPhoto?.path).toBe('right.webp');
    expect(calls.sort()).toEqual(['buy_receipts.seller_phone', 'customer_id_files.phone']);
    const nobody = lookupClient([receipt({ seller_id_photo_path: 'x.webp' })], []);
    expect(await loadIdFileForContact(nobody.client, { phone: null, email: '' })).toEqual(EMPTY_ID_FILE);
    expect(nobody.calls).toEqual([]);
  });

  it('works before the SQL has run', async () => {
    const message = "Could not find the table 'public.customer_id_files' in the schema cache";
    expect(isMissingKeptTable(message)).toBe(true);
    expect(isMissingKeptTable('permission denied for table customer_id_files')).toBe(false);
    const { client } = lookupClient([receipt({ seller_id_photo_path: 'right.webp' })], message);
    expect((await loadIdFileForContact(client, { phone: '2395550100', email: null })).idPhoto?.path).toBe('right.webp');
  });
});

describe('keeping the pictures of a deleted receipt', () => {
  const source = {
    receipt_number: 'BUY-1', seller_name: 'Dana Sample', seller_first_name: 'Dana', seller_last_name: 'Sample', seller_phone: '2395550100',
    seller_email: null, seller_id_photo_path: 'receipts/r1/a.webp', seller_thumbprint_path: 'receipts/r1/thumbprint-b.webp', created_at: '2026-11-01T15:00:00Z',
  };
  function keepClient({ copyFails = '', insertError = null as string | null } = {}) {
    const copy = vi.fn(async (from: string) => ({ error: copyFails && from.includes(copyFails) ? { message: 'no' } : null }));
    const remove = vi.fn(async () => ({ error: null }));
    const insert = vi.fn(async () => ({ error: insertError ? { message: insertError } : null }));
    const eq = vi.fn(async () => ({ error: null }));
    return { copy, remove, insert, eq, client: { storage: { from: () => ({ copy, remove }) }, from: () => ({ insert, delete: () => ({ eq }) }) } as never };
  }

  it('copies both and remembers whose they are; undo takes the row and the copies back', async () => {
    const db = keepClient();
    const result = await keepIdFromReceipt(db.client, source, 'admin');
    expect('undo' in result).toBe(true);
    expect(db.insert).toHaveBeenCalledWith(expect.objectContaining({ phone: '2395550100', receipt_number: 'BUY-1', id_photo_path: expect.stringMatching(/^kept\/.+\/id-photo\.webp$/) }));
    if ('undo' in result) await result.undo();
    expect(db.eq).toHaveBeenCalledTimes(1);
    expect(db.remove).toHaveBeenCalledTimes(1);
  });

  it('is all or nothing: a failed copy or a missing table leaves no copy behind', async () => {
    const half = keepClient({ copyFails: 'thumbprint' });
    expect(await keepIdFromReceipt(half.client, source, null)).toMatchObject({ status: 502 });
    expect(half.remove).toHaveBeenCalledTimes(1);
    expect(half.insert).not.toHaveBeenCalled();
    const noTable = keepClient({ insertError: "Could not find the table 'public.customer_id_files' in the schema cache" });
    expect(await keepIdFromReceipt(noTable.client, source, null)).toMatchObject({ status: 409, error: expect.stringContaining('Nothing was deleted.') });
    expect(noTable.remove).toHaveBeenCalledTimes(1);
  });

  it('happens before anything of the receipt is removed', () => {
    const route = readFileSync(join(process.cwd(), 'src/app/api/admin/buy-receipts/[id]/route.ts'), 'utf8');
    expect(route.indexOf('await keepIdFromReceipt(')).toBeGreaterThan(-1);
    expect(route.indexOf('await keepIdFromReceipt(')).toBeLessThan(route.indexOf('bucket.remove([...paths])'));
  });
});

describe('erasing a kept picture (mockup 3)', () => {
  function eraseClient({ print = 'kept/k1/thumbprint.webp' as string | null, stays = false, rowFails = false, row = true } = {}) {
    const remove = vi.fn(async () => ({ error: null }));
    const list = vi.fn(async () => ({ data: stays ? [{ name: 'id-photo.webp' }] : [], error: null }));
    const done = { eq: async () => ({ error: rowFails ? { message: 'no' } : null }) };
    const update = vi.fn(() => done);
    const del = vi.fn(() => done);
    const data = row ? { id_photo_path: 'kept/k1/id-photo.webp', thumbprint_path: print, receipt_number: 'BUY-9' } : null;
    const client = {
      storage: { from: () => ({ remove, list }) },
      from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data, error: null }) }) }), update, delete: del }),
    } as never;
    return { client, remove, update, del };
  }

  it('erases only the one asked for, and the row only when it holds nothing else', async () => {
    const both = eraseClient();
    expect(await eraseKeptPicture(both.client, 'k1', 'idPhoto')).toEqual({ receiptNumber: 'BUY-9' });
    expect(both.remove).toHaveBeenCalledWith(['kept/k1/id-photo.webp']);
    expect(both.update).toHaveBeenCalledWith({ id_photo_path: null });
    expect(both.del).not.toHaveBeenCalled();
    const one = eraseClient({ print: null });
    await eraseKeptPicture(one.client, 'k1', 'idPhoto');
    expect(one.del).toHaveBeenCalledTimes(1);
    expect(one.update).not.toHaveBeenCalled();
  });

  it('never says erased when the picture is still there, the record failed or there is nothing', async () => {
    const still = eraseClient({ stays: true });
    expect(await eraseKeptPicture(still.client, 'k1', 'idPhoto')).toMatchObject({ status: 502 });
    expect(still.update).not.toHaveBeenCalled();
    expect(await eraseKeptPicture(eraseClient({ rowFails: true }).client, 'k1', 'idPhoto')).toMatchObject({ status: 500 });
    const none = eraseClient({ row: false });
    expect(await eraseKeptPicture(none.client, 'k1', 'idPhoto')).toMatchObject({ status: 404 });
    expect(none.remove).not.toHaveBeenCalled();
  });

  it('is admin only, and offered only for a kept picture', () => {
    const route = readFileSync(join(process.cwd(), 'src/app/api/admin/customer-id-files/[id]/route.ts'), 'utf8');
    expect(route).toContain('const admin = await requireAdmin();');
    expect(route).not.toContain('createServiceClient');
    const box = readFileSync(join(process.cwd(), 'src/components/admin/IdOnFileBox.tsx'), 'utf8');
    expect(box.indexOf("shown.kind === 'receipt' ?")).toBeGreaterThan(-1);
    expect(box.indexOf("shown.kind === 'receipt' ?")).toBeLessThan(box.indexOf('id-file-erase'));
  });
});

describe('⛔ the ID never leaves Admin', () => {
  const walk = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : /\.tsx?$/.test(name) && !name.includes('.test.') ? [path] : [];
  });

  it('only the two sale forms and the order page show the box', () => {
    const users = walk(join(process.cwd(), 'src')).filter((path) => readFileSync(path, 'utf8').includes('<IdOnFileBox')).map((path) => path.split(/[\\/]/).pop()).sort();
    expect(users).toEqual(['InStoreSaleForm.tsx', 'OrderDetailPanel.tsx', 'RemoteSaleForm.tsx']);
  });

  it('the table is admin-only', () => {
    const sql = readFileSync(join(process.cwd(), '..', 'supabase', 'customer-id-files-2026-12.sql'), 'utf8');
    expect(sql).toContain('enable row level security');
    expect(sql).toContain('revoke all on public.customer_id_files from anon;');
    expect(sql).not.toMatch(/grant [^;]*to (anon|service_role)/);
  });
});
