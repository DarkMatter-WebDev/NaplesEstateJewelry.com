import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';

const send = vi.fn();
vi.mock('resend', () => ({ Resend: class { emails = { send }; } }));
vi.mock('@/lib/spot-price', () => ({ fetchSpotData: async () => null }));

import { emailWaiting, markNotAMatch, waitingMatches, type PieceRequestRow } from '@/lib/piece-requests-server';
import { buildPieceArrivalEmail } from '@/lib/piece-request-email';

type Answer = { request_id: string; product_id: string; answer: string };
let answers: Answer[];
let requests: Omit<PieceRequestRow, 'piece_request_answers'>[];
let product: Record<string, unknown>;

/** Just enough of Supabase: the tables, and the unique (request, product) pair. */
function fakeService() {
  const from = (table: string) => {
    const filters: ((row: Record<string, unknown>) => boolean)[] = [];
    let action: 'select' | 'delete' | 'update' = 'select';
    let patch = {};
    const rows = (): Record<string, unknown>[] => (table === 'products' ? [product]
      : table === 'piece_requests' ? requests.map((r) => ({ ...r, piece_request_answers: answers.filter((a) => a.request_id === r.id) }))
        : (answers as unknown as Record<string, unknown>[]));
    const run = () => {
      const hit = rows().filter((row) => filters.every((f) => f(row)));
      if (action === 'delete') answers = answers.filter((a) => !hit.includes(a as unknown as Record<string, unknown>));
      if (action === 'update') hit.forEach((row) => Object.assign(row, patch));
      return { data: hit, error: null };
    };
    const query = {
      select: () => query, order: () => query, range: () => query,
      eq: (k: string, v: unknown) => { filters.push((r) => r[k] === v); return query; },
      in: (k: string, v: unknown[]) => { filters.push((r) => v.includes(r[k])); return query; },
      gt: (k: string, v: string) => { filters.push((r) => String(r[k]) > v); return query; },
      match: (m: object) => { Object.entries(m).forEach(([k, v]) => query.eq(k, v)); return query; },
      delete: () => { action = 'delete'; return query; },
      update: (p: object) => { action = 'update'; patch = p; return query; },
      insert: async (row: Answer) => {
        if (answers.some((a) => a.request_id === row.request_id && a.product_id === row.product_id)) return { error: { code: '23505', message: 'duplicate' } };
        answers.push(row);
        return { error: null };
      },
      upsert: async (list: Answer[]) => { answers.push(...list); return { error: null }; },
      maybeSingle: async () => ({ data: run().data[0] ?? null, error: null }),
      then: (ok: (value: unknown) => unknown) => Promise.resolve(run()).then(ok),
    };
    return query;
  };
  return { from } as unknown as SupabaseClient;
}

const request = (id: string, over: Partial<PieceRequestRow> = {}) => ({
  id, email: `${id}@example.com`, full_name: null, phone: null, locale: 'en' as const,
  want_metal: 'Gold', want_type: 'Bracelet', want_brand: null, want_link: null,
  source_product_id: 'old', source_title: 'Old piece', status: 'waiting' as const, stop_token: `token-${id}`,
  asked_at: '2026-12-22T15:00:00+00:00', ...over,
});

beforeEach(() => {
  process.env.RESEND_API_KEY = 'test';
  send.mockReset().mockResolvedValue({ data: { id: 'sent' }, error: null });
  answers = [];
  requests = [request('a'), request('b', { locale: 'es' }), request('stopped', { status: 'stopped' }), request('ring', { want_type: 'Ring' })];
  product = {
    id: 'new', title: 'Tennis <Bracelet>', title_es: 'Pulsera tenis', jewelry_type: 'Bracelet', category: 'Gold', metal_type: 'Gold',
    status: 'available', quantity: 1, price_mode: 'manual', manual_price_label: '$3,995', images: ['https://x.test/p.webp'], tags: [],
    created_at: '2026-12-25T15:00:00+00:00',
  };
});

const everyone = ['a', 'b', 'stopped', 'ring'];

describe('Email them', () => {
  it('sends once each, in their language, and never to a stopped or non-matching person', async () => {
    const service = fakeService();
    expect(await emailWaiting(service, 'new', everyone)).toMatchObject({ sent: 2, failed: 0 });
    expect(send.mock.calls.map(([mail]) => [mail.to, mail.subject])).toEqual([
      ['a@example.com', 'A gold bracelet just came in'],
      ['b@example.com', 'Acaba de llegar una pulsera de oro'],
    ]);
    expect(send.mock.calls[1][0].html).toContain('/es/unsubscribe?piece=token-b');
    expect(await emailWaiting(service, 'new', everyone)).toMatchObject({ sent: 0, failed: 0 });
    expect(send).toHaveBeenCalledTimes(2);
  });
  it('two clicks at the same moment still send once each', async () => {
    const service = fakeService();
    await Promise.all([emailWaiting(service, 'new', everyone), emailWaiting(service, 'new', everyone)]);
    expect(send).toHaveBeenCalledTimes(2);
  });
  it('a refused email is reported and can be tried again', async () => {
    const service = fakeService();
    send.mockResolvedValueOnce({ data: null, error: { message: 'bad address' } });
    expect(await emailWaiting(service, 'new', ['a'])).toEqual({ sent: 0, failed: 1, reason: 'bad address' });
    expect(answers).toEqual([]);
    expect(await emailWaiting(service, 'new', ['a'])).toMatchObject({ sent: 1 });
  });
  it('sends nothing for a piece that is not for sale', async () => {
    product.status = 'sold';
    expect(await emailWaiting(fakeService(), 'new', everyone)).toEqual({ sent: 0, failed: 0 });
    expect(send).not.toHaveBeenCalled();
  });
});

describe('the bar', () => {
  it('lists the people waiting, and "Not a match" clears them without an email', async () => {
    const service = fakeService();
    expect((await waitingMatches(service, ['new']))[0].people.map((p) => p.id)).toEqual(['a', 'b']);
    expect(await markNotAMatch(service, 'new', ['a', 'b'])).toBe(2);
    expect(await waitingMatches(service, ['new'])).toEqual([]);
    expect(send).not.toHaveBeenCalled();
  });
  it('on opening Products, only pieces added after the person asked', async () => {
    expect(await waitingMatches(fakeService(), [])).toHaveLength(1);
    product.created_at = '2026-12-01T15:00:00+00:00';
    expect(await waitingMatches(fakeService(), [])).toEqual([]);
  });
});

it('the email says why it came, what it is, and how to stop it; names are escaped', () => {
  const mail = buildPieceArrivalEmail({
    language: 'en', product: product as never, title: 'Tennis <Bracelet>', image: null, price: '$3,995',
    productUrl: 'https://x.test/shop/new', stopUrl: 'https://x.test/unsubscribe?piece=t',
    want: { metal: 'Gold', type: 'Bracelet', brand: null, link: null }, askedAt: '2026-12-22T15:00:00Z',
  });
  expect(mail.html.indexOf('You asked us to watch for this')).toBeLessThan(mail.html.indexOf('A gold bracelet just came in'));
  expect(mail.text).toContain('You asked us on Dec 22 to tell you when a gold bracelet comes in.');
  expect(mail.html).toContain('Tennis &lt;Bracelet&gt;');
  expect(mail.text).toContain('Stop these emails: https://x.test/unsubscribe?piece=t');
});
