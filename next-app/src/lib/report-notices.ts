import type { TaxCheck } from '@/lib/sales-tax-report';

/** Reports → Notifications (owner, 2026-12-31): one row each, cleared one by one. No customer names. */
export interface ReportNotice {
  /** What "Clear" remembers. It holds the order's amounts, so a changed order shows again. */
  key: string;
  title: string;
  detail: string;
  link?: { href: string; text: string; note?: string };
}

export interface ClearedNotice {
  key: string;
  cleared_at: string;
}

export const isNoticeKey = (value: unknown): value is string =>
  typeof value === 'string' && value.length <= 400 && /^[a-z-]+:\S[^\n]*$/.test(value);

/** Every order a check names, as its own notification. */
export function checkNotices(checks: readonly TaxCheck[], adminBasePath: string): ReportNotice[] {
  return checks.flatMap((check) => check.orders.map((order) => ({
    key: `${check.id}:${order.id}:${order.facts}`.slice(0, 400),
    title: check.title,
    detail: check.detail,
    link: { href: `${adminBasePath}/orders/${order.id}`, text: order.number, note: order.note },
  })));
}

export function splitNotices(notices: readonly ReportNotice[], cleared: readonly ClearedNotice[]) {
  const when = new Map(cleared.map((entry) => [entry.key, entry.cleared_at]));
  return {
    open: notices.filter((notice) => !when.has(notice.key)),
    cleared: notices.flatMap((notice) => (when.has(notice.key) ? [{ ...notice, clearedAt: when.get(notice.key)! }] : [])),
  };
}
