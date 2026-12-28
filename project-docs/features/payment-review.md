# Payment review (hold → owner approves → capture)

**Status (2026-12-17 (4)): SQL RUN · SANDBOX TESTED · OWNER APPROVED · STAGED — live once the owner pushes.** LIVE webhook has the AUTHORIZATION events. Refund button fixed + tested.
The owner said: *"Do not deploy live payment changes until I have reviewed and
approved the sandbox implementation."* Nothing here is live until the sandbox
test below passes and the owner says so.

## What it does

Every online card / PayPal / Venmo / Apple Pay / Google Pay payment is
**authorized (held), not charged**. The owner reviews it on the order page and
clicks **Approve & capture** (charges it) or **Reject & release** (voids the hold,
no fee). A hold not decided in 72 h is released automatically.

Covers checkout, Buy links / Make an Offer / Check Availability checkouts (they
share `/api/paypal/create-order`), Meta checkout and Remote-sale invoice pay links
(`/pay/<token>`). In-store / Instant Sale / Zettle / cash / wire are unchanged.

```
buyer approves in PayPal
  └─ POST /api/paypal/capture-order  (name kept; it no longer captures)
       └─ holdApprovedOrder()  lib/payment-review-server.ts
            ├─ PayPal /authorize (Request-Id authorize-<orderId>), recovery via GET order
            ├─ amount + USD must match the order, else void → 'payment_mismatch'
            ├─ RPC hold_paypal_order: lock order + products, take pieces off sale
            │     (status sold, reserved_order_id, reserved_until, quantity −n)
            │     piece already taken → void → 'item_taken'
            ├─ score risk → orders.risk_* ; payment_events 'risk_scored'
            ├─ revalidate shop + eBay/Etsy hooks (piece comes down)
            └─ buyer "pending review" email · owner email (+ text if High or > $2,500)
owner on the order page → Payment review card
  ├─ Approve & capture → approveHeldOrder → PayPal capture-auth → RPC capture_paypal_order
  │     → paid/completed, receipt email + owner new-order email (finalizePaidOrder)
  └─ Reject & release  → rejectHeldOrder → PayPal void → RPC release_held_paypal_order
        → voided/cancelled, pieces Available again, relisted, "hold released" email
pg_cron every 15 min → /api/admin/payment-review/sweep
  ├─ reminders to the owner at 24 h and 48 h (email only)
  └─ hold past its end → release as 'expired'
PayPal webhook: PAYMENT.AUTHORIZATION.CREATED (backstop hold) / .VOIDED (release);
  CAPTURE.DENIED on a held order → admin notification only (never marks it failed)
```

## "Bank verified" box and device (2026-12-27)

Words and rules: `lib/bank-check.ts`; box: `components/admin/BankCheckBox.tsx`. Yes = the bank confirmed the buyer (authentication Y) and the loss may shift to the bank. No = not run, did not finish, or only asked. Doesn't apply = PayPal, Venmo, Apple Pay, Google Pay. The device comes from the browser's own description at checkout and is saved in `checkout_context`. Offers share all of it.

## Owner's decisions (2026-12-17)

| Question | Answer |
|---|---|
| Which orders wait for review | **Every** online order (`review_all` on). Auto-capture exists in Settings but is off. |
| Hold length | **72 h**, then auto-release; reminders at 24 h and 48 h. |
| Shop display while held | **Sold**. Back to Available if rejected or expired. |
| eBay / Etsy while held | **Taken down**; relisted automatically on reject / expiry. ⚠️ eBay accounts with sold-handling "withdraw" end the listing and do NOT relist. |
| Largest online order | **$10,000**; above it checkout says to pay by bank wire. |
| Alerts | Email for every hold; **text** too when High risk or over **$2,500**. Reminders email only. |
| Signature | **$500** and up (labels already pre-select a signature on every order). |
| One-click approve from email | **No.** Emails link to the order page only; approve needs a signed-in admin + confirm box. |
| Buyer wording | "usually within one business day" — OK. Never "paid"; never the fraud reasons. |

## Risk score (`scoreRisk`, `lib/payment-review.ts`)

Points add up; **Moderate from 3, High from 6** (Settings). No single weak sign
reaches High (tested). Flagged customer +6 is the one exception by design.

