import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { addDays, showroomTodayIso } from '@/lib/appointment-request';
import { createServiceClient } from '@/lib/supabase/service';
import { readClosureInput } from '@/lib/store-closures';
import { CLOSURES_TABLE, loadAllClosures, toRow } from '@/lib/store-closures-server';
import { closuresError, closuresResponse, publishAfterSave, withSpanishLabel } from '@/lib/store-closures-admin';

/** One closure: change it, end it early (`{ action: 'end' }`), or delete it. */
export const runtime = 'nodejs';

type Context = { params: Promise<{ id: string }> };
const UUID_RE = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const notFound = () => NextResponse.json({ error: 'That entry is no longer in the list. Reload the page.' }, { status: 404 });

export async function PATCH(req: Request, { params }: Context) {
  const { error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  if (!UUID_RE.test(id)) return notFound();
  const body = await req.json().catch(() => null);
  const service = createServiceClient();
  try {
    if ((body as { action?: unknown } | null)?.action === 'end') {
      const entry = (await loadAllClosures(service)).find((c) => c.id === id);
      if (!entry) return notFound();
      const today = showroomTodayIso();
      if (entry.startDate > today || entry.endDate < today || entry.endedAt) {
        return NextResponse.json({ error: 'Only an entry that is running today can be ended early.' }, { status: 409 });
      }
      const now = new Date().toISOString();
      const patch = entry.startDate < today ? { end_date: addDays(today, -1), updated_at: now } : { ended_at: now, updated_at: now };
      const { error: dbError } = await service.from(CLOSURES_TABLE).update(patch).eq('id', id);
      if (dbError) return closuresError(dbError);
      const warning = await publishAfterSave();
      return await closuresResponse({ notes: [warning].filter(Boolean) });
    }

    const read = readClosureInput(body);
    if ('error' in read) return NextResponse.json({ error: read.error }, { status: 400 });
    const { input, note } = await withSpanishLabel(read.input);
    // Changing an ended entry puts it back in use.
    const { data, error: dbError } = await service.from(CLOSURES_TABLE).update({ ...toRow(input), ended_at: null }).eq('id', id).select('id').maybeSingle();
    if (dbError) return closuresError(dbError);
    if (!data) return notFound();
    const warning = await publishAfterSave();
    return await closuresResponse({ savedId: id, notes: [note, warning].filter(Boolean) });
  } catch (err) {
    return closuresError(err);
  }
}

export async function DELETE(_req: Request, { params }: Context) {
  const { error } = await requireAdmin();
  if (error) return error;
  const { id } = await params;
  if (!UUID_RE.test(id)) return notFound();
  try {
    const { error: dbError } = await createServiceClient().from(CLOSURES_TABLE).delete().eq('id', id);
    if (dbError) return closuresError(dbError);
    const warning = await publishAfterSave();
    return await closuresResponse({ notes: [warning].filter(Boolean) });
  } catch (err) {
    return closuresError(err);
  }
}
