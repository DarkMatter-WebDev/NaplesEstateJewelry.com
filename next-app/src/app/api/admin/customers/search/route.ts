import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { createServiceClient } from '@/lib/supabase/service';
import { certificatesForPeople, searchPreviousCustomers } from '@/lib/customer-lookup-server';

/**
 * GET ?q=lop[&certificates=1] — the "Previous customer" picker (2026-12-12) on
 * buy receipts and Instant Sale. People pieced together from recorded buy
 * receipts and paid orders (lib/customer-lookup.ts). With `certificates=1` (the
 * sale forms) each person also carries their usable Florida certificate on file,
 * if any, so the sale box can apply it with the pick.
 *
 * ⛔ Admin only, and nothing here carries an ID number or a picture: the buy
 * receipt form loads the receipt it fills from by id, through the receipt route.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (admin.error) return admin.error;
  const url = new URL(req.url);
  const q = (url.searchParams.get('q') ?? '').slice(0, 60);
  const withCertificates = url.searchParams.get('certificates') === '1';

  // Receipts through the admin's own client (buy_receipts is granted to
  // `authenticated` only), orders and certificates through the service client.
  const service = createServiceClient();
  const people = await searchPreviousCustomers({ admin: admin.supabase, service }, q);
  const certificates = withCertificates && people.length > 0 ? await certificatesForPeople(service, people) : new Map();

  return NextResponse.json({
    people: people.map((person) => ({
      ...person,
      certificate: certificates.get(person.key) ?? null,
    })),
  });
}
