import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { loadOutsideSales } from '@/lib/business-report-server';
import { easternDayKey } from '@/lib/buy-receipts';
import { isDay } from '@/lib/report-periods';
import { filingDates, filingPeriods, salesTaxReport } from '@/lib/sales-tax-report';
import { loadTaxSales } from '@/lib/sales-tax-report-server';

const refuse = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** "Mark as filed": keeps the date, amount and confirmation number, with our own copy of the figures. */
export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ('error' in auth) return auth.error;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const today = easternDayKey(new Date());
  const period = filingPeriods(today).find((entry) => entry.key === body?.period);
  if (!period) return refuse('That is not a return Florida asks for.');
  if (period.ranges[0].to >= today) return refuse('This period is not over yet.');
  const filedOn = body?.filedOn;
  if (!isDay(filedOn) || filedOn > today || filedOn <= period.ranges[0].to) return refuse('Check the date you filed.');
  const amount = typeof body?.amount === 'string' && body.amount.trim() ? Number(body.amount.replace(/[$,\s]/g, '')) : NaN;
  if (!Number.isFinite(amount) || amount < 0) return refuse('Check the amount you sent.');
  const confirmation = typeof body?.confirmation === 'string' ? body.confirmation.trim().slice(0, 80) : '';

  try {
    const [sales, outside] = await Promise.all([loadTaxSales(auth.supabase), loadOutsideSales(auth.supabase)]);
    const figures = salesTaxReport(sales, period, filedOn <= filingDates(period).lastDay, outside ?? []);
    const { error } = await auth.supabase.from('sales_tax_returns').upsert({
      period: period.key,
      filed_on: filedOn,
      amount_sent: Math.round(amount * 100) / 100,
      confirmation: confirmation || null,
      figures,
      saved_by: auth.user.id,
      saved_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
  } catch (error) {
    console.error('[reports] mark as filed failed', error);
    return refuse('It was not saved. Please try again.', 500);
  }
  return NextResponse.json({ ok: true });
}

/** "Not filed": takes the mark off. The sales themselves are never touched. */
export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if ('error' in auth) return auth.error;
  const period = new URL(request.url).searchParams.get('period') ?? '';
  const { error } = await auth.supabase.from('sales_tax_returns').delete().eq('period', period);
  if (error) {
    console.error('[reports] remove filed mark failed', error);
    return refuse('It was not removed. Please try again.', 500);
  }
  return NextResponse.json({ ok: true });
}
