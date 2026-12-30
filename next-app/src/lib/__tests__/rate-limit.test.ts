import { beforeEach, describe, expect, it, vi } from 'vitest';

const createServiceClient = vi.hoisted(() => vi.fn());

vi.mock('@/lib/supabase/service', () => ({ createServiceClient }));

import apiRateLimit from '../../../netlify/edge-functions/api-rate-limit';
import { checkRateLimit, getClientIp, rateLimitState } from '@/lib/rate-limit';

describe('checkRateLimit', () => {
  beforeEach(() => {
    createServiceClient.mockReset();
  });

  it('allows a request only when the shared counter allows it', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null });
    createServiceClient.mockReturnValue({ rpc });

    await expect(checkRateLimit('test:192.0.2.1', 5, 60)).resolves.toBe(true);
    expect(rpc).toHaveBeenCalledWith('check_rate_limit', {
      p_key: 'test:192.0.2.1',
      p_max: 5,
      p_window_seconds: 60,
    });
  });

  it('fails closed when the service client is unavailable', async () => {
    createServiceClient.mockImplementation(() => {
      throw new Error('missing credentials');
    });

    await expect(checkRateLimit('test:192.0.2.1', 5, 60)).resolves.toBe(false);
  });

  it('fails closed when the shared counter returns an error', async () => {
    createServiceClient.mockReturnValue({
      rpc: vi.fn().mockResolvedValue({ data: null, error: new Error('database unavailable') }),
    });

    await expect(checkRateLimit('test:192.0.2.1', 5, 60)).resolves.toBe(false);
  });

  it('refuses once the shared counter says the limit is passed', async () => {
    createServiceClient.mockReturnValue({ rpc: vi.fn().mockResolvedValue({ data: false, error: null }) });

    await expect(checkRateLimit('test:192.0.2.1', 5, 60)).resolves.toBe(false);
  });
});

// The same counter, for a caller that must tell "over the limit" from "the
// counter could not be reached" (the buy receipt's staff-code keypad).
describe('rateLimitState', () => {
  beforeEach(() => {
    createServiceClient.mockReset();
  });

  it('reports ok, limited and unavailable as three different things', async () => {
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null });
    createServiceClient.mockReturnValue({ rpc });
    await expect(rateLimitState('code:admin-1', 5, 30)).resolves.toBe('ok');
    expect(rpc).toHaveBeenCalledWith('check_rate_limit', { p_key: 'code:admin-1', p_max: 5, p_window_seconds: 30 });

    createServiceClient.mockReturnValue({ rpc: vi.fn().mockResolvedValue({ data: false, error: null }) });
    await expect(rateLimitState('code:admin-1', 5, 30)).resolves.toBe('limited');

    createServiceClient.mockReturnValue({ rpc: vi.fn().mockResolvedValue({ data: null, error: new Error('database unavailable') }) });
    await expect(rateLimitState('code:admin-1', 5, 30)).resolves.toBe('unavailable');

    createServiceClient.mockReturnValue({ rpc: vi.fn().mockRejectedValue(new Error('network')) });
    await expect(rateLimitState('code:admin-1', 5, 30)).resolves.toBe('unavailable');

    createServiceClient.mockImplementation(() => {
      throw new Error('missing credentials');
    });
    await expect(rateLimitState('code:admin-1', 5, 30)).resolves.toBe('unavailable');
  });
});

describe('getClientIp', () => {
  // Live values, 2026-12-29: a Comcast customer was saved as an Amazon server.
  it('uses the address our edge step passes on, not the Netlify server that forwarded it', () => {
    const request = new Request('https://example.com/api/x', {
      headers: { 'x-nf-client-connection-ip': '100.53.209.73', 'x-forwarded-for': '100.53.209.73' },
    });
    apiRateLimit(request, { ip: '192.0.2.44' });

    expect(getClientIp(request)).toBe('192.0.2.44');
  });

  it('never trusts an address the visitor sent', () => {
    const headers = { 'x-nej-client-ip': '203.0.113.9', 'x-nf-client-connection-ip': '192.0.2.10' };
    const replaced = new Request('https://example.com/api/x', { headers });
    apiRateLimit(replaced, { ip: '192.0.2.44' });
    expect(getClientIp(replaced)).toBe('192.0.2.44');

    const removed = new Request('https://example.com/api/x', { headers });
    apiRateLimit(removed, {});
    expect(getClientIp(removed)).toBe('192.0.2.10');
  });

  it('lets the request carry on to the app with its body untouched', async () => {
    const request = new Request('https://example.com/api/x', { method: 'POST', body: '{"a":1}' });
    expect(apiRateLimit(request, { ip: '192.0.2.44' })).toBeUndefined();
    await expect(request.text()).resolves.toBe('{"a":1}');
  });

  it("says 'unknown' when there is no address at all", () => {
    expect(getClientIp(new Request('https://example.com'))).toBe('unknown');
  });

  it('prefers Netlify client IP metadata over forwarded headers', () => {
    const request = new Request('https://example.com', {
      headers: {
        'x-nf-client-connection-ip': '192.0.2.10',
        'x-forwarded-for': '198.51.100.20, 198.51.100.21',
      },
    });

    expect(getClientIp(request)).toBe('192.0.2.10');
  });
});
