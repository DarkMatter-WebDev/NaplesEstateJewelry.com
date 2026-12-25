import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase/service';
import { emailWaiting, isMissingPieceRequests, markNotAMatch, waitingMatches } from '@/lib/piece-requests-server';

export const runtime = 'nodejs';

const failed = (error: unknown) => {
  console.error('[admin/piece-requests]', error);
  return NextResponse.json({ error: 'Could not reach the waiting list. Try again.' }, { status: 500 });
};

/** The bar's list: `?productId=` right after a save, none when Products opens. */
export async function GET(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  try {
    const matches = await waitingMatches(createServiceClient(), new URL(req.url).searchParams.getAll('productId').slice(0, 100));
    return NextResponse.json({ matches });
  } catch (err) {
    if (isMissingPieceRequests(err as { code?: string })) return NextResponse.json({ matches: [] });
    return failed(err);
  }
}

/** The owner pressed "Email them" or "Not a match". */
export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const body = await req.json().catch(() => null);
  const productId = String(body?.productId ?? '');
  const requestIds = Array.isArray(body?.requestIds) ? body.requestIds.map(String).slice(0, 500) : [];
  if (!productId || requestIds.length === 0 || !['email', 'not_match'].includes(body?.action)) {
    return NextResponse.json({ error: 'Nothing to do.' }, { status: 400 });
  }
  try {
    const service = createServiceClient();
    if (body.action === 'not_match') {
      return NextResponse.json({ marked: await markNotAMatch(service, productId, requestIds) });
    }
    return NextResponse.json(await emailWaiting(service, productId, requestIds));
  } catch (err) {
    return failed(err);
  }
}

/** "Remove" on the Waiting tab: deletes the person's request. */
export async function DELETE(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const id = new URL(req.url).searchParams.get('id') ?? '';
  try {
    const result = await createServiceClient().from('piece_requests').delete().eq('id', id);
    if (result.error) throw result.error;
    return NextResponse.json({ success: true });
  } catch (err) {
    return failed(err);
  }
}
