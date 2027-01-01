import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';
import { publishClosures } from '@/lib/store-closures-server';

/**
 * Hourly check (pg_cron `nej-store-closures`, supabase/store-closures-2026-12.sql):
 * clears the saved pages when a closure notice should appear, change or go. On
 * every other hour it reads two small tables and does nothing. Same
 * `x-cron-secret` (TEXT_ALERTS_CRON_SECRET) as the offers sweep.
 */
export const runtime = 'nodejs';

export async function POST(req: Request) {
  const secret = process.env.TEXT_ALERTS_CRON_SECRET;
  if (!secret) return NextResponse.json({ error: 'TEXT_ALERTS_CRON_SECRET is not configured.' }, { status: 503 });
  if (req.headers.get('x-cron-secret') !== secret) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  try {
    return NextResponse.json({ refreshed: await publishClosures(createServiceClient()) });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Closure check failed.' }, { status: 500 });
  }
}
