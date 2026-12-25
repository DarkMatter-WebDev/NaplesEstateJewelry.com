import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * "Stop these emails". Stops EVERY piece this person is waiting for, not only
 * the one in the email. POST only: a mail scanner opening the link changes
 * nothing. `?token=` is the mail app's own one-click button.
 */
export async function POST(req: Request) {
  if (!(await checkRateLimit(`piece-stop:${getClientIp(req)}`, 20, 3600))) {
    return NextResponse.json({ error: 'Too many requests. Please try again in a bit.' }, { status: 429 });
  }
  const fromUrl = new URL(req.url).searchParams.get('token');
  const token = fromUrl ?? String((await req.json().catch(() => null))?.token ?? '');
  if (!UUID.test(token)) return NextResponse.json({ error: 'That link is not complete.' }, { status: 400 });
  try {
    const service = createServiceClient();
    const { data, error } = await service.from('piece_requests').select('email').eq('stop_token', token).maybeSingle();
    if (error) throw error;
    if (data) {
      const stopped = await service.from('piece_requests')
        .update({ status: 'stopped', stopped_at: new Date().toISOString() })
        .eq('email', data.email).eq('status', 'waiting');
      if (stopped.error) throw stopped.error;
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[piece-requests] stop failed', error);
    return NextResponse.json({ error: 'Could not update. Please call (239) 404-8505.' }, { status: 500 });
  }
}
