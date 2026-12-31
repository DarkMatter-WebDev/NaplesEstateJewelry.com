import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase/service';
import { validateLabelQuote } from '@/lib/order-labels';
import { buyOrderLabel, voidOrderLabel } from '@/lib/order-labels-server';
import { sendLabelTrackingEmail } from '@/lib/order-update-email-server';

/**
 * The order page's USPS label (2026-12-13):
 *   POST   — "Buy label": buy the rate chosen from ../label/rates, mark the
 *            order Shipped with the tracking number, register the package,
 *            and email the customer the number unless `emailCustomer` is
 *            false (owner, 2026-12-31).
 *   DELETE — "Void this label": ask USPS for the refund and un-ship the order.
 */
export const runtime = 'nodejs';
export const maxDuration = 30;

interface Props {
  params: Promise<{ id: string }>;
}

export async function POST(req: Request, { params }: Props) {
  const { error, user } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  const body = await req.json().catch(() => null);
  const checked = validateLabelQuote(body);
  if (!checked.ok) return NextResponse.json({ error: checked.problem.message, field: checked.problem.field }, { status: 400 });
  const shipmentId = typeof body?.shipmentId === 'string' ? body.shipmentId.trim() : '';
  const rateId = typeof body?.rateId === 'string' ? body.rateId.trim() : '';
  if (!/^shp_[A-Za-z0-9]+$/.test(shipmentId) || !/^rate_[A-Za-z0-9]+$/.test(rateId)) {
    return NextResponse.json({ error: 'Get the rates first, then pick one.' }, { status: 400 });
  }

  try {
    const service = createServiceClient();
    const result = await buyOrderLabel(service, id, { ...checked.input, shipmentId, rateId }, user.id);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
    const email = body?.emailCustomer === false ? null : await sendLabelTrackingEmail(service, id, user);
    return NextResponse.json({ ...result.value, email });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Could not buy the label.' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Props) {
  const { error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  try {
    const result = await voidOrderLabel(createServiceClient(), id);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json(result.value);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Could not void the label.' }, { status: 500 });
  }
}
