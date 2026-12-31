import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { parseTypedAmount } from '@/lib/business-report';
import { createServiceClient } from '@/lib/supabase/service';

/**
 * Admin → Reports → "My cost is missing": writes the private `cost_basis` and
 * nothing else. The shop, eBay and Etsy never read it, so no page or listing
 * needs refreshing. The page lists only pieces with no cost.
 */
export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ('error' in auth) return auth.error;
  const body = (await request.json().catch(() => null)) as { productId?: unknown; cost?: unknown } | null;
  const cost = parseTypedAmount(body?.cost);
  if (typeof body?.productId !== 'string' || !/^[\w-]{1,64}$/.test(body.productId)) return NextResponse.json({ error: 'Piece not found.' }, { status: 400 });
  if (cost == null) return NextResponse.json({ error: 'Type a number, like 340 or 340.50.' }, { status: 400 });

  const { data, error } = await createServiceClient().from('products').update({ cost_basis: cost }).eq('id', body.productId).select('id');
  if (error || !data?.length) {
    if (error) console.error('[reports] cost not saved', error);
    return NextResponse.json({ error: 'Not saved. Please try again.' }, { status: error ? 500 : 404 });
  }
  return NextResponse.json({ ok: true });
}
