# Delivery Tracking Emails (Shipped → Expected date → Out for delivery → Delivered)

> Status: **CONNECTED 2026-11-19 (owner: EasyPost funded, production key, 2 Netlify
> variables, redeploy, Connect — `CHANGELOG.md` 2026-11-19 (5)–(6)).** Untested until the first
> real shipment. Owner-approved design: mockup 4 (2026-11-05). **Expected-date email (2026-11-19 (7),
> mockup 1): SQL run + pushed by the owner 11-19 (8); untested until the first package.**

## What the customer gets

| Email | When | Who sends it |
|---|---|---|
| **Your order … has shipped** | The owner clicks Mark Shipped (or Edit Shipping Details) and Send, as before | The owner's click |
| **Your order … is expected Tuesday, November 24** (2026-11-19) | The first time an in-transit tracker carries a carrier delivery date that has not passed (Eastern), and neither later email has gone | Automatic, once per order — never re-sent when the date moves |
| **Your order … is now expected Thursday, December 17** (2026-12-13) | After the expected-date email, when the carrier moves the day — earlier or later — while still in transit; never after the out-for-delivery / delivered email | Automatic, at most TWO per order, never twice for one day |
| **Your order … is out for delivery** | The carrier scans the package onto the truck | Automatic, once per order |
| **Your order … was delivered** | The carrier scans it delivered | Automatic, once per order |

All four come from `noreply@naplesestatejewelry.com` (replies → `info@`), in the
order-email look, with our own wording (`lib/order-fulfillment-email.ts`). The
carrier and EasyPost never email the customer.

- **Shipped:** progress line (1 of 3), Carrier + Tracking number, **Track Your
  Package** button (USPS / UPS / FedEx / DHL tracking page), and "We'll email you
  the expected delivery date as soon as USPS has one, and again when it's out for
  delivery and when it's delivered" (2026-11-19) — that last line only when
  EasyPost is connected and the order has a number.
