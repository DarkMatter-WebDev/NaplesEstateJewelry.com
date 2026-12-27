# Billing address on every order

Built 2026-12-27 (8) from the owner's billing mockup 1. Rules: `next-app/src/lib/order-billing.ts`
(what is saved and shown) and `lib/card-billing.ts` (what the card form asks and sends).

## Where it is kept

`orders.billing_address` (jsonb, already existed): the address sent to PayPal plus `source`.

| `source` | Meaning | Admin shows |
|----------|---------|-------------|
| `same_as_shipping` | Buyer left the box ticked; a full copy is saved | the address |
| `typed` | Typed under the card form | the address |
| `apple_pay` / `google_pay` | Shared by the wallet | the address |
| `not_provided` + `method` | PayPal / Venmo, a wallet that shared none, in-store, unpaid invoice, manual order | "Not provided" + why |
| `edited` | Changed with Edit order | the address |
| NULL | Order from before 2026-12-27 (8), or a checkout page left open from before it | "Not recorded" |

⛔ Never copy shipping unless the buyer ticked the box (not offered on gifts or pickup).
⛔ Never fill in old orders. ⛔ Never save a card number or security code.

## Paths

- Checkout and Buy links: `api/paypal/create-order` (new order and the re-used pending order).
- Invoice pay links: `api/pay/[token]/create-order`.
- Make an Offer: waits in `product_offers.billing_address` (`supabase/offer-billing-address-2026-12.sql`),
  copied to the order on Accept. Before the SQL runs, offers still work; the order says "Not recorded".
  Accept also saves AVS / CVV (`payment_checks`) from the PayPal order.
- Local pickup by card asks for the full address (ZIP only before).

## Admin order page

`components/admin/OrderAddresses.tsx`: shipping, billing and card check side by side. The warning compares
street, unit, city, state, ZIP and country ("St" = "Street"). Gifts get a calm note. Pickup orders have
nothing to compare.

Also shows, in places that were already there: the printed order invoice and the signed-in
customer's own order window. Guest order lookup never shows it.
