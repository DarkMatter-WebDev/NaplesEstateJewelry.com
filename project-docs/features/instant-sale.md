# Instant Sale (Admin) — In-store sale + Remote sale + Trade-in sale

> Built 2026-10-21 from owner mockups v1 + v2. Was "In-Store Sale" (2026-09-16).
> Rules: `DECISIONS.md` → *"Instant Sale"*. Payment flow detail:
> `features/paypal-checkout.md` → *In-store sales* and *Remote sale invoices*.
> Files: `STRUCTURE.md` → *Instant Sale* row.

## Where

- Admin menu → **Instant Sale** (`/admin/instant-sale`). Three cards — **In-store
  sale**, **Remote sale** and (2026-11-21) **Trade-in sale** — and the list of
  **Open invoices** (unpaid remote sales, expired links included).
- `/admin/in-store-sale` (old bookmarks, the desktop shortcut) forwards to Instant Sale.

## Seeing and editing it later (2026-12-31 (12))

The order page and the open card in Orders show each item's metal, karat, weight and year. ✎ Edit order opens the same form with every box filled in, both halves for a Trade-in. A listed piece's specs are shown, not typed: they come from its listing. A photo added to a listed piece is saved on that order only (2026-12-31 (13)); Remove goes back to the listing's photo.

## In-store sale — the customer is here and pays now

1. **Items.** One card per item: **Listed item** (type the inventory # or part
   of the title, pick it) or **Not listed** (describe it, metal, price; weight
   and purity optional). Every new card starts on **Not listed** (owner,
   2026-10-27, both In-store and Remote). **＋ Add another item** for more (up to 20). **Remove**
   on any card when there is more than one.
2. **Photo (optional), per item.** **Take photo** opens the iPad's / phone's
   camera, or on a computer the same webcam window as Buy Receipts. **Choose
   photo** picks a file. A listed item shows its listing photo until you take
   one; yours replaces it on **this sale's order and receipt only** — the
   listing is not touched.
3. **Customer.** **Previous customer** (2026-12-12) at the top: start typing a
   name or phone, pick from the list, and first / last name, cell and email fill
   where they are empty (see "Previous customer" below). Otherwise first / last
   name and cell as before. **Email** is optional;
   **Email copy** ticks itself as soon as an email is typed (also when a pick
   fills it). Untick it to keep
   the email on the order but send no receipt now (send it later from the order).
4. **Pickup or ship**, **Paid by**, **Note**. Shipping fees go by the
   items' total. **Paid by** is one method (tap the chip) or — 2026-11-16 —
   **＋ Split payment** for two or more: each line is a method + an amount
   (up to 4 lines; the same method may repeat, e.g. two cards on Zettle).
   The **last line fills itself with what is left** (type $500 cash and the
   card line shows the rest) until you type in it. The green bar says when it
   adds up; a red bar says how much is still to assign (or too much) and the
   Record buttons stay off until it matches the total to the cent. Removing
   lines down to one = one method again; **Back to one method** does the same.
   The Total panel lists each payment and says what to collect
   ("Collect $1,302.00 on Zettle and $500.00 in cash before recording").
5. Take the card on Zettle (the total is on the button), then **Record sale** —
   or **Record & print receipt**: it records the sale and opens the print
   dialog with the one-page receipt (date, how it was paid, the items with
   photos). **Print receipt** on the "Sale recorded" screen prints it again.
   Email copy still follows its own box.
6. **Record & send to desktop printer** (2026-10-26) — for a sale recorded on
   the laptop: it records the sale the same way and sends the same one-page
   receipt (one copy) to the **Print Station** on the desktop PC — the window
   that prints buy receipts (`features/buy-receipts.md` → *The print station*).
   The screen then says *Sent. Waiting for the desktop…* → *Printed on the
   desktop.*; after 30 s with nothing picking it up: *The desktop has not
   picked this up. Is the Print Station window open on the printer PC?* The
   "Sale recorded" screen also has **Send to desktop printer** — each press
   prints one more copy. If the send fails, the sale is still recorded and the
   red line says why (press Send to desktop printer to try again).