- **Expected delivery date (2026-11-19 (7)):** "USPS has scanned your package and
  expects to deliver it on:" + big date box ("USPS's estimate — it can shift by a
  day"; breaks after the weekday, never inside "November 24"), progress line with
  Shipped done, Latest scan, Carrier, Tracking number, signature line ("call or text
  us … we'll help you work it out" — no USPS hold promise), Track button, "We'll
  email you again the morning it's out for delivery." Date = EasyPost
  `carrier_detail.est_delivery_date_local`, else the date part of
  `est_delivery_date`, printed as given (⛔ no time-zone conversion); stored TEXT in
  `order_tracking.est_delivery_date`, email claimed on `expected_email_at`.
- **USPS date fallback (2026-12-13, owner's yes):** EasyPost relays no
  `est_delivery_date` for USPS packages (NEJ-20261212-CITNC: two scans, no day, while
  USPS's page showed "Scheduled Delivery by Wednesday, December 16"). So when the
  carrier is USPS (EasyPost's `tracker.carrier` or `easyPostCarrier(row.carrier)`),
  EasyPost has no day, and the package is `pre_transit` / `in_transit`, the sweep asks
  USPS's Tracking API v3 itself (`src/lib/usps-tracking.ts`: OAuth client-credentials
  token, cached per warm function; `GET /tracking/v3/tracking/{n}?expand=DETAIL`;
  day = `expectedDeliveryDate` → `predictedDeliveryDate` → `guaranteedDeliveryDate` →
  date part of `expectedDeliveryTimeStamp`; 8 s timeout; never throws — a failure logs
  and answers null). **It supplies a DATE only:** the same `expectedDate` variable,
  the same rules and the same claim send the expected-date and date-updated emails,
  so two sources can never mean two emails. **An order keeps whichever source first
  gave it a day** (`est_delivery_source` = `easypost` | `usps`, same SQL as the
  date-updated email, backfilled `easypost` for days stored before): once USPS gave
  the day, EasyPost's later day is ignored for that order, and the reverse. Admin
  Delivery line shows "expected Wed, Dec 16 (USPS)" for a USPS-sourced day. Netlify
  `USPS_CLIENT_ID` / `USPS_CLIENT_SECRET` (the app "NAPLES ESTATE JEWELRY" in the USPS
  Business Portal, product Default Access); unset = no fallback. UPS and FedEx stay
  on EasyPost alone. ⛔ No second sender, no second column for USPS — ever.
  **Known limit (live 12-13):** USPS answers only for packages under the owner's own
  Mailer IDs (904311281 / 904311283). A PayPal label carries the provider's MID (e.g.
  CITNC = 110615) → 401 "The client application identifier is invalid." before and after
  Refresh Claims. Tracking other companies' MIDs = Business Portal → API Licenses →
  Request Tracking Access, which first needs an Enterprise Payment account. Until the
  owner buys USPS labels under the business account (or gets that access), EasyPost is
  the only USPS date source and the fallback just logs one refused line per pass.
- **Late-package guard (2026-12-13 (22)):** the Service Standard is only asked when
  USPS accepted the package today or yesterday (Eastern), and only a day still ahead is
  used. A stored USPS day that passes while the package is still moving drops the
  source lock, so a newer USPS or EasyPost day replaces it (normal "date updated" email,
  cap 2). Helpers are in `lib/usps-service-standards.ts`: `acceptanceIsFresh`, `standardDayIsAhead`.
- **USPS first + Service Standards (2026-12-13 (19), owner "Yes, do both"; supersedes
  "EasyPost first" above):** for a USPS package not locked to EasyPost, USPS is asked
  BEFORE EasyPost's day is used: Tracking v3 (own-MID labels), else **Service Standards
  v3** (`uspsServiceStandardDate` in `usps-tracking.ts`; pure rules in
  `usps-service-standards.ts`): `GET /service-standards/v3/estimates` with the
  acceptance scan's local date + `HHMM` time and ZIP (shop ZIP 34109 if the scan has
  none), the order's ZIP, `destinationType=STREET`, and the class from the bought label
  → the Carrier box → the paid service (Registered / unknown = no day). Day =
  `delivery.expectedDeliveryDateTime` (latest street option). Computed ONCE (only while
  the order has no day), stored as source `usps`, kept until USPS gives another. A USPS
  package at `pre_transit` takes no day. Works for PayPal labels too — needs no MID.
  Log line: `[tracking] USPS service standard for <class> <from>→<to> <date> <time>`.
  First live check + decision rule: `TASKS.md` 5c (g).
- **Delivery date updated (2026-12-13, mockup 1 — owner: "1. Keep it. The rest of the
  answers are ok. Go"):** "Your Delivery Date Has Changed" — "USPS has updated the
  expected delivery date for your package. It is now expected on:" + the same big
  box with **the NEW day** on top and, under it, "Previously ~~Wednesday, December 16~~
  · one day later" (earlier dates send too: "one day earlier"; past two: "3 days
  later"), then the carrier's estimate note, progress line, Latest scan, Carrier,
  Tracking number, signature line, Track button, "We'll email you again the morning
  it's out for delivery." Spanish: "Cambió la fecha de entrega" / "Nueva entrega
  estimada" / "Antes: ~~miércoles, 16 de diciembre~~ · un día después". Subject "Your
  order … is now expected Thursday, December 17" / "Su pedido … ahora llegará el
  jueves, 17 de diciembre". **Rules (`order-tracking-server.ts`):** only after the
  expected-date email (`expected_email_at` set), only `in_transit`, the new day ≠ the
  day last told (`expected_emailed_date`) and ≥ today Eastern, never after OFD /
  delivered, **cap 2 per order** (`expected_update_count`), the scan-time gate as for
  the others. **Claim:** one conditional update `where expected_emailed_date = <the
  day compared against>` setting the new day + count + `expected_update_email_at`,
  so two passes racing on one change can never both send and a day is never
  announced twice in a row; the Resend idempotency key carries the new day. A failed
  send puts all three back. The expected-date email now records the day it told
  (`expected_emailed_date`) through the same claim. Admin Delivery line: "Date-update
  emails: 1 (Mon, Dec 14)"; Email History: "Update — Date Updated" (never rebuilt,
  like the other automatic ones). SQL `supabase/order-tracking-date-update-2026-12.sql`
  (3 columns + a backfill of the day told for orders already emailed); until it runs
  the email is simply off. ⛔ When the USPS fallback lands, an order keeps whichever
  source first gave it a date — a source switch is not a carrier change.
- **Out for delivery:** "on the delivery truck and should arrive today", Latest
  scan (town, then time, each on its own line), **"Someone will need to be there
  to sign for it."** on EVERY order (the site promises signature on all shipping —
  checkout "Fully insured shipping with delivery signature"; `shipping-service.ts`
  lists signature for Priority, Registered and Express).
