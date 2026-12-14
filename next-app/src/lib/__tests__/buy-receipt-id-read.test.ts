import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { blankBuyReceiptDraft, blankDraftItem, BUY_RECEIPT_ID_TYPES, normalizeBuyReceiptInput } from '@/lib/buy-receipts';
import {
  EMPTY_ID_READ,
  ID_READ_SYSTEM_PROMPT,
  applyIdReadToDraft,
  coerceIdRead,
  idReadFullName,
  idReadIsEmpty,
  idReadLast4,
  parseIdReadJson,
  type IdReadFields,
} from '@/lib/buy-receipt-id-read';

const NOW = new Date('2026-10-09T15:00:00Z');

const CARD = {
  lastName: 'Lopez',
  firstName: 'Maria',
  middleName: 'T',
  street: '1250 Pine Ridge Rd',
  apt: '4',
  city: 'Naples',
  state: 'FL',
  zip: '34109',
  country: 'US',
  idType: 'Driver license',
  idNumber: 'L123-456-78-901-0',
  issuedBy: 'FL',
  sex: 'F',
  height: '5-04',
  weight: '135',
  hair: 'BRO',
  eyes: 'HAZ',
  dob: '1958-03-14',
};

const READ: IdReadFields = {
  lastName: 'Lopez',
  firstName: 'Maria',
  middleName: 'T',
  street: '1250 Pine Ridge Rd',
  apt: '4',
  city: 'Naples',
  state: 'FL',
  zip: '34109',
  idType: 'Driver license',
  idNumber: 'L123-456-78-901-0',
  issuedBy: 'FL',
  country: 'US',
  gender: 'F',
  heightIn: 64,
  weightLb: 135,
  hair: 'BRO',
  eyes: 'HAZ',
  dob: '1958-03-14',
};

