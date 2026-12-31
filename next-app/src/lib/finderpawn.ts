// "Copy for FinderPawn" (owner, 2026-12-04): a saved buy receipt → the ticket
// the Collier County Sheriff's FinderPawn "Create Ticket" page asks for, and the
// "Fill FinderPawn" bookmark that types it in. Pure, and safe to import from
// client components.
//
// How it is used: on a saved receipt the owner presses "Copy for FinderPawn"
// (the ticket goes to the clipboard as text), opens FinderPawn's Create Ticket
// page, and clicks the "Fill FinderPawn" bookmark once. The bookmark fills the
// seller boxes and adds each item, then stops. ⛔ It NEVER presses Submit: the
// owner checks the page, adds photos if wanted, and submits themselves.
//
// Field ids, option values and the item boxes were read off the live Create
// Ticket page on 2026-12-04. FinderPawn's "Control Number" is READ-ONLY there
// (it numbers tickets itself), so our BUY number goes into each item's "Owner
// Number" box — that is how a FinderPawn ticket and our receipt are matched.
// Employee: always the owner (owner, 2026-12-04).
//
// ⛔ The ticket holds the full ID number and the FinderPawn details. It only
// ever goes to the clipboard on the owner's own computer; it is never logged,
// emailed or sent to any server of ours.
import { isExemptBusiness } from '@/lib/buy-receipt-business';
import {
  SELLER_COUNTRIES,
  finderPawnHeightCode,
  formatGrams,
  itemMetalChoice,
  itemTypeChoice,
  labelFor,
  SELLER_EYES,
  SELLER_GENDERS,
  SELLER_HAIR,
  SELLER_RACES,
  formatHeightInches,
} from '@/lib/buy-receipt-details';
import { BUY_RECEIPT_SIGNER_NAME, BUY_RECEIPT_TIME_ZONE, sellerNameParts, type BuyReceiptRow } from '@/lib/buy-receipts';

/** The first line of the copied text: the bookmark refuses anything that does not start with it. */
export const FINDERPAWN_MARKER = 'NEJ-FINDERPAWN-1';
/** Where the owner opens a new ticket. */
export const FINDERPAWN_CREATE_TICKET_URL = 'https://www.finderpawn.org/FINDERPAWN/Insert/InsertTicket';
/** The "Employee Name/ID" box (owner, 2026-12-04: always Christopher Surette). */
export const FINDERPAWN_EMPLOYEE = BUY_RECEIPT_SIGNER_NAME;

/**
 * Receipts from this moment on are entered in FinderPawn (owner, 2026-12-04:
 * "no receipt Dec 4 or earlier will be entered… start Dec 5"). Midnight at the
 * start of Dec 5, 2026 in Naples (EST, UTC−5). Older receipts get no FinderPawn
 * card and never appear under the Log's "Not in FinderPawn yet".
 */
export const FINDERPAWN_START_ISO = '2026-12-05T05:00:00.000Z';
export const FINDERPAWN_START_LABEL = 'Dec 5, 2026';

/** Whether this receipt goes to FinderPawn: saved on or after {@link FINDERPAWN_START_ISO}, and not from an exempt business (2026-12-31). */
export function finderPawnApplies(row: Pick<BuyReceiptRow, 'created_at' | 'seller_business_kind'>): boolean {
  if (isExemptBusiness(row.seller_business_kind)) return false;
  const saved = Date.parse(row.created_at);
  return Number.isFinite(saved) && saved >= Date.parse(FINDERPAWN_START_ISO);
}

/** A select on the page: its option value, and its wording as a fallback should a value ever change. */
export type FinderPawnChoice = { value: string; text: string };

export type FinderPawnItem = {
  kind: 'jewelry' | 'article';
  /** Text boxes of the item's window, by element id. */
  fields: Record<string, string>;
  /** Selects of the item's window, by element id. */
  selects: Record<string, FinderPawnChoice>;
  /** "1. 14k rope chain" — how the bookmark names the item if it cannot add it. */
  label: string;
};

export type FinderPawnTicket = {
  marker: typeof FINDERPAWN_MARKER;
  receiptNumber: string;
  /** Text boxes of the ticket, by element id. Dates are MM/DD/YYYY; Time is HH:MM (24 h). */
  fields: Record<string, string>;
  /** Selects of the ticket, by element id. */
  selects: Record<string, FinderPawnChoice>;
  items: FinderPawnItem[];
};

/** `1961-03-14` → `03/14/1961`. */
function usDate(dayKey: string | null | undefined): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dayKey ?? '');
  return match ? `${match[2]}/${match[3]}/${match[1]}` : '';
}

