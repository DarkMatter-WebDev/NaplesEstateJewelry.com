import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { FulfillmentStatus } from '@/types/sales';
import { isValidEmail, sendOrderUpdateEmail } from '@/lib/order-update-email-server';

interface Props {
  params: Promise<{ id: string }>;
}

const VALID_STATUSES: FulfillmentStatus[] = ['pending', 'packed', 'shipped', 'picked_up', 'cancelled'];

export async function POST(req: Request, { params }: Props) {
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const recipient = String(body?.recipient ?? '').trim();
  const status = body?.status as FulfillmentStatus | undefined;

  if (!recipient || !isValidEmail(recipient)) {
    return NextResponse.json({ error: 'A valid recipient email is required.' }, { status: 400 });
  }
  if (!status || !VALID_STATUSES.includes(status)) {
    return NextResponse.json({ error: 'A valid fulfillment status is required.' }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single();

  if (!profile?.is_admin) {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  const result = await sendOrderUpdateEmail(supabase, id, recipient, status, user);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ success: true, email: result.email });
}
