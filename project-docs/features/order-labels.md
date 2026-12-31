# USPS labels from the order page (EasyPost, 2026-12-13)

> Owner's ask (2026-12-13): keep PayPal's one-page convenience — address
> prefilled, label bound to the order — but under the shop's own USPS account,
> so USPS tracking answers for free (see `delivery-tracking.md`, "USPS fallback")
> and the tracking number never has to be pasted. Mockup 1 approved: "yes, build it".
> Status: **BUILT + STAGED 2026-12-13 (12)** — SQL not yet run, EasyPost carrier
> account not yet linked, nothing bought yet.

## What the owner gets

Admin → Orders → a **paid shipping order** → Fulfillment → **USPS label**:

1. **Ship to** from the order (gift recipient's name when it is a gift; the
   buyer's phone). USPS verifies the address when the rates are fetched —
   "✓ USPS-verified" or the reason it is not. Fixing it = Edit order.
2. **Insured value** (items minus the discount, cap $5,000, $0 = none),
   **signature** pills (Adult signature / Signature / None), **ship date**
   (Today / Tomorrow, Eastern).
3. **Package** tiles — Padded flat‑rate envelope (Priority *or* Express) /
   Small flat‑rate box / Own box (L × W × H) — plus the weight in ounces
   (flat‑rate still needs one; default 8 oz). Preset from what the customer
   paid for: Express 1–2 Day Insured ("Express Overnight Insured" until 2026-12-13) → padded envelope + adult signature;
   Insured Shipping → small box + signature.
4. **Get USPS rates** → EasyPost creates the shipment; the block lists one
   USPS rate per service (Priority Mail Express / Priority Mail / Ground
   Advantage, Express first, the order's service preselected) with USPS's
   delivery day when given, and totals postage + EasyPost insurance beside
   what the customer paid for shipping.
5. **Buy label · $x** → the label is bought, the order is marked **Shipped**
   with Carrier "USPS Priority Mail Express" (etc.) and the tracking number,
   the package is registered for the delivery emails, the label PDF opens in a
   new tab, and the **customer gets the Shipped email**
   with the tracking number (untick the box beside Buy label to skip it).
6. After: a **Bought** badge with the time and charge, *Open label (PDF)*,
   *Copy tracking number*, the label's details, and **Void this label** (asks
   USPS for the refund through EasyPost, clears the number, un-ships the order).

Not shown for: pickup / local-delivery orders, "customer sends label" orders,
unpaid orders, orders in the Recycle Bin, orders of **$5,000+** (Registered
Mail at the counter), non-US addresses, or while the SQL has not run. When
EasyPost is not connected the block says so instead of the form.

**Bought the label in PayPal instead?** Nothing changes: Mark Shipped + paste
the number works exactly as before.

## How it works

```
Get USPS rates ─► POST /api/admin/orders/[id]/label/rates ─► quoteOrderLabel ─► EasyPost POST /v2/shipments (rates + address check)
Buy label      ─► POST /api/admin/orders/[id]/label       ─► buyOrderLabel   ─► EasyPost POST /v2/shipments/:id/buy
                                                                             ─► order_labels row
                                                                             ─► orders: shipped + carrier + tracking
                                                                             ─► registerOrderTracking (delivery emails)
Void           ─► DELETE /api/admin/orders/[id]/label     ─► voidOrderLabel  ─► EasyPost POST /v2/shipments/:id/refund
                                                                             ─► row voided, order back to pending, order_tracking row removed
```

- **Service:** EasyPost Shipment API with the shop's USPS account linked as a
  **USPS Ship** carrier account (one-time, EasyPost dashboard; see Setup). The
  label would then carry the shop's Mailer ID, so USPS Tracking v3 answers for
  the expected date for free (the 2026-12-13 Mailer-ID finding) — but that link
  is EasyPost's paid plan ($20/month), so for now (2026-12-13) rates come from
  EasyPost's own USPS account (labels under EasyPost's MID — they work, the USPS
  date fallback just stays off for them). `EASYPOST_USPS_CARRIER_ACCOUNT_ID` (optional) pins the rates to one
  carrier account; unset = whichever USPS accounts the EasyPost key holds
  (the block keeps the cheapest per service).
- **Who pays:** postage and insurance are charged to the **EasyPost wallet**
  (card or US bank account — EasyPost takes no PayPal; docs.easypost.com/docs/users/billing).
  The USPS EPS account made 2026-12-13 is NOT charged for these labels.
- **Insurance:** EasyPost's own (1% of value, $1 minimum, $5,000 cap per
  shipment; Shipping Insurance Addendum v2.1, June 24 2026). ⛔ It **excludes
  bullion, coins, ingots and unset gems** — the block says so in red; insure
  those at the counter. Loss claims: day 15–60 after the label; damage within
  30 days; a "Delivered" scan = no loss claim unless theft is proven; claims by
  EasyPost's form, paid as EasyPost account credit (terms: within 30 days).
  The estimate shown before buying is 1%; the exact fee comes back in the buy
  response (`fees[type=InsuranceFee]`) and is what the row stores.
- **Table:** `public.order_labels` (`supabase/order-labels-2026-12.sql`): one
  row per label, `status` bought → voided, the EasyPost shipment + rate ids,
  service, tracking number, label URL, postage, insurance, signature, package,
  weight/size, ship date, the verified to-address, who bought it, refund
  status. Service-role writes; admins read via RLS.
