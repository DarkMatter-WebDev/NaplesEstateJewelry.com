import { beforeEach, describe, expect, it, vi } from 'vitest';

// /api/paypal/capture-order on a declined card (2026-10-28; payment review
// 2026-12-17: the route now AUTHORIZES — a hold — instead of capturing). PayPal
// answers the authorize with 422 INSTRUMENT_DECLINED, or the order lookup shows
// a DENIED authorization. The route must answer `card_declined` (buyer may try
// another card) — never the "status unknown, do not pay again" lock — and never
// touch the database beyond the order read.

vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ revalidateTag: vi.fn() }));
vi.mock('@/lib/rate-limit', () => ({ checkRateLimit: vi.fn(async () => true), getClientIp: () => '127.0.0.1' }));
vi.mock('@/lib/order-finalize', () => ({ finalizePaidOrder: vi.fn(), notifyItemConflict: vi.fn() }));
vi.mock('@/lib/product-status-hooks', () => ({ scheduleProductStatusHooks: vi.fn() }));

const writes: string[] = [];
vi.mock('@/lib/supabase/service', () => ({
  createServiceClient: () => ({
    from: (table: string) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: {
              id: 'order-1', order_number: 'NEJ-TEST-1', total: 1302, payment_status: 'unpaid',
              paypal_capture_id: null, payment_response: null, user_id: null,
              customer_name: 'Test', customer_email: 't@example.com',
              subtotal: 1243, tax: 0, shipping_fee: 59, discount: 0,
            },
            error: null,
          }),
        }),
      }),
      update: () => { writes.push(`update:${table}`); throw new Error('no writes expected'); },
    }),
    rpc: (name: string) => { writes.push(`rpc:${name}`); throw new Error('no rpc expected'); },
  }),
}));

const captureMock = vi.fn();
const orderMock = vi.fn();
vi.mock('@/lib/paypal', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/lib/paypal')>();
  return {
    ...real,
    paypalConfigured: () => true,
    authorizePayPalOrder: (...args: unknown[]) => captureMock(...args),
    getPayPalOrder: (...args: unknown[]) => orderMock(...args),
  };
});

function declineError() {
  return Object.assign(new Error('PayPal authorize failed: failed business validation.'), {
    paypalStatus: 422,
    raw: {
      name: 'UNPROCESSABLE_ENTITY',
      details: [{ issue: 'INSTRUMENT_DECLINED' }],
      debug_id: 'dbg-1',
    },
  });
}

async function post(extra: Record<string, unknown> = {}) {
  const { POST } = await import('@/app/api/paypal/capture-order/route');
  const res = await POST(new Request('http://localhost/api/paypal/capture-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paypalOrderId: 'PP-1', ...extra }),
  }));
  return { status: res.status, body: await res.json() };
}

function auth(status: string, id: string | null = null) {
  return { status, authorizationId: id, amount: null, currency: null, createTime: null, raw: {} };
}
/** PayPal's order lookup (recovery) showing one authorization in `status`. */
function orderWithAuth(status: string) {
  return { status: 'COMPLETED', purchase_units: [{ payments: { authorizations: [{ id: 'AUTH-1', status }] } }] };
}

describe('capture-order on a declined card', () => {
  beforeEach(() => {
    captureMock.mockReset();
    orderMock.mockReset();
    writes.length = 0;
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('answers card_declined — not the "do not pay again" lock — when the lookup shows a DENIED authorization', async () => {
    captureMock.mockRejectedValue(declineError());
    orderMock.mockResolvedValue(orderWithAuth('DENIED'));
    const { status, body } = await post();
    expect(status).toBe(402);
    expect(body).toMatchObject({ code: 'card_declined', orderId: 'order-1' });
    expect(body.paymentStatusUnknown).toBeUndefined();
    expect(body.paymentCaptured).toBeUndefined();
    expect(writes).toEqual([]);
    const logged = (console.error as unknown as { mock: { calls: unknown[][] } }).mock.calls
      .find((call) => call[0] === 'PayPal authorize issue:');
    expect(String(logged?.[1])).toContain('INSTRUMENT_DECLINED');
    expect(String(logged?.[1])).toContain('dbg-1');
  });

  it('still answers card_declined when the follow-up lookup itself fails', async () => {
    captureMock.mockRejectedValue(declineError());
    orderMock.mockRejectedValue(new Error('lookup down'));
    const { status, body } = await post();
    expect(status).toBe(402);
    expect(body.code).toBe('card_declined');
    expect(writes).toEqual([]);
  });

  it('keeps the "status unknown" lock when the authorize times out and the lookup fails', async () => {
    captureMock.mockRejectedValue(Object.assign(new Error('timeout'), { raw: null }));
    orderMock.mockRejectedValue(new Error('lookup down'));
    const { status, body } = await post();
    expect(status).toBe(502);
    expect(body.paymentStatusUnknown).toBe(true);
    expect(body.code).toBeUndefined();
  });

  it('answers card_declined when PayPal returns a DENIED authorization without throwing', async () => {
    captureMock.mockResolvedValue(auth('DENIED', 'AUTH-2'));
    const { status, body } = await post();
    expect(status).toBe(402);
    expect(body.code).toBe('card_declined');
    expect(writes).toEqual([]);
  });

  // Card form / Google Pay (2026-10-28): a failed bank security check is a
  // decline — nothing is even held.
  it('refuses to hold a card whose 3-D Secure check failed', async () => {
    orderMock.mockResolvedValue({
      payment_source: { card: { authentication_result: { liability_shift: 'NO', three_d_secure: { enrollment_status: 'Y', authentication_status: 'N' } } } },
    });
    const { status, body } = await post({ paymentMethod: 'card' });
    expect(status).toBe(402);
    expect(body.code).toBe('card_declined');
    expect(captureMock).not.toHaveBeenCalled();
    expect(writes).toEqual([]);
  });

  it('authorizes as before when no 3-D Secure check ran (the usual US card)', async () => {
    orderMock.mockResolvedValue({ payment_source: { card: { last_digits: '1111' } } });
    captureMock.mockResolvedValue(auth('DENIED', 'AUTH-3'));
    await post({ paymentMethod: 'card' });
    expect(captureMock).toHaveBeenCalledTimes(1);
  });

  it('a failed 3-D Secure lookup does not block the authorize', async () => {
    orderMock.mockRejectedValue(new Error('PayPal order lookup failed (500).'));
    captureMock.mockResolvedValue(auth('DENIED', 'AUTH-4'));
    await post({ paymentMethod: 'google_pay' });
    expect(captureMock).toHaveBeenCalledTimes(1);
  });

  it('PayPal-button and Apple Pay payments skip the 3-D Secure lookup', async () => {
    captureMock.mockResolvedValue(auth('DENIED', 'AUTH-5'));
    await post({ paymentMethod: 'paypal' });
    await post({ paymentMethod: 'apple_pay' });
    await post();
    expect(orderMock).not.toHaveBeenCalled();
  });
});
