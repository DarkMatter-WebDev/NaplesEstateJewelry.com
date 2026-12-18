import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase/service';
import { checkRateLimit } from '@/lib/rate-limit';
import {
  approveHeldOrder,
  loadPaymentReview,
  rejectHeldOrder,
  saveReviewNote,
  type Actor,
} from '@/lib/payment-review-server';

/**
 * Payment review on one order (owner, 2026-12-17).
 *   GET  → the review card's data (risk, PayPal checks, hold clock, history)
 *   POST { action: 'approve', confirm: true }               capture the hold
 *   POST { action: 'reject', confirm: true, flag?: boolean } void the hold
 *   POST { action: 'note', note }                           internal note
 * ⛔ Signed-in admin only; approve / reject need `confirm: true` (the page's
 * confirm box). There is no email or link that approves an order.
 */
export const runtime = 'nodejs';
export const maxDuration = 60;

interface Props {
  params: Promise<{ id: string }>;
}

export async function GET(_req: Request, { params }: Props) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;
  const { id } = await params;
  const result = await loadPaymentReview(createServiceClient(), id);
  if (!result.ready) {
    return NextResponse.json({ ready: false, error: 'Run supabase/payment-review-2026-12.sql to turn on payment review.' });
  }
  return NextResponse.json(result);
}

export async function POST(req: Request, { params }: Props) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;
  const { id } = await params;
  if (!(await checkRateLimit(`payment-review:${admin.user.id}`, 60, 3600))) {
    return NextResponse.json({ error: 'Too many actions. Wait a moment.' }, { status: 429 });
  }
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const action = String(body?.action ?? '');
  const actor: Actor = { id: admin.user.id, label: admin.user.email ?? 'Admin' };
  const service = createServiceClient();

  if ((action === 'approve' || action === 'reject') && body?.confirm !== true) {
    return NextResponse.json({ error: 'Confirm the action first.' }, { status: 400 });
  }
  const result = action === 'approve'
    ? await approveHeldOrder(service, id, actor)
    : action === 'reject'
      ? await rejectHeldOrder(service, id, actor, { reason: 'rejected', flag: body?.flag === true })
      : action === 'note'
        ? await saveReviewNote(service, id, String(body?.note ?? ''), actor)
        : { ok: false as const, status: 400, error: 'Unknown action.' };
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true, message: result.message, review: await loadPaymentReview(service, id) });
}