- **Return address (2026-12-31):** the sender is "NEJ" (`LABEL_SENDER`), sent as the
  company only. ⛔ Never the business name or any word that hints at jewelry.
- **Safety:** the buy re-reads the shipment from EasyPost and refuses unless
  its `reference` is this order's id, the shipment is unbought and the rate id
  is one of its rates; a second label for an order that already has a live one
  is refused (void first). If the buy succeeds but the row or the order update
  fails, the error names the tracking number and says *do not buy again*.
- **Shipped email (2026-12-31):** the label route sends it right after the buy
  (`sendLabelTrackingEmail`, `lib/order-update-email-server.ts`) unless the box
  "Email the tracking number to the customer" is unticked. The Bought label says
  sent, not sent, or failed, with a button that opens the "Update customer via
  email" window.
- **Test key:** with an `EZTK…` key the block shows "EasyPost test key · labels
  are not real" and the rows are stored with `mode = 'test'`.

## Setup (owner) — the live checklist is in `TASKS.md`

1. Run `supabase/order-labels-2026-12.sql` in the Supabase SQL Editor (last
   row: every value true). Until then the block does not appear.
2. Push + deploy (no new env var needed).
3. **Wallet money** (2026-12-13 (15): Mastercard ****2450 is the Primary and
   only method, 3.75% fee, refill $100 from it when the wallet drops below $0,
   wallet $19.89 — a $50 label works, EasyPost pulls the refill). Fifth Third
   was removed; the owner adds the Chase account under Billing → Add Secondary
   Account (never typed by Claude) and may make it Primary to avoid the card
   fee — ACH refills take 3–5 days, so keep the card as Secondary.
4. **USPS Ship link — skipped for now (2026-12-13).** Bringing the shop's own
   USPS account into EasyPost ("My Carrier Accounts") requires the paid plan
   ("Upgrade Plan", $20/month + per-label fee). At 1–5 labels a month labels
   buy under EasyPost's USPS account `ca_d3bee5e5e7ef4c4e912caaeaef5b0d7b`
   (EasyPost's Mailer ID → the USPS Tracking-API date stays off for them; the
   delivery emails work). If that ever changes: Upgrade → add *USPS Ship* with
   the business login, EPS account, CRID 64829659, MID 904311283, then set
   `EASYPOST_USPS_CARRIER_ACCOUNT_ID` to the new `ca_…`.
5. First real label = the test: watch the Bought badge, the PDF, the Carrier +
   Tracking line, the Delivery line, and the EasyPost dashboard charge.

## UPS (2026-12-13 (25), "Any value, remind")

- A **USPS / UPS** pill pair under the heading; USPS is the preset. Switching clears the quote. UPS = **own box only** (UPS has no flat-rate).
- Priced through **EasyPost's own UPS account** (no UPS account of the owner's): `EASYPOST_UPS_CARRIER_ACCOUNT_ID` if set, else every switched-on account, filtered to UPS rates.
- Services: Next Day Air, Next Day Air Saver, 2nd Day Air, 3 Day Select, Ground. Preselected: Express → Next Day Air Saver, else 2nd Day Air.
- **No $5,000 stop** for UPS (USPS keeps it: Registered Mail). EasyPost insurance still caps at $5,000; above that a red line says how much is uncovered. EasyPost cannot set UPS's own declared value.
- **$1,000+ of goods** (items − discount): a gold box beside Buy and after buying. It says: driver or UPS Customer Center with a signed high-value shipment summary; never a drop box or The UPS Store; no contents markings. Source: UPS U.S. Tariff, read 12-13 (`CHANGELOG` (23)).
- After buying, `orders.shipping_carrier` = "UPS 2nd Day Air" etc. Tracking registers as UPS; the shipped email links ups.com. USPS Service Standards never apply.

## Folded on shipped orders (2026-12-13 (28))

A shipped order with no label bought on the page shows one line ("Shipped with a label you already have · carrier · tracking") and **Buy another label ▾**. That button opens the full form, and **Close ▴** folds it again. The fold is worked out from `fulfillment_status` on every render, plus a local `unfolded` flag. A label bought on the page keeps its compact PDF / Copy / Void block; voiding it resets the order and brings back the full form.

## Files

- `src/lib/order-labels.ts` — pure: packages, signatures, defaults per shipping
  method, insurance estimate, `validateLabelQuote`, `labelBlocker`, row type.
- `src/lib/order-labels-server.ts` — `quoteOrderLabel`, `buyOrderLabel`,
  `voidOrderLabel`, `loadOrderLabel`, `orderLabelsReady`.
- `src/lib/easypost.ts` — `createShipment`, `retrieveShipment`, `buyShipment`,
  `refundShipment` (+ shipment/rate/address types).
- `src/app/api/admin/orders/[id]/label/rates/route.ts` (POST),
  `src/app/api/admin/orders/[id]/label/route.ts` (POST buy, DELETE void).
- `src/components/admin/OrderLabelPurchase.tsx` — the block;
  `OrderDetailPanel.tsx` renders it in Fulfillment (`labelBought`, `labelVoided`);
  `src/app/[locale]/admin/orders/[id]/page.tsx` loads the row + readiness.
- `src/lib/__tests__/order-labels.test.ts` (13 tests).

## To turn it off

Leave the SQL un-run, or drop the table (`drop table public.order_labels;`):
the order page then hides the block and nothing else changes. Labels already
bought stay valid in EasyPost.
