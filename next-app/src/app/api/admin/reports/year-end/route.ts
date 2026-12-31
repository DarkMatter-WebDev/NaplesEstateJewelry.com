import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { easternDayKey } from '@/lib/buy-receipts';
import { YEAR_END_FIELDS, parseTypedAmount, type YearEndNumbers } from '@/lib/business-report';

/** The numbers typed on the Year-end tab. A blank box is "not typed", never zero. */
export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ('error' in auth) return auth.error;
  const body = (await request.json().catch(() => null)) as { year?: unknown; numbers?: Record<string, unknown> } | null;
  const year = Number(body?.year);
  if (!Number.isInteger(year) || year < 2000 || year > Number(easternDayKey(new Date()).slice(0, 4))) {
    return NextResponse.json({ error: 'Pick a year.' }, { status: 400 });
  }
  const numbers: YearEndNumbers = {};
  for (const field of YEAR_END_FIELDS) {
    const amount = parseTypedAmount(body?.numbers?.[field]);
    if (amount === undefined) return NextResponse.json({ error: 'Use numbers only, like 1250 or 1250.50.' }, { status: 400 });
    if (amount !== null) numbers[field] = amount;
  }
  const { error } = await auth.supabase.from('year_end_numbers')
    .upsert({ year, numbers, saved_by: auth.user.id, saved_at: new Date().toISOString() });
  if (error) {
    console.error('[reports] year-end numbers not saved', error);
    return NextResponse.json({ error: 'It was not saved. Please try again.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
