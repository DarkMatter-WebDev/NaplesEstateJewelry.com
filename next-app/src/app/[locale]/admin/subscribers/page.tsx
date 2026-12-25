import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { getVerifiedUser } from '@/lib/auth-claims';
import AdminHeader from '@/components/admin/AdminHeader';
import SubscribersManager, { type SubscriberRow } from '@/components/admin/SubscribersManager';
import { buildSubscriberDirectory } from '@/lib/marketing';
import { subscriberRowFromDirectory } from '@/lib/subscriber-sort';
import WaitingForPieceList, { type WaitingPerson } from '@/components/admin/WaitingForPieceList';
import { createServiceClient } from '@/lib/supabase/service';
import { wantLabel } from '@/lib/piece-requests';
import { isMissingPieceRequests, loadPieceRequests, PIECE_REQUESTS_SQL, wantFromRow } from '@/lib/piece-requests-server';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Admin - Subscribers' };

interface Props {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<{ tab?: string }>;
}

/** Everyone who pressed "Tell me when one like this comes in" (2026-12-25). Called only after the admin check. */
async function loadWaitingPeople(localePrefix: string): Promise<{ people: WaitingPerson[]; problem: string | null }> {
  try {
    const service = createServiceClient();
    const rows = await loadPieceRequests(service, false);
    const ids = [...new Set(rows.flatMap((row) => (row.source_product_id ? [row.source_product_id] : [])))];
    const photos = new Map<string, string>();
    for (let i = 0; i < ids.length; i += 50) {
      const { data } = await service.from('products').select('id, images, image_urls').in('id', ids.slice(i, i + 50));
      for (const item of data ?? []) {
        const photo = (item.image_urls?.length ? item.image_urls : item.images ?? [])[0];
        if (photo) photos.set(item.id, photo);
      }
    }
    const day = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' });
    return {
      problem: null,
      people: rows.map((row) => {
        const photo = row.source_product_id ? photos.get(row.source_product_id) : undefined;
        return {
          id: row.id,
          name: row.full_name || row.email,
          email: row.email,
          phone: row.phone,
          spanish: row.locale === 'es',
          want: wantLabel(wantFromRow(row)),
          from: row.source_title,
          fromHref: row.source_product_id ? `${localePrefix}/shop/${encodeURIComponent(row.source_product_id)}` : null,
          image: photo ? `/_next/image?url=${encodeURIComponent(photo)}&w=128&q=75` : null,
          date: day.format(new Date(row.asked_at)),
          status: row.status === 'stopped' ? 'Stopped' : row.piece_request_answers.some((a) => a.answer === 'emailed') ? 'Emailed' : 'Waiting',
        };
      }),
    };
  } catch (err) {
    if (isMissingPieceRequests(err as { code?: string })) return { people: [], problem: `Run ${PIECE_REQUESTS_SQL} in Supabase to turn this on.` };
    console.error('Waiting list load failed:', err);
    return { people: [], problem: 'Could not load the waiting list. Refresh to try again.' };
  }
}