Flagged email/phone/address +6 · billing≠shipping state +3, ZIP +1 · AVS no
match +3, partial/unavailable +1 · CVV no match +4, unavailable +1 · foreign card
+2 · 3DS inconclusive +2, no liability shift +1 · unverified PayPal +1 · foreign
PayPal / billing +2 · PayPal PENDING +2 · processor code ≠ 0000 +1 · foreign IP +2,
IP in another state +1 · bot check failed +3, missing +1 · ≥4 attempts/h +3, ≥2 +1
· ≥2 other orders/24 h +2, 1 +1 · total above review line +1, above double +2.

Billing address: PayPal does not send it back, so the score uses the one saved on the
order (`withSavedBilling`, `features/billing-address.md`). Card country = PayPal's
`bin_details.bin_country_code`. Neither check ran before 2026-12-27 (8).

Bot check: Cloudflare Turnstile `interaction-only` widget on the pay buttons;
server verify needs **`TURNSTILE_SECRET_KEY`** (inert when unset). A failed token
is refused (403 `bot_check_failed`); a missing token only scores.

3-D Secure: card fields send `SCA_ALWAYS` when the setting is on. PayPal /
Venmo / Apple Pay / Google Pay keep PayPal's own checks.

## Database (`supabase/payment-review-2026-12.sql`, additive, idempotent)

- `orders`: `paypal_authorization_id` (unique), `authorization_status`,
  `authorized_amount`, `authorized_at`, `hold_expires_at`, `captured_at`,
  `review_status`, `reviewed_at`, `reviewed_by`, `review_note`, `risk_level`,
  `risk_score`, `risk_signals`, `payment_checks`, `checkout_context`,
  `hold_reminders_sent`. New `payment_status` values: `authorized`, `voided`.
- `order_items.held_quantity`.
- New private tables (service role only): `payment_events` (audit trail),
  `flagged_customers`, `payment_review_settings` (one row).
- RPCs: `hold_paypal_order`, `release_held_paypal_order`; `capture_paypal_order`
  replaced (new held-order branch; old path unchanged).
- Triggers `guard_held_order` / `guard_held_product`: a signed-in admin's browser
  cannot mark a held order paid/cancelled/shipped, change its total or address,
  delete it, or edit a held product's status / quantity.
- pg_cron `nej-payment-review-sweep` every 15 min.
- Card data: only brand + last 4 (from PayPal). No full number, no CVV, ever.

## Files

- `lib/payment-review.ts` (pure rules), `lib/payment-review-server.ts`,
  `lib/payment-review-emails.ts`
- `app/api/paypal/capture-order/route.ts` (rewritten: holds),
  `create-order/route.ts` (AUTHORIZE, SCA, bot check, limits, $10k),
  `pay/[token]/create-order/route.ts`, `cancel-order`, `webhook`
- `app/api/admin/orders/[id]/payment-review/route.ts`,
  `app/api/admin/payment-review/sweep/route.ts`,
  `app/api/admin/payment-security/route.ts`
- `components/admin/PaymentReviewCard.tsx`, `AdminPaymentSecurityPanel.tsx`;
  `OrderDetailPanel.tsx` (card + locks), `OrdersPanel.tsx` (filter + button),
  `lib/order-labels.ts` (label blocked while held)
- Buyer: `components/checkout/PendingReviewNotice.tsx`, `CheckoutClient`,
  `OfferCheckoutClient`, `PayInvoiceClient`, `PayPalCheckoutButton`,
  `paypal-sdk.ts` (intent authorize), `OrderLookupForm`, `pay/[token]/page.tsx`
- `lib/offers-server.ts`: offers stay open on a held piece; Accept refused while held.
- Tests: `src/lib/__tests__/payment-review.test.ts` (new); decline-route,
  capture-response and heard-about tests updated to the hold flow.

## Sandbox test plan (before anything goes live)

Owner steps first (see TASKS 2026-12-17 (1)). Then on dev (port 3007, LIVE DB,
PayPal SANDBOX keys, hidden $1 test product, test orders tagged and deleted after):

1. Card checkout → buyer sees "waiting for our review"; order = Held; piece Sold;
   eBay/Etsy down; owner email.