/** The receipt's own date and time, in the showroom's time zone: `12/04/2026`, `15:42`. */
function receiptDateTime(iso: string): { date: string; time: string } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: BUY_RECEIPT_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date(iso))
      .map((part) => [part.type, part.value]),
  ) as Record<string, string>;
  return { date: `${parts.month}/${parts.day}/${parts.year}`, time: `${parts.hour}:${parts.minute}` };
}

/** The ID types on our form → FinderPawn's IDType codes. Military and Other go as Other. */
const ID_TYPE_CODES: Record<string, FinderPawnChoice> = {
  'Driver license': { value: 'DL', text: "Driver's License" },
  'State ID': { value: 'SI', text: 'State ID' },
  Passport: { value: 'PP', text: 'Passport' },
  'Military ID': { value: 'XX', text: 'Other' },
  Other: { value: 'XX', text: 'Other' },
};

function choice(value: string | null | undefined, text: string): FinderPawnChoice | null {
  return value ? { value, text: text || value } : null;
}

function amountText(amount: number): string {
  return Number(amount ?? 0).toFixed(2);
}

/** The details FinderPawn's Article window has no boxes for, folded into its description. */
function articleDescription(item: BuyReceiptRow['items'][number]): string {
  const details = [
    itemMetalChoice(item.metal)?.label,
    item.karat || null,
    typeof item.grams === 'number' && item.grams > 0 ? formatGrams(item.grams) : null,
  ].filter(Boolean);
  return details.length > 0 ? `${item.description} — ${details.join(', ')}` : item.description;
}

function ticketItem(item: BuyReceiptRow['items'][number], index: number, receiptNumber: string): FinderPawnItem {
  const type = itemTypeChoice(item.type);
  const label = `${index + 1}. ${item.description}`;
  // A line with no type (every receipt saved before 2026-12-04) goes as jewelry, "Other".
  const target = type?.finderPawn ?? { kind: 'jewelry' as const, code: 'X' };
  if (target.kind === 'article') {
    return {
      kind: 'article',
      label,
      fields: { AR_Description: articleDescription(item), AR_Amount: amountText(item.amount), AR_OwnerNumber: receiptNumber },
      selects: { AR_ArticleType: { value: target.code, text: target.label } },
    };
  }
  const metal = itemMetalChoice(item.metal);
  // FinderPawn has no rose gold: it goes as Other, and the description says so.
  const description = metal?.key === 'rose_gold' && !/rose/i.test(item.description) ? `${item.description} (rose gold)` : item.description;
  const fields: Record<string, string> = {
    JW_Description: description,
    JW_Amount: amountText(item.amount),
    JW_OwnerNumber: receiptNumber,
  };
  if (item.karat) fields.JW_Karat = item.karat;
  if (typeof item.grams === 'number' && item.grams > 0) fields.JW_Weight = formatGrams(item.grams);
  const selects: Record<string, FinderPawnChoice> = {
    JW_JewelryType: { value: target.code, text: type?.label ?? 'Other' },
  };
  if (metal) selects.JW_Metal = { value: metal.finderPawn, text: metal.finderPawn === 'X' ? 'Other' : metal.label };
  return { kind: 'jewelry', label, fields, selects };
}

/**
 * The FinderPawn details this receipt does not have — shown on the receipt page
 * beside the Copy button as a reminder only (owner, 2026-12-04: "keep missing
 * warnings, but don't make them required"). Nothing here blocks saving, copying
 * or the bookmark; FinderPawn's own page asks for what it truly needs.
 */
export function finderPawnMissing(row: BuyReceiptRow): string[] {
  const missing: string[] = [];
  const need = (value: unknown, label: string) => {
    if (value === null || value === undefined || String(value).trim() === '') missing.push(label);
  };
  const name = sellerNameParts(row);
  need(name.last, 'Last name');
  need(name.first, 'First name');
  need(row.seller_dob, 'Date of birth');
  need(row.seller_street, 'Street');
  need(row.seller_city, 'City');
  need(row.seller_state, 'State');
  need(row.seller_zip, 'ZIP');
  need(row.seller_phone, 'Phone');
  need(row.seller_gender, 'Gender');
  need(row.seller_race, 'Race');
  need(row.seller_height_in, 'Height');
  need(row.seller_weight_lb, 'Weight');
  need(row.seller_hair, 'Hair');
  need(row.seller_eyes, 'Eyes');
  need(row.seller_employer, 'Employer');
  need(row.seller_id_type, 'ID type');
  if (!row.seller_id_number) missing.push(row.seller_id_last4 ? 'Full ID number (only the last 4 are saved)' : 'ID number');
  need(row.seller_id_issued_by, 'ID issued by');
  const untyped = (row.items ?? []).filter((item) => !itemTypeChoice(item.type)).length;
  if (untyped > 0) missing.push(untyped === 1 ? 'Type on 1 item (goes as jewelry, "Other")' : `Type on ${untyped} items (go as jewelry, "Other")`);
  return missing;
}

