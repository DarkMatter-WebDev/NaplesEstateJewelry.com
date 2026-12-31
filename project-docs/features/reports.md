# Admin → Reports

Started 2026-12-31 from the owner's mockup 1. Tabs: Taxes due, Year-end, Sales, Buying, Refinery and dealers, Stock and profit. SQL: `supabase/reports-2026-12.sql` and `supabase/reports-year-end-2026-12.sql` (run), `supabase/report-notices-2026-12.sql`.

## Taxes due

- Address: `/admin/reports?period=…`. A period is `2026-12`, `2026-Q4`, `2026`, `2026-10,2026-12` or `2026-10-05_2026-11-09` (`lib/report-periods.ts`). Naples days, first and last included.
- Opens on the oldest finished return not marked filed, else the one still running.
- Sums: `lib/sales-tax-report.ts` (pure, tested). Reading: `lib/sales-tax-report-server.ts`. It stops with an error rather than show a total with sales missing.

## Rules

| What | Rule |
|---|---|
| Which sales | Orders ever paid, including ones refunded later. Recycle Bin is left out and flagged. eBay and Etsy are left out: they send that tax themselves |
| Which day | Wire received day, else `paid_at`, else the order day (flagged) |
| Gross | Merchandise after discount, plus shipping, without tax |
| Taxable | On a sale with tax: gross minus bullion minus trade-in with no tax. On a sale with no tax: 0 |
| Why no tax | Certificate, shipped out of Florida, bullion, trade-in, else "no reason saved" (flagged) |
| Refund | Counts on the day the money went back, with the sale's own share of tax. No date = not taken off, flagged |
| Allowance | 2.5% of the first $1,200, only on a return that is on time |
| Due | The 20th after the period, moved off weekends and holidays. Online payment by 5 PM the business day before |

⛔ The page never changes an order or what checkout charges. ⛔ No customer names on the page or in the download.

## How often Florida wants a return

Quarterly, form DR-15, first return October to December 2026 (from the owner's Taxes Log in Google Drive, checked there with the state 2026-11-18). It is `FILING_SCHEDULE` in `lib/sales-tax-report.ts`. If Florida writes to change it, add a line, such as `{ from: '2027-04', months: 1 }` for monthly.

## Notifications

Built 2026-12-31 (11), on Taxes due, in place of "Needs a look before you file". SQL: `supabase/report-notices-2026-12.sql`; before it is run the messages show without buttons.

- Checks: `taxChecks` in `lib/sales-tax-report.ts`. `lib/report-notices.ts` makes one row per order.
- Clear saves a key in `report_notices_cleared`; Put back deletes it. Key = check + order id + the order's amounts, so it stays cleared for any dates and returns when an amount changes. ⛔ Renaming a check's id brings all its cleared ones back.
- Reminders about a period use the period in the key.
- Mark Paid on the order page fills `paid_at` when it is empty, so orders marked by hand are no longer flagged. Older ones stay flagged until cleared.

## Mark as filed

Shown once the period is over and the SQL is run. Saves one row in `sales_tax_returns`: date, amount, confirmation number and a copy of the figures. If the sales change later, the page says so. It sends nothing to Florida.

## Refund dates

A trigger on `orders` writes each change of the refunded amount to `order_refunds`, for PayPal and hand-marked refunds. A failure there never stops the refund. Before the SQL, only PayPal refunds have dates.

## Year-end, Sales, Buying, Stock and profit

Address: `?tab=year-end|sales|buying|stock&period=…`. Sums: `lib/business-report.ts` and `lib/year-end.ts` (pure, tested). Reading: `lib/business-report-server.ts`.

| What | Rule |
|---|---|
| Sales | The same sales as Taxes due, without tax, plus eBay and Etsy at the item price |
| Money given back | Refunds without their tax, and disputes PayPal decided for the customer. No date = the day of the sale. Shown beside the sales, taken off only in Year-end |
| How they paid | A split sale is shared out by what each payment was |
| What sold | Type read from the item's name; bullion from its tick box |
| Buying | Buy receipts that are recorded. Drafts and voids are out, trade-in credit is in (same as the Log) |
| Profit | Only pieces with "My cost". Fully returned sales are out. eBay and Etsy are out |
| Stock on Dec 31 | What was typed, else the saved list once every piece on it has a cost |
| Stock on Jan 1 | What was typed, else last year's Dec 31 |
| Cost of goods sold | Jan 1 stock + buy receipts + bought another way − Dec 31 stock |
| Left before other expenses | Needs both stock values, and either sales in the Refinery and dealers log or "Other sales not on this site" (0 if none) |
| 1099-K check | Full amounts with tax, before refunds |
| Cash over $10,000 | One customer (email, else phone, else name) within 12 months, Form 8300 |

- "My cost" boxes save `products.cost_basis` only, one piece at a time. A cost is changed in Edit item.
- `year_end_numbers` keeps the typed numbers. A blank box is "not typed", never 0.
- `stock_lists` is filled by the database job `nej-year-end-stock-list` at 11:30 PM Naples time every Dec 31: pieces for sale or being paid for. Running the SQL file on Dec 31 saves it at once. It lists website pieces only, not scrap or bullion bought to melt.

## Refinery and dealers

`?tab=outside`. Rules: `lib/outside-sales.ts`. Table `outside_sales`: company, date, amount, optional `sheet_path`. Counts by its date in Year-end, and in Taxes due as gross and exempt (never tax). Not in the Sales tab. ⛔ A sale already in Orders must not be added here: it would count twice.

- The browser uploads the sheet straight to the private bucket `sale-sheets` (WebP, JPEG or PDF, 10 MB), because a scanned PDF can be over Netlify's request limit. It opens through a five-minute link, admins only.
- `payments` (`[{ method, reference, amount }]`, as on a buy receipt): cash, check or wire, 1 to 4, adding up to the sale to the cent. `reference` = the check number, optional. Empty on sales saved before 12-31 (6). SQL: `supabase/outside-sales-payments-2026-12.sql`.
- Company is a dropdown made from the saved sales (`savedCompanies`): most used first and chosen, "+ New company" last. No list to keep up: a name on no sale is gone from it. ⛔ Capitals or spaces must not make a second company (`sameCompany`).
- The form makes the sale's id, so sending it twice saves it once. Replacing a sheet or deleting a sale removes the old file.
- Storage GC only reads `product-images`, so it never touches these files.

## Not settled (accountant)

- County tax on Florida deliveries: checkout charges 6% only. The page lists these orders, not in the total.
- Whether out-of-state shipments belong in the DR-15 Exempt column, as the page does.
- Melt gold as a trade-in, and the bullion share of shipping (`TASKS.md`).
