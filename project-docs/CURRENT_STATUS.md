# Current Status

> Short snapshot for session startup. Last reconciled **2026-12-20 (7)**.
> Open work: `TASKS.md`. History: `CHANGELOG.md`. Rules: `DECISIONS.md`.
> The old long version is [`archive/CURRENT_STATUS-to-2026-12-20.md`](archive/CURRENT_STATUS-to-2026-12-20.md).
> Replace the "Start Here" block each session; do not stack them.

## Start Here

- **Staged, not pushed:** "Trade-in — no sales tax" box on the Trade-in sale (`CHANGELOG.md` 2026-12-20 (3)), self-updating prices that roll into place ((5)), checkout / Make an Offer refusing silver when its price is missing ((6)), and the last known metal price as the backup when the feed is down ((7)). The owner is holding the push to add other updates first, so everything goes live as one push. All SQL is run; no env vars.
- **Waiting on the owner:** the accountant's answer on gold sent to melt, before the box is used (`TASKS.md` 2026-12-20 (3)).
- **Next dated check-ups:** Dec 22 (first payment-review order), Dec 26 (Buy Receipts printing and phone; text-a-photo band). Full list at the top of `TASKS.md`.
- **Docs were trimmed on 2026-12-20:** old entries are in `archive/`, word for word.

## Live now

- **Online payments:** every one is held until the owner approves it on the order page (live since 2026-12-17). `.env.local` is on LIVE PayPal and the dev site uses the LIVE database, so a test save on dev is a real record. `features/payment-review.md`.
- **Instant Sale:** In-store, Remote and Trade-in sales, with discount, wire, bullion box and ✎ Edit order. `features/instant-sale.md`.
- **Buy Receipts:** paged Log with every receipt reachable, "Previous customer" picker, FinderPawn copy, print station, thumbprint. `features/buy-receipts.md`.
- **Orders:** USPS + UPS labels and delivery emails. `features/order-labels.md`, `features/delivery-tracking.md`.
- **Marketplaces:** eBay, Etsy and Meta shop. `features/ebay-sync.md`, `features/etsy-sync.md`.
- **Google Ads (set 2026-12-19):** Sellers $75 + Coins $15 + Lee $12 = $102/day; Competitors paused.

## How it ships

- The owner pushes. Claude syncs the staging folder after every change and says so.
- All scheduled jobs run from Supabase pg_cron. Netlify holds the real environment variables.
- System design: `ARCHITECTURE.md`. Repo map: `STRUCTURE.md`. Pre-publish checks: `INTEGRITY.md`.
