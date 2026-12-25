import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { isReceiptId } from '@/lib/buy-receipts';
import { eraseKeptPicture } from '@/lib/customer-id-keep-server';
import { loadIdFileForContact } from '@/lib/customer-lookup-server';

/**
 * "Erase this photo" (owner, mockup 3, 2026-12-25): erases ONE picture kept
 * from a deleted buy receipt, for good. A picture on a receipt that still
 * exists is never touched here. The answer carries what is on file now for the
 * screen's customer (`phone` / `email`), since an older picture may take over.
 */
export const runtime = 'nodejs';

type Context = { params: Promise<{ id: string }> };

export async function DELETE(req: Request, context: Context) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;
  const { id } = await context.params;
  const body = (await req.json().catch(() => null)) as { picture?: unknown; phone?: unknown; email?: unknown } | null;
  const picture = body?.picture === 'idPhoto' || body?.picture === 'thumbprint' ? body.picture : null;
  if (!isReceiptId(id) || !picture) return NextResponse.json({ error: 'Nothing to erase.' }, { status: 400 });

  const result = await eraseKeptPicture(admin.supabase, id, picture);
  if ('error' in result) return NextResponse.json({ error: result.error }, { status: result.status });

  console.info('[customer-id-files] erased', picture, 'of', result.receiptNumber, 'by', admin.user.email ?? 'unknown');
  const text = (value: unknown) => (typeof value === 'string' ? value : null);
  const idFile = await loadIdFileForContact(admin.supabase, { phone: text(body?.phone), email: text(body?.email) });
  return NextResponse.json({ erased: true, idFile });
}
