import type { SupabaseClient } from '@supabase/supabase-js';
import { pieceMatches, wantLabel, type PieceWant } from '@/lib/piece-requests';
import { buildPieceArrivalEmail } from '@/lib/piece-request-email';
import { getStorefrontDisplayPrice } from '@/lib/pricing';
import { fetchSpotData } from '@/lib/spot-price';
import { getSiteUrl } from '@/lib/order-email-branding';
import { isProductPurchasable, type Product } from '@/types/product';

/** Server half of "Tell me when one like this comes in". ⛔ Only the owner's click calls `emailWaiting`. */

const FROM = 'Naples Estate Jewelry <noreply@naplesestatejewelry.com>';
const REPLY_TO = 'info@naplesestatejewelry.com';
export const PIECE_REQUESTS_SQL = 'supabase/piece-requests-2026-12.sql';

/** The owner has not run the SQL file yet. */
export function isMissingPieceRequests(error: { code?: string; message?: string } | null | undefined): boolean {
  return Boolean(error && (error.code === '42P01' || error.code === 'PGRST205' || error.code === 'PGRST200'));
}

export interface PieceRequestRow {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  locale: 'en' | 'es';
  want_metal: string;
  want_type: string | null;
  want_brand: string | null;
  want_link: string | null;
  source_product_id: string | null;
  source_title: string;
  status: 'waiting' | 'stopped';
  stop_token: string;
  asked_at: string;
  piece_request_answers: { product_id: string; answer: 'sending' | 'emailed' | 'not_match'; answered_at: string }[];
}

export const wantFromRow = (row: Pick<PieceRequestRow, 'want_metal' | 'want_type' | 'want_brand' | 'want_link'>): PieceWant => ({
  metal: row.want_metal, type: row.want_type, brand: row.want_brand, link: row.want_link,
});

const ROW_COLUMNS = 'id, email, full_name, phone, locale, want_metal, want_type, want_brand, want_link, source_product_id, source_title, status, stop_token, asked_at, piece_request_answers(product_id, answer, answered_at)';

export async function loadPieceRequests(service: SupabaseClient, waitingOnly: boolean): Promise<PieceRequestRow[]> {
  const rows: PieceRequestRow[] = [];
  for (let from = 0; ; from += 500) {
    let query = service.from('piece_requests').select(ROW_COLUMNS)
      .order('asked_at', { ascending: false }).order('id').range(from, from + 499);
    if (waitingOnly) query = query.eq('status', 'waiting');
    const { data, error } = await query;
    if (error) throw error;
    rows.push(...((data ?? []) as unknown as PieceRequestRow[]));
    if ((data?.length ?? 0) < 500) return rows;
  }
}

export interface WaitingMatch {
  productId: string;
  title: string;
  people: { id: string; name: string; want: string }[];
}

type MatchProduct = Product & { created_at?: string | null };

/** Everyone waiting for this piece who has not been answered about it. */
export function peopleWaitingFor(product: MatchProduct, rows: PieceRequestRow[]): PieceRequestRow[] {
  if (!isProductPurchasable(product.status, product.quantity)) return [];
  return rows.filter((row) =>
    row.status === 'waiting'
    && !row.piece_request_answers.some((answer) => answer.product_id === product.id)
    && pieceMatches(wantFromRow(row), product));
}

/**
 * The bar's list. With product ids: those pieces, just saved or put on sale.
 * Without: every piece ADDED after the person asked, so a bar closed by a
 * reload comes back until the owner answers it.
 */
export async function waitingMatches(service: SupabaseClient, productIds: string[]): Promise<WaitingMatch[]> {
  const rows = await loadPieceRequests(service, true);
  if (rows.length === 0) return [];
  let query = service.from('products')
    .select('id, title, title_es, chain_type, tags, tags_es, jewelry_type, category, metal_type, brand, status, quantity, created_at')
    .in('status', ['available', 'Available']);
  const asked = productIds.length > 0;
  if (asked) query = query.in('id', productIds);
  else query = query.gt('created_at', rows[rows.length - 1].asked_at).order('created_at', { ascending: false });
  const { data, error } = await query;
  if (error) throw error;
  return ((data ?? []) as unknown as MatchProduct[]).flatMap((product) => {
    const people = peopleWaitingFor(product, rows)
      .filter((row) => asked || (product.created_at ?? '') > row.asked_at);
    if (people.length === 0) return [];
    return [{
      productId: product.id,
      title: product.title,
      people: people.map((row) => ({ id: row.id, name: row.full_name || row.email, want: wantLabel(wantFromRow(row)) })),
    }];
  });
}

