import 'server-only';

import { compactTrackingNumber, dayKeyOf } from '@/lib/shipment-tracking';

/**
 * USPS Tracking API v3 — the FALLBACK source for the expected delivery date
 * (owner, 2026-12-13). EasyPost relays no `est_delivery_date` for USPS
 * packages (NEJ-20261212-CITNC, Dec 12–13, while USPS's own page showed a
 * day), so when the carrier is USPS and EasyPost has no day, the sweep asks
 * USPS itself.
 *
 * ⛔ This file supplies a DATE only. order-tracking-server.ts decides and
 * sends, through the same claim-before-send as every other delivery email, so
 * a USPS day and an EasyPost day can never produce two emails.
 *
 * Credentials (Netlify only): `USPS_CLIENT_ID` / `USPS_CLIENT_SECRET` = the
 * Consumer Key / Secret of the app "NAPLES ESTATE JEWELRY" (USPS Business
 * Portal → My Apps → Developer Apps; product Default Access, which includes
 * Tracking). Unset = the fallback is simply off. `USPS_API_BASE` may point at
 * USPS's test environment, https://apis-tem.usps.com.
 */
const API_BASE = (process.env.USPS_API_BASE || 'https://apis.usps.com').replace(/\/$/, '');
const REQUEST_TIMEOUT_MS = 8000;
/** Refresh the OAuth token this long before USPS says it expires. */
const TOKEN_SKEW_MS = 60_000;

export function uspsConfigured(): boolean {
  return Boolean(process.env.USPS_CLIENT_ID && process.env.USPS_CLIENT_SECRET);
}

/** One token per warm function instance; USPS tokens last about 8 hours. */
let cachedToken: { value: string; expiresAt: number } | null = null;

async function uspsFetch(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal, cache: 'no-store' });
  } finally {
    clearTimeout(timer);
  }
}

/** OAuth 2.0 client-credentials token (USPS: POST /oauth2/v3/token, JSON body). */
async function accessToken(): Promise<string | null> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;
  const client_id = process.env.USPS_CLIENT_ID;
  const client_secret = process.env.USPS_CLIENT_SECRET;
  if (!client_id || !client_secret) return null;
  const response = await uspsFetch(`${API_BASE}/oauth2/v3/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ client_id, client_secret, grant_type: 'client_credentials' }),
  });
  const data = (await response.json().catch(() => null)) as
    | { access_token?: string; expires_in?: number | string; error?: string; error_description?: string }
    | null;
  if (!response.ok || !data?.access_token) {
    const detail = data?.error_description ?? data?.error;
    throw new Error(`USPS token request failed (${response.status})${detail ? `: ${detail}` : '.'}`);
  }
  const ttlMs = Number(data.expires_in) > 0 ? Number(data.expires_in) * 1000 : 3600_000;
  cachedToken = { value: data.access_token, expiresAt: Date.now() + Math.max(ttlMs - TOKEN_SKEW_MS, 30_000) };
  return cachedToken.value;
}

/** What we read from GET /tracking/v3/tracking/{number}?expand=DETAIL. */
export interface UspsTrackingPayload {
  expectedDeliveryDate?: string | null;
  expectedDeliveryTimeStamp?: string | null;
  /** Priority Mail Express: the "Scheduled Delivery by" guarantee. */
  guaranteedDeliveryDate?: string | null;
  predictedDeliveryDate?: string | null;
  status?: string | null;
  statusCategory?: string | null;
}

/**
 * USPS's day for the package, "YYYY-MM-DD", from whichever field it filled:
 * the expected day, else the predicted day, else the Express guarantee, else
 * the date part of the expected timestamp. Null when USPS has none.
 * ⛔ A date, read as given — never shifted by a time zone (see
 * trackerExpectedDate, the same rule for EasyPost).
 */
export function uspsExpectedDateFromPayload(payload: UspsTrackingPayload | null | undefined): string | null {
  if (!payload || typeof payload !== 'object') return null;
  return dayKeyOf(payload.expectedDeliveryDate)
    ?? dayKeyOf(payload.predictedDeliveryDate)
    ?? dayKeyOf(payload.guaranteedDeliveryDate)
    ?? dayKeyOf(payload.expectedDeliveryTimeStamp);
}

/**
 * Ask USPS for the package's expected day. Never throws: any failure (no
 * credentials, token refused, USPS down, unknown number) is logged and answers
 * null, so the sweep carries on exactly as it would without the fallback.
 */
export async function uspsExpectedDate(trackingNumber: string | null | undefined): Promise<string | null> {
  const number = compactTrackingNumber(trackingNumber);
  if (!number || !uspsConfigured()) return null;
  try {
    const token = await accessToken();
    if (!token) return null;
    const response = await uspsFetch(`${API_BASE}/tracking/v3/tracking/${encodeURIComponent(number)}?expand=DETAIL`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
    });
    // A refused token is dropped so the next pass fetches a fresh one.
    if (response.status === 401) cachedToken = null;
    const data = (await response.json().catch(() => null)) as UspsTrackingPayload | { error?: { message?: string } } | null;
    if (!response.ok) {
      const message = (data as { error?: { message?: string } } | null)?.error?.message ?? `USPS tracking request failed (${response.status}).`;
      console.error(`[tracking] USPS fallback for ${number}: ${message}`);
      return null;
    }
    return uspsExpectedDateFromPayload(data as UspsTrackingPayload);
  } catch (error) {
    console.error(`[tracking] USPS fallback for ${number}:`, error instanceof Error ? error.message : String(error));
    return null;
  }
}
