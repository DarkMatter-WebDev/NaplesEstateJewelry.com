import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import AdminHeader from '@/components/admin/AdminHeader';
import Buying from '@/components/admin/reports/Buying';
import OutsideSales from '@/components/admin/reports/OutsideSales';
import PrintButton from '@/components/admin/reports/PrintButton';
import ReportPeriodPicker from '@/components/admin/reports/ReportPeriodPicker';
import Sales from '@/components/admin/reports/Sales';
import Stock from '@/components/admin/reports/Stock';
import TaxesDue from '@/components/admin/reports/TaxesDue';
import YearEnd from '@/components/admin/reports/YearEnd';
import { headline, line, muted } from '@/components/admin/reports/ui';
import { getVerifiedUser } from '@/lib/auth-claims';
import { loadLabelCosts, loadMarketSales, loadOutsideSales, loadPurchases, loadStock, loadYearEndSaved } from '@/lib/business-report-server';
import { easternDayKey } from '@/lib/buy-receipts';
import { parseReportPeriod, type ReportPeriod } from '@/lib/report-periods';
import { filingDates, filingPeriods } from '@/lib/sales-tax-report';
import { loadClearedNotices, loadFiledReturns, loadTaxSales, type FiledReturn } from '@/lib/sales-tax-report-server';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Admin - Reports' };
export const dynamic = 'force-dynamic';

// Admin → Reports (owner, 2026-12-31, mockup 1). Rules in words:
// project-docs/features/reports.md. Admin only, and no customer names.

const TABS = [
  { key: 'taxes', label: 'Taxes due', about: 'The sales tax to send to Florida.' },
  { key: 'year-end', label: 'Year-end', about: 'The year in one page, for your accountant.' },
  { key: 'sales', label: 'Sales', about: 'What sold, where, and how it was paid.' },
  { key: 'buying', label: 'Buying', about: 'What you bought from the public, from Buy Receipts.' },
  { key: 'outside', label: 'Refinery and dealers', about: 'What refineries and dealers paid you.' },
  { key: 'stock', label: 'Stock and profit', about: 'What the pieces for sale cost you, and what you made.' },
] as const;

/** The return to deal with first: the oldest finished one not filed yet, else the one still running. */
function defaultPeriod(periods: ReportPeriod[], filed: FiledReturn[] | null, today: string): ReportPeriod {
  const open = periods.find((period) => period.ranges[0].to < today
    && (filed ? !filed.some((entry) => entry.period === period.key) : today <= filingDates(period).lastDay));
  return open ?? periods.at(-1)!;
}

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ period?: string | string[]; tab?: string | string[] }>;
}