2. Approve → PayPal sandbox shows captured; order Paid; receipt email.
3. Second order → Reject (+ flag) → sandbox shows voided; piece Available; buyer email.
4. Third order → set `hold_expires_at` in the past → run sweep → released as expired.
5. Reminders: set `authorized_at` 25 h back → sweep → one reminder only.
6. Double-click Approve / two tabs → one capture only.
7. Two buyers race the same piece → second gets `item_taken`, hold voided.
8. Over $10,000 → `over_online_limit` message.
9. SCA_ALWAYS card → 3DS challenge appears (sandbox 3DS test cards); check no 422.
10. Webhook: sandbox webhook delivers AUTHORIZATION.CREATED / VOIDED.
11. Invoice pay link and Make an Offer checkout → held the same way.
12. Old (pre-change) orders: open a paid order, refund works as before.

## Sandbox results (2026-12-17, dev on LIVE DB + PayPal sandbox "Default Application", hidden $1 test piece)

| # | Test | Result |
|---|---|---|
| 1 | Card checkout → held, buyer screen, piece Sold + reserved, buyer email, owner notice | ✅ |
| 2 | Approve & capture → Paid/Completed; PayPal sandbox: CAPTURED $1.06 once | ✅ |
| 3 | Reject + flag → Voided/Cancelled; PayPal VOIDED; piece Available; "hold released" email; email + phone flagged | ✅ |
| 4 | Hold past its end → sweep released it (VOIDED_AT_EXPIRY), piece back, buyer email; wrong cron secret → 401 | ✅ |
| 5 | 24 h reminder → sent once; second sweep sent none | ✅ |
| 6 | Double-click "Yes, capture" (two requests) → one capture only | ✅ |
| 7 | Race: hold on a piece another order holds → `item_conflict`, order failed "never charged" (DB function level) | ✅ |
| 8 | $10,001 order → `over_online_limit`, no order row, no PayPal order (API level; buyer screen not looked at) | ✅ |
| 9 | 3-D Secure "Always" → PayPal ran the bank check, no 422 | ✅ — but the result was NOT saved → FIXED (read-back merge) |
| 10 | Webhook AUTHORIZATION.CREATED / VOIDED | ⏭️ not run — PayPal cannot reach localhost |
| 11 | Invoice pay link / Make an Offer checkout held the same way | ⏭️ not run in a browser (same create-order code path) |
| 12 | Refund from the order page | ⛔ blocked by an OLD problem — see below |
| + | Flagged customer → High (9 pts) + owner alert "(high risk)"; repeat attempts → Moderate | ✅ |

Fixed from the run: 3-D Secure result now read back from the PayPal order (the
/authorize answer omits it); a bare `{ data_only }` counts as "not run"; Delete
Order greyed out while held; email history label "Payment review — Pending /
Cancelled"; "1 point" grammar. Not live-verified: alert TEXT (no Twilio keys on
this PC; the trigger + admin notice were verified).

Cleanup: the 4 test orders (+ items, events, emails, notices), the test piece and
the two test flags were deleted; dry-run listed first.

⚠️ **Old problem found (not caused by this work):** Admin → order → "Refund in
PayPal" answers "unavailable until paypal-checkout-hardening-2026-07.sql is
applied" — `paypal_refund_hardening_ready()` returns false. No refund has ever
gone through that button (`paypal_refunds.request_key` is null on every row);
refunds made on PayPal's site sync fine by webhook. **Cause (owner ran the query 12-17: apply_fn = false):** `paypal-refund-ledger-2026-08-13.sql` replaced `apply_paypal_refund` with a 9-argument version; the check still asked for the 8-argument one. **Fix:** `supabase/paypal-refund-ready-fix-2026-12.sql`. Diagnostic used:
`select to_regclass('public.paypal_refunds') is not null as tbl, exists(select 1 from information_schema.columns where table_schema='public' and table_name='orders' and column_name='refund_amount') as col, to_regprocedure('public.apply_paypal_refund(uuid,text,text,numeric,text,text,text,jsonb)') is not null as apply_fn, to_regprocedure('public.capture_paypal_order(uuid,text,jsonb)') is not null as capture_fn;`

## To reverse

Before deploy: delete the files above / restore the changed ones (the owner's
separate repo holds the last pushed copy). After deploy: set
`payment_review_settings.review_all = false` and `auto_capture_under` high to
capture everything immediately, or restore the old `capture-order` route and
`intent: 'CAPTURE'`. The SQL is additive; old columns and paths are untouched.
