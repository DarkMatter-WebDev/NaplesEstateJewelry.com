import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';
import { sweepPaymentReview } from '@/lib/payment-review-server';

/**
 * 15-minute payment-review sweep (pg_cron `nej-payment-review-sweep`,
 * supabase/payment-review-2026-12.sql): owner reminders at 24 h and 48 h, and
 * releases every hold whose time ran out (buyer emailed, pieces back on sale).
 * Same `x-cron-secret` (TEXT_ALERTS_CRON_SECRET) as the offers sweep.
 */
export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: Request) {
  const secret = process.env.TEXT_ALERTS_CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: 'TEXT_ALERTS_CRON_SECRET is not configured.' }, { status: 503 });
  }
  if (req.headers.get('x-cron-secret') !== secret) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }
  try {
    return NextResponse.json(await sweepPaymentReview(createServiceClient()));
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Payment review sweep failed.' },
      { status: 500 },
    );
  }
}