- **Delivered:** date · time and "Where" from the scan ("Left with Individual",
  "as reported by USPS"), the owner's **"Not in your hands yet?"** box (early scan →
  usually turns up next day → call/text if not by end of tomorrow), and the Google
  review link (`GOOGLE_REVIEW_URL`).
- **Layout rules (owner, mockups 3–4):** "Tracking number" + the number on one
  line when they fit, the number on its own line below when the screen is too
  narrow — never wrapped (justified inline-blocks + a full-width zero-height
  spacer; no media query). Labels never wrap; each value sits on its label's
  baseline (`valign=baseline`, 20px line height on both).
- Other fulfillment statuses (packed, picked up, cancelled) keep the original
  "Order Update" email and subject.

## How it works

```
Mark Shipped ──► POST /api/admin/orders/[id]/tracking ──► EasyPost tracker (POST /v2/trackers)
EasyPost webhook ─► POST /api/webhooks/easypost ─┐
pg_cron hourly ───► POST /api/admin/orders/tracking-sweep ─┴► applyTrackerUpdate ──► email
```

- **Service:** EasyPost Tracker API (owner's pick, 2026-11-05: cheapest long-term;
  works with the USPS labels printed through PayPal). $0.01–$0.03 per shipment
  (easypost.com/pricing). Re-registering the same number within three months
  returns the original tracker (no duplicate).
- **Table:** `public.order_tracking` (one row per order; `supabase/order-tracking-2026-11.sql`).
  Server-only writes; admins read it on the order page. Scan times are stored as
  the RAW EasyPost string (TEXT) so the scan's local offset survives.
- **Times:** shown in the scan's own local time — EasyPost stamps a scan with the
  local offset when it knows the place, else UTC; a UTC stamp is shown in Eastern.
  No Intl (`formatScanTime` in `lib/shipment-tracking.ts`).
  ⛔ UPS is the exception (2026-12-27): it sends local time marked "Z", so every
  scan goes through `carrierStamp(raw, carrier)` before it is shown or compared.
- **Webhook:** `X-Hmac-Signature` = `hmac-sha256-hex=` + hex HMAC-SHA256 of the
  body with `EASYPOST_WEBHOOK_SECRET` (NFKD) — the easypost-node algorithm,
  including its integer-"weight" fix-up. Fails closed. ⛔ The body only names the
  tracker; the tracker is **re-read from EasyPost with our key** before anything
  is stored or sent.
- **Exactly once:** each email is CLAIMED (`… set delivered_email_at = now() where
  … is null`) before sending; a failed send releases the claim; Resend also gets
  an idempotency key. The order must still be Shipped, shipping, not in the
  recycle bin, with the SAME tracking number, and have a customer email.
- **Freshness:** no out-for-delivery email for a scan older than 24 h; no
  delivered email for a delivery older than 7 days (a package registered late).
- **Sweep** (`nej-order-tracking-sweep`, :20 every hour, `TEXT_ALERTS_CRON_SECRET`):
  registers shipped orders from the last 30 days that have no working tracker, and
  re-reads every package still on its way (or delivered with the email unsent,
  for 7 days). The safety net for Netlify freezing a function mid-flight.
- **Order page:** Fulfillment box → "Delivery" line: status, last scan, which
  emails went, **Check tracking now**. Email history shows the automatic ones as
  "Update — Out For Delivery / Delivered", "Automatic (delivery tracking)".
- **Per order on/off — "Send customer shipping updates" (2026-11-24, mockup 1):**
  Mark Shipped / Edit Shipping Details has two boxes. **Update customer via email**
  only opens the hand-sent Shipped email (unchanged). **Send customer shipping
  updates** (starts on the saved setting; new orders = on) controls the three
  automatic emails above. Stored on `orders.delivery_emails` (+
  `delivery_emails_on_at`, `supabase/order-delivery-emails-2026-11.sql`), read and
  written ONLY by `lib/order-delivery-emails-server.ts` on its own query.
  - Off: the package is still registered and tracked (the Delivery line keeps
    working); `applyTrackerUpdate` stores the scan, then sends nothing. The Shipped
    email drops its "we'll email you the expected date…" line (send route, Email
    History rebuild and the page preview all read the setting).
  - Turned back on (Delivery line **Turn on**): `delivery_emails_on_at` = now, and
    only scans at or after that moment send (owner pick 3: no catching up).
  - Save Fulfillment saves the setting BEFORE marking Shipped — registering the
    package can send an email at once.
  - Before the SQL: every order reads as on, the box is greyed with a "run the SQL"
    note, the Turn off / on button is hidden.
