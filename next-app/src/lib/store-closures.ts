import { formatTime, type StoreDayHours, type StoreHoursSchedule } from '@/lib/business-location';
import { DAYS_ES, MONTHS_EN, MONTHS_ES, addDays, weekdayOf, type AppointmentDayHours } from '@/lib/appointment-request';

/**
 * Closures & special hours (owner, 2026-12-31, mockup 3): every date rule and
 * every sentence, in one pure, client-safe file. Reading and saving live in
 * `store-closures-server.ts`.
 *
 * - The weekly hours never change. An entry overrides only its own dates.
 * - Dates are `YYYY-MM-DD` in Naples. Two entries on one day: Closed wins, then
 *   the one saved last.
 * - ⛔ `privateNote` exists only on `StoreClosure` (admin). Customers get
 *   `PublicClosure`, built field by field in `toPublicClosures`.
 * - ⛔ Never `Intl` for the times (Spanish must read `a.m.`).
 */
export type ClosureKind = 'closed' | 'custom';

interface ClosureCore {
  startDate: string;
  endDate: string;
  kind: ClosureKind;
  /** `HH:MM`, only for special hours. */
  opens: string | null;
  closes: string | null;
  /** '' = "Temporarily closed". */
  labelEn: string;
  labelEs: string;
  shippingPaused: boolean;
}

export interface StoreClosure extends ClosureCore {
  id: string;
  privateNote: string;
  /** How many days ahead customers see it. */
  noticeDays: number;
  /** Set when an entry was ended on its first day. */
  endedAt: string | null;
  updatedAt: string;
}

export interface PublicClosure extends ClosureCore {
  /** First day the shop is open again, or null when none is found. */
  reopens: string | null;
  /** "Orders ship starting …": from this day, and the date it names. */
  shipNoteFrom: string | null;
  shipsFrom: string | null;
}

export const CLOSURE_LABEL_MAX = 40;
export const CLOSURE_NOTE_MAX = 300;
export const CLOSURE_MAX_DAYS = 366;
export const CLOSURE_MAX_NOTICE_DAYS = 90;
export const CLOSURE_DEFAULT_NOTICE_DAYS = 7;
/** From this length the admin is reminded about eBay and Etsy. */
export const LONG_CLOSURE_DAYS = 3;
const LOOK_AHEAD_DAYS = 400;

const covers = (c: Pick<ClosureCore, 'startDate' | 'endDate'>, iso: string) => c.startDate <= iso && iso <= c.endDate;

/** Closed first, then the one saved last: the first match on a day is the one that counts. */
export function byPriority(closures: StoreClosure[]): StoreClosure[] {
  return closures
    .filter((c) => !c.endedAt)
    .sort((a, b) => (a.kind === b.kind ? b.updatedAt.localeCompare(a.updatedAt) : a.kind === 'closed' ? -1 : 1));
}

/** The entry that decides a day. The list must be in `byPriority` order. */
export function closureOn<T extends ClosureCore>(closures: readonly T[], iso: string): T | null {
  return closures.find((c) => covers(c, iso)) ?? null;
}

/** What the shop does on one date: the entry's hours, else the weekly ones. */
export function hoursOn(iso: string, schedule: StoreHoursSchedule, closures: readonly ClosureCore[]): StoreDayHours {
  const entry = closureOn(closures, iso);
  const weekly = schedule[weekdayOf(iso)];
  if (!entry) return weekly;
  if (entry.kind === 'closed' || !entry.opens || !entry.closes) return { ...weekly, open: false };
  return { open: true, opens: entry.opens, closes: entry.closes };
}

/** `hoursOn` for the appointment calendar: a day with its own hours offers only those times. */
export function appointmentHoursOn(iso: string, schedule: StoreHoursSchedule, closures: readonly ClosureCore[]): AppointmentDayHours {
  return { ...hoursOn(iso, schedule, closures), special: closureOn(closures, iso)?.kind === 'custom' };
}

/** The first day after `iso` the shop is open and `skip` does not rule out. */
export function nextOpenDay(
  iso: string,
  schedule: StoreHoursSchedule,
  closures: readonly ClosureCore[],
  skip: (day: string) => boolean = () => false,
): string | null {
  let day = iso;
  for (let step = 0; step < LOOK_AHEAD_DAYS; step += 1) {
    day = addDays(day, 1);
    if (hoursOn(day, schedule, closures).open && !skip(day)) return day;
  }
  return null;
}

function previousOpenDay(iso: string, schedule: StoreHoursSchedule, closures: readonly ClosureCore[]): string {
  let day = iso;
  for (let step = 0; step < 14; step += 1) {
    day = addDays(day, -1);
    if (hoursOn(day, schedule, closures).open) return day;
  }
  return iso;
}

