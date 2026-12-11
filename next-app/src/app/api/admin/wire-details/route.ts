import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase/service';
import { SHOP_SETTINGS_TABLE } from '@/lib/shop-settings';
import { EMPTY_WIRE_DETAILS, composeWireInstructions, parseWireDetails, wireDetailsComplete, wireDetailsProblem } from '@/lib/wire-details';
import { WIRE_SQL_FILE, loadWireDetails } from '@/lib/wire-details-server';

/**
 * Admin → Settings → Wire transfer details (owner, 2026-12-11): GET the saved
 * bank details, PUT new ones. Stored as jsonb in `shop_settings.wire_instructions`
 * — the single row every other setting shares. Before the SQL runs, GET serves
 * blanks and PUT says which file to run. Admin only; the service client writes.
 */
export const runtime = 'nodejs';

const MIGRATION_HINT = `Run ${WIRE_SQL_FILE} in the Supabase SQL Editor first.`;

function isMissingColumnError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String((err as { message?: string })?.message ?? '');
  return /wire_instructions/i.test(message) && /column|schema cache|does not exist/i.test(message);
}

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;
  const details = await loadWireDetails(createServiceClient());
  return NextResponse.json({
    details: details ?? EMPTY_WIRE_DETAILS,
    saved: wireDetailsComplete(details),
    preview: wireDetailsComplete(details) ? composeWireInstructions(details) : '',
  });
}

export async function PUT(req: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  const body = await req.json().catch(() => null);
  const details = parseWireDetails((body as { details?: unknown } | null)?.details);
  if (!details) return NextResponse.json({ error: 'Send the wire details.' }, { status: 400 });
  const problem = wireDetailsProblem(details);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });

  try {
    const service = createServiceClient();
    const { error: dbError } = await service
      .from(SHOP_SETTINGS_TABLE)
      .upsert({ id: true, wire_instructions: details, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (dbError) {
      return NextResponse.json({ error: isMissingColumnError(dbError) ? MIGRATION_HINT : dbError.message }, { status: isMissingColumnError(dbError) ? 503 : 500 });
    }
    return NextResponse.json({ details, saved: true, preview: composeWireInstructions(details) });
  } catch (err) {
    return NextResponse.json(
      { error: isMissingColumnError(err) ? MIGRATION_HINT : err instanceof Error ? err.message : 'Could not save the wire details.' },
      { status: 500 },
    );
  }
}