### The desktop printer for sales — how it works (2026-10-26)

- One row in `sale_print_requests` per send: the order and its one-page paper,
  built by the site at that moment (`lib/sale-print-requests.ts`,
  `lib/sale-print-requests-server.ts`, routes `api/admin/in-store-sales`
  (`sendToStation: true`) and `api/admin/in-store-sales/[id]/print-request`).
- The Print Station checks that table in the same 3-second loop as buy
  receipts, straight from Supabase (no site calls while idle), claims a row
  (compare-and-set, 90 s take-over like buy receipts), prints it through the
  same hidden frame as **Record & print receipt**, then sets `printed_at`. Buy
  receipts go first; one job per check. Its page lists **Sale receipts today**
  with **Print again** (a local reprint; it changes nothing).
- ⛔ SQL first: `supabase/sale-print-requests-2026-10.sql`. Until it runs, only
  the two send buttons fail ("…needs supabase/sale-print-requests-2026-10.sql
  run in Supabase first"); the station skips the missing table and keeps
  printing buy receipts.
- After a deploy, **reload the Print Station window** once (it is a page left
  open all day; it does not load new code by itself).
- A queued receipt is a snapshot: if the order is edited before it prints, the
  station prints what was sent. Rows are tiny and kept (a deleted order takes
  its rows with it).

## Remote sale — email an invoice

> 2026-12-30: the same pay link can go on a failed **website order** ("Send payment link", order page and Orders list).
> Its token starts with `web-`; it is not listed here and its order is never a Remote sale. See CHANGELOG 2026-12-30 (3).

1. **Items** — the same item cards and photos as in store.
2. **Customer** — name and **email** (the invoice goes there). Cell optional:
   the customer types it when paying.
3. **Pickup or ship.** On **Ship** the address is optional — left blank, the
   customer types it on the payment page. Until an address is in, the invoice
   shows the total **with** Florida tax; an out-of-state address takes it off.
   Shipping charge chips: Insured · Express · No charge · Custom · **Customer
   sends label** (2026-12-11: $0, the customer emails a prepaid label to
   info@naplesestatejewelry.com; the invoice, the pay page and Admin → Orders
   say so — "Shipping: Customer sends the label"). The same chip is on the
   In-store form.
4. **How they can pay** (tick any):
   - **Pay online link** — PayPal or any debit / credit card through the site.
   - **Zelle** to **(239) 404-8505** (owner, 2026-12-30; before that the owner's
     own number). One line: `ZELLE_PAY_TO` in `next-app/src/lib/remote-sale.ts`;
     two tests pin it.
   - **Check** payable to **Naples Estate Jewelry**, mailed to the showroom
     address or brought in.
   - **Call to pay by card** — (239) 404-8505.
   - **Wire transfer** (2026-12-11) — tick it and the bank lines from **Admin →
     Admin Settings → Wire transfer details** prefill a box you can edit for this
     one invoice (blank = refused: type them, or save them once in Settings). The
     invoice prints them with the **Amount** and the **order number as the
     Reference**, and asks the customer to email info@naplesestatejewelry.com
     once sent. Wire alone (no Pay online) = no Pay button; the email carries a
     quiet "View this invoice online" link to the same page (wire block, no form).
   - **Link good for** 1 hour · 24 hours · 48 hours · 3 days · 7 days · Custom hours (whole hours 1–720; default 7 days — 2026-11-29, was 3 / 7 / 14 days). **Message** (optional,
     ≤ 300 characters) is printed in the email, which then ends with Chris's signature block (`lib/email-signature.ts`, 2026-11-26).
5. **Email invoice.** It becomes an **unpaid order** in Orders at once, and its
   card appears under Open invoices.

### Save draft — finish later, on any device

- **Save draft** (beside Email invoice) keeps the form as typed — items, photos,
  customer, pickup/ship, the ways to pay, the message. **No order is made** and
  nothing is sent; Orders does not show it.
- Instant Sale lists it under **Drafts** with **Continue** (opens the form as you
  left it, on any device) and **Delete**.
- **Email invoice** from a draft sends it and removes the draft.
- A listed piece that sold since the draft was saved comes back unpicked, with
  a note — pick another or remove it.

### After sending — the invoice card

- **Copy pay link** — paste it into a text if the customer cannot find the email.
- **Resend email** — sends it again and gives the link a fresh period (the link
  itself stays the same).
- **Change deadline / Reopen link** (2026-11-29) — the link now works for the
  hours you pick (1–720) from now, reopening an expired one; tick "Email … the
  invoice again" to send the new time (same link).
- **Mark paid by wire** (2026-12-11; the gold button on a wire invoice) — the
  wire is in your account: enter **Date received** (today by default, never a
  future day) and an optional **Bank reference / memo**, then "Mark paid · $X ·
  Wire transfer". Recorded exactly like Record payment (items sold, listings
  end) and the customer gets the PAID receipt: "Paid in full by wire transfer on
  Dec 11, 2026 · ref FH-2291". The order reads *Payment method: Invoice · Wire
  transfer* and *Reference: Invoice · Wire transfer · received Dec 11, 2026 ·
  FH-2291*. **Wire transfer** is also a Record payment chip on the Remote card
  (not in store), so an invoice sent without the tick can still be recorded as
  a wire, or as part of a split.
