import type { PaymentChecks } from '@/lib/payment-review';

/**
 * "Bank verified: yes / no / doesn't apply" beside Approve and Accept (owner,
 * 2026-12-27, 3D Secure mockup 1), and the name of the device a buyer paid on.
 * Pure and client-safe. How it works: project-docs/features/payment-review.md.
 *
 * ⛔ "yes" needs the bank's own Y. A card that was only asked (A) can still move
 * the loss to the bank, but nobody confirmed the buyer, so it reads "no".
 */
export type BankCheck = { tone: 'yes' | 'no' | 'none'; title: string; text: string };

const WALLETS: Record<string, string> = { apple_pay: 'Apple Pay', google_pay: 'Google Pay' };

/** `before`: the button still to press while the money is only held; null once it is decided, and the advice to call drops off. */
export function bankCheck(checks: PaymentChecks | null | undefined, before: 'approve' | 'accept' | null): BankCheck {
  const no = (text: string, advice: string): BankCheck => ({ tone: 'no', title: 'Bank verified: no', text: before ? `${text} ${advice} before you ${before}.` : text });
  if (!checks || checks.source === 'unknown' || !checks.source) return { tone: 'none', title: 'Bank verified: not recorded', text: 'The site has no answer from the bank for this payment.' };

  const run = checks.threeDS;
  if (!run) {
    if (checks.source === 'paypal' || checks.source === 'venmo') {
      const name = checks.source === 'venmo' ? 'Venmo' : 'PayPal';
      return { tone: 'none', title: 'Bank verified: doesn’t apply', text: `Paid from a ${name} account, so ${name} checked the buyer, not a card’s bank.` };
    }
    const wallet = WALLETS[checks.source];
    if (wallet) return { tone: 'none', title: 'Bank verified: doesn’t apply', text: `Paid with ${wallet}, so the site didn’t ask the card’s bank.` };
  }

  const shift = (run?.liabilityShift ?? '').toUpperCase();
  const auth = (run?.authentication ?? '').toUpperCase();
  const enrolled = (run?.enrollment ?? '').toUpperCase() === 'Y';
  const covered = shift === 'POSSIBLE' || shift === 'YES';
  if (auth === 'Y' && covered) return { tone: 'yes', title: 'Bank verified: yes', text: 'The card’s bank confirmed the buyer. If they later say they didn’t pay, the bank may cover the loss.' };
  if (covered) return no('The bank was asked but didn’t confirm the buyer. It may still cover the loss.', 'On an expensive piece, call the buyer');
  if (enrolled || auth || shift === 'UNKNOWN') return no('The bank’s check didn’t finish.', 'Call the buyer');
  return no('This card’s bank didn’t check the buyer. That’s common with U.S. cards.', 'On an expensive piece, call the buyer');
}

/** "iPhone · Safari" from the browser's own description, or null. An iPad can call itself a Mac. */
export function deviceLabel(userAgent: string | null | undefined): string | null {
  const ua = String(userAgent ?? '');
  if (!ua) return null;
  const device = /iPhone/.test(ua) ? 'iPhone'
    : /iPad/.test(ua) ? 'iPad'
    : /Android/.test(ua) ? (/Mobile/.test(ua) ? 'Android phone' : 'Android tablet')
    : /Windows/.test(ua) ? 'Windows computer'
    : /Macintosh/.test(ua) ? 'Mac'
    : /CrOS/.test(ua) ? 'Chromebook'
    : /Linux/.test(ua) ? 'Linux computer'
    : null;
  const browser = /Instagram/.test(ua) ? 'Instagram app'
    : /FBAN|FBAV/.test(ua) ? 'Facebook app'
    : /GSA\//.test(ua) ? 'Google app'
    : /EdgA?\/|EdgiOS\//.test(ua) ? 'Edge'
    : /SamsungBrowser\//.test(ua) ? 'Samsung Internet'
    : /OPR\//.test(ua) ? 'Opera'
    : /Firefox\/|FxiOS\//.test(ua) ? 'Firefox'
    : /Chrome\/|CriOS\//.test(ua) ? 'Chrome'
    : /Safari\//.test(ua) ? 'Safari'
    : null;
  return [device, browser].filter(Boolean).join(' · ') || null;
}