export function daysInRange(startDate: string, endDate: string): string[] {
  const days: string[] = [];
  for (let day = startDate; day <= endDate && days.length < CLOSURE_MAX_DAYS; day = addDays(day, 1)) days.push(day);
  return days;
}

/** The day customers first see it. */
export function noticeStart(c: Pick<StoreClosure, 'startDate' | 'noticeDays'>): string {
  return addDays(c.startDate, -c.noticeDays);
}

/** Entries customers may see on `today`, in priority order, without anything private. */
export function toPublicClosures(all: StoreClosure[], schedule: StoreHoursSchedule, today: string): PublicClosure[] {
  const ranked = byPriority(all);
  const pausedOn = (day: string) => ranked.some((c) => c.shippingPaused && covers(c, day));
  return ranked
    .filter((c) => c.endDate >= today && noticeStart(c) <= today)
    // An entry wholly behind another one would contradict it.
    .filter((c) => daysInRange(c.startDate < today ? today : c.startDate, c.endDate).some((day) => closureOn(ranked, day) === c))
    .map((c) => ({
      startDate: c.startDate,
      endDate: c.endDate,
      kind: c.kind,
      opens: c.opens,
      closes: c.closes,
      labelEn: c.labelEn,
      labelEs: c.labelEs,
      shippingPaused: c.shippingPaused,
      reopens: nextOpenDay(c.endDate, schedule, ranked),
      // An order on the last open day before it would already ship after it.
      shipNoteFrom: c.shippingPaused ? previousOpenDay(c.startDate, schedule, ranked) : null,
      shipsFrom: c.shippingPaused ? nextOpenDay(c.endDate, schedule, ranked, pausedOn) : null,
    }));
}

/** The entries still worth showing on `today`, soonest first. */
export function currentClosures(closures: readonly PublicClosure[], today: string): PublicClosure[] {
  return closures
    .filter((c) => c.endDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 3);
}

/**
 * The entry a line of the weekly hours list must show: the one on that
 * weekday's next date, today to six days ahead (owner, 2026-12-31 (18)), so the
 * list never gives hours for a day the notice above it calls closed.
 */
export function weekRowEntry(closures: readonly PublicClosure[], today: string, dayKey: string): PublicClosure | null {
  for (let ahead = 0; ahead < 7; ahead += 1) {
    const day = addDays(today, ahead);
    if (weekdayOf(day) === dayKey) return closureOn(closures, day);
  }
  return null;
}

/* ── Wording ──────────────────────────────────────────────────────────────── */

/** Keeps a date, a time or a short label on one line. */
const nb = (text: string) => text.replace(/ /g, '\u00a0');
const dayNumber = (iso: string) => Number(iso.slice(8, 10));
const monthIndex = (iso: string) => Number(iso.slice(5, 7)) - 1;

/** "Friday, January 1" / "viernes 1 de enero"; short: "Fri, Jan 1" / "vie 1 ene". */
export function dateLabel(iso: string, isEs: boolean, short = false): string {
  const weekday = weekdayOf(iso);
  if (isEs) {
    const day = DAYS_ES[weekday];
    const month = MONTHS_ES[monthIndex(iso)];
    return nb(short ? `${day.slice(0, 3)} ${dayNumber(iso)} ${month.slice(0, 3)}` : `${day} ${dayNumber(iso)} de ${month}`);
  }
  const month = MONTHS_EN[monthIndex(iso)];
  return nb(short ? `${weekday.slice(0, 3)}, ${month.slice(0, 3)} ${dayNumber(iso)}` : `${weekday}, ${month} ${dayNumber(iso)}`);
}

/** EN "Monday, February 8 – Saturday, February 13"; ES "del lunes 8 al sábado 13 de febrero" / "el viernes 1 de enero". */
function whenLabel(startDate: string, endDate: string, isEs: boolean, short: boolean): string {
  if (startDate === endDate) return isEs ? `el\u00a0${dateLabel(startDate, true, short)}` : dateLabel(startDate, false, short);
  if (!isEs) return `${dateLabel(startDate, false, short)}\u00a0– ${dateLabel(endDate, false, short)}`;
  const weekday = DAYS_ES[weekdayOf(startDate)];
  const start = startDate.slice(0, 7) === endDate.slice(0, 7)
    ? nb(`${short ? weekday.slice(0, 3) : weekday} ${dayNumber(startDate)}`)
    : dateLabel(startDate, true, short);
  return `del\u00a0${start} al\u00a0${dateLabel(endDate, true, short)}`;
}