- **Record payment** — for Zelle, a check, cash… Pick how it was paid and
  record it: items sold, listings end, the customer gets the receipt. The order
  then reads "Invoice · Zelle". **＋ Split payment** (2026-11-16) works as on
  the In-store form (e.g. $1,000 check + the rest by Zelle); the button reads
  "Record $1,802.00 · Split" and the order "Invoice · Split".

### Split payment — where it shows (2026-11-16)

- **Paper receipt** and **emailed receipt:** one "Paid by" line per payment
  ("In store · Cash $500.00", "In store · Card · Zettle $1,302.00"); the email
  says "Paid in full by Cash $500.00 and Card · Zettle $1,302.00 on …".
- **Admin → Orders → the order:** *Payment method: In store · Split* and
  *Reference: In store · Cash $500.00 + Card · Zettle $1,302.00*.
- Saved as `payment_method in_store_split` / `remote_split`, the parts in
  `payment_response.payments` — no new column, no SQL. Online checkout is never
  split (`DECISIONS.md` 2026-11-16 split-payment entry).
- **Cancel invoice** — the link stops working and the unpaid order is cancelled.
  Nothing is emailed.
- Paid **online**, the invoice closes by itself: the customer gets the normal
  receipt, you get the new-order email, and the card leaves the list.

### Things to know

- **Nothing is held.** A listed item on an invoice stays for sale on the site,
  eBay and Etsy until someone pays (the counter-offer rule). If it sells first,
  the payment page says so and takes no money.
- A remote **pickup** stays "Fulfillment: Pending" until you mark it picked up.
- The payment page (`/pay/<link>`) is private: never indexed, no referrer.

## Receipt language — English | Español (2026-11-21)

In-store sale and Remote sale have **Receipt language: English | Español** under
the customer's boxes (starts on English). Español = the receipt you print, the
emails the customer gets (receipt / invoice and its Pay page, later updates,
tracking, pickup) in Spanish; your copy of the order stays English. On a
**Trade-in sale** the buy receipt's switch, labelled **Both receipts**, sets both.
Change it later on the order page (Customer card → Language). Rules:
`DECISIONS.md` → *"Spanish receipts"*.

## Trade-in sale — gold traded toward a purchase (2026-11-21)

Owner option C, mockup 1 → *"Yes, build it"*. Rules: `DECISIONS.md` → *"Trade-in sale"*.
Record: `CHANGELOG.md` 2026-11-21 (5). No SQL.

**Where:** Instant Sale → third card **Trade-in sale** (`/admin/instant-sale/trade`),
or **Trade-in sale →** at the end of the Buy Receipts tabs.

**At the counter:**

1. **Left — the buy receipt**, exactly as on Buy Receipts: seller boxes, ID
   photo + Fill from ID, thumbprint, the gold and
   what you pay for it. **Paid by** starts with a locked line, *Trade-in credit
   toward this sale* — it fills in from the right side.
