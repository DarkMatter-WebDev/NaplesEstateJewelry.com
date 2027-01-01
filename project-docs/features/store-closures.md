# Closures & special hours

Built 2026-12-31 (17). Admin → Settings → Store Hours → Closures & special hours.

## Setup

1. Run `supabase/store-closures-2026-12.sql` (safe to re-run): tables `store_closures` and `store_closures_state`, hourly job `nej-store-closures`, first entry January 1, 2027.
2. Push. No env vars. Before the SQL, the site works as before and the admin box asks for the file.

## Rules

- All dates are Naples dates. Same first and last day = one day.
- Closed beats special hours on a shared day; then the last saved wins.
- The notice starts "days before" (default 7, 0 to 90) and ends after the last day, or at once with Reopen now / End now.
- The reopening day is the next day that is open by the weekly hours and every other entry.
- Hours list: each line follows that weekday's next date, today to six days ahead: "Closed", or the short hours, with the label after the day ("Friday (New Year's Day)"). It goes back by itself. When today is the entry: gold stripe and "Closed today" instead of the TODAY tag (homepage, contact).
- Blank label = "Temporarily closed" / "Cerrado temporalmente". A blank Spanish label is translated on Save; if that fails, the entry still saves.
- Special hours on a normally closed day open the store that day (the form says so).
- Shipping paused: "Orders ship starting ..." from the last open day before the closure to its end.

## Where it shows

| Place | File |
|---|---|
| Hours on homepage, footer, contact | `ShowroomHours.tsx` |
| /card, /kittcard, /magnet, /free-evaluation | `CardTodayHours.tsx`, `CardLanding.tsx`, `MagnetLanding.tsx`, `free-evaluation/page.tsx` |
| Checkout and offers: pickup and shipping | `CheckoutClient.tsx`, `OfferCheckoutClient.tsx` |
| Item page, shipping page | `product-page.tsx`, `ProductTrustSections.tsx`, `shipping/page.tsx` |
| Appointment calendar | `lib/appointment-request.ts`, `AppointmentRequestField.tsx` |
| Emails: inquiry reply, pickup orders | `lib/inquiry-confirmation.ts`, `lib/order-invoice-email.ts` |
| Order page in admin, tax certificate answer times | `OrderDetailPanel.tsx`, `lib/tax-exempt-server.ts` |
| Google data | `app/[locale]/layout.tsx` (`specialOpeningHoursSpecification`) |

Not changed: printed receipts and pickup sheets, phone hours, text replies.

## How it stays current

Pages are saved copies. They carry the entries inside their notice days, and the browser picks the words for today's Naples date. The hourly job compares what should show with `store_closures_state.published` and refreshes the pages only when they differ. Saving in admin refreshes at once.

## By hand

Google Business Profile special hours; for 3 days or more, eBay and Etsy handling time or time away; the homepage banner.

## Spanish buttons

`SpanishTranslateButtons.tsx` → `/api/admin/translate-short` → `lib/ai-translate.ts`. Limits: closure label 40 characters, banner 53 in all (48 is the warning). Too long = one more try, then it says so.

## Testing

Tests: `store-closures.test.ts`, `store-closures-wiring.test.ts`. ⛔ The dev server writes to the LIVE tables: never save a test entry there.