/** "10 AM – 1 PM" / "10 a.m. – 1 p.m.". */
export function specialHoursLabel(opens: string, closes: string, isEs: boolean): string {
  const time = (value: string) => (isEs ? formatTime(value, 'es-compact') : formatTime(value, 'en-full').replace(':00', ''));
  return nb(`${time(opens)} – ${time(closes)}`);
}

/** '' when the entry has no label. */
export const labelFor = (c: ClosureCore, isEs: boolean) => {
  const label = (isEs ? c.labelEs : c.labelEn).trim();
  return label.length <= 20 ? nb(label) : label;
};

export interface ClosureWords {
  main: string;
  reopening: string | null;
}

/** The gold box beside the hours. */
export function closureWords(c: PublicClosure, today: string, isEs: boolean, short = false): ClosureWords {
  const oneDay = c.startDate === c.endDate;
  const isToday = oneDay && c.startDate === today;
  const label = labelFor(c, isEs);
  const when = isToday ? (isEs ? 'hoy' : 'today') : whenLabel(c.startDate, c.endDate, isEs, short);
  const reason = label ? (isEs ? ` por ${label}` : ` for ${label}`) : '';

  if (c.kind === 'custom' && c.opens && c.closes) {
    const hours = specialHoursLabel(c.opens, c.closes, isEs);
    if (isEs) return { main: `Abierto ${hours} ${when}${reason}`, reopening: null };
    return { main: `Open ${hours}${isToday ? ' today' : oneDay ? ` on ${when}` : `, ${when}`}${reason}`, reopening: null };
  }
  const lead = isEs ? (label ? 'Cerrado' : nb('Cerrado temporalmente')) : label ? 'Closed' : nb('Temporarily closed');
  const showReopening = c.reopens && (!oneDay || isToday);
  return {
    main: `${lead} ${when}${reason}`,
    reopening: showReopening && c.reopens
      ? isEs ? `Reabrimos el\u00a0${dateLabel(c.reopens, true, short)}.` : `Reopening ${dateLabel(c.reopens, false, short)}.`
      : null,
  };
}

/** Checkout, under Local Pickup. */
export function pickupWords(c: PublicClosure, today: string, isEs: boolean): { title: string; detail: string | null } {
  const when = whenLabel(c.startDate, c.endDate, isEs, false);
  if (c.kind === 'custom' && c.opens && c.closes) {
    const hours = specialHoursLabel(c.opens, c.closes, isEs);
    return { title: isEs ? `Recogida ${when}: ${hours}` : `Pickup ${when}: ${hours}`, detail: null };
  }
  const title = isEs ? `Sin recogida ${when}` : `No pickup ${when}`;
  if (!c.reopens) return { title, detail: null };
  const day = dateLabel(c.reopens, isEs);
  // Before it starts, "next pickup day" would wrongly rule out the days until then.
  if (today < c.startDate) return { title, detail: isEs ? `La recogida se reanuda el\u00a0${day}.` : `Pickup resumes ${day}.` };
  return { title, detail: isEs ? `Próximo día de recogida: ${day}.` : `Next pickup day: ${day}.` };
}

/** "Orders ship starting Monday, February 15", or null when nothing is paused today. */
export function shippingWords(closures: readonly PublicClosure[], today: string, isEs: boolean): { title: string; detail: string } | null {
  const dates = closures
    .filter((c) => c.shipNoteFrom && c.shipsFrom && c.shipNoteFrom <= today && today <= c.endDate)
    .map((c) => c.shipsFrom as string)
    .sort();
  const date = dates.at(-1);
  if (!date) return null;
  return isEs
    ? { title: `Los pedidos se envían a partir del\u00a0${dateLabel(date, true)}`, detail: 'Puede hacer su pedido hoy.' }
    : { title: `Orders ship starting ${dateLabel(date, false)}`, detail: 'You can still order today.' };
}

/** For emails: "Closed Friday, January 1 for New Year's Day. Reopening Saturday, January 2." One line per entry. */
export function closureEmailLines(closures: readonly PublicClosure[], today: string, isEs: boolean): string[] {
  return currentClosures(closures, today).map((c) => {
    // Read later than it is sent, so never "today".
    const words = closureWords(c, '', isEs);
    const reopening = words.reopening
      ?? (c.kind === 'closed' && c.reopens
        ? isEs ? `Reabrimos el ${dateLabel(c.reopens, true)}.` : `Reopening ${dateLabel(c.reopens, false)}.`
        : '');
    return `${words.main}.${reopening ? ` ${reopening}` : ''}`.replace(/\u00a0/g, ' ');
  });
}

/* ── Google ───────────────────────────────────────────────────────────────── */

