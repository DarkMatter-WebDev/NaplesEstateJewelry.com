// Wire transfer details (owner, mockup 1 approved 2026-12-11): the bank lines
// a Remote sale invoice prints when "Wire transfer" is ticked. They live in ONE
// place — Admin → Settings → Wire transfer details, stored as jsonb in
// `shop_settings.wire_instructions` (supabase/remote-sales-wire-2026-12.sql) —
// and are prefilled into the Remote sale form, where the owner can change them
// for that one invoice. Never hard-coded: the repo holds no bank details.
// Pure — no I/O; the Settings panel, the API route and the invoice import it.

export type WireDetails = {
  bankName: string;
  accountName: string;
  /** 9 digits (ABA). */
  routingNumber: string;
  accountNumber: string;
  /** Some banks ask the sender for it. */
  bankAddress: string | null;
  /** A line the owner wants on every wire invoice, e.g. "Domestic wires only". */
  note: string | null;
};

export const EMPTY_WIRE_DETAILS: WireDetails = {
  bankName: '',
  accountName: '',
  routingNumber: '',
  accountNumber: '',
  bankAddress: null,
  note: null,
};

/** The per-invoice instructions text: the Settings lines plus whatever the owner adds. */
export const WIRE_INSTRUCTIONS_MAX = 1200;
const FIELD_MAX = 120;
const NOTE_MAX = 200;

function clean(value: unknown, max: number): string {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

/** A stored or posted object → details, every field cleaned. Null when it is not an object. */
export function parseWireDetails(raw: unknown): WireDetails | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const source = raw as Record<string, unknown>;
  const bankAddress = clean(source.bankAddress, FIELD_MAX);
  const note = clean(source.note, NOTE_MAX);
  return {
    bankName: clean(source.bankName, FIELD_MAX),
    accountName: clean(source.accountName, FIELD_MAX),
    routingNumber: clean(source.routingNumber, 20).replace(/[\s-]/g, ''),
    accountNumber: clean(source.accountNumber, 40).replace(/[\s-]/g, ''),
    bankAddress: bankAddress || null,
    note: note || null,
  };
}

/** True when the four lines a sender's bank needs are all there. */
export function wireDetailsComplete(details: WireDetails | null): details is WireDetails {
  return Boolean(details && details.bankName && details.accountName && details.routingNumber && details.accountNumber);
}

/**
 * Why the details cannot be saved yet, or null. A routing number is 9 digits
 * (ABA) with its check digit right; an account number is 4–17 digits (the US
 * range). Both are checked so a typo never reaches a customer's invoice.
 */
export function wireDetailsProblem(details: WireDetails): string | null {
  if (!details.bankName) return 'Enter the bank name.';
  if (!details.accountName) return 'Enter the account name (as the bank has it).';
  if (!/^\d{9}$/.test(details.routingNumber)) return 'The routing number is 9 digits.';
  if (!abaCheckDigitOk(details.routingNumber)) return 'That routing number is not valid (check digit). Check it against a bank statement.';
  if (!/^\d{4,17}$/.test(details.accountNumber)) return 'The account number is 4 to 17 digits.';
  return null;
}

/** The ABA check: 3·(d1+d4+d7) + 7·(d2+d5+d8) + (d3+d6+d9) is a multiple of 10. */
export function abaCheckDigitOk(routing: string): boolean {
  if (!/^\d{9}$/.test(routing)) return false;
  const d = routing.split('').map(Number);
  const sum = 3 * (d[0] + d[3] + d[6]) + 7 * (d[1] + d[4] + d[7]) + (d[2] + d[5] + d[8]);
  return sum % 10 === 0;
}

/** The labels, in the order they print — the same on the form, the email and the pay page. */
export const WIRE_LINE_LABELS = {
  bankName: 'Bank',
  accountName: 'Account name',
  routingNumber: 'Routing (ABA)',
  accountNumber: 'Account number',
  bankAddress: 'Bank address',
} as const;

/**
 * The Settings details as the text the Remote sale form prefills:
 *   Bank: Your Bank, N.A.
 *   Account name: Naples Antiques LLC
 *   Routing (ABA): <9 digits>
 *   Account number: <the account>
 *   [Bank address: …]
 *   [the note, as a plain line]
 * Amount and Reference are added per invoice, never typed here.
 */
export function composeWireInstructions(details: WireDetails): string {
  const lines = [
    `${WIRE_LINE_LABELS.bankName}: ${details.bankName}`,
    `${WIRE_LINE_LABELS.accountName}: ${details.accountName}`,
    `${WIRE_LINE_LABELS.routingNumber}: ${details.routingNumber}`,
    `${WIRE_LINE_LABELS.accountNumber}: ${details.accountNumber}`,
  ];
  if (details.bankAddress) lines.push(`${WIRE_LINE_LABELS.bankAddress}: ${details.bankAddress}`);
  if (details.note) lines.push(details.note);
  return lines.join('\n');
}

export type WireLine = { label: string | null; value: string };

/**
 * The instructions text → rows for the email and the pay page: "Label: value"
 * lines become a label + value pair; any other line prints whole. Blank lines
 * are dropped. The same split everywhere, so what the owner typed is what prints.
 */
export function wireInstructionLines(text: string | null | undefined): WireLine[] {
  return String(text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = /^([^:]{1,40}):\s+(.+)$/.exec(line);
      return match ? { label: match[1].trim(), value: match[2].trim() } : { label: null, value: line };
    });
}

/** The typed per-invoice instructions, cleaned: line breaks kept, runs of spaces not, capped. Null when blank. */
export function normalizeWireInstructions(raw: unknown): string | null {
  const text = String(raw ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return text ? text.slice(0, WIRE_INSTRUCTIONS_MAX) : null;
}
