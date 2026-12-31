import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { easternDayKey } from '@/lib/buy-receipts';
import { SALE_SHEET_BUCKET, isSaleId, isSaleSheetPath, readOutsideSale } from '@/lib/outside-sales';

const refuse = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Opens a sheet through a link that works for five minutes. */
export async function GET(request: Request) {
  const auth = await requireAdmin();
  if ('error' in auth) return auth.error;
  const path = new URL(request.url).searchParams.get('sheet');
  if (!isSaleSheetPath(path)) return refuse('Sheet not found.', 404);
  const { data, error } = await auth.supabase.storage.from(SALE_SHEET_BUCKET).createSignedUrl(path, 300);
  if (error || !data) {
    console.error('[reports] sheet link failed', error);
    return refuse('The sheet could not be opened.', 404);
  }
  return NextResponse.redirect(data.signedUrl, { status: 302, headers: { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
}

/** Adds a sale or changes one. The form makes the id, so sending it twice still saves it once. */
export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ('error' in auth) return auth.error;
  const read = readOutsideSale(await request.json().catch(() => null), easternDayKey(new Date()));
  if ('error' in read) return refuse(read.error);
  const { id, soldOn, company, amount, payments, sheet } = read.sale;

  const before = await auth.supabase.from('outside_sales').select('sheet_path').eq('id', id).maybeSingle();
  const saved = before.error ? before : await auth.supabase.from('outside_sales')
    .upsert({ id, sold_on: soldOn, company, amount, payments, sheet_path: sheet, saved_by: auth.user.id });
  if (saved.error) {
    console.error('[reports] outside sale not saved', saved.error);
    // PGRST204 = a column that is not there yet.
    if (saved.error.code === 'PGRST204') return refuse('Run outside-sales-payments-2026-12.sql in Supabase first, then save again.', 503);
    return refuse('It was not saved. Please try again.', 500);
  }
  const old = before.data?.sheet_path as string | null | undefined;
  if (old && old !== sheet) await removeSheet(auth.supabase, old);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if ('error' in auth) return auth.error;
  const id = new URL(request.url).searchParams.get('id');
  if (!isSaleId(id)) return refuse('Sale not found.', 404);
  const { data, error } = await auth.supabase.from('outside_sales').delete().eq('id', id).select('sheet_path');
  if (error) {
    console.error('[reports] outside sale not deleted', error);
    return refuse('It was not deleted. Please try again.', 500);
  }
  if (data[0]?.sheet_path) await removeSheet(auth.supabase, data[0].sheet_path);
  return NextResponse.json({ ok: true });
}

/** The sale is already saved by now, so a file left behind is only logged. */
async function removeSheet(supabase: Extract<Awaited<ReturnType<typeof requireAdmin>>, { supabase: unknown }>['supabase'], path: string) {
  const { error } = await supabase.storage.from(SALE_SHEET_BUCKET).remove([path]);
  if (error) console.error('[reports] old sheet not removed', path, error);
}
