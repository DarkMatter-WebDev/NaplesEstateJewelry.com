import { describe, expect, it } from 'vitest';
import { DEFAULT_STORE_HOURS } from '@/lib/business-location';
import {
  closureEmailLines, closureFingerprint, closureStatus, closureWords, currentClosures, hoursOn, labelFor, mentionsTravel, nextOpenDay,
  byPriority, overlappingClosures, pickupWords, readClosureInput, shippingWords, specialHoursSchema, toPublicClosures, weekRowEntry, type StoreClosure,
} from '@/lib/store-closures';

// Mon–Sat 10:00–16:00, Sunday closed.
const WEEK = DEFAULT_STORE_HOURS;
let n = 0;
const entry = (patch: Partial<StoreClosure>): StoreClosure => {
  n += 1;
  return {
    id: `e${n}`, startDate: '2027-01-01', endDate: '2027-01-01', kind: 'closed', opens: null, closes: null, labelEn: '', labelEs: '',
    privateNote: 'SECRET NOTE', noticeDays: 7, shippingPaused: false, endedAt: null, updatedAt: `2026-12-01T00:00:${String(n).padStart(2, '0')}Z`, ...patch,
  };
};
const plain = (text: string | null) => text?.replace(/\u00a0/g, ' ') ?? null;
const words = (all: StoreClosure[], today: string, isEs = false, short = false) =>
  currentClosures(toPublicClosures(all, WEEK, today), today).map((c) => {
    const w = closureWords(c, today, isEs, short);
    return [plain(w.main), plain(w.reopening)];
  });

const NEW_YEAR = entry({ labelEn: "New Year's Day", labelEs: 'Año Nuevo' });
const WEEK_OFF = entry({ startDate: '2027-02-08', endDate: '2027-02-13', shippingPaused: true });
const CHRISTMAS_EVE = entry({ startDate: '2026-12-24', endDate: '2026-12-24', kind: 'custom', opens: '10:00', closes: '13:00', labelEn: 'Christmas Eve', labelEs: 'Nochebuena' });

describe('case 1: one day closed', () => {
  it('appears 7 days before, and is gone the day after', () => {
    expect(words([NEW_YEAR], '2026-12-24')).toEqual([]);
    expect(words([NEW_YEAR], '2026-12-25')).toEqual([["Closed Friday, January 1 for New Year's Day", null]]);
    expect(words([NEW_YEAR], '2027-01-02')).toEqual([]);
  });
  it('says today on the day, with the reopening date', () => {
    expect(words([NEW_YEAR], '2027-01-01')).toEqual([["Closed today for New Year's Day", 'Reopening Saturday, January 2.']]);
  });
  it('in Spanish', () => {
    expect(words([NEW_YEAR], '2026-12-31', true)).toEqual([['Cerrado el viernes 1 de enero por Año Nuevo', null]]);
    expect(words([NEW_YEAR], '2027-01-01', true)).toEqual([['Cerrado hoy por Año Nuevo', 'Reabrimos el sábado 2 de enero.']]);
  });
  it('leaves the weekly hours and every other Friday alone', () => {
    expect(hoursOn('2027-01-01', WEEK, [NEW_YEAR]).open).toBe(false);
    expect(hoursOn('2027-01-08', WEEK, [NEW_YEAR])).toEqual(WEEK.Friday);
  });
});