export default async function AdminReportsPage({ params, searchParams }: Props) {
  const [{ locale }, query] = await Promise.all([params, searchParams]);
  const isEs = locale === 'es';
  const adminBasePath = isEs ? '/es/admin' : '/admin';

  const supabase = await createClient();
  const user = await getVerifiedUser(supabase);
  if (!user) redirect(isEs ? '/es/account/sign-in' : '/account/sign-in');
  const { data: profile } = await supabase.from('profiles').select('is_admin').eq('id', user.id).single();
  if (!profile?.is_admin) redirect(isEs ? '/es/account' : '/account');

  const tab = TABS.find((entry) => entry.key === query.tab) ?? TABS[0];
  const only = <T,>(tabs: readonly string[], load: () => Promise<T>) => (tabs.includes(tab.key) ? load() : Promise.resolve(null));
  const [{ count: unreadMessagesCount }, sales, market, filed, purchases, outside, stock, saved, cleared] = await Promise.all([
    supabase.from('admin_notifications').select('id', { count: 'exact', head: true }).eq('is_read', false),
    loadTaxSales(supabase),
    loadMarketSales(),
    loadFiledReturns(supabase),
    only(['year-end', 'buying'], () => loadPurchases(supabase)),
    only(['taxes', 'year-end', 'outside'], () => loadOutsideSales(supabase)),
    only(['year-end', 'stock'], loadStock),
    only(['year-end', 'stock'], () => loadYearEndSaved(supabase)),
    only(['taxes'], () => loadClearedNotices(supabase)),
  ]);

  const today = easternDayKey(new Date());
  const asked = parseReportPeriod(typeof query.period === 'string' ? query.period : null) ?? defaultPeriod(filingPeriods(today), filed, today);
  // Year-end is always one whole year: the one the picked period ends in.
  const period = tab.key === 'year-end' ? parseReportPeriod(asked.ranges[asked.ranges.length - 1].to.slice(0, 4))! : asked;
  const labels = tab.key === 'year-end' ? await loadLabelCosts(supabase, period) : null;
  const firstYear = Number(sales.reduce((first, sale) => (sale.day < first ? sale.day : first), today).slice(0, 4));
  const address = (key: string, periodKey: string) => `?tab=${key}&period=${encodeURIComponent(periodKey)}`;
  const download = { taxes: 'sales', sales: 'sales', buying: 'purchases', outside: 'outside', stock: 'stock', 'year-end': 'summary' }[tab.key];
  const downloadHref = download === 'sales'
    ? `/api/admin/reports/sales-tax?period=${encodeURIComponent(period.key)}`
    : `/api/admin/reports/download?file=${download}&period=${encodeURIComponent(period.key)}`;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-background, #fafaf8)', color: 'var(--color-on-surface)' }}>
      <div className="contents print:hidden">
        <AdminHeader adminBasePath={adminBasePath} active="reports" unreadMessagesCount={unreadMessagesCount ?? 0} userEmail={user.email} />
      </div>
      <main className="px-4 py-8 md:px-8 print:p-0">
        <div className="mx-auto max-w-[1160px]">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold md:text-4xl" style={headline}>Reports</h1>
              <p className="mt-1 text-sm" style={muted}>{tab.label}: {tab.about.charAt(0).toLowerCase() + tab.about.slice(1)}</p>
            </div>
            <div className="flex flex-wrap gap-2 print:hidden">
              <a className="outline-button text-sm" href={downloadHref} download>Download</a>
              <PrintButton />
            </div>
          </div>
          <nav aria-label="Reports" className="mb-5 flex flex-wrap gap-x-6 gap-y-1 border-b print:hidden" style={line}>
            {TABS.map((entry) => (
              <Link
                key={entry.key}
                href={address(entry.key, asked.key)}
                aria-current={entry.key === tab.key ? 'page' : undefined}
                className="-mb-px border-b-[3px] py-2 font-semibold transition-colors hover:text-[color:var(--color-primary)]"
                style={entry.key === tab.key ? { borderColor: 'var(--color-primary)', color: 'var(--color-primary)' } : { borderColor: 'transparent' }}
              >
                {entry.label}
              </Link>
            ))}
          </nav>
          <ReportPeriodPicker key={`${tab.key}${period.key}`} tab={tab.key} period={period.key} today={today} firstYear={firstYear} yearsOnly={tab.key === 'year-end'} />

          {tab.key === 'taxes' && <TaxesDue sales={sales} outside={outside} market={market} filed={filed} cleared={cleared} period={period} today={today} adminBasePath={adminBasePath} />}
          {tab.key === 'sales' && <Sales sales={sales} market={market} period={period} today={today} />}
          {tab.key === 'buying' && purchases && <Buying purchases={purchases} period={period} today={today} />}
          {tab.key === 'outside' && <OutsideSales sales={outside} period={period} today={today} />}
          {tab.key === 'stock' && stock && <Stock stock={stock} sales={sales} saved={saved} period={period} today={today} />}
          {tab.key === 'year-end' && purchases && stock && labels && (
            <YearEnd sales={sales} market={market} outside={outside} purchases={purchases} stock={stock} saved={saved} labels={labels} period={period} today={today} adminBasePath={adminBasePath} />
          )}
          <p className="mt-5 text-xs" style={muted}>A sale counts on the day it was paid. A refund counts on the day the money went back. For your accountant to check, not tax advice.</p>
        </div>
      </main>
    </div>
  );
}