describe('coerceIdRead', () => {
  it('turns a clean answer into the values the form accepts', () => {
    expect(coerceIdRead(CARD, NOW)).toEqual(READ);
  });

  it('keeps the whole ID number (2026-12-04), and refuses one too short or odd to be real', () => {
    expect(coerceIdRead({ idNumber: 'L123-456-78-901-0' }, NOW).idNumber).toBe('L123-456-78-901-0');
    expect(coerceIdRead({ idNumber: 'ab 12 cd' }, NOW).idNumber).toBe('AB 12 CD');
    for (const bad of ['A1', '1234', 'A1#23-4', 'x'.repeat(31)]) expect(coerceIdRead({ idNumber: bad }, NOW).idNumber, bad).toBeNull();
  });

  it('reads the card codes the sheriff asks for, however the card words them', () => {
    expect(coerceIdRead({ sex: 'Female', height: '5\' 04"', weight: '135 lbs', hair: 'BROWN', eyes: 'Hazel' }, NOW)).toMatchObject({
      gender: 'F',
      heightIn: 64,
      weightLb: 135,
      hair: 'BRO',
      eyes: 'HAZ',
    });
    expect(coerceIdRead({ height: '510', hair: 'BAL', eyes: 'BRN' }, NOW)).toMatchObject({ heightIn: 70, hair: 'BLD', eyes: 'BRO' });
    expect(coerceIdRead({ height: '5-13', weight: '5000', hair: 'PLAID', eyes: 'X', sex: 'Q', issuedBy: 'Florida' }, NOW)).toEqual(EMPTY_ID_READ);
  });

  it("reads height however the card prints it — the owner's Florida card prints 6' -02\" (2026-12-05)", () => {
    const cases: Array<[string, number]> = [
      ['6\' -02"', 74],
      ['6\'-02"', 74],
      ['6\' - 02"', 74],
      ['6\'02"', 74],
      ['6\'2', 74],
      ['6’-02”', 74],
      ['6′ 02″', 74],
      ["6'02''", 74],
      ['HGT 6\' -02"', 74],
      ['Hgt: 6-02', 74],
      ['602', 74],
      ['6 ft 2 in', 74],
      ['6 02', 74],
      ['6\'', 72],
      ['74 in', 74],
      ['188 cm', 74],
      ['1.88 m', 74],
      ['5-04', 64],
      ['5\' 4', 64],
    ];
    for (const [height, inches] of cases) expect(coerceIdRead({ height }, NOW).heightIn, height).toBe(inches);
    // No mark between the numbers, inches past 11, or out of the list's range: left empty.
    for (const height of ['62', '6-12', '9\'-02"', '2\'-11"', '30 cm', 'tall', '']) {
      expect(coerceIdRead({ height }, NOW).heightIn, height).toBeNull();
    }
  });

  it('reads weight in pounds or kilograms, with or without its label', () => {
    expect(coerceIdRead({ weight: 'WGT 185 LBS' }, NOW).weightLb).toBe(185);
    expect(coerceIdRead({ weight: '185lb' }, NOW).weightLb).toBe(185);
    expect(coerceIdRead({ weight: '80 kg' }, NOW).weightLb).toBe(176);
    expect(coerceIdRead({ weight: '9' }, NOW).weightLb).toBeNull();
  });

  it('reads a passport: no address, no issuing state, sex X → Unknown', () => {
    const passport = coerceIdRead(
      { lastName: 'GARCIA LOPEZ', firstName: 'Juan', middleName: 'Carlos', idType: 'Passport', idNumber: 'G12345678', issuedBy: 'US', sex: 'X', dob: '1975-07-04', street: null, country: null },
      NOW,
    );
    expect(passport).toEqual({
      ...EMPTY_ID_READ,
      lastName: 'Garcia Lopez',
      firstName: 'Juan',
      middleName: 'Carlos',
      idType: 'Passport',
      idNumber: 'G12345678',
      gender: 'U',
      dob: '1975-07-04',
    });
    // The paper boxes a passport leaves empty stay as they are; the receipt still saves.
    const filled = applyIdReadToDraft(blankBuyReceiptDraft(), passport);
    expect(filled).toMatchObject({ sellerState: 'FL', sellerCountry: 'US', sellerIdIssuedBy: '', sellerStreet: '', sellerIdType: 'Passport' });
  });

  it('only a US state can be "Issued by"', () => {
    for (const issuedBy of ['FL', 'dc', 'PR']) expect(coerceIdRead({ issuedBy }, NOW).issuedBy, issuedBy).toBe(issuedBy.toUpperCase());
    for (const issuedBy of ['US', 'MX', 'ON', 'USA', 'Florida']) expect(coerceIdRead({ issuedBy }, NOW).issuedBy, issuedBy).toBeNull();
  });

  it("reads the address's country onto the form's list", () => {
    for (const [country, code] of [['US', 'US'], ['USA', 'US'], ['United States', 'US'], ['ca', 'CA'], ['Canada', 'CA'], ['MEX', 'MX'], ['UK', 'GB']]) {
      expect(coerceIdRead({ country }, NOW).country, country).toBe(code);
    }
    for (const country of ['Narnia', 'ZZ', '']) expect(coerceIdRead({ country }, NOW).country, country).toBeNull();
  });

  it('splits an answer in the old shape (one name)', () => {
    expect(coerceIdRead({ name: 'Maria T Lopez' }, NOW)).toMatchObject({ firstName: 'Maria', middleName: 'T', lastName: 'Lopez' });
  });

  it('gives the Local Pickup log its one name and the last 4 only', () => {
    expect(idReadFullName(READ)).toBe('Maria T Lopez');
    expect(idReadFullName(EMPTY_ID_READ)).toBeNull();
    expect(idReadLast4(READ)).toBe('9010');
    expect(idReadLast4(EMPTY_ID_READ)).toBeNull();
  });

  it('puts an all-capitals answer into normal capitalisation and leaves a mixed-case one alone', () => {
    const read = coerceIdRead({ lastName: 'LOPEZ-O’NEIL', street: '1250 PINE RIDGE RD APT 4', city: 'BONITA SPRINGS' }, NOW);
    expect(read.lastName).toBe('Lopez-O’Neil');
    expect(read.street).toBe('1250 Pine Ridge Rd Apt 4');
    expect(read.city).toBe('Bonita Springs');
    expect(coerceIdRead({ lastName: 'McDonald' }, NOW).lastName).toBe('McDonald');
  });

  it('drops a value that does not have the shape the form accepts', () => {
    const read = coerceIdRead(
      { name: '12345', state: 'Florida', zip: '3410', idType: 'Library card', dob: '03/14/1958', city: 42, street: '   ' },
      NOW,
    );
    expect(read).toEqual(EMPTY_ID_READ);
    expect(idReadIsEmpty(read)).toBe(true);
  });

  it('accepts a nine-digit ZIP however the card prints it', () => {
    expect(coerceIdRead({ zip: '34109-1234' }, NOW).zip).toBe('34109-1234');
    expect(coerceIdRead({ zip: '341091234' }, NOW).zip).toBe('34109-1234');
    expect(coerceIdRead({ zip: '34109 1234' }, NOW).zip).toBe('34109-1234');
  });

  it('refuses a date of birth that is not a real past date', () => {
    expect(coerceIdRead({ dob: '1958-02-30' }, NOW).dob).toBeNull();
    expect(coerceIdRead({ dob: '2031-01-01' }, NOW).dob).toBeNull();
    expect(coerceIdRead({ dob: '1890-01-01' }, NOW).dob).toBeNull();
    expect(coerceIdRead({ dob: '1958-03-14' }, NOW).dob).toBe('1958-03-14');
  });

  it('matches the ID type to the form list whatever its capitals', () => {
    expect(coerceIdRead({ idType: 'driver LICENSE' }, NOW).idType).toBe('Driver license');
    for (const type of BUY_RECEIPT_ID_TYPES) expect(coerceIdRead({ idType: type }, NOW).idType).toBe(type);
  });

  it('answers all-empty for anything that is not an object', () => {
    for (const raw of [null, undefined, 'text', 7, [CARD]]) expect(coerceIdRead(raw, NOW)).toEqual(EMPTY_ID_READ);
  });
});