2. **Right — what they buy** (starts on *Listed item*). A listing that shows a
   trade-in price ("pay as little as ___") fills that price; type over it if
   needed. The customer's name / phone / email come from the receipt — the
   **phone is required** for the sale.
3. **The difference** works itself out (6% tax on the full price, as on every pickup):
   - gold worth less → **Customer pays $X** → collect it (Zettle, cash, split…, as In-store);
   - gold worth more → **You pay <name> $X** → choose how under the receipt's
     Paid by (cash, check #, Zelle… — split with +);
   - equal → *Even trade*.
4. **Email copy** on the receipt emails BOTH receipts. **Save trade** ·
   **Save & print both** (buy receipt print set first, then the sale's
   one-page receipt) · **Save & send both to desktop printer**.

**"Tax only the difference" (2026-12-31; was a box on each item, 2026-12-20):**
one switch above the tax line, on this screen only, for every item except
bullion. On: no tax on the part the gold covers, 6% on the rest ("Tax is on
$860.00: $1,460.00 less $600.00 in gold."). Starts off on every new sale; ✎ Edit
order reopens it as saved. Rules: `DECISIONS.md` 2026-12-20.

**What each paper says:** buy receipt — *Trade-in credit toward purchase
NEJ-…* (+ the payout line); sale receipt — *In store · Trade-in credit ·
BUY-00142 $900.00*, *Card · Zettle $1,750.00*, and *Your trade-in: … (receipt
BUY-00142, $900.00).* The order page shows **Trade-in: $900 of gold on BUY-00142 ›**.

**Mistakes:** since 2026-12-11 a trade is **edited as a whole** — Orders → the
sale → ✎ Edit order, or **Edit** on the buy receipt, reopens both halves on this
screen and one save changes both in place (see "Reopen a saved sale" below). A
trade receipt still cannot be edited or deleted on its own. To undo a trade,
void the receipt (its dialog offers an unticked *Also move sale NEJ-… to the
Recycle Bin*), or move the order to the Recycle Bin (its confirm offers an
unticked *Also void BUY-…*), then record the trade again. Moving the sale to the
Recycle Bin keeps the item sold — use *Move to Recycle Bin and return to
inventory* on the order when the piece is back in the case.

**Good to know:** pickup only (ship it? do two receipts); no drafts; no
store-credit balance — leftover value is paid out the same day. (Customer input
mode, which this screen also had, was removed on 2026-11-25.) Code: `lib/trade-in-sale.ts`,
`app/api/admin/trade-in-sales/route.ts`, `components/admin/instant-sale/TradeInSaleForm.tsx`
(+ `BuyReceiptForm`'s `trade` prop).

## Reopen a saved sale — ✎ Edit order (2026-12-11)

- **Where:** Admin → Orders → the order → **✎ Edit order**. On a sale made on one of these three forms it opens that form at `/admin/instant-sale/<in-store | remote | trade>?edit=<orderId>` — every box as it was saved, under a gold banner "Editing · NEJ-… · Recorded <date> by <who> · <Paid by> · paid". Open invoices cards have the same **✎ Edit**. A web-checkout order keeps the small Edit order window. (Code: `src/lib/sale-edit.ts`, `src/lib/sale-edit-server.ts`, `components/admin/instant-sale/SaleEditParts.tsx`, `sale-edit-form.ts`; each form's `edit` prop.)
- **What you can change:** anything the form had — items (a listed piece removed goes back on sale, one added is marked sold; an unlisted item's name, metal, weight, purity, price, photo), customer, pickup / ship + address, discount, note, receipt language, **Paid by** (In-store: §4; Remote: the new **5. Paid by**), and on a Remote invoice the ways to pay, wire instructions, link length and message (only while the link is still open). The Total panel lists **What will change** (before struck → after) and the gold button reads **Save changes · $x** (In-store also *Save & print receipt*; Remote also *Save & resend invoice* while unpaid and open).
- **What a save does:** writes the SAME order — same NEJ- number — through the Edit order engine: the order page, receipts and Change history ("Edit order", every before → after) show the new values; the internal note's automatic part is rewritten to match and your own note stays as you leave it. **Nothing is emailed unless you tick "Email the customer the updated receipt."** One exception: **a Paid by on an invoice that was not paid yet RECORDS the payment** (same as Record payment: order paid, listed pieces sold, paid receipt emailed, pay link closed) — the button then reads *Save & record payment*. The chip "Not paid yet · as saved" leaves the invoice unpaid. On a PayPal-paid order a different Paid by only changes our record (the warning says so).
- **Trade-in:** ✎ Edit order (or **Edit** on the buy receipt) opens BOTH halves on the Trade-in screen — the buy receipt as saved on the left (pictures already stored), the sale on the right; one save changes both in place (same BUY- and NEJ- numbers), the credit follows the receipt's new total. "Email copy" ticked = both updated receipts go out. (`PUT /api/admin/trade-in-sales/<orderId>`.)
- **Wire transfer (2026-12-11):** a Paid by choice on every form and in Edit order — pick it, enter the day the wire landed (required) and the bank's reference (optional); the receipt prints "Wire transfer · received <date>".
- **Cannot:** edit a sale in the Recycle Bin (restore it first) or a voided buy receipt (record the trade again).

## Discount (2026-12-11)

- **Where:** the Total panel of all three forms (In-store "Total", Remote "Invoice total", Trade-in "3. The difference"), right under the items line: "Discount · comes off the items, before tax", a **$ | %** switch and a box. Empty = no discount (nothing extra on the receipt). Component `src/components/admin/instant-sale/SaleDiscountRow.tsx`; rules `src/lib/in-store-sale.ts` → `resolveSaleDiscount`, `inStoreTotals({ discount })`, `saleDiscountNote`.
- **What it does:** the dollars (a percent is figured to the cent on the server, once) come off the ITEMS before the 6%; shipping is never discounted; the box cannot exceed the items total. With a bullion line on the sale the discount comes off the taxed items first, so the bullion stays fully tax-free (✎ Edit order's rule). The sub-line under the box says it: "Off the items · **−$60.00** · tax on $1,800.00" (or "10% of $1,860.00 …" / "Off the taxed items first …"); the tax line reads "FL sales tax · 6% on $1,800.00". A word in the box → the red line "Enter the discount as dollars (e.g. 60) or a percent up to 100 (e.g. 10)." and the sale cannot be sent until it is fixed; too much → "The discount cannot be more than the items total."
- **On the record:** `orders.discount` (the same box Orders → ✎ Edit order shows as "Order discount", so an edit later starts from it); the internal note gains "Discount $60.00" or "Discount 10% ($186.00)"; the paper receipt, the receipt / invoice email, the customer's order page and the pay page print their existing "Discount −$x" line. A split payment must add up to the discounted total. In-store: the "Sale recorded" panel shows a Discount line.
- **Remote sale:** the invoice email and `/pay/<token>` show the discount; the pay page keeps the same dollars at any address (tax still comes off out of state) and sends it to PayPal as the breakdown `discount`. "Save draft" keeps the box as typed; a draft from before 2026-12-11 reopens with it empty. The "Out of Florida: $x" hint is items − discount + shipping.
- **Trade-in sale:** the discount shrinks the sale total, so "Customer pays" drops (or "You pay <name>" grows) — the trade-in credit itself is unchanged.
- **Not a discount code:** web checkout's codes (Admin → Discount Codes) are separate and untouched; a manual sale never records a `discount_code`.

## Previous customer (2026-12-12)

> 🟡 BUILT + STAGED 2026-12-12 (3), not pushed; no SQL. Rules: `DECISIONS.md` → *A "previous customer" is the receipts and orders we already keep*.

At the top of **2. Customer** on the In-store and Remote forms (not on a reopened sale — the order already has its customer). Type two or more letters of a first or last name, or a few digits of a phone; the list shows everyone who sold to us or bought from us (web orders included), newest first, with "tax certificate on file" when they have one. Pick → **first name, last name, cell and email** fill where they are **empty** (gold-tinted; typed boxes stay; Clear undoes only the fill; typing in a filled box makes it yours). The line then reads "Maria Teresa Lopez · from BUY-00142 and NEJ-20261112-Q4R7T · Clear".

**Tax certificate:** when the person has a usable Florida certificate on file (approved, saved for reuse, not expired; matched by their email, else phone), **Tax-exempt sale** ticks itself with that certificate picked and a green line: "✓ On file for this customer — applied. Untick Tax-exempt if this sale is taxable." A certificate you picked by hand is never replaced by a pick; a no-copy certificate still asks for this sale's FL authorization number as always. Same list and route as buy receipts (`features/buy-receipts.md` → "Previous customer"); the sale half is `components/admin/instant-sale/sale-customer-pick.ts`.

## Tax-exempt sale (2026-10-27)

Both forms have a **Tax-exempt sale (Florida certificate)** box in *2. Customer*:
a certificate on file, or Take photo / Choose photo or PDF (the AI fills the
details), or "Customer showed me the physical certificate" (no photo needed).
Tax comes off the whole sale; the certificate is noted on the order, the
receipt and **Admin → Tax Exempt**. A Remote sale draft does not keep the box.
Full runbook: `features/tax-exempt.md` (⛔ needs `supabase/tax-exempt-2026-10.sql`).

## Wire transfer details — Admin → Admin Settings (2026-12-11)

- **Where:** Admin → Admin Settings → **Wire transfer details** — Bank name,
  Account name, Routing number (ABA, 9 digits; the check digit is verified),
  Account number (4–17 digits), Bank address (optional), Note on the invoice
  (optional) → **Save wire details**. "As it prints" shows the lines exactly as
  the Remote sale form will prefill them; Amount and Reference are added per
  invoice.
- **Storage:** `shop_settings.wire_instructions` (jsonb). ⛔ The repo and the
  docs never hold the numbers; a unit test greps the wire files for any 9-digit
  run. Change the bank → change it here once; invoices already sent keep the
  lines they printed.
- **Before the SQL:** Save says "Run supabase/remote-sales-wire-2026-12.sql in
  the Supabase SQL Editor first."

## Setup — ⛔ one SQL file before the first Remote sale

Run **`supabase/remote-sales-2026-10.sql`** in the Supabase SQL Editor (safe to
re-run). Then **`supabase/remote-sales-wire-2026-12.sql`** (2026-12-11, ✅ run by the owner 2026-12-11; safe to
re-run) for Wire transfer, Customer sends label and the Settings panel —
until it runs those three are refused with a message naming the file and
everything else works as before. Section 1 = invoices, section 2 = drafts (added the same day — if you
ran the file before drafts existed, run it once more). Without it only "Email
invoice" / "Save draft" fail and the Open invoices / Drafts lists stay empty;
the In-store sale and the rest of the site work as before. No new environment variables (the pay page
uses the existing PayPal and Resend settings).

## Bullion — no sales tax (2026-11-24)

- **What:** a box on every item card (In-store, Remote, Trade-in). Ticked → that item is left out of the 6% FL tax; a shipment taxes only the non-bullion share of shipping. Listed Coin/Bullion pieces start ticked. Unlisted bullion must be Gold / Silver / Platinum.
- **Law:** DOR TIP 25A01-03 (bullion, any price, from 2025-08-01); TIP 26A01-08 (99.5% gold / 99.9% silver coins, rounds, bars, from 2026-07-01). Jewelry, sterling, collectibles = taxed.
- **Data:** `order_items.tax_free_bullion` (`supabase/order-items-bullion-2026-11.sql`), set by `markBullionLines` after `create_paypal_order`; the internal note also names the lines. Readers: `lib/bullion-sale-server.ts` (tolerant).
- **Receipts:** paper, email, order page, invoice print, the Remote pay page: "Bullion — not taxed" on the line, "FL sales tax · 6% on $X", and "Gold, silver and platinum bullion is exempt from Florida sales tax (s. 212.08(7)(ww), F.S.)."
- **Before the SQL:** a sale with a ticked item is refused ("needs a one-time database update first …"); untick to record it taxed.
