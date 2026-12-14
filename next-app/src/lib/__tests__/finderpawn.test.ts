import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BUY_ITEM_METALS, BUY_ITEM_TYPES, SELLER_EYES, SELLER_HAIR, finderPawnHeightCode, formatHeightInches, itemDetailLine } from '@/lib/buy-receipt-details';
import { sampleBuyReceipt, type BuyReceiptRow } from '@/lib/buy-receipts';
import {
  FINDERPAWN_BOOKMARKLET_SOURCE,
  FINDERPAWN_EMPLOYEE,
  FINDERPAWN_MARKER,
  FINDERPAWN_START_ISO,
  buildFinderPawnTicket,
  finderPawnApplies,
  finderPawnBookmarkletHref,
  finderPawnClipboardText,
  finderPawnMissing,
} from '@/lib/finderpawn';

// 20:42 UTC on Dec 4 is 3:42 PM in Naples.
const FULL: BuyReceiptRow = {
  ...sampleBuyReceipt('2026-12-04T20:42:00.000Z'),
  receipt_number: 'BUY-00142',
  seller_name: 'Maria Teresa Lopez',
  seller_first_name: 'Maria',
  seller_middle_name: 'Teresa',
  seller_last_name: 'Lopez',
  seller_phone: '(239) 555-0142',
  seller_street: '1250 Pine Ridge Rd Apt 4',
  seller_city: 'Naples',
  seller_state: 'FL',
  seller_zip: '34108',
  seller_country: 'US',
  seller_dob: '1961-03-14',
  seller_id_type: 'Driver license',
  seller_id_number: 'L120-456-78-912-0',
  seller_id_last4: '9120',
  seller_id_issued_by: 'FL',
  seller_gender: 'F',
  seller_race: 'H',
  seller_height_in: 64,
  seller_weight_lb: 135,
  seller_hair: 'BRO',
  seller_eyes: 'HAZ',
  seller_employer: 'Retired',
  seller_apt: '4B',
  seller_work_phone: '+1 (239) 555-0199',
  seller_marks: 'Tattoo left forearm',
  items: [
    { qty: 1, description: '14k yellow gold rope chain, 20 in', amount: 1180, type: 'chain', metal: 'yellow_gold', karat: '14K', grams: 18.6 },
    { qty: 1, description: '1 oz gold Krugerrand', amount: 3950, type: 'coin', metal: 'yellow_gold', karat: '22K', grams: 33.9 },
    { qty: 1, description: 'Band', amount: 300, type: 'ring', metal: 'rose_gold', karat: '14K' },
  ],
  total: 5430,
};