describe('parseIdReadJson', () => {
  it('reads the object out of a bare reply, a fenced one, and one with words around it', () => {
    const json = JSON.stringify(CARD);
    expect(parseIdReadJson(json)).toEqual(CARD);
    expect(parseIdReadJson('```json\n' + json + '\n```')).toEqual(CARD);
    expect(parseIdReadJson('Here is the card:\n' + json + '\nDone.')).toEqual(CARD);
  });

  it('answers null for a reply with no object in it', () => {
    expect(parseIdReadJson('I cannot read this picture.')).toBeNull();
    expect(parseIdReadJson('{not json}')).toBeNull();
    expect(parseIdReadJson('')).toBeNull();
  });
});

describe('apartment (2026-12-13)', () => {
  it('keeps just the unit, whatever word the reply puts before it', () => {
    for (const [raw, want] of [['4', '4'], ['Apt 4b', '4B'], ['#12', '12'], ['Suite 210', '210'], ['Unit C-3', 'C-3']] as const) {
      expect(coerceIdRead({ apt: raw }, NOW).apt).toBe(want);
    }
    expect(coerceIdRead({ apt: 'the building by the lake' }, NOW).apt).toBeNull();
    expect(coerceIdRead({}, NOW).apt).toBeNull();
  });

  it('fills Apt only together with the street it was read with', () => {
    expect(applyIdReadToDraft({ ...blankBuyReceiptDraft(), sellerStreet: '9 Gulf Shore Blvd' }, READ).sellerApt).toBe('');
    expect(applyIdReadToDraft({ ...blankBuyReceiptDraft(), sellerApt: '7' }, READ).sellerApt).toBe('7');
  });
});

