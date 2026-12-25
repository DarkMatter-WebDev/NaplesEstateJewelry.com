import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { loadAdminToday } from '@/lib/admin-today-server';
import { createServiceClient } from '@/lib/supabase/service';

export const runtime = 'nodejs';

/** The "Today" button on Admin → Products. */
export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  try {
    return NextResponse.json(await loadAdminToday(createServiceClient()), { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[admin/today]', err);
    return NextResponse.json({ error: 'Could not check.' }, { status: 500 });
  }
}