describe('case 2: several days running into a Sunday', () => {
  it('reopens on Monday, never the Sunday', () => {
    expect(words([WEEK_OFF], '2027-02-03')).toEqual([['Temporarily closed Monday, February 8 – Saturday, February 13', 'Reopening Monday, February 15.']]);
    expect(words([WEEK_OFF], '2027-02-10', true)).toEqual([['Cerrado temporalmente del lunes 8 al sábado 13 de febrero', 'Reabrimos el lunes 15 de febrero.']]);
  });
  it('skips another closure when working out the reopening day', () => {
    const monday = entry({ startDate: '2027-02-15', endDate: '2027-02-15', labelEn: "Presidents' Day" });
    expect(words([WEEK_OFF, monday], '2027-02-10')[0][1]).toBe('Reopening Tuesday, February 16.');
  });
  it('shortens the dates only when asked', () => {
    expect(words([WEEK_OFF], '2027-02-10', false, true)).toEqual([['Temporarily closed Mon, Feb 8 – Sat, Feb 13', 'Reopening Mon, Feb 15.']]);
    expect(words([WEEK_OFF], '2027-02-10', true, true)).toEqual([['Cerrado temporalmente del lun 8 al sáb 13 feb', 'Reabrimos el lun 15 feb.']]);
  });
  it('names both months in Spanish when they differ', () => {
    expect(words([entry({ startDate: '2026-12-31', endDate: '2027-01-02' })], '2026-12-31', true)[0][0]).toBe('Cerrado temporalmente del jueves 31 de diciembre al sábado 2 de enero');
  });
  it('never splits a date over two lines', () => {
    expect(closureWords(toPublicClosures([WEEK_OFF], WEEK, '2027-02-10')[0], '2027-02-10', false).main).toContain('Monday,\u00a0February\u00a08\u00a0–');
  });
});

describe('case 3: special hours', () => {
  it('gives the hours', () => {
    expect(words([CHRISTMAS_EVE], '2026-12-20')).toEqual([['Open 10 AM – 1 PM on Thursday, December 24 for Christmas Eve', null]]);
    expect(words([CHRISTMAS_EVE], '2026-12-24')).toEqual([['Open 10 AM – 1 PM today for Christmas Eve', null]]);
    expect(words([CHRISTMAS_EVE], '2026-12-20', true)).toEqual([['Abierto 10 a.m. – 1 p.m. el jueves 24 de diciembre por Nochebuena', null]]);
    expect(hoursOn('2026-12-24', WEEK, [CHRISTMAS_EVE])).toEqual({ open: true, opens: '10:00', closes: '13:00' });
  });
  it('can open a Sunday, which then counts as the reopening day', () => {
    const sunday = entry({ startDate: '2027-02-14', endDate: '2027-02-14', kind: 'custom', opens: '11:00', closes: '14:00' });
    expect(words([WEEK_OFF, sunday], '2027-02-10')[0][1]).toBe('Reopening Sunday, February 14.');
  });
});

describe('case 4: a closure starting today', () => {
  it('shows at once, even with 0 days of notice', () => {
    expect(words([entry({ startDate: '2027-03-02', endDate: '2027-03-02', noticeDays: 0 })], '2027-03-02')).toEqual([['Temporarily closed today', 'Reopening Wednesday, March 3.']]);
    expect(words([entry({ startDate: '2027-03-02', endDate: '2027-03-02', noticeDays: 0 })], '2027-03-02', true)).toEqual([['Cerrado temporalmente hoy', 'Reabrimos el miércoles 3 de marzo.']]);
  });
  it('is gone once ended early', () => {
    expect(words([entry({ startDate: '2027-03-02', endDate: '2027-03-02', endedAt: '2027-03-02T15:00:00Z' })], '2027-03-02')).toEqual([]);
  });
});

describe('overlaps', () => {
  const day = entry({ startDate: '2027-02-13', endDate: '2027-02-13', kind: 'custom', opens: '10:00', closes: '12:00' });
  it('closed wins, and the hidden entry is not shown', () => {
    expect(hoursOn('2027-02-13', WEEK, byPriority([day, WEEK_OFF])).open).toBe(false);
    expect(words([day, WEEK_OFF], '2027-02-10')).toHaveLength(1);
    expect(overlappingClosures([day, WEEK_OFF], WEEK_OFF, WEEK_OFF.id)).toEqual([day]);
  });
  it('the special hours saved last win', () => {
    const later = entry({ startDate: '2027-02-13', endDate: '2027-02-13', kind: 'custom', opens: '09:00', closes: '11:00' });
    expect(hoursOn('2027-02-13', WEEK, byPriority([day, later])).opens).toBe('09:00');
  });
});