describe('applyIdReadToDraft', () => {
  it('fills every empty seller box on a blank receipt, and never phone or email', () => {
    const blank = blankBuyReceiptDraft();
    const filled = applyIdReadToDraft(blank, READ);
    expect(filled).toMatchObject({
      sellerLastName: 'Lopez',
      sellerFirstName: 'Maria',
      sellerMiddleName: 'T',
      sellerStreet: '1250 Pine Ridge Rd',
      sellerApt: '4',
      sellerCity: 'Naples',
      sellerState: 'FL',
      sellerZip: '34109',
      sellerIdType: 'Driver license',
      sellerIdNumber: 'L123-456-78-901-0',
      sellerIdIssuedBy: 'FL',
      sellerGender: 'F',
      sellerHeight: '64',
      sellerWeight: '135',
      sellerHair: 'BRO',
      sellerEyes: 'HAZ',
      sellerDob: '1958-03-14',
      sellerPhone: '',
      sellerEmail: '',
      // Never read off a card: the owner fills these.
      sellerRace: '',
      sellerEmployer: '',
      sellerWorkPhone: '',
      sellerMarks: '',
    });
    // The owner's part of the receipt is untouched.
    expect(filled.items).toEqual(blank.items);
    expect(filled.payments).toEqual(blank.payments);
    expect(filled.notes).toBe(blank.notes);
  });

  it('never overwrites a box that already has something in it (owner, 2026-10-09)', () => {
    const typed = {
      ...blankBuyReceiptDraft(),
      sellerLastName: 'Lopez',
      sellerFirstName: 'M.',
      sellerMiddleName: 'X',
      sellerIdIssuedBy: 'NY',
      sellerGender: 'M',
      sellerHeight: '70',
      sellerWeight: '180',
      sellerHair: 'BLK',
      sellerEyes: 'BLU',
      sellerStreet: '9 Gulf Shore Blvd',
      sellerCity: 'Marco Island',
      sellerState: 'FL',
      sellerZip: '34145',
      sellerIdType: 'State ID',
      sellerIdNumber: '0000',
      sellerDob: '1960-01-01',
    };
    expect(applyIdReadToDraft(typed, READ)).toEqual(typed);
  });

  it('fills only the boxes the seller left empty', () => {
    const half = { ...blankBuyReceiptDraft(), sellerFirstName: 'Mary', sellerStreet: '9 Gulf Shore Blvd' };
    const filled = applyIdReadToDraft(half, READ);
    expect(filled.sellerFirstName).toBe('Mary');
    expect(filled.sellerLastName).toBe('Lopez');
    expect(filled.sellerStreet).toBe('9 Gulf Shore Blvd');
    expect(filled.sellerCity).toBe('Naples');
    expect(filled.sellerDob).toBe('1958-03-14');
  });

  it('lets the ID replace the default FL only when no part of the address was typed', () => {
    const ohio: IdReadFields = { ...READ, street: '77 Elm St', city: 'Dayton', state: 'OH', zip: '45402' };
    // Nothing typed: the whole address, state included, comes from the card.
    expect(applyIdReadToDraft(blankBuyReceiptDraft(), ohio).sellerState).toBe('OH');
    // The seller typed a Naples street: "OH" must not land beside it.
    const local = { ...blankBuyReceiptDraft(), sellerStreet: '9 Gulf Shore Blvd' };
    expect(applyIdReadToDraft(local, ohio).sellerState).toBe('FL');
    // A state somebody typed is never replaced; an emptied box is filled.
    expect(applyIdReadToDraft({ ...blankBuyReceiptDraft(), sellerState: 'NY' }, ohio).sellerState).toBe('NY');
    expect(applyIdReadToDraft({ ...blankBuyReceiptDraft(), sellerState: '' }, ohio).sellerState).toBe('OH');
  });

  it('lets a foreign license replace the default country on the same terms as the state', () => {
    const toronto: IdReadFields = { ...READ, street: '10 King St W', city: 'Toronto', state: 'ON', zip: null, country: 'CA', issuedBy: null };
    expect(applyIdReadToDraft(blankBuyReceiptDraft(), toronto)).toMatchObject({ sellerCountry: 'CA', sellerState: 'ON' });
    // A typed street keeps both defaults; a country somebody picked is never replaced.
    expect(applyIdReadToDraft({ ...blankBuyReceiptDraft(), sellerStreet: '9 Gulf Shore Blvd' }, toronto).sellerCountry).toBe('US');
    expect(applyIdReadToDraft({ ...blankBuyReceiptDraft(), sellerCountry: 'MX' }, toronto).sellerCountry).toBe('MX');
  });

  it('leaves a box alone when the card gave nothing for it', () => {
    const filled = applyIdReadToDraft(blankBuyReceiptDraft(), { ...EMPTY_ID_READ, lastName: 'Lopez', heightIn: 64 });
    expect(filled).toEqual({ ...blankBuyReceiptDraft(), sellerLastName: 'Lopez', sellerHeight: '64' });
  });

  it('produces values the receipt itself accepts', () => {
    const filled = applyIdReadToDraft(blankBuyReceiptDraft(), READ);
    const check = normalizeBuyReceiptInput({
      ...filled,
      items: [{ ...blankDraftItem(), qty: '1', description: '14K ring', amount: '100' }],
      payments: [{ method: 'cash', reference: '', amount: '100' }],
    });
    expect('error' in check ? check.error : null).toBeNull();
  });
});

// --- Source guards -------------------------------------------------------------

const root = process.cwd();
const read = (...parts: string[]) => readFileSync(join(root, ...parts), 'utf8');