- **Settings:** Admin → Settings → **Delivery Tracking** — key set? (test/production
  by the `EZTK` / `EZAK` prefix), secret set?, webhook connected?, and
  **Connect** (creates or repairs the EasyPost webhook for
  `<site>/api/webhooks/easypost` with the secret; https only — use the live site).

## Setup (owner) — see `TASKS.md` for the live checklist

1. Run `supabase/order-tracking-2026-11.sql` (last row: every value true).
2. Push + deploy.
3. Sign up at easypost.com; copy the **production** API key (`EZAK…`).
4. Netlify → Environment variables: `EASYPOST_API_KEY` = that key;
   `EASYPOST_WEBHOOK_SECRET` = any long random string (30+ characters). Redeploy.
5. Admin → Settings → Delivery Tracking → **Connect** → "Webhook: Connected".
6. (2026-12-13) Run `supabase/order-tracking-date-update-2026-12.sql` (last row: every
   value true) → the "delivery date updated" email is on. No env vars.
7. (2026-12-13) USPS fallback: Netlify → `USPS_CLIENT_ID` + `USPS_CLIENT_SECRET` (Consumer
   Key / Secret of the app in the USPS Business Portal → My Apps) → redeploy. Done by the
   owner 12-13; the same SQL above adds `est_delivery_source`.

## Buying the label here instead of PayPal (2026-12-13)

A paid shipping order's Fulfillment block can now **buy the USPS label** through
EasyPost under the shop's own USPS account — the order is marked Shipped with
the tracking number and registered here automatically, and a label under the
shop's Mailer ID is one USPS Tracking v3 answers for (the fallback above).
Runbook: `features/order-labels.md`.

## Files

`src/lib/shipment-tracking.ts` (pure) · `src/lib/easypost.ts` · `src/lib/order-tracking-server.ts` ·
`src/lib/order-fulfillment-email.ts` · routes `api/admin/orders/[id]/tracking`,
`api/admin/orders/tracking-sweep`, `api/webhooks/easypost`, `api/admin/easypost` ·
`components/admin/OrderDeliveryTracking.tsx`, `AdminDeliveryTrackingPanel.tsx`,
`OrderDetailPanel.tsx`, `AdminSettingsPanel.tsx` · `[locale]/admin/orders/[id]/page.tsx` ·
`api/admin/orders/[id]/email-update/route.ts` · SQL `supabase/order-tracking-2026-11.sql` ·
tests `lib/__tests__/shipment-tracking.test.ts`, `delivery-tracking-email.test.ts`.
Per-order on/off (2026-11-24): `src/lib/order-delivery-emails.ts` (pure) ·
`src/lib/order-delivery-emails-server.ts` · route `api/admin/orders/[id]/delivery-emails` (PUT `{ on }`) ·
SQL `supabase/order-delivery-emails-2026-11.sql` · test `lib/__tests__/order-delivery-emails.test.ts`.
Date-updated email (2026-12-13): SQL `supabase/order-tracking-date-update-2026-12.sql` ·
test `lib/__tests__/date-updated-email.test.ts` (+ `expected-delivery-email.test.ts`).
USPS fallback (2026-12-13): `src/lib/usps-tracking.ts` (server-only) · test `lib/__tests__/usps-tracking.test.ts`.

## To turn it off

USPS fallback only: delete `USPS_CLIENT_ID` / `USPS_CLIENT_SECRET` in Netlify and redeploy →
USPS packages are back to EasyPost's day alone (orders already locked to `usps` simply stop
moving). Everything else:

Delete `EASYPOST_API_KEY` in Netlify and redeploy → nothing registers, no
automatic emails, the shipped email drops the "we'll email you again" line (the
Track button stays). Optional: `select cron.unschedule('nej-order-tracking-sweep');`.