describe('pickup and shipping', () => {
  it('only calls it the next pickup day once the closure has started', () => {
    const [c] = toPublicClosures([NEW_YEAR], WEEK, '2026-12-29');
    expect(Object.values(pickupWords(c, '2026-12-29', false)).map(plain)).toEqual(['No pickup Friday, January 1', 'Pickup resumes Saturday, January 2.']);
    expect(Object.values(pickupWords(c, '2027-01-01', false)).map(plain)).toEqual(['No pickup Friday, January 1', 'Next pickup day: Saturday, January 2.']);
    expect(plain(pickupWords(c, '2027-01-01', true).detail)).toBe('Próximo día de recogida: sábado 2 de enero.');
  });
  it('says when orders ship from the last open day before, and only when paused', () => {
    const at = (today: string, isEs = false) => plain(shippingWords(toPublicClosures([WEEK_OFF], WEEK, today), today, isEs)?.title ?? null);
    expect(at('2027-02-05')).toBeNull();
    expect(at('2027-02-06')).toBe('Orders ship starting Monday, February 15');
    expect(at('2027-02-10', true)).toBe('Los pedidos se envían a partir del lunes 15 de febrero');
    expect(shippingWords(toPublicClosures([NEW_YEAR], WEEK, '2027-01-01'), '2027-01-01', false)).toBeNull();
  });
});

describe('what leaves the server', () => {
  it('never carries the private note, or an entry before its notice', () => {
    const open = JSON.stringify(toPublicClosures([NEW_YEAR, WEEK_OFF], WEEK, '2026-12-31'));
    expect(open).not.toMatch(/SECRET|private|notice|2027-02/i);
  });
  it('gives Google closed days as 00:00 to 00:00 with their dates', () => {
    expect(specialHoursSchema(toPublicClosures([NEW_YEAR], WEEK, '2026-12-31'), '2026-12-31')).toEqual([
      { '@type': 'OpeningHoursSpecification', opens: '00:00', closes: '00:00', validFrom: '2027-01-01', validThrough: '2027-01-01' },
    ]);
  });
  it('splits special hours around a closed day', () => {
    const week = entry({ startDate: '2027-02-08', endDate: '2027-02-10', kind: 'custom', opens: '11:00', closes: '14:00' });
    const mid = entry({ startDate: '2027-02-09', endDate: '2027-02-09' });
    expect(specialHoursSchema(toPublicClosures([week, mid], WEEK, '2027-02-08'), '2027-02-08').map((s) => [s.opens, s.validFrom])).toEqual([
      ['11:00', '2027-02-08'], ['00:00', '2027-02-09'], ['11:00', '2027-02-10'],
    ]);
  });
  it('writes emails with the date, never "today"', () => {
    expect(closureEmailLines(toPublicClosures([NEW_YEAR], WEEK, '2027-01-01'), '2027-01-01', false)).toEqual(["Closed Friday, January 1 for New Year's Day. Reopening Saturday, January 2."]);
  });
  it('changes its fingerprint when a notice opens, starts and ends', () => {
    const at = (today: string) => closureFingerprint(toPublicClosures([NEW_YEAR], WEEK, today), today);
    expect(new Set(['2026-12-24', '2026-12-25', '2027-01-01'].map(at)).size).toBe(3);
    expect(at('2026-12-26')).toBe(at('2026-12-31'));
    expect(at('2027-01-02')).toBe(at('2026-12-24'));
  });
});

