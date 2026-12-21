import { NextResponse } from 'next/server';
import { isValidPlaceId, isValidSessionToken } from '@/lib/address-autocomplete';
import { googleAddressDetails, placesApiKey } from '@/lib/address-autocomplete-server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';

/**
 * The picked suggestion → Street / Apt / City / State / ZIP (see
 * lib/address-autocomplete.ts). `{ address: null }` on any failure: the box
 * then keeps the suggestion's street line and the shopper fills the rest.
 */
export async function POST(req: Request) {
  const key = placesApiKey();
  if (!key) return NextResponse.json({ address: null });

  const body = await req.json().catch(() => null);
  if (!isValidPlaceId(body?.placeId) || !isValidSessionToken(body?.session)) {
    return NextResponse.json({ address: null });
  }

  if (!(await checkRateLimit(`address-details:${getClientIp(req)}`, 40, 600))) {
    return NextResponse.json({ address: null, limited: true });
  }

  try {
    return NextResponse.json({ address: await googleAddressDetails(key, body.placeId, body.session) });
  } catch (error) {
    console.warn('[address-details] lookup failed', error instanceof Error ? error.message : error);
    return NextResponse.json({ address: null });
  }
}
