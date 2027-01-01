import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { translateShortCopyToSpanish } from '@/lib/ai-translate';
import { appointmentIssue, appointmentMonth, appointmentSlots } from '@/lib/appointment-request';
import { DEFAULT_STORE_HOURS } from '@/lib/business-location';
import { inquiryConfirmationEmail } from '@/lib/inquiry-confirmation';
import { appointmentHoursOn, toPublicClosures, type StoreClosure } from '@/lib/store-closures';

// Where closures reach the rest of the site (2026-12-31 (17)).
const WEEK = DEFAULT_STORE_HOURS;
const base: StoreClosure = {
  id: 'a', startDate: '2027-01-01', endDate: '2027-01-01', kind: 'closed', opens: null, closes: null, labelEn: '', labelEs: '',
  privateNote: '', noticeDays: 7, shippingPaused: false, endedAt: null, updatedAt: '2026-12-01',
};
const eve: StoreClosure = { ...base, id: 'b', startDate: '2027-01-02', endDate: '2027-01-02', kind: 'custom', opens: '10:00', closes: '13:00' };

describe('appointment calendar', () => {
  const closures = toPublicClosures([base, eve], WEEK, '2026-12-31');
  const hoursFor = (iso: string) => appointmentHoursOn(iso, WEEK, closures);
  it('greys out a closed date and keeps the next Friday', () => {
    const days = appointmentMonth('2026-12-31', WEEK, { year: 2027, month: 0 }, hoursFor);
    const pick = (iso: string) => days.find((d) => d?.iso === iso)?.selectable;
    expect([pick('2027-01-01'), pick('2027-01-02'), pick('2027-01-08')]).toEqual([false, true, true]);
  });
  it('offers only the special hours that day', () => {
    expect(appointmentSlots(hoursFor('2027-01-02'))).toEqual(['10:00', '10:30', '11:00', '11:30', '12:00', '12:30']);
  });
  it('tells the owner when a request lands on a closure', () => {
    expect(appointmentIssue({ date: '2027-01-01', time: '11:00' }, '2026-12-30', WEEK, hoursFor)).toMatch(/closed that day/);
    expect(appointmentIssue({ date: '2027-01-01', time: '11:00' }, '2026-12-30', WEEK)).toBeNull();
  });
});

describe('auto-reply email', () => {
  it('adds the closure after the hours, and nothing when there is none', () => {
    const html = (lines: string[]) => inquiryConfirmationEmail('Free Evaluation Request', 'Ann Lee', 'en', WEEK, lines).html;
    expect(html(['Closed Friday, January 1. Reopening Saturday, January 2.'])).toContain('<br>Closed Friday, January 1.');
    expect(html([])).toBe(inquiryConfirmationEmail('Free Evaluation Request', 'Ann Lee', 'en', WEEK).html);
  });
});

describe('private data', () => {
  it('keeps the table away from visitors and the note out of page reads', () => {
    const sql = readFileSync(join(process.cwd(), '..', 'supabase', 'store-closures-2026-12.sql'), 'utf8');
    expect(sql).toMatch(/revoke all on public\.store_closures, public\.store_closures_state from anon, authenticated;/);
    expect(sql).not.toMatch(/create policy/i);
    const server = readFileSync(join(process.cwd(), 'src', 'lib', 'store-closures-server.ts'), 'utf8');
    expect(server.match(/const PUBLIC_COLUMNS = '([^']*)'/)?.[1]).not.toContain('private_note');
  });
});

describe('Spanish buttons', () => {
  const answers = (...list: Record<string, string>[]) => {
    const fetchMock = vi.fn();
    for (const answer of list) fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ content: [{ text: JSON.stringify(answer) }] })));
    vi.stubGlobal('fetch', fetchMock);
    return fetchMock;
  };
  beforeEach(() => {
    vi.stubEnv('AI_PROVIDER', 'anthropic');
    vi.stubEnv('ANTHROPIC_API_KEY', 'test');
    vi.stubEnv('AI_TRANSLATE_MODEL', 'test');
  });
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
  const fields = { eyebrow: 'Holiday special', message: 'Schedule a free evaluation today' };

  it('asks once more when a banner is too long, and says so if it still is', async () => {
    const long = { eyebrow: 'Especial de fiestas', message: 'Programe hoy mismo una evaluación gratuita' };
    const ok = { eyebrow: 'Especial festivo', message: 'Evaluación gratuita hoy' };
    const calls = answers(long, ok);
    expect(await translateShortCopyToSpanish({ kind: 'banner', fields, shorter: false })).toEqual({ fields: ok, tooLong: false, shorterFound: true });
    expect(calls).toHaveBeenCalledTimes(2);
    answers(long, long);
    expect((await translateShortCopyToSpanish({ kind: 'banner', fields, shorter: false })).tooLong).toBe(true);
  });
  it('says when no shorter wording was found', async () => {
    const same = { label: 'Año Nuevo' };
    answers(same, same);
    expect((await translateShortCopyToSpanish({ kind: 'closure', fields: { label: "New Year's Day" }, shorter: true, current: same })).shorterFound).toBe(false);
  });
});
