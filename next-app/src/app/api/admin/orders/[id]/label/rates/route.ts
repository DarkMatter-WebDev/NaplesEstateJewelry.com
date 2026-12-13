import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase/service';
import { validateLabelQuote } from '@/lib/order-labels';
import { quoteOrderLabel } from '@/lib/order-labels-server';

/**
 * "Get USPS rates" on the order page (2026-12-13): create the EasyPost
 * shipment for the owner's package choices and return USPS's rates. Buys
 * nothing — POST ../label does, with the shipment + rate ids from here.
 */
export const runtime = 'nodejs';
export const maxDuration = 30;

interface Props {
  params: Promise<{ id: string }>;
}

export async function POST(req: Request, { params }: Props) {
  const { error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;

  const body = await req.json().catch(() => null);
  const checked = validateLabelQuote(body);
  if (!checked.ok) return NextResponse.json({ error: checked.problem.message, field: checked.problem.field }, { status: 400 });

  try {
    const result = await quoteOrderLabel(createServiceClient(), id, checked.input);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
    return NextResponse.json(result.value);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Could not get rates.' }, { status: 500 });
  }
}