describe('the admin form', () => {
  const good = { startDate: '2027-01-01', endDate: '2027-01-01', kind: 'closed', noticeDays: 7 };
  it('accepts a plain closure and refuses bad dates, times and notice', () => {
    expect(readClosureInput(good)).toHaveProperty('input.shippingPaused', false);
    expect(readClosureInput({ ...good, endDate: '2026-12-31' })).toHaveProperty('error');
    expect(readClosureInput({ ...good, startDate: '2027-02-30' })).toHaveProperty('error');
    expect(readClosureInput({ ...good, kind: 'custom', opens: '13:00', closes: '10:00' })).toHaveProperty('error');
    expect(readClosureInput({ ...good, noticeDays: '' })).toHaveProperty('error');
  });
  it('warns about travel words in both languages', () => {
    expect(['Vacation', 'Family trip', 'Vacaciones', 'De viaje'].every(mentionsTravel)).toBe(true);
    expect(["New Year's Day", 'Inventory week', 'Año Nuevo'].some(mentionsTravel)).toBe(false);
  });
  it('sorts entries into showing, upcoming and past', () => {
    expect([NEW_YEAR, WEEK_OFF, CHRISTMAS_EVE].map((c) => closureStatus(c, '2026-12-31'))).toEqual(['showing', 'upcoming', 'past']);
  });
  it('gives no reopening day when the shop never opens', () => {
    const shut = Object.fromEntries(Object.entries(WEEK).map(([day, hours]) => [day, { ...hours, open: false }])) as typeof WEEK;
    expect(nextOpenDay('2027-01-01', shut, [])).toBeNull();
  });
});

describe('the weekly list in the week of an entry', () => {
  const rows = (all: StoreClosure[], today: string) => {
    const shown = toPublicClosures(all, WEEK, today);
    return ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
      const e = weekRowEntry(shown, today, day);
      return !e ? '-' : e.kind === 'closed' ? 'closed' : `${e.opens}-${e.closes}`;
    }).join(' ');
  };
  it('changes only the closed day, and changes it back the day after', () => {
    expect(rows([NEW_YEAR], '2026-12-31')).toBe('- - - - closed - -');
    expect(rows([NEW_YEAR], '2027-01-01')).toBe('- - - - closed - -');
    expect(rows([NEW_YEAR], '2027-01-02')).toBe('- - - - - - -');
  });
  it('leaves the same weekday a week earlier alone', () => {
    expect(rows([NEW_YEAR], '2026-12-25')).toBe('- - - - - - -');
    expect(rows([NEW_YEAR], '2026-12-26')).toBe('- - - - closed - -');
  });
  it('follows a longer closure day by day', () => {
    expect(rows([WEEK_OFF], '2027-02-05')).toBe('closed closed closed closed - - -');
    expect(rows([WEEK_OFF], '2027-02-10')).toBe('- - closed closed closed closed -');
  });
  it('shows special hours, and closed wins over them', () => {
    expect(rows([CHRISTMAS_EVE], '2026-12-22')).toBe('- - - 10:00-13:00 - - -');
    expect(rows([CHRISTMAS_EVE, entry({ startDate: '2026-12-24', endDate: '2026-12-24' })], '2026-12-22')).toBe('- - - closed - - -');
  });
  it('waits for the notice when fewer days are chosen', () => {
    expect(rows([entry({ noticeDays: 1 })], '2026-12-30')).toBe('- - - - - - -');
    expect(rows([entry({ noticeDays: 1 })], '2026-12-31')).toBe('- - - - closed - -');
  });
});

describe('the holiday after the day name', () => {
  const label = (all: StoreClosure[], isEs: boolean) => plain(labelFor(weekRowEntry(toPublicClosures(all, WEEK, '2026-12-31'), '2026-12-31', 'Friday')!, isEs));
  it('is the public label in each language, and empty without one', () => {
    expect([label([NEW_YEAR], false), label([NEW_YEAR], true)]).toEqual(["New Year's Day", 'Año Nuevo']);
    expect(label([entry({})], false)).toBe('');
  });
});
