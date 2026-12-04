import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { BUY_RECEIPT_COLUMNS, isReceiptId, type BuyReceiptRow } from '@/lib/buy-receipts';

/**
 * "Done in FinderPawn" (owner, 2026-12-04): PUT `{ done: true }` marks the
 * receipt as entered on the sheriff's FinderPawn site (who and when); `{ done:
 * false }` clears the mark. The Log's "Not in FinderPawn yet" filter reads it.
 *
 * Only the mark changes — never the receipt's content — so a VOID receipt may
 * be marked either way (the void guard in supabase/buy-receipts-finderpawn-
 * 2026-12.sql freezes the seller details, not this). A draft cannot be: it has
 * not been recorded yet.
 */
export const runtime = 'nodejs';

type Context = { params: Promise<{ id: string }> };

export async function PUT(req: Request, context: Context) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;
  const { id } = await context.params;
  if (!isReceiptId(id)) return NextResponse.json({ error: 'Receipt not found.' }, { status: 404 });

  const body = (await req.json().catch(() => null)) as { done?: unknown } | null;
  if (typeof body?.done !== 'boolean') return NextResponse.json({ error: 'Say whether it is done.' }, { status: 400 });

  const { data: current } = await admin.supabase.from('buy_receipts').select('id, status').eq('id', id).maybeSingle();
  if (!current) return NextResponse.json({ error: 'Receipt not found.' }, { status: 404 });
  if (current.status === 'draft') {
    return NextResponse.json({ error: 'Finish the receipt first — a draft is not entered in FinderPawn.' }, { status: 409 });
  }

  const patch = body.done
    ? { finderpawn_entered_at: new Date().toISOString(), finderpawn_entered_by: admin.user.email ?? null }
    : { finderpawn_entered_at: null, finderpawn_entered_by: null };
  const { data, error } = await admin.supabase.from('buy_receipts').update(patch).eq('id', id).select(BUY_RECEIPT_COLUMNS).maybeSingle();
  if (error || !data) {
    if (error) console.error('[buy-receipts] FinderPawn mark failed', error.message);
    return NextResponse.json({ error: 'Could not save the FinderPawn mark. Nothing changed.' }, { status: 500 });
  }
  return NextResponse.json({ receipt: data as unknown as BuyReceiptRow });
}