describe('buildFinderPawnTicket', () => {
  const ticket = buildFinderPawnTicket(FULL);

  it('fills the seller boxes with FinderPawn’s own codes and formats', () => {
    expect(ticket.marker).toBe(FINDERPAWN_MARKER);
    expect(ticket.fields).toEqual({
      TransDate: '12/04/2026',
      Time: '15:42',
      LastName: 'Lopez',
      FirstName: 'Maria',
      MiddleName: 'Teresa',
      DOB: '03/14/1961',
      Street: '1250 Pine Ridge Rd Apt 4',
      Suite: '4B',
      City: 'Naples',
      Zip: '34108',
      HPH: '2395550142',
      WorkPhone: '2395550199',
      Weight: '135',
      Employer: 'Retired',
      Marks: 'Tattoo left forearm',
      IDNumber: 'L120-456-78-912-0',
      EmployeeID: 'Christopher Surette',
    });
    expect(ticket.selects).toMatchObject({
      TransactionType: { value: 'B' },
      Country: { value: 'US' },
      State: { value: 'FL' },
      Gender: { value: 'F', text: 'Female' },
      Race: { value: 'H', text: 'Hispanic' },
      Height: { value: '504', text: `5' 04"` },
      HairColor: { value: 'BRO', text: 'Brown' },
      EyeColor: { value: 'HAZ', text: 'Hazel' },
      IDType: { value: 'DL', text: "Driver's License" },
      IssueBy: { value: 'FL' },
    });
    // FinderPawn numbers its own tickets (its Control Number box is read-only).
    expect(ticket.fields).not.toHaveProperty('ControlNumber');
    expect(FINDERPAWN_EMPLOYEE).toBe('Christopher Surette');
  });

  it('sends jewelry to the Jewelry window and coins / bars to the Article window, our number in Owner Number', () => {
    expect(ticket.items[0]).toEqual({
      kind: 'jewelry',
      label: '1. 14k yellow gold rope chain, 20 in',
      fields: { JW_Description: '14k yellow gold rope chain, 20 in', JW_Amount: '1180.00', JW_OwnerNumber: 'BUY-00142', JW_Karat: '14K', JW_Weight: '18.6 g' },
      selects: { JW_JewelryType: { value: 'C', text: 'Chain' }, JW_Metal: { value: 'Y', text: 'Yellow gold' } },
    });
    expect(ticket.items[1]).toEqual({
      kind: 'article',
      label: '2. 1 oz gold Krugerrand',
      fields: { AR_Description: '1 oz gold Krugerrand — Yellow gold, 22K, 33.9 g', AR_Amount: '3950.00', AR_OwnerNumber: 'BUY-00142' },
      selects: { AR_ArticleType: { value: 'KCOIN', text: 'Coin Sets (Commerative/Collector)' } },
    });
    // FinderPawn has no rose gold: Other, and the description says so.
    expect(ticket.items[2].selects.JW_Metal).toEqual({ value: 'X', text: 'Other' });
    expect(ticket.items[2].fields.JW_Description).toBe('Band (rose gold)');
  });

  it('sends a line saved before the item details as jewelry, "Other", and blanks no box', () => {
    const old = buildFinderPawnTicket(sampleBuyReceipt('2026-12-04T20:42:00.000Z'));
    expect(old.items[0].selects.JW_JewelryType).toEqual({ value: 'X', text: 'Other' });
    expect(old.items[0].selects).not.toHaveProperty('JW_Metal');
    expect(old.fields).not.toHaveProperty('IDNumber');
    for (const value of Object.values(old.fields)) expect(value.trim()).not.toBe('');
  });

  it('splits the one saved name of a receipt from before the three name boxes (found on production 2026-12-04)', () => {
    const old: BuyReceiptRow = { ...FULL, seller_name: 'Bradley James Knipp', seller_first_name: null, seller_middle_name: null, seller_last_name: null };
    expect(buildFinderPawnTicket(old).fields).toMatchObject({ FirstName: 'Bradley', MiddleName: 'James', LastName: 'Knipp' });
    // A receipt with its own name boxes is never re-split.
    expect(buildFinderPawnTicket({ ...FULL, seller_name: 'Someone Else Entirely' }).fields).toMatchObject({ FirstName: 'Maria', LastName: 'Lopez' });
  });

  it('is copied as the marker line, then the ticket as JSON', () => {
    const text = finderPawnClipboardText(ticket);
    expect(text.split('\n')[0]).toBe(FINDERPAWN_MARKER);
    expect(JSON.parse(text.slice(text.indexOf('\n') + 1))).toEqual(ticket);
  });
});