describe('fill form from ID: where the photo goes and what is kept', () => {
  const provider = read('src', 'lib', 'buy-receipt-id-read-provider.ts');
  const route = read('src', 'app', 'api', 'admin', 'buy-receipts', 'id-read', 'route.ts');
  const form = read('src', 'components', 'admin', 'buy-receipts', 'BuyReceiptForm.tsx');
  const field = read('src', 'components', 'admin', 'buy-receipts', 'IdPhotoField.tsx');
  const detail = read('src', 'components', 'admin', 'buy-receipts', 'BuyReceiptDetail.tsx');

  it('asks the model for every box a card can fill, and for the ID types the form lists', () => {
    for (const key of ['lastName', 'firstName', 'middleName', 'street', 'city', 'state', 'zip', 'country', 'idType', 'idNumber', 'issuedBy', 'sex', 'height', 'weight', 'hair', 'eyes', 'dob']) {
      expect(ID_READ_SYSTEM_PROMPT, key).toContain(`"${key}"`);
    }
    // Race and employer are the owner's to pick: never asked of the model.
    expect(ID_READ_SYSTEM_PROMPT).not.toContain('"race"');
    expect(ID_READ_SYSTEM_PROMPT).not.toContain('"employer"');
    for (const type of BUY_RECEIPT_ID_TYPES) expect(ID_READ_SYSTEM_PROMPT, type).toContain(`"${type}"`);
    expect(ID_READ_SYSTEM_PROMPT).toContain('Never guess');
    // 2026-12-05: every kind of ID, and never the place of birth as an address.
    for (const kind of ['passport', 'passport card', 'military', 'permanent resident card', 'consular ID', 'another country']) {
      expect(ID_READ_SYSTEM_PROMPT, kind).toContain(kind);
    }
    expect(ID_READ_SYSTEM_PROMPT).toContain('Never use the place of birth');
    expect(ID_READ_SYSTEM_PROMPT).toContain(`"6' -02""`);
  });

  it('checks the answer before anything reaches the form', () => {
    expect(provider).toContain('return coerceIdRead(parseIdReadJson(text), now);');
  });

  it('stores nothing and logs nothing read off the card', () => {
    // No Storage, no table, no service role: the photo is in memory for the one request.
    for (const source of [provider, route]) {
      expect(source).not.toContain('.storage');
      expect(source).not.toContain(".from('");
      expect(source).not.toContain('createServiceClient');
      expect(source).not.toContain('console.log');
    }
    expect(provider).not.toContain('console.');
    // The route logs the provider's error message only.
    expect(route.match(/console\.\w+\(/g)).toEqual(['console.error(']);
    expect(route).toContain("console.error('[buy-receipts] id read failed', error instanceof Error ? error.message : error);");
  });

  it('names no sampling or thinking setting, so a newer model does not refuse the request', () => {
    const body = provider.slice(provider.indexOf('body: JSON.stringify({'), provider.indexOf('signal: controller.signal'));
    for (const setting of ['temperature', 'top_p', 'top_k', 'thinking', 'tool_choice']) {
      expect(body, setting).not.toContain(setting);
    }
  });

  it('starts ticked on every new receipt and sends nothing while unticked', () => {
    expect(form).toContain('const [fillFromId, setFillFromId] = useState(true);');
    expect(form).toContain('if (fillFromId) void fillFromPhoto(blob);');
    // Clear puts the tick back.
    const startOver = form.slice(form.indexOf('function startOver()'), form.indexOf('function startOverTrade()'));
    expect(startOver).toContain('setFillFromId(true);');
    // readIdPhoto is called from one place only.
    expect(form.match(/readIdPhoto\(/g)).toHaveLength(1);
  });

  it('fills against the form as it is when the answer arrives, and drops an answer for a photo that is gone', () => {
    expect(form).toContain('setDraft((current) => applyIdReadToDraft(current, read.fields));');
    expect(form).toContain('if (run !== idReadRun.current) return;');
  });

  it('shows no line listing what was filled (owner, 2026-10-09)', () => {
    expect(form).not.toMatch(/Filled:/);
    expect(field).not.toMatch(/Filled:/);
  });

  it('offers the box on the New receipt form only', () => {
    expect(field).toContain('Fill form from ID');
    expect(form).toContain('autoFill={{ checked: fillFromId, onChange: changeFillFromId, reading: readingId }}');
    expect(detail).not.toContain('autoFill');
    expect(detail).not.toContain('readIdPhoto');
  });
});
