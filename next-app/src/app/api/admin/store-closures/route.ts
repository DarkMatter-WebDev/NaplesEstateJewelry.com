import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase/service';
import { readClosureInput } from '@/lib/store-closures';
import { CLOSURES_TABLE, toRow } from '@/lib/store-closures-server';
import { closuresError, closuresResponse, publishAfterSave, withSpanishLabel } from '@/lib/store-closures-admin';

/** Admin Settings, "Closures & special hours": the list, and adding one. */
export const runtime = 'nodejs';

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  try {
    return await closuresResponse();
  } catch (err) {
    return closuresError(err);
  }
}

export async function POST(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;
  const read = readClosureInput(await req.json().catch(() => null));
  if ('error' in read) return NextResponse.json({ error: read.error }, { status: 400 });
  try {
    const { input, note } = await withSpanishLabel(read.input);
    const { data, error: dbError } = await createServiceClient().from(CLOSURES_TABLE).insert(toRow(input)).select('id').single();
    if (dbError) return closuresError(dbError);
    const warning = await publishAfterSave();
    return await closuresResponse({ savedId: data?.id ?? null, notes: [note, warning].filter(Boolean) });
  } catch (err) {
    return closuresError(err);
  }
}