/** schema.org `specialOpeningHoursSpecification`; a closed day is 00:00 to 00:00. */
export function specialHoursSchema(closures: readonly PublicClosure[], today: string) {
  const specs: { '@type': 'OpeningHoursSpecification'; opens: string; closes: string; validFrom: string; validThrough: string }[] = [];
  const current = closures.filter((c) => c.endDate >= today);
  for (const c of current) {
    // Only the days this entry decides, as unbroken runs.
    let run: string[] = [];
    const flush = () => {
      if (run.length) {
        specs.push({
          '@type': 'OpeningHoursSpecification',
          opens: c.kind === 'custom' && c.opens ? c.opens : '00:00',
          closes: c.kind === 'custom' && c.closes ? c.closes : '00:00',
          validFrom: run[0],
          validThrough: run[run.length - 1],
        });
      }
      run = [];
    };
    for (const day of daysInRange(c.startDate, c.endDate)) {
      if (closureOn(current, day) === c) run.push(day);
      else flush();
    }
    flush();
  }
  return specs.sort((a, b) => a.validFrom.localeCompare(b.validFrom));
}

/* ── Admin ────────────────────────────────────────────────────────────────── */

export type ClosureInput = ClosureCore & Pick<StoreClosure, 'privateNote' | 'noticeDays'>;

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Checks a form or request body; the error is written for the owner. */
export function readClosureInput(value: unknown): { input: ClosureInput } | { error: string } {
  const body = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>;
  const text = (key: string) => (typeof body[key] === 'string' ? (body[key] as string).trim().replace(/\s+/g, ' ') : '');
  const { startDate, endDate } = body;
  if (!isIsoDate(startDate)) return { error: 'Pick the first day.' };
  if (!isIsoDate(endDate)) return { error: 'Pick the last day.' };
  if (endDate < startDate) return { error: 'The last day is before the first day.' };
  if (addDays(startDate, CLOSURE_MAX_DAYS - 1) < endDate) return { error: 'An entry can cover one year at most.' };
  const kind: ClosureKind = body.kind === 'custom' ? 'custom' : 'closed';
  const opens = kind === 'custom' ? text('opens') : null;
  const closes = kind === 'custom' ? text('closes') : null;
  if (kind === 'custom') {
    if (!opens || !closes || !TIME_RE.test(opens) || !TIME_RE.test(closes)) return { error: 'Enter the opening and closing times.' };
    if (closes <= opens) return { error: 'The closing time must be after the opening time.' };
  }
  const labelEn = text('labelEn');
  const labelEs = text('labelEs');
  if (labelEn.length > CLOSURE_LABEL_MAX || labelEs.length > CLOSURE_LABEL_MAX) {
    return { error: `Keep each public label to ${CLOSURE_LABEL_MAX} characters.` };
  }
  const privateNote = text('privateNote');
  if (privateNote.length > CLOSURE_NOTE_MAX) return { error: `Keep the private note to ${CLOSURE_NOTE_MAX} characters.` };
  const noticeDays = Number(body.noticeDays);
  if (body.noticeDays === '' || !Number.isInteger(noticeDays) || noticeDays < 0 || noticeDays > CLOSURE_MAX_NOTICE_DAYS) {
    return { error: `The notice can start 0 to ${CLOSURE_MAX_NOTICE_DAYS} days before.` };
  }
  return { input: { startDate, endDate, kind, opens, closes, labelEn, labelEs, privateNote, noticeDays, shippingPaused: body.shippingPaused === true } };
}

/** Other live entries sharing a day with these dates. */
export function overlappingClosures(all: StoreClosure[], range: { startDate: string; endDate: string }, ownId: string | null): StoreClosure[] {
  return all.filter((c) => c.id !== ownId && !c.endedAt && c.startDate <= range.endDate && c.endDate >= range.startDate);
}

/** Travel words in a public label tell a thief the shop is empty. */
export function mentionsTravel(label: string): boolean {
  return /\b(vacations?|travel(l?ing)?|trips?|cruise|out of (town|state|the country)|away|vacacion(es)?|viajes?|viajando|crucero|fuera de la ciudad)\b/i.test(label);
}

export type ClosureStatus = 'past' | 'showing' | 'upcoming';

export function closureStatus(c: StoreClosure, today: string): ClosureStatus {
  if (c.endedAt || c.endDate < today) return 'past';
  return noticeStart(c) <= today ? 'showing' : 'upcoming';
}

/** What is on the site right now; the hourly check clears pages only when this changes. */
export function closureFingerprint(closures: readonly PublicClosure[], today: string): string {
  return JSON.stringify(closures.map((c) => [c, c.startDate <= today, Boolean(c.shipNoteFrom && c.shipNoteFrom <= today)]));
}