/** Ten digits for FinderPawn's phone boxes (a leading US 1 dropped). */
function phoneDigits(value: string | null | undefined): string {
  return (value ?? '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
}

/** A saved receipt → the ticket the bookmark types in. */
export function buildFinderPawnTicket(row: BuyReceiptRow): FinderPawnTicket {
  const when = receiptDateTime(row.created_at);
  const name = sellerNameParts(row);
  const fields: Record<string, string> = {
    TransDate: when.date,
    Time: when.time,
    LastName: name.last,
    FirstName: name.first,
    MiddleName: name.middle,
    DOB: usDate(row.seller_dob),
    Street: row.seller_street ?? '',
    City: row.seller_city ?? '',
    Zip: row.seller_zip ?? '',
    // FinderPawn's optional Apt / Work Phone / Marks boxes (2026-12-13). Not in finderPawnMissing: optional there too.
    Suite: row.seller_apt ?? '',
    HPH: phoneDigits(row.seller_phone),
    WorkPhone: phoneDigits(row.seller_work_phone),
    Weight: row.seller_weight_lb != null ? String(row.seller_weight_lb) : '',
    Employer: row.seller_employer ?? '',
    Marks: row.seller_marks ?? '',
    IDNumber: row.seller_id_number ?? '',
    EmployeeID: FINDERPAWN_EMPLOYEE,
  };
  const selects: Record<string, FinderPawnChoice | null> = {
    TransactionType: { value: 'B', text: 'Purchase/Trade' },
    Country: choice(row.seller_country, labelFor(SELLER_COUNTRIES, row.seller_country)),
    State: choice(row.seller_state, ''),
    Gender: choice(row.seller_gender, labelFor(SELLER_GENDERS, row.seller_gender)),
    Race: choice(row.seller_race, labelFor(SELLER_RACES, row.seller_race)),
    Height: row.seller_height_in != null ? { value: finderPawnHeightCode(row.seller_height_in), text: formatHeightInches(row.seller_height_in) } : null,
    HairColor: choice(row.seller_hair, labelFor(SELLER_HAIR, row.seller_hair)),
    EyeColor: choice(row.seller_eyes, labelFor(SELLER_EYES, row.seller_eyes)),
    IDType: row.seller_id_type ? (ID_TYPE_CODES[row.seller_id_type] ?? null) : null,
    IssueBy: choice(row.seller_id_issued_by, ''),
  };
  return {
    marker: FINDERPAWN_MARKER,
    receiptNumber: row.receipt_number,
    // Empty boxes are left out: the bookmark never blanks what FinderPawn already shows.
    fields: Object.fromEntries(Object.entries(fields).filter(([, value]) => value.trim() !== '')),
    selects: Object.fromEntries(Object.entries(selects).filter((entry): entry is [string, FinderPawnChoice] => entry[1] !== null)),
    items: (row.items ?? []).map((item, index) => ticketItem(item, index, row.receipt_number)),
  };
}

/** The clipboard text: the marker line, then the ticket as JSON. */
export function finderPawnClipboardText(ticket: FinderPawnTicket): string {
  return `${FINDERPAWN_MARKER}\n${JSON.stringify(ticket)}`;
}

/**
 * The "Fill FinderPawn" bookmark. Plain ES2017 in a string on purpose: the
 * build must not rewrite it (a compiled function would carry helpers the
 * FinderPawn page does not have). It:
 * 1. reads the clipboard (or asks the owner to paste) and checks the marker;
 * 2. refuses to run anywhere but FinderPawn's Create Ticket page;
 * 3. sets each box and fires the page's own input/change/blur handlers;
 * 4. adds each item through FinderPawn's own Jewelry / Article window, one at a
 *    time, and stops at the first one that does not go in (naming it);
 * 5. ⛔ never presses Submit, and touches no photo box.
 */
export const FINDERPAWN_BOOKMARKLET_SOURCE = `(async function () {
  var MARK = '${FINDERPAWN_MARKER}';
  function say(text) { window.alert('Fill FinderPawn\\n\\n' + text); }
  if (!/finderpawn\\.org$/i.test(location.hostname) || !document.getElementById('LastName') || !document.getElementById('formInsert')) {
    say('Open FinderPawn\\'s Create Ticket page first, then click this bookmark again.');
    return;
  }
  var raw = '';
  try { raw = await navigator.clipboard.readText(); } catch (e) { raw = ''; }
  if (raw.indexOf(MARK) !== 0) raw = window.prompt('Paste the ticket copied with "Copy for FinderPawn" (Ctrl+V), then OK:') || '';
  if (raw.indexOf(MARK) !== 0) { say('No ticket found. On the receipt page press "Copy for FinderPawn" first.'); return; }
  var ticket;
  try { ticket = JSON.parse(raw.slice(raw.indexOf('\\n') + 1)); } catch (e) { say('The copied ticket could not be read. Press "Copy for FinderPawn" again.'); return; }
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var $ = window.jQuery;
  function fire(el) {
    ['input', 'change', 'blur'].forEach(function (type) { el.dispatchEvent(new Event(type, { bubbles: true })); });
    if ($) { try { $(el).trigger('change'); } catch (e) {} }
  }
  function setText(id, value) {
    var el = document.getElementById(id);
    if (!el || value == null || value === '') return false;
    el.focus(); el.value = value; fire(el); return true;
  }
  function setSelect(id, choice) {
    var el = document.getElementById(id);
    if (!el || !choice) return false;
    var want = String(choice.value).trim().toUpperCase(), words = String(choice.text || '').trim().toUpperCase();
    var options = Array.prototype.slice.call(el.options);
    var hit = options.filter(function (o) { return o.value.trim().toUpperCase() === want; })[0]
      || options.filter(function (o) { return words && o.text.trim().toUpperCase() === words; })[0];
    if (!hit) return false;
    el.value = hit.value; fire(el); return true;
  }
  var missed = [];
  if (ticket.selects.Country) { if (!setSelect('Country', ticket.selects.Country)) missed.push('Country'); await wait(300); }
  Object.keys(ticket.selects).forEach(function (id) { if (id !== 'Country' && !setSelect(id, ticket.selects[id])) missed.push(id); });
  Object.keys(ticket.fields).forEach(function (id) { if (!setText(id, ticket.fields[id])) missed.push(id); });
  var added = 0, stuck = null;
  for (var i = 0; i < ticket.items.length; i += 1) {
    var item = ticket.items[i];
    var jewelry = item.kind === 'jewelry';
    var opener = Array.prototype.slice.call(document.querySelectorAll('.addBtn')).filter(function (b) { return b.textContent.trim().toLowerCase() === (jewelry ? 'jewelry' : 'article'); })[0];
    if (!opener) { stuck = item; break; }
    opener.click();
    var firstBox = jewelry ? 'JW_Description' : 'AR_Description';
    for (var t = 0; t < 40 && !(document.getElementById(firstBox) && document.getElementById(firstBox).offsetParent); t += 1) await wait(150);
    if (!document.getElementById(firstBox)) { stuck = item; break; }
    Object.keys(item.selects).forEach(function (id) { setSelect(id, item.selects[id]); });
    Object.keys(item.fields).forEach(function (id) { setText(id, item.fields[id]); });
    var add = document.getElementById(jewelry ? 'jewelry_BTN_1' : 'article_BTN_1');
    if (!add) { stuck = item; break; }
    add.click();
    for (var u = 0; u < 40 && document.getElementById(firstBox) && document.getElementById(firstBox).offsetParent; u += 1) await wait(150);
    if (document.getElementById(firstBox) && document.getElementById(firstBox).offsetParent) { stuck = item; break; }
    added += 1;
    await wait(300);
  }
  var lines = ['Receipt ' + ticket.receiptNumber + ': the seller boxes are filled and ' + added + ' of ' + ticket.items.length + ' item(s) added.'];
  if (stuck) lines.push('Stopped at item "' + stuck.label + '": FinderPawn wants something more in its window. Finish it and press Add, then add any items after it by hand.');
  if (missed.length) lines.push('Not filled (check these): ' + missed.join(', ') + '.');
  lines.push('Check everything, add photos if you want, then press Submit Ticket yourself.');
  say(lines.join('\\n\\n'));
})();`;

/** The bookmark's address: what the owner drags to the bookmarks bar. */
export function finderPawnBookmarkletHref(): string {
  return `javascript:${encodeURIComponent(FINDERPAWN_BOOKMARKLET_SOURCE)}`;
}
