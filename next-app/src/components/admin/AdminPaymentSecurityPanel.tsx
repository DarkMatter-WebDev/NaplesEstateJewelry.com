'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_PAYMENT_REVIEW_SETTINGS, MAX_HOLD_HOURS, type PaymentReviewSettings } from '@/lib/payment-review';

/**
 * Admin → Settings → Payment security (owner, 2026-12-17, mockup 1 tab 5).
 * Stored in the private `payment_review_settings` row (never readable by a
 * shopper). Explicit Save, like Store hours and Wire details.
 */

type Form = {
  reviewAll: boolean;
  autoCaptureUnder: string;
  reviewLine: string;
  maxOnlineOrder: string;
  moderateFrom: string;
  highFrom: string;
  scaAlways: boolean;
  holdHours: string;
  alertHigh: boolean;
  alertOver: string;
  signatureFrom: string;
  botCheck: boolean;
};

function toForm(s: PaymentReviewSettings): Form {
  const m = (v: number | null) => (v === null ? '' : String(v));
  return {
    reviewAll: s.reviewAll,
    autoCaptureUnder: m(s.autoCaptureUnder),
    reviewLine: String(s.reviewLine),
    maxOnlineOrder: m(s.maxOnlineOrder),
    moderateFrom: String(s.moderateFrom),
    highFrom: String(s.highFrom),
    scaAlways: s.scaAlways,
    holdHours: String(s.holdHours),
    alertHigh: s.alertHigh,
    alertOver: m(s.alertOver),
    signatureFrom: m(s.signatureFrom),
    botCheck: s.botCheck,
  };
}

function Row({ title, help, children }: { title: string; help: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-2 border-b pb-3 md:grid-cols-[14rem_1fr]" style={{ borderColor: 'var(--color-surface-container)' }}>
      <div>
        <p className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>{title}</p>
        <p className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>{help}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">{children}</div>
    </div>
  );
}

export default function AdminPaymentSecurityPanel() {
  const [form, setForm] = useState<Form>(toForm(DEFAULT_PAYMENT_REVIEW_SETTINGS));
  const [ready, setReady] = useState(true);
  const [serverKey, setServerKey] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/admin/payment-security', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data?.settings) setForm(toForm(data.settings));
        setReady(data?.ready !== false);
        setServerKey(data?.turnstileServerKey !== false);
      })
      .catch(() => { if (!cancelled) setNotice({ text: 'Could not load Payment security.', ok: false }); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const set = (patch: Partial<Form>) => setForm((current) => ({ ...current, ...patch }));
  const money = (key: keyof Form, placeholder = '') => (
    <span className="inline-flex items-center gap-1">
      $<input
        className="form-field w-28"
        inputMode="decimal"
        placeholder={placeholder}
        value={form[key] as string}
        onChange={(e) => set({ [key]: e.target.value } as Partial<Form>)}
      />
    </span>
  );

  async function save() {
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/payment-security', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error ?? 'Not saved.');
      setForm(toForm(data.settings));
      setNotice({ text: 'Payment security saved.', ok: true });
    } catch (err) {
      setNotice({ text: err instanceof Error ? err.message : 'Not saved.', ok: false });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-6 border bg-white" style={{ borderColor: 'var(--color-outline-variant)' }}>
      <div className="border-b px-5 py-4" style={{ borderColor: 'var(--color-outline-variant)' }}>
        <h2 className="text-xl font-bold" style={{ fontFamily: 'var(--font-headline)', color: 'var(--color-on-surface)' }}>
          Payment security
        </h2>
        <p className="mt-1 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
          Every online payment is held (authorized, not charged) until you approve it on the order page. These settings decide the
          risk levels, alerts and limits. Shoppers never see them.
        </p>
      </div>
      <div className="flex flex-col gap-3 p-5">
        {!ready && (
          <p className="text-xs" role="alert" style={{ color: 'var(--color-error)' }}>
            Run <code>supabase/payment-review-2026-12.sql</code> first — until then these are the defaults and Save will fail.
          </p>
        )}
        <Row title="Capture" help="Default: every online payment waits for your review.">
          <label className="flex items-center gap-2">
            <input type="radio" checked={form.reviewAll} onChange={() => set({ reviewAll: true })} /> Review every order
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" checked={!form.reviewAll} onChange={() => set({ reviewAll: false })} /> Auto-capture Low-risk orders under
          </label>
          {!form.reviewAll && money('autoCaptureUnder', '250')}
        </Row>
        <Row title="Review line" help="Orders above this add a warning sign (+1; more than twice it, +2).">{money('reviewLine')}</Row>
        <Row title="Largest online card order" help="Above this, checkout asks the buyer to pay by bank wire. Blank = no limit.">{money('maxOnlineOrder', 'no limit')}</Row>
        <Row title="Risk levels" help="Points from the warning signs.">
          Moderate from <input className="form-field w-16" inputMode="numeric" value={form.moderateFrom} onChange={(e) => set({ moderateFrom: e.target.value })} />
          · High from <input className="form-field w-16" inputMode="numeric" value={form.highFrom} onChange={(e) => set({ highFrom: e.target.value })} /> points
        </Row>
        <Row title="Ask the card's bank to verify (3-D Secure)" help="Always, on the card boxes. PayPal, Venmo, Apple Pay and Google Pay keep PayPal's own checks.">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.scaAlways} onChange={(e) => set({ scaAlways: e.target.checked })} /> Always</label>
        </Row>
        <Row title="Hold length" help={`Then the hold is released and the piece returns to the shop. Max ${MAX_HOLD_HOURS} h (PayPal's guaranteed window).`}>
          <input className="form-field w-20" inputMode="numeric" value={form.holdHours} onChange={(e) => set({ holdHours: e.target.value })} /> hours
        </Row>
        <Row title="Alert me (email + text)" help="Every held order is emailed to you; these also text your cell. Reminders at 24 h and 48 h are email only.">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.alertHigh} onChange={(e) => set({ alertHigh: e.target.checked })} /> High risk</label>
          · or over {money('alertOver')}
        </Row>
        <Row title="Signature on delivery" help="Orders at or above this value ship with signature. (Labels already pre-select a signature on every shipped order.)">{money('signatureFrom')}</Row>
        <Row title="Bot check at checkout" help="Invisible Cloudflare check before a payment can start, plus attempt limits per visitor and email.">
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.botCheck} onChange={(e) => set({ botCheck: e.target.checked })} /> On</label>
          {!serverKey && <span className="text-xs" style={{ color: 'var(--color-error)' }}>Needs TURNSTILE_SECRET_KEY on Netlify to verify.</span>}
        </Row>
        {notice && (
          <p className="text-sm" role={notice.ok ? 'status' : 'alert'} style={{ color: notice.ok ? 'var(--color-primary)' : 'var(--color-error)' }}>{notice.text}</p>
        )}
        <div>
          <button type="button" className="gold-button text-sm" disabled={saving || loading} onClick={() => void save()}>
            {saving ? 'Saving…' : 'Save payment security'}
          </button>
        </div>
      </div>
    </section>
  );
}
