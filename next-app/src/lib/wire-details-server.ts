import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SHOP_SETTINGS_TABLE } from '@/lib/shop-settings';
import { composeWireInstructions, parseWireDetails, wireDetailsComplete, type WireDetails } from '@/lib/wire-details';

// The server half of Wire transfer details (`lib/wire-details.ts` is the pure
// half): one jsonb in `shop_settings.wire_instructions`
// (supabase/remote-sales-wire-2026-12.sql). Every read tolerates the column
// not being there yet — the Remote sale form then prefills nothing and the
// Settings panel's Save names the SQL file.

export const WIRE_SQL_FILE = 'supabase/remote-sales-wire-2026-12.sql';

/** The saved details, or null (nothing saved, or the SQL has not run). */
export async function loadWireDetails(service: SupabaseClient): Promise<WireDetails | null> {
  try {
    const { data, error } = await service
      .from(SHOP_SETTINGS_TABLE)
      .select('wire_instructions')
      .eq('id', true)
      .maybeSingle();
    if (error) return null;
    return parseWireDetails((data as { wire_instructions?: unknown } | null)?.wire_instructions);
  } catch {
    return null;
  }
}

/** True once the Settings column exists — the only sign the SQL has run. */
export async function wireSettingsColumnReady(service: SupabaseClient): Promise<boolean> {
  const { error } = await service.from(SHOP_SETTINGS_TABLE).select('wire_instructions').limit(1);
  return !error;
}

/**
 * The text the Remote sale form prefills when "Wire transfer" is ticked: the
 * saved details as lines, or '' when none are complete (the owner types them
 * for that invoice, or saves them once in Settings).
 */
export async function defaultWireInstructions(service: SupabaseClient): Promise<string> {
  const details = await loadWireDetails(service);
  return wireDetailsComplete(details) ? composeWireInstructions(details) : '';
}
