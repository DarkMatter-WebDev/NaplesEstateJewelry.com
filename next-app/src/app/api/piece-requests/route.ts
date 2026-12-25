import { NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase/service';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { checkSubmissionForSpam } from '@/lib/spam-heuristics';
import { isValidEmail, normalizeEmail } from '@/lib/marketing';
import { normalizePhoneNumber } from '@/lib/phone';
import { wantFromProduct, wantKey, type PieceRequestProduct } from '@/lib/piece-requests';

export const runtime = 'nodejs';

/**
 * "Tell me when one like this comes in" on a sold piece (owner, 2026-12-25).
 *
 * What the person wants is worked out HERE from the piece they are looking at,
 * never taken from the browser. Saves one row and sends nothing: no
 * confirmation email, so the form cannot be used to mail strangers.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const es = body?.locale === 'es';
  const fail = (en: string, spanish: string, status: number) =>
    NextResponse.json({ error: es ? spanish : en }, { status });
  if (!body) return fail('Invalid request.', 'Solicitud no válida.', 400);
  if (!(await checkRateLimit(`piece-request:${getClientIp(req)}`, 10, 3600))) {
    return fail('Too many requests. Please try again in a bit.', 'Demasiadas solicitudes. Intente de nuevo en un rato.', 429);
  }

  const email = normalizeEmail(body.email);
  const fullName = String(body.name ?? '').trim().slice(0, 200);
  const rawPhone = String(body.phone ?? '').trim().slice(0, 60);
  const phone = rawPhone ? normalizePhoneNumber(rawPhone) : null;
  if (!isValidEmail(email) || email.length > 320) {
    return fail('Please enter a valid email address.', 'Ingrese un correo electrónico válido.', 400);
  }
  if (rawPhone && !phone) {
    return fail('Please check the cell number, or leave it empty.', 'Revise el número de celular o déjelo vacío.', 400);
  }
  // A bot gets the same answer as a person (spam-heuristics.ts).
  if (checkSubmissionForSpam({ name: fullName, honeypot: body['bot-field'] }).isSpam) {
    return NextResponse.json({ success: true });
  }

  const notSaved = () => fail(
    'That did not save. Please call (239) 404-8505 and we will write it down.',
    'No se pudo guardar. Llame al (239) 404-8505 y lo anotaremos.',
    500,
  );
  try {
    const service = createServiceClient();
    const { data: product, error: productError } = await service
      .from('products')
      .select('id, title, title_es, chain_type, tags, tags_es, jewelry_type, category, metal_type, brand, status')
      .eq('id', String(body.productId ?? '').slice(0, 300))
      .in('status', ['available', 'Available', 'sold', 'Sold'])
      .maybeSingle();
    if (productError) throw productError;
    if (!product) return fail('We could not find that piece.', 'No encontramos esa pieza.', 404);

    const wants = wantFromProduct(product as unknown as PieceRequestProduct);
    const close = body.scope === 'close' && wants.close;
    const want = close || wants.any;
    const { error } = await service.from('piece_requests').upsert({
      email,
      // Left out when empty: asking again never wipes what they gave before.
      ...(fullName ? { full_name: fullName } : {}),
      ...(phone ? { phone } : {}),
      locale: es ? 'es' : 'en',
      scope: close ? 'close' : 'any',
      want_metal: want.metal,
      want_type: want.type,
      want_brand: want.brand,
      want_link: want.link,
      want_key: wantKey(want),
      source_product_id: product.id,
      source_title: product.title,
      status: 'waiting',
      stopped_at: null,
      asked_at: new Date().toISOString(),
    }, { onConflict: 'email,want_key' });
    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[piece-requests] not saved', error);
    return notSaved();
  }
}
