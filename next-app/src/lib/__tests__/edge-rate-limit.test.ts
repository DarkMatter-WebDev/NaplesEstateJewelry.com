import { describe, expect, it } from 'vitest';
import apiRateLimit, { config } from '../../../netlify/edge-functions/api-rate-limit';

describe('Netlify API edge rate limit', () => {
  it('limits API traffic per IP and domain before continuing', () => {
    expect(config).toEqual({
      path: '/api/*',
      rateLimit: {
        windowLimit: 180,
        windowSize: 60,
        aggregateBy: ['ip', 'domain'],
      },
    });

    // Returning nothing lets the request carry on to the app, with our header on it.
    const request = new Request('https://example.com/api/test');
    expect(apiRateLimit(request, { ip: '192.0.2.44' })).toBeUndefined();
    expect(request.headers.get('x-nej-client-ip')).toBe('192.0.2.44');
  });

  it('never blocks a request when the address cannot be written', () => {
    const headers = { delete() { throw new TypeError('immutable'); } };
    expect(() => apiRateLimit({ headers } as unknown as Request, { ip: '192.0.2.44' })).not.toThrow();
  });
});
