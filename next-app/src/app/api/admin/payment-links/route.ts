import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase/service';
import { parsePaymentLinkRequest } from '@/lib/order-payment-link';
import { loadPaymentLinkState, sendPaymentLink } from '@/lib/order-payment-link-server';

/**
 * "Send payment link" on a website order (owner, 2026-12-30).
 *   GET ?orders=<id>,<id> → { states: { <id>: OrderPaymentLinkState } }, only
 *       the orders that can take a link. Reads PayPal for why the payment failed.
 *   POST → makes the link and emails it, or only makes it (`via: 'text'`).
 * Resend, Change deadline, Record payment and Turn off link are the Remote
 * sale invoice's own route, /api/admin/remote-sales/<id>.
 */
export const runtime = 'nodejs';
export const maxDuration = 60;

const MAX_ORDERS = 20;

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;
  const ids = [...new Set((new URL(req.url).searchParams.get('orders') ?? '').split(','))]
    .filter((id) => /^[0-9a-f-]{36}$/i.test(id))
    .slice(0, MAX_ORDERS);
  const service = createServiceClient();
  const states = await Promise.all(ids.map((id) => loadPaymentLinkState(service, id)));
  return NextResponse.json({ states: Object.fromEntries(states.flatMap((state) => (state ? [[state.orderId, state]] : []))) });
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;
  const parsed = parsePaymentLinkRequest(await req.json().catch(() => null));
  if ('error' in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const result = await sendPaymentLink(createServiceClient(), parsed.value, { id: admin.user.id, email: admin.user.email ?? null });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ state: result.state, emailed: result.emailed, emailError: result.emailError });
}
