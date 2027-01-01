import 'server-only';
import { NextResponse } from 'next/server';
import { translateShortCopyToSpanish } from '@/lib/ai-translate';
import { getStoreHours } from '@/lib/store-hours';
import { createServiceClient } from '@/lib/supabase/service';
import { CLOSURE_LABEL_MAX, type ClosureInput } from '@/lib/store-closures';
import { CLOSURES_SQL_HINT, isMissingClosuresTable, loadAllClosures, publishClosures } from '@/lib/store-closures-server';

/** Shared by the three admin routes for closures. */

export async function closuresResponse(extra: Record<string, unknown> = {}) {
  return NextResponse.json({ closures: await loadAllClosures(createServiceClient()), schedule: await getStoreHours(), ...extra });
}

export function closuresError(error: unknown) {
  if (isMissingClosuresTable(error as { code?: string; message?: string })) {
    return NextResponse.json({ error: CLOSURES_SQL_HINT, needsSql: true }, { status: 503 });
  }
  const message = (error as { message?: string } | null)?.message;
  return NextResponse.json({ error: message || 'The closures could not be saved.' }, { status: 500 });
}

/**
 * A Spanish label left blank is translated on Save, like the product form. A
 * failed translation never blocks the save: Spanish then says "Cerrado
 * temporalmente".
 */
export async function withSpanishLabel(input: ClosureInput): Promise<{ input: ClosureInput; note: string | null }> {
  if (!input.labelEn || input.labelEs) return { input, note: null };
  try {
    const { fields, tooLong } = await translateShortCopyToSpanish({ kind: 'closure', fields: { label: input.labelEn }, shorter: false });
    if (fields.label && !tooLong && fields.label.length <= CLOSURE_LABEL_MAX) {
      return { input: { ...input, labelEs: fields.label }, note: `Spanish label added: ${fields.label}. Press Edit to change it.` };
    }
  } catch (error) {
    console.error('[store-closures] translation failed', error instanceof Error ? error.message : error);
  }
  return { input, note: 'The Spanish label could not be translated. Spanish pages leave the label out until you add one.' };
}

/** After a save: the entry is stored, so a page-clearing problem is a note, not an error. */
export async function publishAfterSave(): Promise<string | null> {
  try {
    await publishClosures(createServiceClient(), { force: true });
    return null;
  } catch (error) {
    console.error('[store-closures] publish failed', error instanceof Error ? error.message : error);
    return 'Saved, but the site pages may take up to an hour to update.';
  }
}
