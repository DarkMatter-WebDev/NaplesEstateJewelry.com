type EdgeContext = {
  ip?: string;
};

/**
 * Runs in front of every /api request: the rate limit below, plus the visitor's
 * real internet address for the app (`getClientIp` in src/lib/rate-limit.ts).
 *
 * Because this step forwards the request, the app sees Netlify's own server as
 * the connecting address (`x-nf-client-connection-ip` = an Amazon IP shared by
 * every visitor). Only `context.ip` here is the visitor. Always overwritten or
 * removed, so a visitor cannot send their own value.
 *
 * Netlify's own sample for request headers: change them and return nothing.
 * Nothing here may throw: Netlify answers a failed edge step with an error
 * page, which would take checkout and every form down with it.
 */
export default function apiRateLimit(request: Request, context: EdgeContext): void {
  try {
    request.headers.delete('x-nej-client-ip');
    if (context.ip) request.headers.set('x-nej-client-ip', context.ip);
  } catch {
    // Carry on without it; getClientIp falls back to Netlify's own header.
  }
}

export const config = {
  path: '/api/*',
  rateLimit: {
    windowLimit: 180,
    windowSize: 60,
    aggregateBy: ['ip', 'domain'],
  },
};
