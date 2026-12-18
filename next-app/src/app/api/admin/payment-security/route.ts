import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase/service';
import { parseSettingsInput, settingsToRow } from '@/lib/payment-review';
import { loadPaymentReviewSettings, paymentReviewReady } from '@/lib/payment-review-server';

/**
 * Admin → Settings → Payment security (owner, 2026-12-17). The row is private
 * (service role only): fraud thresholds are never readable by a shopper.
 */
export const runtime = 'nodejs';

export async function GET() {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;
  const service = createServiceClient();
  const ready = await paymentReviewReady(service);
  return NextResponse.json({
    ready,
    settings: await loadPaymentReviewSettings(service),
    turnstileServerKey: Boolean(process.env.TURNSTILE_SECRET_KEY?.trim()),
  });
}

export async function PUT(req: Request) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;
  const parsed = parseSettingsInput(await req.json().catch(() => null));
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const service = createServiceClient();
  const { error } = await service
    .from('payment_review_settings')
    .upsert({ id: true, ...settingsToRow(parsed.settings), updated_at: new Date().toISOString(), updated_by: admin.user.id });
  if (error) {
    return NextResponse.json({ error: `Not saved: ${error.message}. Has supabase/payment-review-2026-12.sql run?` }, { status: 500 });
  }
  return NextResponse.json({ ok: true, settings: parsed.settings });
}