export default async function AdminSubscribersPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const showWaiting = (await searchParams)?.tab === 'waiting';
  const isEs = locale === 'es';
  const adminBasePath = isEs ? '/es/admin' : '/admin';

  const supabase = await createClient();
  const user = await getVerifiedUser(supabase);

  if (!user) {
    redirect(isEs ? '/es/account/sign-in' : '/account/sign-in');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single();

  if (!profile?.is_admin) {
    redirect(isEs ? '/es/account' : '/account');
  }

  const [waiting, audienceResult, { count: unreadMessagesCount }] = await Promise.all([
    loadWaitingPeople(isEs ? '/es' : ''),
    Promise.resolve().then(async () => {
      try {
        return { data: await buildSubscriberDirectory(supabase), error: null };
      } catch (err) {
        console.error('Admin marketing audience load failed:', err);
        return { data: [], error: err instanceof Error ? err : new Error('Could not load marketing audience.') };
      }
    }),
    supabase
      .from('admin_notifications')
      .select('id', { count: 'exact', head: true })
      .eq('is_read', false),
  ]);

  // Both languages ride along (2026-11-24 fix) — see subscriberRowFromDirectory.
  const rows: SubscriberRow[] = audienceResult.data.map(subscriberRowFromDirectory);

  // The three counts at the top: email is the newsletter, texts only count
  // once the number has replied YES (nothing is ever sent to a pending one).
  const emailCount = rows.filter((row) => row.email).length;
  const confirmedTexts = rows.filter((row) => row.smsStatus === 'confirmed').length;
  const waitingCount = waiting.people.filter((person) => person.status !== 'Stopped').length;
  const pendingTexts = rows.filter((row) => row.smsStatus === 'pending').length;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background, #fafaf8)' }}>
      <AdminHeader
        adminBasePath={adminBasePath}
        active="subscribers"
        unreadMessagesCount={unreadMessagesCount ?? 0}
        userEmail={user.email}
      />

      <main className="px-4 md:px-8 py-8">
        <div className="ultrawide-page-medium max-w-[1200px] mx-auto">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p
                className="text-[0.65rem] font-bold uppercase tracking-[0.35em] mb-3"
                style={{ color: 'var(--color-primary)', fontFamily: 'var(--font-label)' }}
              >
                Marketing Audience
              </p>
              <h1
                className="text-3xl md:text-4xl font-bold"
                style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}
              >
                Reachable Recipients
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { count: emailCount, label: 'Reachable by email', accent: false },
                { count: confirmedTexts, label: 'Confirmed for texts', accent: true },
                { count: pendingTexts, label: 'Text pending YES', accent: true },
              ].map(({ count, label, accent }) => (
                <div
                  key={label}
                  className="min-w-[8.5rem] border px-4 py-3 text-center"
                  style={{ borderColor: accent ? 'var(--color-primary-container)' : 'var(--color-outline-variant)', background: 'white' }}
                >
                  <p className="text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>{count}</p>
                  <p className="text-[0.62rem] uppercase tracking-widest" style={{ color: 'var(--color-on-surface-variant)' }}>{label}</p>
                </div>
              ))}
            </div>
          </div>

          {audienceResult.error && (
            <div className="mb-6 border px-4 py-3 text-sm" style={{ borderColor: 'var(--color-error)', color: 'var(--color-error)', background: 'white' }}>
              Could not load the marketing audience: {audienceResult.error.message}
            </div>
          )}

          <nav aria-label="Subscriber lists" className="mb-5 flex flex-wrap gap-2">
            {[
              { href: `${adminBasePath}/subscribers`, label: 'Subscribers', on: !showWaiting },
              { href: `${adminBasePath}/subscribers?tab=waiting`, label: `Waiting for a piece (${waitingCount})`, on: showWaiting },
            ].map((tab) => (
              <Link
                key={tab.label}
                href={tab.href}
                aria-current={tab.on ? 'page' : undefined}
                className="lift-tile whitespace-nowrap rounded-full border px-4 py-2.5 text-sm font-bold"
                style={tab.on
                  ? { borderColor: '#b8860b', background: '#fff6d8', color: 'var(--color-primary)' }
                  : { borderColor: 'var(--color-outline-variant)', background: '#fff', color: 'var(--color-on-surface)' }}
              >
                {tab.label}
              </Link>
            ))}
          </nav>

          {showWaiting
            ? waiting.problem
              ? <p className="rounded-2xl border bg-white px-5 py-6 text-sm" style={{ borderColor: 'var(--color-outline-variant)' }}>{waiting.problem}</p>
              : <WaitingForPieceList initialPeople={waiting.people} />
            : <SubscribersManager initialRows={rows} />}
        </div>
      </main>
    </div>
  );
}
