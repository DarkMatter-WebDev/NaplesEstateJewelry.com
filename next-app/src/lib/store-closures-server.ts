import 'server-only';
import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';
import { createServiceClient } from '@/lib/supabase/service';
import { refreshAllPieces } from '@/lib/shop-refresh';
import { getStoreHours } from '@/lib/store-hours';
import { addDays, showroomTodayIso } from '@/lib/appointment-request';
import type { StoreHoursSchedule } from '@/lib/business-location';
import {
  byPriority,
  closureFingerprint,
  toPublicClosures,
  type ClosureInput,
  type PublicClosure,
  type StoreClosure,
} from '@/lib/store-closures';

/**
 * Closures & special hours: reading, saving and clearing pages
 * (`supabase/store-closures-2026-12.sql`).
 *
 * ⛔ The table has no public access: it holds private notes and dates customers
 * should not see yet. Only the service role reads it, and only
 * `getPublicClosures` may feed a customer page.
 *
 * Until the SQL has run there are no entries and the site is as before.
 */
export const CLOSURES_TABLE = 'store_closures';
const STATE_TABLE = 'store_closures_state';
const CLOSURES_CACHE_TAG = 'store-closures';
const PUBLIC_COLUMNS = 'id, start_date, end_date, kind, opens, closes, label_en, label_es, shipping_paused, notice_days, ended_at, updated_at';
const ALL_COLUMNS = `${PUBLIC_COLUMNS}, private_note`;

export const CLOSURES_SQL_HINT = 'Run supabase/store-closures-2026-12.sql in the Supabase SQL Editor first.';

type Service = ReturnType<typeof createServiceClient>;
type Row = Record<string, unknown>;

function fromRow(row: Row): StoreClosure {
  const text = (key: string) => (typeof row[key] === 'string' ? (row[key] as string) : '');
  return {
    id: text('id'),
    startDate: text('start_date'),
    endDate: text('end_date'),
    kind: row.kind === 'custom' ? 'custom' : 'closed',
    opens: text('opens') || null,
    closes: text('closes') || null,
    labelEn: text('label_en'),
    labelEs: text('label_es'),
    privateNote: text('private_note'),
    noticeDays: Number(row.notice_days) || 0,
    shippingPaused: row.shipping_paused === true,
    endedAt: text('ended_at') || null,
    updatedAt: text('updated_at'),
  };
}

export function toRow(input: ClosureInput) {
  return {
    start_date: input.startDate,
    end_date: input.endDate,
    kind: input.kind,
    opens: input.opens,
    closes: input.closes,
    label_en: input.labelEn || null,
    label_es: input.labelEs || null,
    private_note: input.privateNote || null,
    notice_days: input.noticeDays,
    shipping_paused: input.shippingPaused,
    updated_at: new Date().toISOString(),
  };
}

export function isMissingClosuresTable(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  return error.code === '42P01' || error.code === 'PGRST205' || /store_closures.*(does not exist|schema cache)/i.test(error.message ?? '');
}

/** Everything, private notes included: admin routes only. */
export async function loadAllClosures(service: Service): Promise<StoreClosure[]> {
  const { data, error } = await service.from(CLOSURES_TABLE).select(ALL_COLUMNS).order('start_date', { ascending: false }).limit(500);
  if (error) throw error;
  return ((data ?? []) as unknown as Row[]).map(fromRow);
}

/** Entries not over yet, without private notes. Throws when the database does not answer. */
async function readCurrentClosures(): Promise<StoreClosure[]> {
  const { data, error } = await createServiceClient()
    .from(CLOSURES_TABLE)
    .select(PUBLIC_COLUMNS)
    .is('ended_at', null)
    .gte('end_date', addDays(showroomTodayIso(), -1))
    .order('start_date')
    .limit(200);
  if (error) {
    if (isMissingClosuresTable(error)) return [];
    throw new Error(error.message);
  }
  return ((data ?? []) as unknown as Row[]).map(fromRow);
}

// A failed read throws, so "no closures" is never remembered by mistake.
const cachedClosures = unstable_cache(readCurrentClosures, ['store-closures-v1'], {
  tags: [CLOSURES_CACHE_TAG],
  revalidate: 300,
});

async function currentEntries(): Promise<StoreClosure[]> {
  try {
    return await cachedClosures();
  } catch (error) {
    console.error('[store-closures] read failed', error instanceof Error ? error.message : error);
    return [];
  }
}

export interface PublicClosures {
  closures: PublicClosure[];
  /** Naples date this was worked out on; the browser takes over from there. */
  renderedOn: string;
}

/** What customer pages and emails may show today. */
export async function getPublicClosures(): Promise<PublicClosures> {
  const renderedOn = showroomTodayIso();
  const [entries, schedule] = await Promise.all([currentEntries(), getStoreHours()]);
  return { closures: toPublicClosures(entries, schedule, renderedOn), renderedOn };
}

/**
 * Every live entry, in priority order, for decisions made on the server (an
 * appointment request, who can approve a certificate). ⛔ Never pass it to a page.
 */
export async function getServerClosures(): Promise<StoreClosure[]> {
  return byPriority(await currentEntries());
}

/** Every page shows the hours in its footer, so all of them are cleared. */
function clearSavedPages(): void {
  revalidateTag(CLOSURES_CACHE_TAG, { expire: 0 });
  revalidatePath('/', 'layout');
  refreshAllPieces();
}

/**
 * Clears saved pages when what customers should see differs from what was last
 * published. Runs after every save (`force`) and hourly (pg_cron), which is how
 * a notice appears on its first day with nobody saving anything.
 */
export async function publishClosures(service: Service, options: { force?: boolean; schedule?: StoreHoursSchedule } = {}): Promise<boolean> {
  const today = showroomTodayIso();
  const schedule = options.schedule ?? await getStoreHours();
  const now = closureFingerprint(toPublicClosures(await readCurrentClosures(), schedule, today), today);
  if (!options.force) {
    const { data, error } = await service.from(STATE_TABLE).select('published').eq('id', true).maybeSingle();
    if (error) throw new Error(error.message);
    if ((data as { published?: string } | null)?.published === now) return false;
  }
  const { error } = await service.from(STATE_TABLE).upsert({ id: true, published: now, published_at: new Date().toISOString() }, { onConflict: 'id' });
  // Without this record the hourly check would clear every page every hour.
  if (error && !options.force) throw new Error(error.message);
  clearSavedPages();
  return true;
}
