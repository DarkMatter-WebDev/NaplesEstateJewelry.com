# PayPal disputes

Built 2026-12-27 (9), owner's yes on dispute mockup 1 plus extra locks. SQL: `supabase/paypal-disputes-2026-12.sql`.

## What happens

1. PayPal sends `CUSTOMER.DISPUTE.*` to the webhook. `recordDisputeEvent` (`lib/paypal-disputes-server.ts`) saves it through `record_paypal_dispute` in `paypal_disputes`, one row per case. A new case adds one note, "PayPal dispute opened Dec 29, 2026."
2. The owner gets a text and the shop an email when the case opens, needs an answer, is decided for the customer, or closes. Other updates are silent. Each alert is claimed once (`alerts` column). If neither the text nor the email goes out, the claim is given back and the webhook answers 500, so PayPal sends it again.
3. Admin → order shows the box (`OrderDisputes.tsx`); Orders shows the red "Dispute" tag. All words and colours are in `lib/paypal-disputes.ts`.

## Locks

| Action | While open | Won | Lost or unclear | Enforced by |
|---|---|---|---|---|
| Refund, full or partial | locked | free | locked | refund route: asks PayPal live (`refundBlockedByDispute`) |
| Cancel, Delete, Delete Forever | locked | free | free | database trigger `guard_disputed_order` |
| Restore to inventory | locked | free | free | order page, asked again at the click |

- Decided for the customer but not closed yet counts as open: everything stays locked.
- ⛔ PayPal cannot be asked = refund refused (503), nothing sent.
- Refunds PayPal makes itself, shipping and notes still save.
- Won: `RESOLVED_SELLER_FAVOUR`, `CANCELED_BY_BUYER`, `DENIED`. Lost: `RESOLVED_BUYER_FAVOUR`, `ACCEPTED`. Everything else says "check the result in PayPal" (`RESOLVED_WITH_PAYOUT` pays "the merchant or customer").

## Decided before closed (2026-12-28)

PayPal can decide and take the money while `status` still says `UNDER_REVIEW`. `normalizePayPalDispute` then saves our own outcome code `DECIDED_FOR_CUSTOMER`, only when the newest `adjudications` entry is `RECOVER_FROM_SELLER` and `DISPUTE_SETTLEMENT` money left the shop and was not given back. If PayPal asks the shop a question after that, the question shows first. PayPal's own result replaces the code when the case closes. A case saved before this is corrected by `supabase/paypal-dispute-decided-2026-12.sql`.

## On Orders (2026-12-28)

Money PayPal gave back (`returnedByDisputes`: decided for the customer, or closed as lost) makes the order read "Disputed & refunded" and leaves Total sales. The order's own `payment_status` stays "paid".

## Good to know

- An update that arrives late joins the history but does not change the state.
- "Alert sent to you" shows only when one really went out. Cases copied in by the SQL never had one.
- PayPal's own transaction page: "Direct Payment" sales (a card typed on the site) are never covered by seller protection, whatever the item or proof of delivery (seen 2026-12-28).
- `DISPUTE_SETTLEMENT_FEE` is the original sale fee PayPal keeps, not a new charge.
- No buyer details are stored in `paypal_disputes`.
- A refund wrongly refused: look at the case in PayPal first; the site asks PayPal each time.
