import { NextResponse } from 'next/server';
import { isValidSessionToken, normalizeSuggestInput } from '@/lib/address-autocomplete';
import { googleAddressSuggestions, placesApiKey } from '@/lib/address-autocomplete-server';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';

/**
 * Address suggestions while typing (see lib/address-autocomplete.ts).
 * Always 200 with `{ enabled, suggestions }` so the box can never break a
 * checkout: no key → `enabled: false` (the box stops asking for this visit);
 * rate limit, bad input or a Google error → an empty list.
 */
export async function POST(req: Request) {
  const key = placesApiKey();
  if (!key) return NextResponse.json({ enabled: false, suggestions: [] });

  const body = await req.json().catch(() => null);
  const input = normalizeSuggestInput(body?.input);
  if (!input || !isValidSessionToken(body?.session)) {
    return NextResponse.json({ enabled: true, suggestions: [] });
  }

  // ~5 lookups per address typed; 150 per 10 minutes covers a busy household.
  if (!(await checkRateLimit(`address-suggest:${getClientIp(req)}`, 150, 600))) {
    return NextResponse.json({ enabled: true, suggestions: [], limited: true });
  }

  try {
    const suggestions = await googleAddressSuggestions(key, input, body.session, body?.locale === 'es');
    return NextResponse.json({ enabled: true, suggestions });
  } catch (error) {
    console.warn('[address-suggest] lookup failed', error instanceof Error ? error.message : error);
    return NextResponse.json({ enabled: true, suggestions: [] });
  }
}
