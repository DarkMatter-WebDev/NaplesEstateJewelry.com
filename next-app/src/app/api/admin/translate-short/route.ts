import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { translateShortCopyToSpanish, type ShortCopyKind } from '@/lib/ai-translate';
import { checkRateLimit } from '@/lib/rate-limit';

/**
 * "Translate to Spanish" and "Translate shorter" on Closures & special hours and
 * on the Homepage Banner (owner, 2026-12-31). Returns words for the boxes; it
 * saves nothing.
 */
export const runtime = 'nodejs';

const FIELDS: Record<ShortCopyKind, readonly string[]> = { closure: ['label'], banner: ['eyebrow', 'message'] };
const HOURLY_LIMIT = Math.max(1, Number(process.env.TRANSLATE_RATE_LIMIT_HOURLY) || 30);

function pick(source: unknown, keys: readonly string[]): Record<string, string> {
  const record = (typeof source === 'object' && source !== null ? source : {}) as Record<string, unknown>;
  return Object.fromEntries(keys.map((key) => [key, typeof record[key] === 'string' ? (record[key] as string).trim().slice(0, 120) : '']));
}

export async function POST(req: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const kind = body?.kind;
  if (kind !== 'closure' && kind !== 'banner') return NextResponse.json({ error: 'Unknown text.' }, { status: 400 });
  const fields = pick(body?.fields, FIELDS[kind]);
  if (!Object.values(fields).some(Boolean)) return NextResponse.json({ error: 'Type the English text first.' }, { status: 400 });
  if (!(await checkRateLimit(`admin-translate:${auth.user.id}`, HOURLY_LIMIT, 3600))) {
    return NextResponse.json({ error: 'Spanish translation limit reached. Try again later, or type it yourself.' }, { status: 429 });
  }
  try {
    return NextResponse.json(await translateShortCopyToSpanish({
      kind,
      fields,
      shorter: body?.shorter === true,
      current: pick(body?.current, FIELDS[kind]),
    }));
  } catch (error) {
    console.error('[admin/translate-short] failed', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'The translation did not come back. Try again, or type it yourself.' }, { status: 502 });
  }
}
