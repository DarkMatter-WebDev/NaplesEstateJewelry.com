import type { SpotData } from '@/types/product';
import type { SpotMetal } from '@/lib/spot-figures';

/**
 * Is the gold and silver market open? (owner, 2026-12-25 (20), mockup 3)
 *
 * gold-api.com never says: on Christmas it kept stamping a new time every 30 s on a
 * price that did not move (20 reads in 10 minutes). So two things decide:
 * - the regular hours: closed Friday 5 PM to Sunday 6 PM ET, and 5 to 6 PM Mon-Thu.
 *   The clock alone decides then: the feed still wobbles on a closed market
 *   (Saturday 2026-12-26: silver between 42.622 and 42.75), which is not trading;
 * - outside them, the price: gold AND silver unmoved for 10 minutes = closed. That
 *   covers holidays and early closings with no list of dates to keep.
 */
export interface MetalsMarket {
  closed: boolean;
  /** When updates resume, 6 PM ET. Null = not known (a weekday holiday): never guess. */
  resumes: 'sunday' | 'today' | null;
  /** How long an open page may wait before asking again while closed. */
  checkAgainMs: number;
}

const MINUTE = 60 * 1000;
export const FROZEN_MS = 10 * MINUTE;
/** An older quote means the feed is stuck, which says nothing about the market. */
const FRESH_QUOTE_MS = 6 * MINUTE;
const CLOSED_CHECK_MS = 5 * MINUTE;
const CLOSE_MIN = 17 * 60;
const REOPEN_MIN = 18 * 60;
const OPEN: MetalsMarket = { closed: false, resumes: null, checkAgainMs: MINUTE };

const easternClock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
});

function easternTime(now: number) {
  const part = Object.fromEntries(easternClock.formatToParts(now).map(({ type, value }) => [type, value]));
  return { day: part.weekday, minutes: Number(part.hour) * 60 + Number(part.minute) };
}

/** `movedAt` = when gold or silver last changed price; null = not known. */
export function metalsMarket(now: number, movedAt: number | null, quotedAt: number | null): MetalsMarket {
  const { day, minutes } = easternTime(now);
  const still = movedAt == null ? null : now - movedAt;
  const resumes = day === 'Sat' || (day === 'Fri' && minutes >= CLOSE_MIN) ? 'sunday'
    : day === 'Sun' ? (minutes < REOPEN_MIN ? 'today' : null)
      : day !== 'Fri' && minutes >= CLOSE_MIN && minutes < REOPEN_MIN ? 'today' : null;

  if (resumes) {
    const untilReopen = resumes === 'today' ? (REOPEN_MIN - minutes) * MINUTE : CLOSED_CHECK_MS;
    return { closed: true, resumes, checkAgainMs: Math.min(CLOSED_CHECK_MS, untilReopen) };
  }
  if (still == null || still < FROZEN_MS || quotedAt == null || now - quotedAt > FRESH_QUOTE_MS) return OPEN;
  // Just after the usual reopening the first new price is due any moment.
  const reopening = day !== 'Fri' && minutes >= REOPEN_MIN && minutes < REOPEN_MIN + 15;
  return { closed: true, resumes: null, checkAgainMs: reopening ? MINUTE : CLOSED_CHECK_MS };
}

/** The closed market a price was read in, or null. A dead feed has its own words. */
export function closedMarket(spot: SpotData | null | undefined): MetalsMarket | null {
  return spot?.source === 'api' && spot.market?.closed ? spot.market : null;
}

const METAL_ES: Record<SpotMetal, string> = { gold: 'del oro', silver: 'de la plata', platinum: 'del platino', palladium: 'del paladio' };
const METAL_EN: Record<SpotMetal, string> = { gold: 'Gold', silver: 'Silver', platinum: 'Platinum', palladium: 'Palladium' };

/** Always names the metal: "Market closed" alone reads as the STORE being closed. */
export function marketClosedLabel(metal: SpotMetal | 'all', isEs: boolean): string {
  if (metal === 'all') return isEs ? 'Mercado de metales cerrado' : 'Metals market closed';
  return isEs ? `Mercado ${METAL_ES[metal]} cerrado` : `${METAL_EN[metal]} market closed`;
}

/** The full sentence (/spot-prices). */
export function marketPausedSentence({ resumes }: MetalsMarket, isEs: boolean): string {
  if (isEs) {
    const when = resumes === 'sunday' ? 'el domingo a las 6 p. m. (hora del Este)' : resumes === 'today' ? 'hoy a las 6 p. m. (hora del Este)' : 'cuando reabra el mercado';
    return `Los precios est\u00e1n en pausa. Se reanudan ${when}.`.replace(/6 p\. m\./, '6\u00a0p.\u00a0m.');
  }
  const when = resumes === 'sunday' ? 'Sunday at 6 PM ET' : resumes === 'today' ? 'today at 6 PM ET' : 'when the market reopens';
  return `Price updates are paused and resume ${when}.`;
}

/** The short line (item pages). */
export function marketPausedShort({ resumes }: MetalsMarket, isEs: boolean): string {
  if (isEs) {
    const when = resumes === 'sunday' ? 'dom. 6 p. m.' : resumes === 'today' ? 'hoy 6 p. m.' : 'al reabrir';
    return `Precios en pausa \u00b7 Se reanudan ${when}`;
  }
  const when = resumes === 'sunday' ? 'Sun 6 PM' : resumes === 'today' ? 'today 6 PM' : 'when it reopens';
  return `Price updates paused \u00b7 Resume ${when}`;
}
