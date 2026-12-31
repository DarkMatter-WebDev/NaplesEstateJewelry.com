import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { isNoticeKey } from '@/lib/report-notices';

/** Reports → Notifications: "Clear" and "Put back". Only hides the message; no order or figure is touched. */
export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ('error' in auth) return auth.error;
  const body = (await request.json().catch(() => null)) as { key?: unknown; cleared?: unknown } | null;
  const key = body?.key;
  if (!isNoticeKey(key) || typeof body?.cleared !== 'boolean') {
    return NextResponse.json({ error: 'Reload the page and try again.' }, { status: 400 });
  }
  const table = auth.supabase.from('report_notices_cleared');
  const { error } = body.cleared
    ? await table.upsert({ key, cleared_at: new Date().toISOString(), cleared_by: auth.user.id })
    : await table.delete().eq('key', key);
  if (error) {
    console.error('[reports] clear notification failed', error);
    return NextResponse.json({ error: 'It was not saved. Please try again.' }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
