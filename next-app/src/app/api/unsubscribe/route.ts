import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';
import { isValidEmail, normalizeEmail, suppressMarketingEmail } from '@/lib/marketing';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';

/** Unsubscribing from everything also stops "tell me when one like this comes in" (2026-12-25). Never fails the unsubscribe. */
async function stopPieceRequests(supabase: ReturnType<typeof createServiceClient>, email: string) {
  if (!email) return;
  const { error } = await supabase.from('piece_requests')
    .update({ status: 'stopped', stopped_at: new Date().toISOString() })
    .eq('email', normalizeEmail(email)).eq('status', 'waiting');
  if (error) console.error('[unsubscribe] piece requests not stopped', error.message);
}

export async function POST(req: Request) {
  // Token unsubscribes (from email links) are self-authenticating; the bare-email
  // path is not, so rate-limit by IP to blunt mass unsubscribe-anyone griefing.
  const ip = getClientIp(req);
  if (!(await checkRateLimit(`unsubscribe:${ip}`, 10, 3600))) {
    return NextResponse.json({ error: 'Too many requests. Please try again in a bit.' }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });

  const email = normalizeEmail(body.email);
  const token = String(body.token ?? '').trim();
  if (!isValidEmail(email) && !token) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  try {
    const supabase = createServiceClient();
    if (token) {
      const { data, error } = await supabase
        .from('homepage_subscribers')
        .update({ subscribed: false, unsubscribed_at: new Date().toISOString(), updated_at: new Date().toISOString() })
        .eq('unsubscribe_token', token)
        .select('email')
        .maybeSingle();

      if (error) throw error;
      await suppressMarketingEmail(data?.email ?? email);
      await stopPieceRequests(supabase, data?.email ?? email);
    } else {
      await suppressMarketingEmail(email);
      await stopPieceRequests(supabase, email);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Marketing unsubscribe error:', err);
    return NextResponse.json({ error: 'Could not update subscription.' }, { status: 500 });
  }
}