/** The people the owner saw in the bar who are still waiting for this piece. */
async function stillWaiting(service: SupabaseClient, productId: string, requestIds: string[]) {
  const [{ data: product, error }, rows] = await Promise.all([
    service.from('products').select('*').eq('id', productId).maybeSingle(),
    loadPieceRequests(service, true),
  ]);
  if (error) throw error;
  const wanted = new Set(requestIds);
  return {
    product: product as Product | null,
    people: product ? peopleWaitingFor(product as Product, rows).filter((row) => wanted.has(row.id)) : [],
  };
}

export async function markNotAMatch(service: SupabaseClient, productId: string, requestIds: string[]): Promise<number> {
  const { people } = await stillWaiting(service, productId, requestIds);
  if (people.length === 0) return 0;
  const { error } = await service.from('piece_request_answers').upsert(
    people.map((row) => ({ request_id: row.id, product_id: productId, answer: 'not_match' })),
    { onConflict: 'request_id,product_id', ignoreDuplicates: true },
  );
  if (error) throw error;
  return people.length;
}

export async function emailWaiting(
  service: SupabaseClient,
  productId: string,
  requestIds: string[],
): Promise<{ sent: number; failed: number; reason?: string }> {
  const { product, people } = await stillWaiting(service, productId, requestIds);
  if (!product || people.length === 0) return { sent: 0, failed: 0 };
  const key = process.env.RESEND_API_KEY;
  if (!key) return { sent: 0, failed: people.length, reason: 'Email is not set up on this server.' };
  const [{ Resend }, spot] = await Promise.all([import('resend'), fetchSpotData()]);
  const resend = new Resend(key);
  const site = getSiteUrl();
  const image = (product.image_urls?.length ? product.image_urls : product.images ?? [])[0] ?? null;

  let sent = 0;
  let failed = 0;
  let reason: string | undefined;
  for (const row of people) {
    // Claim first: the unique pair means two clicks, or two windows, send once.
    const claim = await service.from('piece_request_answers')
      .insert({ request_id: row.id, product_id: productId, answer: 'sending' });
    if (claim.error) {
      if (claim.error.code === '23505') continue;
      failed += 1;
      reason = claim.error.message;
      continue;
    }
    const es = row.locale === 'es';
    const prefix = es ? '/es' : '';
    const stopUrl = `${site}${prefix}/unsubscribe?piece=${encodeURIComponent(row.stop_token)}`;
    const mail = buildPieceArrivalEmail({
      language: row.locale,
      product,
      title: (es && product.title_es) || product.title,
      image: image ? new URL(image, site).toString() : null,
      price: getStorefrontDisplayPrice(product, spot, true, row.locale),
      productUrl: `${site}${prefix}/shop/${encodeURIComponent(product.id)}`,
      stopUrl,
      want: wantFromRow(row),
      askedAt: row.asked_at,
    });
    const pair = { request_id: row.id, product_id: productId };
    let problem: string | null = null;
    try {
      const result = await resend.emails.send({
        from: FROM,
        replyTo: REPLY_TO,
        to: row.email,
        ...mail,
        headers: {
          'List-Unsubscribe': `<${site}/api/piece-requests/stop?token=${encodeURIComponent(row.stop_token)}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        },
      });
      if (result.error || !result.data?.id) problem = result.error?.message ?? 'Resend did not accept the email.';
    } catch (error) {
      problem = error instanceof Error ? error.message : 'Send failed.';
    }
    if (problem) {
      // Not sent: free the pair so "Email them" can be pressed again.
      failed += 1;
      reason = problem;
      await service.from('piece_request_answers').delete().match({ ...pair, answer: 'sending' });
    } else {
      sent += 1;
      await service.from('piece_request_answers').update({ answer: 'emailed', answered_at: new Date().toISOString() }).match(pair);
    }
  }
  return { sent, failed, reason };
}