describe('finderPawnMissing — a reminder, never required (owner, 2026-12-04)', () => {
  it('is empty for a receipt with every detail', () => {
    expect(finderPawnMissing(FULL)).toEqual([]);
  });

  it('names what is not filled in, and says when only the last 4 were saved', () => {
    const missing = finderPawnMissing({ ...FULL, seller_race: null, seller_employer: '', seller_id_number: null, items: [{ qty: 1, description: 'x', amount: 1 }] });
    expect(missing).toEqual(['Race', 'Employer', 'Full ID number (only the last 4 are saved)', 'Type on 1 item (goes as jewelry, "Other")']);
  });

  it('says "optional" on the card, and the grey empty boxes stay on the form', () => {
    const dir = join(process.cwd(), 'src', 'components', 'admin', 'buy-receipts');
    const card = readFileSync(join(dir, 'FinderPawnCard.tsx'), 'utf8');
    expect(card).toContain('Not filled in (optional):');
    expect(card).toContain('Copy works without them');
    // Since "Previous customer" (2026-12-12) every cell goes through fc() for the gold tint; cell() still marks the grey ones.
    expect(readFileSync(join(dir, 'BuyReceiptSheet.tsx'), 'utf8').match(/className=\{fc\(cell\('/g)).toHaveLength(12);
    expect(readFileSync(join(dir, 'buy-receipt-sheet-css.ts'), 'utf8')).toContain('.is-missing .sheet-input');
  });
});

describe('codes and lines', () => {
  it('writes heights as FinderPawn does', () => {
    expect(formatHeightInches(64)).toBe(`5' 04"`);
    expect(finderPawnHeightCode(64)).toBe('504');
    expect(finderPawnHeightCode(70)).toBe('510');
    expect(finderPawnHeightCode(36)).toBe('300');
  });

  it('keeps FinderPawn’s own codes (read off the page 2026-12-04)', () => {
    expect(SELLER_HAIR.find((hair) => hair.label === 'Bald')?.code).toBe('BLD');
    expect(SELLER_EYES.map((eyes) => eyes.code)).toEqual(['BLK', 'BRO', 'GRN', 'MAR', 'PNK', 'BLU', 'GRY', 'HAZ', 'MUL', 'XXX']);
    expect(BUY_ITEM_TYPES.find((type) => type.key === 'bar')?.finderPawn).toEqual({ kind: 'article', code: 'KBULLIO', label: 'Bar (Gold or Silver)' });
    // Keys are stored on receipts: never two alike.
    expect(new Set(BUY_ITEM_TYPES.map((type) => type.key)).size).toBe(BUY_ITEM_TYPES.length);
    expect(new Set(BUY_ITEM_METALS.map((metal) => metal.key)).size).toBe(BUY_ITEM_METALS.length);
  });

  it('builds the shop copy’s detail line from what was recorded', () => {
    expect(itemDetailLine(FULL.items[0])).toBe('Chain · Yellow gold · 14K · 18.6 g');
    expect(itemDetailLine({ type: 'ring' })).toBe('Ring');
    expect(itemDetailLine({})).toBe('');
  });
});

describe('the Fill FinderPawn bookmark', () => {
  it('is plain JavaScript that parses, and its address carries all of it', () => {
    expect(() => new Function(`return ${FINDERPAWN_BOOKMARKLET_SOURCE.replace(/;\s*$/, '')}`)).not.toThrow();
    const href = finderPawnBookmarkletHref();
    expect(href.startsWith('javascript:')).toBe(true);
    expect(decodeURIComponent(href.slice('javascript:'.length))).toBe(FINDERPAWN_BOOKMARKLET_SOURCE);
  });

  it('never submits the ticket and never touches a photo box', () => {
    expect(FINDERPAWN_BOOKMARKLET_SOURCE).not.toMatch(/submitFormBtn|\.submit\(|requestSubmit|filesCustomer|_Images|type=file/);
    expect(FINDERPAWN_BOOKMARKLET_SOURCE).toContain('press Submit Ticket yourself');
  });

  it('runs only on FinderPawn’s Create Ticket page, and only with a copied ticket', () => {
    expect(FINDERPAWN_BOOKMARKLET_SOURCE).toContain('finderpawn\\.org$');
    expect(FINDERPAWN_BOOKMARKLET_SOURCE).toContain("document.getElementById('formInsert')");
    expect(FINDERPAWN_BOOKMARKLET_SOURCE).toContain(`var MARK = '${FINDERPAWN_MARKER}';`);
  });
});

describe('which receipts go to FinderPawn (owner: from Dec 5, 2026 on)', () => {
  it('starts at midnight Dec 5 in Naples, never before', () => {
    expect(finderPawnApplies({ created_at: '2026-12-05T04:59:59.000Z' })).toBe(false); // 11:59 PM Dec 4 in Naples
    expect(finderPawnApplies({ created_at: '2026-12-05T05:00:00.000Z' })).toBe(true);
    expect(finderPawnApplies({ created_at: '2026-12-04T20:42:00.000Z' })).toBe(false);
    expect(finderPawnApplies({ created_at: '2027-01-02T15:00:00+00:00' })).toBe(true);
    expect(finderPawnApplies({ created_at: 'not a date' })).toBe(false);
    expect(FINDERPAWN_START_ISO).toBe('2026-12-05T05:00:00.000Z');
  });

  it('is applied by the Log filter and the receipt page', () => {
    const route = readFileSync(join(process.cwd(), 'src', 'app', 'api', 'admin', 'buy-receipts', 'route.ts'), 'utf8');
    expect(route).toContain(".gte('created_at', FINDERPAWN_START_ISO)");
    const detail = readFileSync(join(process.cwd(), 'src', 'components', 'admin', 'buy-receipts', 'BuyReceiptDetail.tsx'), 'utf8');
    expect(detail).toContain('!isVoid && finderPawnApplies(receipt) && <FinderPawnCard');
  });
});

describe('where the ticket goes', () => {
  const card = readFileSync(join(process.cwd(), 'src', 'components', 'admin', 'buy-receipts', 'FinderPawnCard.tsx'), 'utf8');

  it('goes to the clipboard on this computer only — never to a server', () => {
    expect(card).toContain('navigator.clipboard.writeText(text)');
    expect(card).not.toContain('fetch(');
    // React blocks a javascript: href, so the bookmark's address is set after render.
    expect(card).toContain("ref.current?.setAttribute('href', finderPawnBookmarkletHref());");
  });
});
