# Current Status

> Present-state snapshot for session startup. Historical implementation detail
> lives in `CHANGELOG.md`; open work lives in `TASKS.md`; durable rationale lives
> in `DECISIONS.md`. Last reconciled: **2026-12-20 (3)** (⚖️ "Trade-in — no sales tax" box on the Trade-in sale, STAGED, not pushed). Before that **2026-12-20 (2)** (🧾 Buy Receipts log pages + picker PUSHED by the owner; live Log checked in Chrome, pass; nothing staged-but-unpushed except docs). Before that **2026-12-20 (1)** (session CLOSED, docs only; 🧾 Buy Receipts log pages STAGED, push not confirmed). Before that **2026-12-13 (31)** (🏷️ Best Offer in the bulk eBay review + (30) fix — STAGED, not pushed, seen on dev). Before that **2026-12-13 (30)** (🗂️ Admin → Products table keeps 8 rows on a short laptop screen; page scrolls — STAGED, not pushed). Before that **2026-12-13 (9)** (✅ the (1) band + the (3) picker are LIVE — pushed + deployed by the owner, checked in Chrome: sale pick + certificate auto-apply + buyer pick + landers right; ONE bug found — buy receipts missing from the list (service client vs the table's authenticated-only grant) — FIXED + STAGED, **owner pushes once more**; then the seller-pick look, `TASKS.md` block 2026-12-12 (3) item 1b). Before that **2026-12-12 (3)** (👤 "Previous customer" picker on buy receipts (incl. Trade-in) and the In-store / Remote sale forms — BUILT + STAGED, **not pushed**; no SQL, no env vars; mockup 1 approved with the owner's four answers; gated by tsc / lint / 2816 tests / build; ⛔ not yet seen in a browser — the owner's first pick is the test). Before that **2026-12-12 (2)** (session CLOSED, docs only — the 2026-12-12 (1) band is BUILT + STAGED, **not pushed** by the owner's choice: "before i push, i want to do more changes in new session"; no SQL, no env vars; the Google Ads "Text tap" action still to create). Before that **2026-12-12 (1)** (📸 "Have a photo? Text it anytime." band on the 11 seller landers + QR card on computers + Google Ads Text-tap slot — BUILT + STAGED, not pushed; no SQL, no env vars; ⛔ the "Text tap" action + its label still to do in Google Ads). Before that **2026-12-11 (9)** (session CLOSED, docs only — everything built on 2026-12-11 is LIVE; nothing staged-but-unpushed, no SQL waiting, no env vars; open = the two ~2026-12-20 check-ups + the owner's bank details in Admin Settings). Before that **2026-12-11 (8)** (✅ Discount box (6) + Reopen / Paid by records / wire everywhere (7) PUSHED + DEPLOYED by the owner and checked LIVE in Chrome, read-only — all pass). Before that **2026-12-11 (7)** (✎ Edit order reopens the original Instant Sale form (In-store · Remote · Trade-in) with every box as saved; Paid by on an unpaid invoice records the payment; Wire transfer in every Paid by — BUILT + STAGED; mockup 3 approved; In-store + Remote reopens seen on dev in the owner's Chrome). Before that **2026-12-11 (6)** (💸 "Discount" box ($ or %) on the In-store, Remote and Trade-in sale forms — BUILT + STAGED, **not pushed**; no SQL, no env vars; mockup 1 approved as drawn; seen working on dev in the owner's Chrome; next = the owner pushes, then a read-only look + the first discounted sale check-up). Before that **2026-12-11 (5)** (✅ removal SQL verified run — `order_id` NOT NULL again, 0 order-less rows — and `buy-receipt-ids/test-print/` verified empty (only the dashboard's 0-byte folder placeholder); read-only in the owner's Chrome; nothing staged-but-unpushed; the one owner step left = the bank details in Admin Settings → Wire transfer details). Before that **2026-12-11 (4)** (✅ wire transfer (1) + test-print removal (3) PUSHED + DEPLOYED by the owner and checked LIVE in Chrome — all pass). Before that **2026-12-11 (3)** (🗑️ TEMPORARY "Print test (No. 1)" REMOVED on the owner's word — BUILT + STAGED, rode the same push as the wire work). Before that **2026-12-11 (2)** (session CLOSED; ✅ wire SQL RUN by the owner; Remote sale Wire transfer + Mark paid by wire + Customer sends label BUILT + STAGED, not pushed — owner pushes after another update; next agent runs the post-push check-list `TASKS.md` 2026-12-11 (1) item 2a, then bank details typed in Admin Settings). Before that **2026-12-10 (1)** (🏷️ eBay price markup 15% → 20% + prices pushed 50/50 — LIVE via Admin Settings, no code; check-up 2027-01-10). Before that **2026-12-09 (3)** (🏷️ 12-09 (2) LIVE: owner ran the SQL + pushed; Orders row, products table and Manage eBay all show the site price beside the eBay price — checked in Chrome; nothing staged-but-unpushed). Before that **2026-12-09 (2)** (🏷️ eBay "markup not applied" = the eBay sale price had become the item's site price; fix BUILT + STAGED; SQL `supabase/marketplace-sale-site-price-2026-12.sql`; no env vars). Before that **2026-12-09 (1)** (session CLOSED, docs only; nothing staged-but-unpushed; no SQL, no env vars; due and not run: the Dec 9 "Print test (No. 1)" removal ask + the ~Dec 9/10 read-only check-ups). Before that **2026-12-05 (2)** (🚀 owner PUSHED + DEPLOYED the ID-read fix — LIVE, not checked by Claude; nothing staged-but-unpushed except docs; no SQL, no env vars). Before that **2026-12-05 (1)** (🪪 Fill form from ID reads the Florida `6' -02"` height + passports / all IDs — STAGED, not pushed; no SQL). Before that **2026-12-04 (8)** (✅ FinderPawn follow-ups LIVE + checked in Chrome; no code). Before that **2026-12-04 (7)** (🚔 "missing" reminders kept, worded as optional — STAGED, not pushed; no SQL). Before that **2026-12-04 (6)** (🚔 no "missing" warnings on buy receipts — STAGED, not pushed; no SQL). Before that **2026-12-04 (5)** (🚔 FinderPawn starts with receipts from Dec 5, 2026 — STAGED, not pushed; no SQL). Before that **2026-12-04 (4)** (🚔 FinderPawn batch LIVE + checked in Chrome; 🛠️ name fix for older receipts STAGED, not pushed; no SQL). Before that **2026-12-04 (3)** (🚔 buy receipts → sheriff's FinderPawn — BUILT + STAGED, not pushed; ⛔ SQL FIRST, no env vars). Before that **2026-12-04 (2)** (🚀 owner PUSHED + DEPLOYED the coins/bars photos, Visit Us and test-print fix — LIVE, not checked by Claude; ✍️ no-awkward-wraps fix on the coin + bar cards BUILT + STAGED, not pushed; no SQL, no env vars). Before that **2026-12-04 (1)** (🪙 owner's photos replace every drawn coin/bar placeholder — BUILT + STAGED, not pushed; no SQL, no env vars). Before that **2026-12-03 (8)** (🪙 gold-round photo swapped in — owner's eBay-listing pick, see DECISIONS). Before that **2026-12-03 (7)** (🏪 Visit Us on `/gold-silver-coins` + 🪙 Krugerrand / 50 pesos photos — BUILT + STAGED, not pushed; no SQL, no env vars). Before that **2026-12-03 (5)** (📞 phone number on the ads 24/7 + on all 4 campaigns; coins + bullion ads "Walk-Ins Welcome"; 3 bullion duplicates paused in the coins group; Visit Us mockup v1 for `/gold-silver-coins` sent, not built). Before that **2026-12-03 (4)** (both Gold & Silver Coins ads → `/gold-silver-coins`). Before that **2026-12-03 (3)** (IndexNow 200 ×4 for the live coins + bullion pages). Before that **2026-12-03 (2)** (test print carries the ID photo + thumbprint from an unsaved form — BUILT + STAGED, not pushed, no SQL; owner confirmed the coins work is LIVE). Before that **2026-12-03 (1)** (session CLOSED, docs only: coin/bar placeholder photo walk at spot 1 — owner's photos not on this PC; ⚠️ the coins work probably went live with the 12-02 (12)/(13) push — owner to confirm). Before that **2026-12-02 (13)** (TEMPORARY "Print test (No. 1)" → desktop printer staged; ⛔ SQL first). Before that **2026-12-02 (12)** (TEMPORARY "Print test (No. 1)" buy-receipt button staged). Before that **2026-12-02 (11)** (coin sizes + Bars We Buy staged with the coins page + menu). Before that **2026-12-02 (9)** (menu split + footer links staged with the coins page). Before that **2026-12-02 (7)** (`/gold-silver-coins` BUILT + STAGED, not pushed; no SQL, no env vars). Before that **2026-12-02 (4)** (Sellers $150/day short test; account $182/day). Before that **2026-12-02 (2)** (new coins + Bullion & Bars ads ENABLED; dime negatives removed). Before that **2026-12-02 (1)** (Google Ads budgets $66 → $107/day + Coins campaign rebuilt as gold/silver coins + bullion, new ads paused; coins page mockup 1; no code). Before that **2026-11-30 (1)** (session CLOSED, docs only; all 11-27 / 11-29 work LIVE; nothing pending but first real uses). Before that **2026-11-29 (5)** ("Cancel Buy link" pushed by the owner; live Chrome check pass). Before that **2026-11-29 (4)** ("Cancel Buy link" in Change deadline BUILT + STAGED, not pushed; no SQL). Before that **2026-11-29 (3)** (owner: SQL run + pushed the Buy-link deadlines + counter-backs; not checked live by Claude). Before that **2026-11-29 (2)** (counter-backs: no upper limit — staged with (1)). Before that **2026-11-29 (1)** (Buy-link deadlines 1–720 h + Change deadline + buyer counter-backs BUILT + STAGED, not pushed; ⛔ SQL first). Before that **2026-11-27 (5)** (Text Deals photo fix pushed by the owner; live Chrome check pass). Before that **2026-11-27 (4)** (Text Deals "Load failed" on iPhone FIXED — photos shrunk before upload; upload scan done; certificate cap 5 → 4 MB — BUILT + STAGED, not pushed; no SQL). Before that **2026-11-27 (3)** (docs only: `PROJECT_OVERVIEW.md` showroom line + the 11-26 TASKS blocks marked pushed). Before that **2026-11-27 (2)** (zoom fix pushed by the owner; live Chrome check pass). Before that **2026-11-27 (1)** (admin order page zoomed out on iPhone after Edit order — fixed, BUILT + STAGED, not pushed; no SQL). Before that **2026-11-26 (6)** (menu toggle icon only below 430px BUILT + STAGED; rides the held push). Before that **2026-11-26 (5)** (Get Directions in the menu + on /contact BUILT + STAGED; rides the held push). Before that **2026-11-26 (4)** (site header three-line menu icon + ES/EN at every width BUILT + STAGED; rides the held push). Before that **2026-11-25 (1)** (Follow-ups blend + AI opening + thank-you note BUILT + STAGED; Customer input mode REMOVED; ⛔ SQL `supabase/follow-ups-ai-openings-2026-11.sql`; one push carries 11-24 (10) + (11) + this). Before that **2026-11-24 (12)** (order-changes SQL RUN; session closed; nothing pushed — (10) + (11) staged for one push). Before that **2026-11-24 (11)** (Edit order / Fix name / Change history BUILT + STAGED). Before that **2026-11-24 (10)** (production check of the push; Follow-ups grant SQL run; fixes staged). Before that **2026-11-24 (9)** (Admin → Follow-ups BUILT + STAGED; ⛔ SQL `supabase/follow-ups-2026-11.sql`; one push carries (1), (3), (4), (6), (8), (9)). Before that **2026-11-24 (8)** (root `banner.png` removed). Before that **2026-11-24 (7)** (owner ran the bullion SQL; session CLOSED; nothing pushed — one push carries (1), (3), (4), (6)). Before that **2026-11-24 (6)** ("Bullion — no sales tax" box BUILT + STAGED; ⛔ SQL `order-items-bullion-2026-11.sql` before the push — `CHANGELOG.md` 2026-11-24 (6)). Before that **2026-11-24 (5)** (shipping-updates SQL confirmed already run on live; one push left; session ended before it). Before that **2026-11-24 (4)** (`/magnet` switched ON with the owner's truck photo, strip 10:3 — BUILT + STAGED; the next push makes the magnets open the page — `CHANGELOG.md` 2026-11-24 (4)). Before that **2026-11-24 (3)** ("Send customer shipping updates" box per order BUILT + STAGED; ⛔ SQL `supabase/order-delivery-emails-2026-11.sql` before the push — `CHANGELOG.md` 2026-11-24 (3)). Before that **2026-11-24 (2)** (session CLOSED, docs only; nothing pushed — `/magnet` (held) + Subscribers Language fix staged for one push — `CHANGELOG.md` 2026-11-24 (2)). Before that **2026-11-24 (1)** (Subscribers Language fix + column BUILT + STAGED; no SQL — `CHANGELOG.md` 2026-11-24 (1)). Before that **2026-11-23 (1)** (`/magnet` landing page BUILT + STAGED, ⛔ HELD until the truck photo; no SQL, no env vars — `CHANGELOG.md` 2026-11-23 (1)). Before that **2026-11-22 (10)** (session CLOSED, docs only: the Ads session's only account changes were Lee $5 → $8/day + the `"consignment"` negative on Lee; actual spend ≈ $61/day of $66 because Competitors cannot spend its $5; nothing to push, no SQL, no env vars — `CHANGELOG.md` 2026-11-22 (10)). Before that **2026-11-22 (9)** (🚫 `"consignment"` phrase negative added to Lee County on the owner's word, verified 127 → 128; no code, no SQL, no env vars — `CHANGELOG.md` 2026-11-22 (9)). Before that **2026-11-22 (8)** (💵 Lee County $5 → $8.00/day APPLIED on the owner's yes, verified on a fresh load, account $66/day; check-up ~Sun Dec 6; no code, no SQL, no env vars — `CHANGELOG.md` 2026-11-22 (8)). Before that **2026-11-22 (7)** (Google Ads recommendation read, nothing applied: Lee County $5 → $8/day recommended, owner's yes pending; Sellers $45 / Coins $8 / Competitors hold — `CHANGELOG.md` 2026-11-22 (7)). Before that **2026-11-22 (6)** (📖 Google Ads overdue check-ups RUN, read-only, NOTHING changed: Competitors KEEP — $9.94 / 2 clicks / 0 conv since Oct 31, the ~$60 pause line not reached, next look ~Sat Jan 2; `/jewelry-appraisal` Tagged → closed; no code, no SQL, no env vars — `CHANGELOG.md` 2026-11-22 (6)). Before that **2026-11-22 (5)** (🚀 owner pushed + deployed 11-22 (1)–(4), SQL run first; Claude checked production in Chrome — all pass; session CLOSED; nothing staged-but-unpushed except docs; no SQL, no env vars pending — `CHANGELOG.md` 2026-11-22 (5); open = the first real uses in `TASKS.md` top blocks + the ~Dec 5 check-up). Before that **2026-11-22 (4)** (🔁 the order page's Pickup card now agrees with the Fulfillment card — BUILT + STAGED, not pushed; no SQL; ONE push carries (1)–(4) — `CHANGELOG.md` 2026-11-22 (4)). Before that **2026-11-22 (3)** (🇪🇸 the "we received your inquiry" email in Spanish for the /es forms — BUILT + STAGED, not pushed; no SQL; the (2) SQL is RUN (owner); ONE push carries (1) + (2) + (3) — Start Here below). Before that **2026-11-22 (2)** (🇪🇸 Spanish subscribers — the email list + text deals in each person's language — BUILT + STAGED, not pushed; ⛔ SQL `supabase/spanish-subscribers-2026-11.sql` first; ONE push carries (1) + (2) — Start Here below). Before that **2026-11-22 (1)** (✉️ Log Pickup: email the pickup copy to the order's email, a different email, or both — BUILT + STAGED, not pushed; no SQL, no env vars — Start Here below). Before that **2026-11-21 (7)** (🚀 owner ran the SQL and PUSHED Trade-in + Spanish receipts — Start Here below). Before that **2026-11-21 (6)** (🇪🇸 Spanish receipts BUILT + STAGED, not pushed; ⛔ SQL first; one push with (5) — Start Here below). Before that **2026-11-21 (5)** (🔁 Trade-in sale BUILT + STAGED, not pushed; no SQL — Start Here below). Before that **2026-11-21 (4)** (🚀 owner ran `email-copies-2026-11.sql` and PUSHED the pickup log + Email History viewer — Start Here below). Before that **2026-11-21 (3)** (✉️ Email History viewer BUILT + STAGED; ⛔ SQL `supabase/email-copies-2026-11.sql`; ONE push carries (2) + (3); the pickup SQL is RUN — Start Here below). Before that **2026-11-21 (2)** (📦 Local Pickup log + pickup sheet BUILT + STAGED, not pushed; ⛔ SQL `supabase/order-pickups-2026-11.sql` BEFORE the push; no env vars — Start Here below). Before that **2026-11-21 (1)** (session CLOSED, docs only: eBay route removal pushed 11-19 (3) and live 404 11-19 (4); ◻ owner deletes `EBAY_VERIFICATION_TOKEN` in Netlify; Competitors check-up ~Nov 21 due, not run). Before that **2026-11-19 (8)** (owner: expected-date SQL run + pushed; first package shipped from now on = the test). Before that **2026-11-19 (7)** (expected-delivery-date email BUILT + STAGED; ◻ SQL + push). Before that **2026-11-19 (6)** (owner: EasyPost variables set, redeployed, Connected — delivery tracking ON, untested until the first real shipment). Before that **2026-11-19 (5)** (EasyPost $20 Complete + Production key created; ◻ owner: `EASYPOST_API_KEY` + `EASYPOST_WEBHOOK_SECRET` in Netlify, redeploy, Connect). Before that **2026-11-19 (4)** (live check passed: switch + Spanish statement on the live form, Log + receipt page load, column present, eBay route 404; station and a real Spanish print not checked). Before that **2026-11-19 (3)** (owner: seller-language SQL run, then one push with 11-19 (1) + (2); not checked live by Claude). Before that **2026-11-19 (2)** (Buy receipts for Spanish-speaking sellers BUILT + STAGED, not pushed; ⛔ SQL `supabase/buy-receipts-seller-language-2026-11.sql` first; one push with 11-19 (1) — `CHANGELOG.md` 2026-11-19 (2)). Before that **2026-11-19 (1)** (eBay account-deletion webhook route REMOVED on the owner's yes — route + 3 tests deleted, gate green, STAGED, not pushed; no SQL; ◻ owner: push, then delete `EBAY_VERIFICATION_TOKEN` in Netlify — `CHANGELOG.md` 2026-11-19 (1)). Before that **2026-11-18 (17)** (dated check-ups RUN, read-only — nothing changed in Ads, GBP, Yelp, Netlify or Supabase: eBay deletion notices stopped 11-16 → removing the webhook route waits on the owner's yes; Sellers $45, Coins $8, the "Free evaluation" pins and sitelinks KEPT by their rules; Lee County raise to $8–10 qualifies → owner's call; store hours 10–4 on Google / Bing / Apple / Yelp and the GBP hours Update still Published; Check Availability / EasyPost / tax-exempt nothing to judge yet; sister-site baseline re-check closed, no harm — `CHANGELOG.md` 2026-11-18 (14)–(17), `TASKS.md` top block. Staged-but-unpushed unchanged: 11-18 (12) readout removal only. No SQL, no env vars). Before that, **2026-11-18 (13)** (session CLOSED, docs only. Staged-but-unpushed: 11-18 (12) readout removal only — harmless to leave for the next push (owner asked). No SQL, no env vars. Open: owner's first eBay / Etsy delete; the overdue dated check-ups in `TASKS.md` — handed to a separate session). Before that, **2026-11-18 (12)** (owner: iPhone hero "Smooth" → the temporary `?heroDebug=1` readout REMOVED — BUILT + STAGED, not pushed; no SQL, no env vars; open after the push: the owner's first real eBay / Etsy delete). Before that, **2026-11-18 (11)** (owner pushed + deployed the iPhone fix; second iPhone readout: B/C mount at pane A's reveal, 4 small slow frames all before the ring fades in, 0 afterwards — open = the owner's eye, then remove the readout; nothing staged-but-unpushed except docs; no SQL, no env vars). Before that, **2026-11-18 (10)** (owner's iPhone `?heroDebug=1` report: the only 2 slow frames (53 / 59 ms) were slideshows B and C mounting at 3.0 / 3.3 s mid-spin — Safari has no `requestIdleCallback`, so fixed fallback timers fired; FIX: on Safari B/C now mount at pane A's reveal, inside its invisible 260 ms fade-in delay — BUILT + STAGED, not pushed; no SQL, no env vars — Start Here below). Before that, **2026-11-18 (9)** (owner pushed + deployed the `?heroDebug=1` readout; it works — the first try failed only because the link was typed `herodebug` (the parameter is case-sensitive); waiting on the iPhone report; nothing staged-but-unpushed except docs; no SQL, no env vars — `CHANGELOG.md` 2026-11-18 (9)). Before that, **2026-11-18 (8)** (owner: iPhone still shows a DOUBLE stutter at the first transition (portrait, once per visit) → hidden `?heroDebug=1` frame readout BUILT + STAGED, not pushed; prime suspect = slideshows B/C mounting on Safari's fallback timers at 2.5 s / +0.3 s mid-spin; no SQL, no env vars — Start Here below). Before that, **2026-11-18 (7)** (owner: iPhone first-new-photo fix pushed + deployed; production not checked by Claude; open = the owner's iPhone look + first real eBay / Etsy delete; nothing staged-but-unpushed except docs; no SQL, no env vars). Before that, **2026-11-18 (6)** (owner: desktop stutter gone live; iPhone showed ONE hitch at the first new photo → upcoming photos now load (eager preloader, armed after page load) and decode before they come round — BUILT + STAGED, not pushed; no SQL, no env vars; iPhone unverified — Start Here below). Before that, **2026-11-18 (5)** (owner: hero carousel hitch fix pushed + deployed; production not checked by Claude; open = the owner's look on computer + iPhone, and the first real eBay / Etsy delete; nothing staged-but-unpushed except docs; no SQL, no env vars). Before that, **2026-11-18 (4)** (homepage hero carousel hitch FIXED — `will-change: transform` on each ring card; Chrome traces 6–8 skipped frames per 20 s → 0 — BUILT + STAGED, not pushed; no SQL, no env vars — Start Here below). Before that, **2026-11-18 (3)** (owner ran the SQL and pushed 11-18 (2); the first Netlify build FAILED on a Google Fonts download for Hanken Grotesk — not the code (fresh local build passes); Claude clicked "Retry without cache" on the owner's yes → `main@0b45cbe` PUBLISHED 7:49 PM; the eBay / Etsy delete is LIVE; open = the owner's first use — `CHANGELOG.md` 2026-11-18 (3)). Before that, **2026-11-18 (2)** (Admin → Orders: delete eBay / Etsy sales from the site — row Delete + bulk checkboxes → Recycle Bin → Restore / Delete Forever; hidden, never erased — BUILT + STAGED, not pushed; ⛔ SQL `supabase/marketplace-sale-hide-2026-11.sql`; no env vars — Start Here below). Before that, **2026-11-18 (1)** (11-14 session CLOSED, docs only: Google Ads left as is (owner); the one car-magnet scan logged before the magnets arrived = the counter counts any browser opening `/magnet` — likely the printer's proof check, the owner, a shared link or a bot; scan time not seen by Claude — owner reads it in Admin → Insights, Clear before the magnets go on; no code, no SQL, no env vars — `CHANGELOG.md` 2026-11-18 (1)). Before that, **2026-11-16 (5)** (Instant Sale split payment DEPLOYED by the owner 11-16; no SQL, no env vars; open = first real split sale, ~Dec 14 check-up). Before that, **2026-11-16 (4)** (owner pushed 11-16 (2)–(3) — lead emails → info@, Etsy partial-refund + title fixes; nothing staged-but-unpushed except docs; no SQL, no env vars; open = first lead at info@, one ↗ link click, ~Nov 17 eBay-notice check). Before that, **2026-11-16 (3)** (fill-in RAN: 18 eBay / Etsy sales in Admin → Orders; chain = Refunded; Etsy partial-refund + title fixes and the lead-email change STAGED, not pushed). Before that, **2026-11-16 (2)** (lead emails → info@, BUILT + STAGED; 11-16 (1) SQL run + deployed by the owner). Before that, **2026-11-16 (1)** (eBay account-deletion opt-out GRANTED ("I do not persist eBay data"; notices not stopped yet — route stays); eBay / Etsy sales mixed into Admin → Orders as records with no buyer data, orders trimmed on arrival — BUILT + STAGED, not pushed; ⛔ SQL `supabase/marketplace-sale-records-2026-11.sql`; no env vars — Start Here below). Before that, **2026-11-14 (1)** (Google Ads read-only audit of Friday Nov 13's "impressions drop": impressions held (217 vs 222 Thu); CLICKS fell (13, the 14-day low; CTR 7.7% vs 12.1%) as gold broke below $4,000 and US "sell gold" searches fell 75 → 63; no account change since Oct 31; competitors flat; NOTHING changed — `CHANGELOG.md` 2026-11-14 (1); the 11-10 (2) Check Availability batch is still staged, not pushed). Before that, **2026-11-10 (2)** (Check Availability pieces: "Inquire" chip, one-label button, no duplicate Inquire button + card-button stylesheet bug fixed — BUILT + STAGED, not pushed; no SQL, no env vars). Before that, **2026-11-10 (1)** (owner: Tax Exempt "add the certificate photo after the sale" pushed + deployed; first use done on Tina Soriano — nothing open). Before that, **2026-11-09 (3)** (Tax Exempt: add the certificate photo after the sale — BUILT + STAGED, not pushed; no SQL, no env vars). Before that, **2026-11-09 (1)** ("Photos are a first look" wording DEPLOYED (owner, 11-09 (2)); IndexNow 200 ×22; open = check-up ~Dec 9; no SQL, no env vars). Before that, **2026-11-08 (3)** (session CLOSED; nothing to push; no SQL or env vars pending from Claude — open = the owner's first look at the live Admin → Messages inbox; delivery tracking: EasyPost production key once the $20 wallet funding clears (~Nov 11) → 2 Netlify variables + redeploy → Connect; Check Availability: first ticked item + first request; check-ups ~Nov 19 for both; still due from before: Ads check-ups ~Nov 3 / ~Nov 4, store hours / Yelp ~Nov 6, first real Combine + first manual text add, the sister-site baseline re-check (was due 10-19)). Before that, **2026-11-08 (2)** (owner: Admin → Messages accordion pushed + deployed; nothing to push; no SQL, no env vars; open = the owner's first look at the live inbox; everything from 11-05 still as below). Before that, **2026-11-05 (6)** (session CLOSED; nothing to push; no SQL or env vars pending from Claude — open = delivery tracking: EasyPost production key once the $20 wallet funding clears (~Nov 11) → 2 Netlify variables + redeploy → Settings → Delivery Tracking → Connect; Check Availability: tick a partner piece + first real request; check-ups ~Nov 19 for both; still due from before: Ads check-ups ~Nov 3 / ~Nov 4, store hours / Yelp ~Nov 6, first real Combine + first manual text add). Before that, **2026-11-05 (5)** (owner: Check Availability SQL run first, then pushed + deployed). Before that, **2026-11-05 (4)** (Check Availability BUILT + STAGED; delivery tracking still waits on the EasyPost key — wallet funding pending). Before that, **2026-11-05 (3)** (owner: delivery tracking SQL run + pushed/deployed; ◻ EasyPost sign-up + Netlify `EASYPOST_API_KEY` / `EASYPOST_WEBHOOK_SECRET` + redeploy + Connect). Before that, **2026-11-05 (2)** (delivery tracking emails BUILT + STAGED). Before that, **2026-11-05 (1)** (session CLOSED; all 11-02 work deployed; nothing pending). Before that, **2026-11-02 (3)** (owner: SQL run, (1)–(2) pushed + deployed; nothing pending). Before that, **2026-11-02 (2)** (Edit any row + Combine BUILT + STAGED; ⛔ SQL `supabase/subscriber-merge-2026-11.sql` before the push). Before that, **2026-11-02 (1)** (Add Subscriber can sign a customer up for text deals — BUILT + STAGED, not pushed; no SQL, no env vars). Before that, **2026-11-01 (19)** (session CLOSED; all 11-01 work deployed by the owner). Before that, **2026-11-01 (18)** (owner: (12)–(17) pushed and deployed). Before that, **2026-11-01 (17)** (rating-line stars on a computer — weight on the capitals’ middle). Before that, **2026-11-01 (16)** (stars + Google logo alignment fix). Before that, **2026-11-01 (15)** (Google logo once per section BUILT + STAGED; one push carries (12)–(15); no SQL). Before that, **2026-11-01 (13)** (Google wordmark on the homepage reviews section BUILT + STAGED with (12), not pushed; the other 9 "Google" spots await the owner's pick). Before that, **2026-11-01 (12)** (/sellbymail trust redesign BUILT + STAGED, not pushed; no SQL, no env vars). Before that, **2026-11-01 (11)** (UNLISTED `/sellbymail` with option B images DEPLOYED by the owner; nothing staged-but-unpushed except docs; no SQL, no env vars pending). Before that, **2026-11-01 (9)** (UNLISTED `/sellbymail` page BUILT + STAGED, not pushed; no SQL, no env vars). Before that, **2026-11-01 (8)** (everything from 11-01 DEPLOYED by the owner; nothing staged-but-unpushed except docs; no SQL, no env vars pending). Before that, **2026-11-01 (7)** (hover lift (5) + sitewide hover sweep (6) + "Sell Us Bullion & Coins" (7) BUILT + STAGED, not pushed; no SQL, no env vars). Before that, **2026-11-01 (5)** (hover lift on the social buttons + every card tile BUILT + STAGED, not pushed; "every button reacts to hover" recorded as a rule). Before that, **2026-11-01 (4)** (everything from 11-01 DEPLOYED by the owner, both SQL files run; IndexNow 200 ×10; nothing staged-but-unpushed except docs). Before that, **2026-11-01 (3)** (50+ five-star line with an admin-edited count + 29 more Google reviews BUILT + STAGED; ⛔ one more SQL file before the push — Start Here below). Before that, **2026-11-01 (2)** (social links with official logos BUILT + STAGED; eBay minimum SQL RUN by the owner; ONE push carries both — Start Here below). Before that, **2026-11-01 (1)** (eBay Best Offer MINIMUM per item BUILT + STAGED, not pushed; ⛔ SQL `supabase/ebay-best-offer-minimum-2026-11.sql` BEFORE the push; no env vars — Start Here below). Before that, **2026-10-31 (23) — session CLOSED** (everything from 10-31 DEPLOYED by the owner except (22), the deleted unused placeholder image, which is staged and rides the next push — harmless either way; no SQL, no env vars pending; open = the owner's first per-item "% off asking" use, QR artwork on the apex `/magnet`, Ads check-ups ~Nov 3 / ~Nov 4 / ~Nov 6 in `TASKS.md`). Before that, **2026-10-31 (21)** (item trade-in "% off / $ off asking price" DEPLOYED by the owner, SQL run first — Start Here below). Before that, **2026-10-30 (5) — session CLOSED** (GBP Offer renewed through Dec 31 + hours Update PUBLISHED + five holiday special hours set; earlier the same evening (4): store hours 10–4 Mon–Sat / Sun closed on the site and six listings, satellite deployed by the owner; nothing to deploy on the main site, no SQL, no env vars; open = the ~Nov 2 / ~Nov 6 / ~Jan 1 check-ups + two owner calls in `TASKS.md`). Before that, **2026-10-30 (4) — session CLOSED** (store hours 10–4 Mon–Sat / Sun closed on the site + GBP, Bing, Yelp, Apple (In Review), Facebook, Nextdoor; satellite DEPLOYED by the owner; appointment window stays 10–5 (owner); the `HOURS` fallback + tests are staged and ride the next push — no deploy needed, no SQL, no env vars; open = the ~Nov 6 propagation check-up + the two owner calls in `TASKS.md`). Before that, **2026-10-29 (11) — session CLOSED** (everything from 10-29 (1)–(11) DEPLOYED by the owner; nothing staged-but-unpushed except docs; no SQL, no env vars pending; open = first real uses in `TASKS.md` + the ~Nov 26 `/contact` title check-up). `/contact` title DEPLOYED by the owner; live, IndexNow 200, Search Console re-crawl requested for EN + ES; only the ~Nov 26 check-up open). Before that, **2026-10-29 (10)** (`/contact` title + description now "Contact Us & Request an Appointment" — BUILT + STAGED, not pushed; no SQL, no env vars — block below). Before that, **2026-10-29 (9)** (production check of the whole session — all pass, `CHANGELOG.md` (9); full gate re-run green). Before that, **2026-10-29 (8)** (gift checkout + appointment request DEPLOYED by the owner, gift SQL run first; nothing staged-but-unpushed except docs — block below). Before that, **2026-10-29 (7)** ("🎁 This is a gift" at checkout BUILT + STAGED, not pushed; ⛔ SQL `supabase/order-gift-2026-10.sql` BEFORE the push; rides the same push as the appointment box — block below). Before that, **2026-10-29 (6)** (appointment calendar pages month by month up to 12 months ahead; rides the same unpushed batch as (5) — block below). Before that, **2026-10-29 (5)** ("Request an appointment" on the contact form BUILT + STAGED, not pushed; no SQL, no env vars). Before that, **2026-10-29 (4)** (Make an Offer hold step on the new pay box DEPLOYED by the owner; nothing staged-but-unpushed except docs; no SQL, no env vars — block below; (2) "How did you hear about us?" LIVE). Before that, **2026-10-28 (20)** (session CLOSED — everything from 10-28 (11)–(19) DEPLOYED by the owner: diamond-guide polish + hero padding, the declined-card fix ("try again above"), and PayPal Advanced Checkout (card boxes, Apple Pay, Google Pay, Venmo) with the Apple Pay domain registered; open = the owner's first-week checks in `TASKS.md` (15) item 2; nothing staged-but-unpushed except docs; no SQL, no env vars). Before that, **2026-10-27 (10)** (NEW `/guides` index page of the seven guides + About menu / footer links BUILT + STAGED, not pushed; diamond-grading guide recommended against, owner's call open — block below). Before that, **2026-10-27 (9)** (session closed: live check of today's tax-exempt work done — `CHANGELOG.md` (8); eBay "Price stalled" explained, #1 cleared by the owner, Rolex "Price failed" chip left as is — (9); no code). Before that, **2026-10-27 (7)** (owner pushed + deployed (4) verify-from-My-Account + AI caps, (5) copy-or-authorization-number + paper-copy override, (6) "Not listed" default; production not checked by Claude). Before that, **2026-10-27 (5)** (in-store exempt sales need a copy OR a Florida authorization number; "I kept a paper copy" overrides the photo; Verify buttons → floridarevenue.com/taxes/certificates; staged, not pushed). Before that, **2026-10-27 (4)** (verify a tax-exempt certificate from My Account + homepage line BUILT + STAGED, not pushed; no SQL — block below). Before that, **2026-10-27 (3)** (tax-exempt sales LIVE — owner ran the SQL + pushed + deployed). Before that, **2026-10-27 (1)** (Google's "untagged landing pages" email = `/jewelry-appraisal` with 0 ad clicks so far, ad-click-only tag; no action — `CHANGELOG.md` 2026-10-27 (1)).

## Start Here (2026-12-20 (3) — ⚖️ Trade-in sale: "Trade-in — no sales tax" box per item — BUILT + STAGED, **not pushed**; no SQL, no env vars)
- A ticked item is untaxed up to the gold's value. Next: the owner pushes, and asks the accountant whether gold sent to melt counts as a trade-in (`TASKS.md` first block). The first real ticked trade is its test.

## Start Here (2026-12-20 (2) — ✅ Buy Receipts log pages + picker PUSHED by the owner, live Log checked in Chrome; nothing staged-but-unpushed except docs; no SQL, no env vars)
- Live Log: 111 receipts over 5 pages, ending at BUY-00003. Still untested: "Print here" from the Log, and the Log on a real phone (check-up Dec 26, `TASKS.md` 2026-12-19 (5) item 3).

## Start Here (2026-12-20 (1) — session CLOSED, docs only; the one thing staged is 2026-12-19 (5), push NOT confirmed; no SQL, no env vars)
- First question for the owner: is the Buy Receipts log change pushed and live? If yes, run the read-only look (`TASKS.md` 2026-12-19 (5) item 2). "Print here" from the Log and the Log on a real phone are still untested.

## Start Here (2026-12-19 (5) — 🧾 Buy Receipts log has pages, every receipt reachable; "Previous customer" searches all receipts — BUILT + STAGED, **not pushed**; no SQL, no env vars)
- The Log's 100-receipt limit and the picker's 40-match limit are gone. 25 / 50 / 100 a page, true total. Seen on dev in Chrome with the real 111 receipts. Next: the owner pushes; check-up Dec 26. `CHANGELOG.md` 2026-12-19 (5), `TASKS.md` first block.

## Start Here (2026-12-19 (3) — 💵 Google Ads: Sellers $150 → $75/day, Competitors PAUSED, running budgets $102/day; check-ups run)
- Sellers lowered to **$75/day** on the owner's word, verified; re-read ~Jan 2, 2027. Competitors paused (about $148 spent, 0 conversions) and the `covenant` negative removed from Sellers, as the coupled rule requires. `TASKS.md` top block, Lead-form "Misconfigured" label explained: tracking works, no ad form leads since Dec 6. `CHANGELOG.md` 2026-12-19 (1)–(4). No code, no SQL; nothing waiting to be pushed except docs.
## Start Here (2026-12-17 (4) — 💳 Payment review ✅ LIVE (deploy e4c5e2a, published on Retry after a Google Fonts flake); refund button fixed (SQL run, sandbox-tested); `.env.local` back on LIVE PayPal)
- Live-checked 12-17 (pages 200, payment APIs refuse anon/unsigned, new checkout code in the live bundle). Sweep cron verified (owner SQL, all 200s). Bot check ON (owner set `TURNSTILE_SECRET_KEY` on Netlify + redeployed 10:50 PM; live API confirms). Sign-up CAPTCHA verified enforced (Supabase; Cloudflare "siteverify" banner is stale). Every online payment is now HELD until approved on the order page. Watch the first real order (TASKS 2026-12-17 (1)). Optional: `TURNSTILE_SECRET_KEY` on Netlify.
## Start Here (2026-12-17 (2) — 💳 Payment review SANDBOX-TESTED: 10 of 12 pass (webhook + invoice/offer screens not runnable here); fixes made; ⛔ waiting on the owner's approval — NOT staged/pushed; `.env.local` is on SANDBOX PayPal keys)
- Results table + the OLD refund-button problem (with its diagnostic query): `features/payment-review.md`. Next steps: `TASKS.md` 2026-12-17 (1).
## Start Here (2026-12-17 (1) — 💳 Payment review (hold → owner approves → capture) BUILT on this PC; ⛔ NOT staged, NOT pushed, SQL NOT run — sandbox test first, owner's rule)
- Every online payment becomes a PayPal **authorization (hold)**; the owner approves (captures) or rejects (voids) on the order page; 72 h auto-release; risk score, bot check, 3DS SCA_ALWAYS on card fields, $10,000 online cap (wire above), alerts, audit trail. Full design: `features/payment-review.md`.
- Gates passed: `npx tsc --noEmit` ✅ · `npm run lint` ✅ (0 errors, 4 old img warnings) · `npx vitest run` ✅ 233 files / 2902 tests · `npm run build` ✅.
- ⛔ **Do not sync staging / push** until the owner approves the sandbox run. Next: owner steps in `TASKS.md` 2026-12-17 (1), then the 12-point sandbox test.
- Earlier overdue check-ups (Dec 15 / Dec 17) were not touched this session.

## Start Here (2026-12-13 (33) — ✅ (32) Apt · Work phone · Marks LIVE, with (31) bulk-eBay Best Offer and (30) the products table; SQL run; checked read-only in Chrome)

All three pushes are live. Left: the first real receipt using the new boxes (📅 Dec 20, `TASKS.md` (32) item 3), the first real bulk eBay submit with offers ((31)), and the owner's laptop look at the products table ((30)). See `CHANGELOG.md` 2026-12-13 (33).

## Start Here (2026-12-13 (32) — 🪪 buy receipts gain Apt · Work phone · Marks (FinderPawn's last three customer boxes) — BUILT + STAGED, **not pushed**; ⛔ SQL first: `supabase/buy-receipts-finderpawn-extra-2026-12.sql`; also (31) + (30) still unpushed)

The owner runs the SQL, then makes one push carrying (32), (31) and (30). Apt prints with the street on both copies and in the email. Work phone and Marks are ◇, never printed. All three fill FinderPawn through the bookmark. Checked on dev at three widths; there has been no real save yet. See `CHANGELOG.md` 2026-12-13 (32) and `TASKS.md` (32).

## Start Here (2026-12-13 (31) — 🏷️ Best Offer in the bulk eBay review window + (30) table fix — BOTH BUILT + STAGED, **not pushed**; no SQL, no env vars; ✅ seen on dev in Chrome)

- Review window: "Allow offers" + minimum per item, saved on Submit; carry-to-next box. (30) now uses `md:min-h-svh` (a test caught `dvh`). Gates tsc 0 · eslint 0 · vitest 232/2880 · build 0. Seen on dev in Chrome (read-only). Next: the owner pushes once for both (`TASKS.md` first block).

## Start Here (2026-12-13 (30) — 🗂️ Admin → Products: table keeps 8 rows on a short laptop screen, page scrolls — BUILT + STAGED, **not pushed**; no SQL, no env vars)

- One file, `AdminShell.tsx`, laptop/desktop widths only. Checked on dev at 1366×583 / 1600×1043 / 420×793. Gates tsc 0 · eslint 0 · build 0. Owner pushes, then looks on the laptop: `TASKS.md` first block; `CHANGELOG.md` 2026-12-13 (30).

## Start Here (2026-12-13 (29) — ✅ label fold LIVE + checked in Chrome; nothing staged-but-unpushed except docs; Larry's date-change email waits on EasyPost (check ~Dec 15))

## Start Here (2026-12-13 (28) — 📦 label area folds on shipped orders ("Buy another label") BUILT + STAGED, **not pushed**; no SQL, no env vars)

- Shipped orders show one line + Buy another label; the form opens on press. `CHANGELOG.md` 2026-12-13 (28); `TASKS.md` top block.

## Start Here (2026-12-13 (27) — 📦 UPS labels LIVE (pushed + deployed by the owner, env var set); live rates checked in Chrome, nothing bought)

- Any value with a $1,000+ hand-off reminder; own box only; EasyPost insurance ≤ $5,000. The first real UPS quote is unchecked. `CHANGELOG.md` 2026-12-13 (25), `features/order-labels.md` → "UPS".

## Start Here (2026-12-13 (22) — 🟡 late-package guard on USPS delivery days STAGED, needs a push (no SQL); James CITNC = owner's hand note)

- USPS standard days now only from an acceptance of today/yesterday and only while still ahead; a passed USPS day unlocks for a newer one. `CHANGELOG.md` 2026-12-13 (21) + (22).

## Start Here (2026-12-13 (20) — ✅ owner: both SQL files RUN + everything PUSHED + DEPLOYED (not checked by Claude); 📨 USPS question SENT, Service Request 94330056 (answer in 1–3 business days to info@))

- **Nothing staged-but-unpushed except this docs update.** Open: the first label bought from the order page and the first USPS package (TASKS 5c checklist + 5c (g) — Delivery line "expected … (USPS)" matches tools.usps.com); the USPS reply check-up ~Dec 17 (TASKS 5c (g)); Chase on EasyPost Billing (owner). Record `CHANGELOG.md` 2026-12-13 (20).

## Start Here (2026-12-13 (19) — 📅 USPS's own expected day (Service Standards v3 from the acceptance scan) BUILT + STAGED, same push as the label feature; USPS question email DRAFTED, not sent)

- **What:** USPS packages now get USPS's own day first — Tracking v3, else the Service Standard counted from the acceptance scan (any label, PayPal included); EasyPost's day only when USPS gives none. `CHANGELOG.md` 2026-12-13 (19); check-up + decision rule + the email draft in `TASKS.md` 5c (g). Option C research (USPS Labels API under the own MID = free revisions, but a manifest program with audits + ACH) in CHANGELOG 12-13 (18) / TASKS 5c (f).
- **Owner:** approve or edit the USPS email (nothing sent); the push list is unchanged (SQL `order-labels-2026-12.sql` + `order-tracking-date-update-2026-12.sql`, then push). Gates: tsc 0 · eslint 0 · vitest 231 / 2865 · build ✓ 624 pages. Dev server on 3007 running.

## Start Here (2026-12-13 (17) — session closed. 📅 Exact USPS expected date for every label = USPS Service Standards v3 (free, proven on a real Express) — build DEFERRED by the owner ("not now, later in a new session"), design in TASKS 5c (e); 💳 EasyPost: Fifth Third REMOVED, Mastercard ****2450 Primary, refill $100, Chase = owner adds (Add Secondary Account); own-USPS-account link = paid $20/mo plan → SKIP; ✏️ "Express Overnight Insured" renamed "Express 1–2 Day Insured" / "Express asegurado 1–2 días" sitewide (STAGED, same push); 📦 Buy USPS label from the order page BUILT + STAGED (SQL `order-labels-2026-12.sql` + push + EasyPost card + USPS Ship link = owner))

- **Next session starts here:** owner's manual steps for the label feature (run `supabase/order-labels-2026-12.sql`, push the staged folder — label feature + Express rename + earlier USPS-tracking trim + picker receipts fix all go in that push — add Chase on EasyPost Billing, first real label = the test); then, if the owner says so, the Service Standards date build (TASKS 5c (e)). Dev server stopped at session end.
- **Expected-date research (12-13 (16)):** (build deferred 12-13 (17)) USPS's tracking date is its service standard (origin ZIP, destination ZIP, class, acceptance time); the free Service Standards v3 API reproduces it exactly for Express (guaranteed date) and seeds Priority/GA; compute at the first acceptance scan from the EasyPost webhook. Revisions need the shop's own MID (EasyPost paid tier $20.40/mo) or the customer's own USPS text alerts (28777, free). Aggregators ruled out at this volume. CHANGELOG 12-13 (16).
- **EasyPost payment (12-13 (15)):** Fifth Third ****5025 deleted on the owner's word; Mastercard ****2450 is Primary (3.75%), refill $100 below $0, wallet $19.89. Owner adds Chase (Billing → Add Secondary Account). CHANGELOG 12-13 (15).
- **EasyPost account (12-13 (14), read-only):** EasyPost account read 12-13 (14) (owner signed in, read-only): Shipping Wallet **$19.89**; auto-refill **$20 from Primary when below $0**; Primary = Fifth Third bank ****5025 (ACH, free, 3–5 business days), Secondary = Mastercard ****2450 (instant, **3.75% fee**); plan = "EasyPost Wallet Carriers — Free Access", no subscription; carriers = EasyPost's own USPS account `ca_d3bee5e5e7ef4c4e912caaeaef5b0d7b` (+ FedEx/DHL/Canada Post/Asendia wallet accounts); **"My Carrier Accounts" (bring your own USPS account = USPS Ship) is behind "Upgrade Plan" = the paid BYOCA tier ($20/month + per-label fee per easypost.com/pricing)**; "USPS Carrier Claims" auto-filing is ENROLLED (irrelevant to EasyPost-insured labels). Service fees so far: $0.01–$0.02 per tracker. Before the first label the owner tops up or makes the card Primary; the USPS Ship link is skipped (paid plan). CHANGELOG 12-13 (14).
- **Express rename (12-13 (13)):** customer-facing name and descriptions now say 1–2 days (USPS's own Priority Mail Express promise), EN + ES, checkout, offers, order lookup, receipts/emails (via `describeShippingService`), /shipping, admin sale forms. Internal value `express-overnight-insured` unchanged. CHANGELOG 12-13 (13).

- **USPS labels from the order page (12-13 (12)):** Admin → Orders → Fulfillment → "USPS label" buys the label through EasyPost (address from the order, package/signature preset from the shipping method, live USPS rates, EasyPost insurance 1% with the coins/bullion exclusion shown), marks the order Shipped with the number, registers the delivery emails, opens the PDF; Void refunds + un-ships. Hidden until the SQL runs. Postage bills the EasyPost wallet (card/ACH, ⛔ no PayPal). Runbook `features/order-labels.md`; checklist TASKS 5c. The Express rename the owner flagged is done (bullet above).
- **Built today (owner's yes on mockup 1, all 5 decisions as drawn):** after the one-time expected-date email, a carrier day change (earlier or later) while still in transit sends "Your Delivery Date Has Changed" — new day on top, previous day struck through + "one day later/earlier"; cap 2 per order; claimed per day told; EN + ES; admin Delivery line "Date-update emails: n (day)". Files: `order-tracking-server.ts`, `order-fulfillment-email.ts`, `shipment-tracking.ts`, `OrderDeliveryTracking.tsx`, SQL `supabase/order-tracking-date-update-2026-12.sql`, tests. Gates: `npx tsc --noEmit` 0 · eslint 0 · `npm run build` ✓ · `npx vitest run` 228 files / 2827 tests pass.
- **Owner's two steps:** run the SQL in Supabase (3 columns + backfill; until then the email is silently off), push. Nothing else.
- **USPS Tracking-API fallback: 12-13 (9) research settled it — tracking labels made outside the USPS APIs needs a paid IP agreement (USPS staff, api-examples#113/#129); inquiry drafted but NOT sent, owner deciding discard vs send (TASKS 5c (b)). Earlier (8): EPS payment account created (card), yet no Request Tracking Access button exists — tracking another company's MID is PAID (monthly fee + IP agreement, via Email Us inquiry); owner deciding whether to ask USPS for the fee or stop (TASKS 5c (b)). Earlier (12-13 (7)): LIVE, 🟡 blocked for PayPal labels by USPS's Mailer-ID rule: the app may track only packages under the owner's own Mailer IDs (904311281/904311283); PayPal labels carry the provider's MID (CITNC = 110615). Refresh Claims pressed, still 401. Works as-is for labels bought under the owner's USPS business account; otherwise EPS account + Request Tracking Access (USPS approval). Owner's choice pending (TASKS 5c (b)). Earlier: PUSHED 12-13, 🔴 first live call refused — USPS tracking 401 "client application identifier is invalid" (token OK, tracking claim missing); owner to press Refresh Claims on the app page, then re-check CITNC (TASKS 5c (b)); diagnostics (token scope in the log + trimmed env values) STAGED 12-13 (6), need push.** Earlier: ✅ BUILT + STAGED 12-13 (5) — `src/lib/usps-tracking.ts` + hook in `order-tracking-server.ts`; a date only, same send path; `est_delivery_source` locks the first source (column in the same SQL); keys already in Netlify (owner). Gates: tsc 0 · eslint 0 · build ✓ · vitest 229 files / 2837 tests. Same push as the date-updated email; first live check = CITNC after the push (TASKS 5c (b)). (Account: BUSINESS account + app DONE 12-13 (4)** (CRID 64829659, app "NAPLES ESTATE JEWELRY", Default Access incl. Tracking, Approved). Owner copies Consumer Key/Secret → Netlify `USPS_CLIENT_ID` / `USPS_CLIENT_SECRET`, then Claude builds. (History: sign-up started in the owner's Chrome — needs the owner's USPS.com Business sign-in → COP → My Apps → Consumer Key/Secret → Netlify `USPS_CLIENT_ID` / `USPS_CLIENT_SECRET`. Tracking is in USPS's DEFAULT product (no approval request). Build only after the keys exist; the date feeds the same send path (⛔ no own send). TASKS 2026-11-19 (7) item 5c.
- **Still open:** picker receipts-missing fix STAGED (12-12 (5)), same push; James Peterson CITNC still no date 12-13 (item 5b re-check Mon Dec 14; a hand note is the fix for him); FedEx needs a linked EasyPost account (owner's call).

## Start Here (2026-12-12 (5) — 👤 picker + 📸 band LIVE; the receipts-missing fix is STAGED, **not pushed** — one small push, then the seller-pick look)

- **Live and checked (Chrome, on screen only):** the picker's buyer side on New receipt, the sale side with the certificate auto-apply, Clear, and the landers' "Have a photo? Text it anytime." band. **Bug fixed, staged, NOT pushed:** the list had no buy receipts — `buy_receipts` is granted to `authenticated` only, so the service client was refused; receipts now come through requireAdmin()'s client (`CHANGELOG.md` 12-12 (5)). ⛔ New server reads of `buy_receipts` use the admin client, never the service client. **Next:** owner pushes → Claude re-checks `?q=virreira` signed in (Sold to us BUY-00090) → the owner's first real seller pick + Save is the picture test (TASKS 12-12 (3) item 1b).
- **Also open:** 📦 Sun Dec 13 re-check of James Peterson's USPS package (TASKS 2026-11-19 (7) items 4–6; USPS fallback ON HOLD); Google Ads "Text tap" action (ASK which Chrome); the ~12-20 / ~12-26 / ~12-27 / 01-10 check-ups; the owner's bank details in Admin Settings.
- **Staging:** ✅ synced at the end of 2026-12-12 (5). Dev server on 3007 running.

## Start Here (2026-12-12 (3) — 👤 "Previous customer" picker — BUILT + STAGED, not pushed; no SQL, no env vars; the (1) band is still STAGED too — ONE push carries both)

- **What it is:** a "Previous customer" line under the Seller title on Buy Receipts → New receipt (and the Trade-in screen) and at the top of "2. Customer" on the In-store and Remote sale forms. Start typing a first name, last name or phone → a list of people who sold to us (recorded receipts) or bought from us (paid orders, web included), newest visit first → pick → the EMPTY boxes fill (gold-tinted; typed boxes stay; Clear undoes only the fill). Buy receipt: all seller boxes from the last recorded receipt, the last ID photo comes along ticked ("Use this ID", copied to the new receipt on save), the thumbprint only on "Re-use last print" (fresh is the default). Sale: name, cell, email, and a matching Florida certificate on file ticks Tax-exempt by itself (green "applied" line; untick for a taxable sale). No customers table, no SQL: `CHANGELOG.md` 2026-12-12 (3), rules `DECISIONS.md` top entry, runbooks `features/buy-receipts.md` → "Previous customer", `features/instant-sale.md` → "Previous customer".
- **Gates:** tsc 0 · lint 0 on the touched files · vitest 227 files / 2816 pass · build ✓ (both new routes listed) · dev curl: search route 401 unsigned, copy route 405 on GET. ⛔ Not seen in a browser (admin pages need the owner's sign-in): `TASKS.md` first block item 1 is the owner's first look.
- **Open:** the owner pushes (one push: this + the (1) band) → Claude's read-only curl check → check-up ~2026-12-27; **📦 Sun Dec 13 (owner asked): re-check NEJ-20261212-CITNC's Delivery line — EasyPost had no USPS date on 12-12 while USPS shows Dec 16; USPS-API fallback ON HOLD (owner) until 3 USPS packages are seen (`TASKS.md` block 2026-11-19 (7) items 4–6; UPS F24TE emailed right; FedEx needs a linked account, owner's call);** the Google Ads "Text tap" action (TASKS 2026-12-12 (1) item 3, ASK which Chrome); the ~12-20 / ~12-26 / 01-10 check-ups; the owner's bank details in Admin Settings.
- **Staging:** ✅ synced at the end of 2026-12-12 (3) (see the CHANGELOG line). Dev server on 3007 left running for the owner's look.

## Start Here (2026-12-12 (2) — session CLOSED; the (1) band is STAGED, **not pushed** — the owner pushes it together with the next session's changes)

- **Push deferred (owner, 2026-12-12 (2)):** "before i push, i want to do more changes in new session" — the band ships in ONE push together with whatever the next session builds; staging already holds it. Dev server stopped at session end. Everything below still describes the staged build.

## 2026-12-12 (1) — 📸 "Have a photo? Text it anytime." band + QR card + Text tap slot — BUILT + STAGED, not pushed; no SQL, no env vars; ⛔ Google Ads action still to create)

- **What:** `CHANGELOG.md` 2026-12-12 (1). One slim band under the hero of the eleven seller landers (`components/cta/TextPhotoBand.tsx`): "Have a photo? Text it anytime." · "We usually reply quickly, depending on the hour." · gold Text a Photo on phones (opens Messages with the seller line) · from 768px a QR card (`SMSTO:` to the owner's cell, drawn inline with the new `qrcode` package) + the printed number. `/free-evaluation`'s "No photos or forms needed" → "No appointment or forms needed". The ads tag's click listener now fires `textTap` on an `sms:` tap to the shop number — **silent until `TEXT_TAP_LABEL` in `lib/ads-tracking.ts` holds the label of a "Text tap" action that still has to be created in Google Ads** (owner's second-PC Chrome; `TASKS.md` first block item 3). Mockup 1 approved as drawn with every recommended answer.
- **Gate:** tsc 0 · lint 0 errors · vitest 225 / 2801 · build exit 0 (2026-12-12, 7 ✓ lines, no errors or warnings in the log) · dev curl + an 8-width × 2-language wrap check (no overflow, no one-word last line). New dependency `qrcode` (+ types) is in `package.json` / `package-lock.json` — Netlify installs it on the next build; nothing to set.
- **Next:** the owner pushes (staging synced) → read-only live look + the owner's first real scan / tap on a phone → the Google Ads "Text tap" action + label → the ~2026-12-26 check-up (are texts with photos arriving; do text taps show in Google Ads).
- **Still open from before:** the ~2026-12-20 check-ups (2026-12-11 (7) item 3, (6) item 3) and the owner's bank details in Admin Settings (2026-12-11 (1) item 3).

## Start Here (2026-12-11 (9) — Session CLOSED; everything from 2026-12-11 LIVE; nothing staged-but-unpushed)

- **What:** docs-only close (`CHANGELOG.md` 2026-12-11 (9)). All five 2026-12-11 releases are pushed, deployed and checked; both SQL files were run and verified. **Nothing to push, no SQL, no env vars.**
- **Open (TASKS):** 2026-12-11 (7) item 3 and (6) item 3 — the ~2026-12-20 check-ups at the first real edit / first discounted sale; 2026-12-11 (1) item 3 — the owner's bank details in Admin Settings → Wire transfer details (then the ~12-18 wire check-up).

## Start Here (2026-12-11 (8) — ✅ (6) Discount + (7) Reopen LIVE; checked in Chrome; nothing staged-but-unpushed)

- **What:** the owner pushed + deployed both releases in one push; production checked read-only (`CHANGELOG.md` 2026-12-11 (8)): the trade PUT route answers the admin gate (401 vs 404 for an unknown route), the In-store and Remote reopens render every saved box with "Nothing yet", the order page's ONE ✎ Edit order lands on the form, a web order keeps the small window, the new In-store form shows the Discount row and the Wire transfer chip. Not seen (none exist): an open invoice's ✎ Edit, a Trade-in reopen.
- **Open:** `TASKS.md` 2026-12-11 (7) item 3 — check-up at the first real edit (~2026-12-20; a reopened sale, an invoice paid through 5. Paid by, a reopened trade); 2026-12-11 (6) item 3 — the first discounted sale. Also open from before: the bank details in Admin Settings → Wire transfer details (2026-12-11 (1) item 3) and the ~12-18 wire check-up.

## Start Here (2026-12-11 (7) — ✎ Edit order REOPENS the original sale form · Paid by records a payment on an unpaid invoice · Wire transfer in every Paid by — ✅ PUSHED + DEPLOYED + checked LIVE 2026-12-11 (8); no SQL, no env vars)

- **What:** Admin → Orders → **✎ Edit order** on an Instant Sale order (In-store, Remote invoice, Trade-in) now opens the FULL form it was recorded on, every box as saved, at `/admin/instant-sale/<form>?edit=<orderId>`; change anything and **Save changes** writes the SAME order (no new number; Change history gets an "Edit order" row; nothing emailed unless ticked). A Remote invoice gets a **5. Paid by** section: on an unpaid invoice a Paid by RECORDS the payment on save (the Record-payment path — paid, pieces sold, paid receipt, link closed); on a paid one it changes the record. The Open-invoices card has ✎ Edit; a Trade-in opens both halves together and the old "void it and record the trade again" refusal is gone. Web-checkout orders keep the small window (which now shows "Not paid yet" / "PayPal" chips and wire fields). **Wire transfer** is in every Paid by (In-store, Trade-in, Remote, Edit order) with the landed date + bank reference. Record `CHANGELOG.md` 2026-12-11 (7); runbook `features/instant-sale.md` → "Reopen a saved sale"; rules `DECISIONS.md` top entry (incl. the wire-everywhere reversal of 2026-12-11 (1) decision 4).
- **Gate:** tsc 0 · lint 0 errors · 2780/2780 (+15) · build 0 (before three one-line Chrome follow-ups; tsc + the 43 edit tests re-run after); In-store + Remote reopens, the order-page button and the web-order window seen on dev in the owner's signed-in Chrome, nothing saved. Not seen: a Trade-in reopen (no trade orders in the database) and an unpaid invoice's "Record a payment" chip (no open invoice).
- **Next:** ✅ pushed + deployed + looked at 2026-12-11 (8); left = `TASKS.md` 2026-12-11 (7) item 3 (check-up at the first real edit, ~2026-12-20).

## Start Here (2026-12-11 (6) — 💸 Discount box on the three manual sale forms — BUILT + STAGED, not pushed; no SQL, no env vars)

- **What:** one **Discount** row in the Total panel of Admin → Instant Sale → In-store sale, Remote sale and Trade-in sale: a $ | % switch and a box. It comes off the items BEFORE the 6% (and off the taxed items first when bullion is on the sale), lands in `orders.discount` (the "Order discount" box ✎ Edit order already shows), prints on every receipt / invoice / pay page line that already printed a discount, and adds "Discount $60.00" (or "Discount 10% ($186.00)") to the order's internal note. Shipping is never discounted. Record `CHANGELOG.md` 2026-12-11 (6); runbook `features/instant-sale.md` → "Discount"; rule `DECISIONS.md` top entry.
- **Gate:** tsc 0 · lint 0 errors · 2765/2765 (+9) · build 0; the In-store form checked on dev in the owner's signed-in Chrome ($60 → total $1,908.00; 10% → $1,774.44; a word → the error, nothing sendable). Not seen: a pay page carrying a discount (needs a real invoice).
- **Next:** ✅ pushed + deployed + looked at 2026-12-11 (8); left = `TASKS.md` 2026-12-11 (6) item 3 (check-up at the first discounted sale, ~2026-12-20).

## Start Here (2026-12-11 (5) — ✅ Removal SQL + emptied `test-print/` folder VERIFIED; one owner step left: the bank details)

- **Owner:** "verify that i ran the sql properly... also i deleted the supabase files". One read-only SELECT in the Supabase SQL editor (owner's Chrome): `sale_print_requests.order_id` is_nullable **NO**, **0** order-less rows, `test-print/` holds only `.emptyFolderPlaceholder` (0 bytes, the dashboard's folder marker) — both done. `CHANGELOG.md` 2026-12-11 (5). Blocks 2026-12-02 (12)/(13), 2026-12-03 (2) and 2026-12-11 (3) are closed.
- **Nothing staged-but-unpushed; no SQL, no env vars pending.**
- **Owner, still:** Admin → Admin Settings → Wire transfer details → type the bank details → Save (⛔ never in the repo or a doc). Then the first real wire invoice = the ~Dec 18 check-up (`TASKS.md` 2026-12-11 (1) item 4).

## Start Here (2026-12-11 (4) — ✅ Wire transfer + test-print removal LIVE, checked in Chrome; owner's three follow-ups open)

- **Owner:** "pushed and deployed, check it". Checked read-only in the owner's Chrome — every item of `TASKS.md` 2026-12-11 (1) item 2a and (3) item 5 passes (`CHANGELOG.md` 2026-12-11 (4)): Settings panel with six empty fields + "As it prints", `GET /api/admin/wire-details` 200 (SQL took), Wire tick box + hint on the Remote form, "Customer sends label $0.00" chip, Wire transfer chip under Record payment, curl 401; New receipt form has no Temporary strip, the old test-print address answers 405.
- **Nothing staged-but-unpushed.** No code changed this session after the push.
- **Owner, still to do:** (1) run `supabase/buy-receipt-test-print-removal-2026-12.sql` (deploy is live, so it is safe now); (2) Supabase → Storage → `buy-receipt-ids` → delete the files in `test-print/`; (3) Admin → Admin Settings → Wire transfer details → type the bank details → Save (⛔ never in the repo or a doc). Then the first real wire invoice = the ~Dec 18 check-up (`TASKS.md` 2026-12-11 (1) item 4).

## Start Here (2026-12-11 (3) — 🗑️ TEMPORARY "Print test (No. 1)" REMOVED — ✅ PUSHED + DEPLOYED + checked LIVE 2026-12-11 (4))

- **Owner:** "Remove Print test". The dashed Temporary strip, its route, lib file, tests and the station's `runTestPrint` are gone; `SaleStationPrint` lost its `formBody` prop. The station's own long-standing "Test print" button is untouched. `CHANGELOG.md` 2026-12-11 (3).
- **Gate:** tsc 0 · lint 0 errors · vitest 223 / 2756 · build 0. Rode the same push as 2026-12-11 (1).
- **Owner, still:** run `supabase/buy-receipt-test-print-removal-2026-12.sql` in Supabase (deletes the order-less test rows, puts `sale_print_requests.order_id NOT NULL` back); Supabase → Storage → `buy-receipt-ids` → delete the `test-print/` folder's files (test ID photos). `TASKS.md` 2026-12-11 (3).

## Start Here (2026-12-11 (2) — Session CLOSED; ✅ wire SQL RUN by the owner; code STAGED, not pushed)

- Owner: SQL run; another update comes before the push; "update docs … end session". `CHANGELOG.md` 2026-12-11 (2).
- **Next session, first:** the owner pushes 2026-12-11 (1) (with whatever else they add). Once they say "pushed", run the read-only check-list `TASKS.md` 2026-12-11 (1) item 2a (Settings panel · Wire tick box · label chip · Wire chip on Record payment · `/api/admin/wire-details` deployed), report, then the owner types the bank details in Admin → Admin Settings → Wire transfer details.
- Still open from earlier: the "Print test (No. 1)" removal ask (`TASKS.md` 2026-12-02 (13)); the eBay markup check-up 2027-01-10.

## Start Here (2026-12-11 (1) — 🏦 Remote sale: Wire transfer + Mark paid by wire + 📦 Customer sends label — BUILT + STAGED, not pushed; ✅ SQL RUN 2026-12-11 (2), no env vars)

- **What:** a Remote sale invoice can offer a **wire transfer** — the bank lines print on the invoice email and `/pay/<token>` with the amount and the order number as the reference; the owner edits them once in **Admin → Admin Settings → Wire transfer details** (prefilled into the form, editable per invoice). **Mark paid by wire** on the invoice card (date received + optional bank reference) records the sale like Zelle/check and emails the PAID receipt ("Paid in full by wire transfer on Dec 11, 2026 · ref …"). **Customer sends label** is a $0 shipping choice on both sale forms: the customer emails a prepaid label; the order page says "Customer sends the label". `CHANGELOG.md` 2026-12-11 (1); runbook `features/instant-sale.md`.
- **Owner steps, in order:** (1) ✅ `supabase/remote-sales-wire-2026-12.sql` RUN 2026-12-11; (2) push (after another update, next session); (3) type the real bank details in Settings. No env vars.
- **Not checked in a browser** (built from the approved static mockup; gates green: tsc, lint, vitest 224/2767, build): the first real wire invoice is the check-up (`TASKS.md` 2026-12-11 (1) item 4).

## Start Here (2026-12-10 (1) — 🏷️ eBay price markup 15% → 20% + prices pushed — ✅ LIVE via Admin Settings; no code, nothing staged-but-unpushed)

- **Why:** on eBay order 14-15535-93891 (item #41, site price $1,723, sold $1,981.45) the owner netted $1,654.65. eBay's 15% final value fee is taken from the WHOLE order total ($2,208.79 incl. $168.34 sales tax + $59 shipping) + $0.40 = $331.72, plus the $54.08 label. A 15% markup never covers a 15% fee taken from the marked-up price, and the fee on the buyer's sales tax is pure loss. `CHANGELOG.md` 2026-12-10 (1).
- **Done (owner's "Yes"):** Admin → Admin Settings → eBay Sync → eBay price markup % = 20 → Save → Push prices to eBay now → Pushed 50, 0 failed (every live eBay price ×1.0435). Etsy markup is 14% (checked live; nets ~2–3% over the site price with Etsy's 6.5% + 3% + $0.25 fees) — untouched.
- **Open:** check-up 2027-01-10 (`TASKS.md` 2026-12-10 (1)): eBay earnings vs the Orders row's site price should now be ≈ equal; watch the sales pace.

## Start Here (2026-12-09 (3) — 🏷️ eBay "markup" report investigated + fixed display — ✅ LIVE: SQL run + pushed by the owner, checked in Chrome; nothing staged-but-unpushed)

- **Finding:** the 15% eBay markup DID apply (item #41: $1,723 site × 1.15 = $1,981.45 sold). The marketplace sale wrote $1,981.45 into `products.sold_price`, and a sold item's price is that lock everywhere — so Admin showed the eBay figure as the site price, and the Manage eBay preview marked it up again ($2,278.67). `CHANGELOG.md` 2026-12-09 (2).
- **Built:** site price recorded beside every marketplace sale (`marketplace_sale_events.site_price`, `products.sold_site_price` + `sold_channel`); `computeEbayPrice` / `computeEtsyPrice` never mark up a sold item; Admin → Orders rows show "site price $X"; products table "eBay · site $X"; Manage eBay/Etsy "Sold on eBay for $X · site price $Y".
- **Live 2026-12-09 (3):** owner ran `supabase/marketplace-sale-site-price-2026-12.sql` and pushed; checked read-only in Chrome — Orders row "$1,981.45 / site price $1,723.00", products table "eBay · site $1,723", Manage eBay "Sold on eBay for $1981.45 · site price $1723.00". Open: the check-up at the next real eBay / Etsy sale — `TASKS.md` 2026-12-09 (2) item 4.
- Still open from 2026-12-09 (1): the "Print test (No. 1)" removal ask and the ~Dec 9/10/11 read-only check-ups.

## Start Here (2026-12-09 (1) — Session CLOSED; docs only)

- Owner: "update docs and end session". Nothing staged-but-unpushed except docs; no SQL, no env vars pending. `CHANGELOG.md` 2026-12-09 (1).
- **Next session, first:** ask whether the "Print test (No. 1)" sample print is done → if yes, remove it (steps in `TASKS.md` 2026-12-02 (13); SQL put-back + `test-print/` folder emptied AFTER the push). Then ask how "Fill form from ID" and the FinderPawn bookmark did on real receipts.
- Due, not run (read-only, Claude's): ~Dec 9 Ads coins keywords / search terms + "first look" wording; ~Dec 10 directions + /es phone views; ~Dec 11 FinderPawn + ID-read check-up.

## Start Here (2026-12-05 (2) — 🪪 Fill form from ID: height + passports / all IDs — ✅ PUSHED + DEPLOYED by the owner; NO SQL, no env vars)

- Owner: the Height box did not fill from the ID photo. Cause = code: Florida prints `6' -02"` and the height check dropped any foot mark followed by a dash. Fixed, plus passports / foreign / military IDs (Issued by only a US state, Country from the address, sex X, metric height/weight, prompt v3). Gate green (tsc 0 · lint 0 errors · vitest 2741/2741 · build 0). `CHANGELOG.md` 2026-12-05 (1).
- ✅ Owner pushed + deployed 2026-12-05 (2); not checked live by Claude. Nothing staged-but-unpushed except docs.
- ◻ Owner: the first real receipt with the ID tick on — `TASKS.md` 2026-12-05 (1) items 2–3. Still open from 12-04: the FinderPawn bookmark on the first Dec 5 receipt.

## Start Here (2026-12-04 (8) — ✅ FinderPawn follow-ups LIVE + checked in Chrome)

- The owner pushed 12-04 (4) + (5) + (7). Production checked read-only: the Dec 5 start works (filter empty, BUY-00079 shows "Not needed (before Dec 5, 2026)"), and the grey reminders are on the New receipt form. `CHANGELOG.md` 2026-12-04 (8).
- ◻ Owner: set up the bookmark and try it on the first receipt from Dec 5 (the card's Copy, the "Not filled in (optional)" line and the bookmark are unseen live until then). Check-up ~Dec 11 — `TASKS.md` 2026-12-04 (3).
- **Session CLOSED 2026-12-04** (owner: "update docs and end session"). Nothing staged-but-unpushed; no SQL or env vars pending. Next session: ask how the bookmark did on the first Dec 5 receipt.

## Start Here (2026-12-04 (7) — 🚔 "missing" reminders kept, worded as optional — BUILT + STAGED, not pushed; no SQL)

- Owner: "keep missing warnings, but dont make them required". The card says "Not filled in (optional): …"; grey empty boxes stay on the form. Nothing FinderPawn-only blocks a save (only name, one item, paid by — as before). Gate green (tsc 0 · lint 0 errors · vitest 2735/2735 · build 0). `CHANGELOG.md` 2026-12-04 (7).
- Asked: should Log rows from Dec 5 on show a "Not in FinderPawn" tag + a count? Today only the Log filter and the receipt page show it.
- ◻ Owner: push (carries 12-04 (4), (5), (7); no SQL). Then the bookmark setup + first real receipt — `TASKS.md` 2026-12-04 (3).

## Start Here (2026-12-04 (6) — 🚔 no "missing" warnings on buy receipts — BUILT + STAGED, not pushed; no SQL)

- Owner: "remove any missing warnings". The FinderPawn card's "Missing for FinderPawn" line and the form's grey empty boxes are gone. Gate green (tsc 0 · lint 0 errors · vitest 2732/2732 · build 0). `CHANGELOG.md` 2026-12-04 (6).
- ◻ Owner: push (carries 12-04 (4) + (5) + (6); no SQL). Then the bookmark setup + first real receipt — `TASKS.md` 2026-12-04 (3).

## Start Here (2026-12-04 (5) — 🚔 FinderPawn starts with receipts from Dec 5, 2026 — BUILT + STAGED, not pushed; no SQL)

- Owner: nothing from Dec 4 or earlier goes to FinderPawn. The Log's "Not in FinderPawn yet" now lists only receipts from Dec 5 on; older receipts have no FinderPawn card ("Not needed (before Dec 5, 2026)"). Gate green (tsc 0 · lint 0 errors · vitest 2733/2733 · build 0). `CHANGELOG.md` 2026-12-04 (5).
- ◻ Owner: push (carries 12-04 (4) + (5); no SQL). Then the bookmark setup + first real receipt — `TASKS.md` 2026-12-04 (3).

## Start Here (2026-12-04 (4) — 🚔 FinderPawn batch LIVE + checked in Chrome; 🛠️ name fix for older receipts BUILT + STAGED, not pushed; no SQL)

- Owner ran the SQL, pushed and deployed 12-04 (3) (+ 12-04 (2)). Claude checked production read-only in Chrome: Log + "Not in FinderPawn yet" (75/75, none ticked), receipt BUY-00079 with the FinderPawn card, New receipt Seller rows — all good. Print station not opened (could print).
- Found: Copy sent NO name for receipts saved before Dec 4 (name was one line). Fixed: the old name is split and the card says "Check the name split (Last: …)". Gate green (tsc 0 · lint 0 errors · vitest 2731/2731 · build 0). `CHANGELOG.md` 2026-12-04 (4).
- ◻ Owner: push the name fix (no SQL). Then set up the bookmark and try it on a real receipt — `TASKS.md` 2026-12-04 (3).

## Start Here (2026-12-04 (3) — 🚔 buy receipts → sheriff's FinderPawn — BUILT + STAGED, not pushed; ⛔ SQL FIRST, no env vars)

- Buy receipts now hold every detail FinderPawn's Create Ticket asks for, in ONE Seller area (name in parts, full ID number kept internally, gender/race/height/weight/hair/eyes/employer stored as FinderPawn's codes) + type/metal/karat/grams per item. "Fill form from ID" reads more of the card (never race or employer). Seller's copy prints LESS (no ID, no DOB, items = description only); shop copy adds the item detail line. Saved receipt: **Copy for FinderPawn** → **🖊 Fill FinderPawn** bookmark on FinderPawn's page (never submits) → **Done in FinderPawn** tick; Log filter "Not in FinderPawn yet". BUY number goes in FinderPawn's Owner Number (its Control Number is read-only). Gate green (tsc 0 · lint 0 errors · vitest 2730/2730 · build 0). `CHANGELOG.md` 2026-12-04 (3).
- ◻ ⛔ Owner: run `supabase/buy-receipts-finderpawn-2026-12.sql` BEFORE pushing; then push (carries 12-04 (2)); set up the bookmark; first real receipt = the bookmark's first live run. `TASKS.md` 2026-12-04 (3).

## Start Here (2026-12-04 (2) — ✍️ no awkward wraps on the coin + bar cards — BUILT + STAGED, not pushed; NO SQL, no env vars)

- `/bullion` "Bars We Buy" is 2 columns until 1024 px (4 narrow columns broke "Name-brand & poured bars" over 4 lines at 768–1023). Card titles + intro lines balanced, card text without one-word last lines, phone titles 14 px under 400 px; same on `/gold-silver-coins`. Measured awkward wraps 259 → 46 (what is left: 320 px phones + a few long Spanish titles). Gate green (tsc 0 · lint 0 errors · vitest 2707/2707 · build 0). `CHANGELOG.md` 2026-12-04 (2).
- ◻ Owner: push (no SQL). Optional when asked: IndexNow for `/gold-silver-coins` + `/bullion` (EN + ES) after the photo push.
- Session CLOSED 2026-12-04, docs only after the fix. The owner will push the wrap fix after the updates, in a NEW session. Next session: ask whether it went out, then mark `TASKS.md` 2026-12-04 (2) item 1 done.

## Start Here (2026-12-04 (1) — 🪙 every coin + bar placeholder is now a photo — ✅ PUSHED + DEPLOYED by the owner 2026-12-04; NO SQL, no env vars)

- `/gold-silver-coins`: war nickel, Tuvalu silver, platinum Maple Leaf and Stillwater palladium round photos (no drawn disc left). `/bullion` "Bars We Buy": all four cards show the owner's photos (`public/assets/images/pages/bars/`; `BarsWeBuy.tsx` gained an optional `photo`, drawn bars kept as fallback). Owner-approved mockup 3 + "stand the bar upright". Gate green (tsc 0 · lint 0 errors · vitest 2707/2707 · build 0); dev checked desktop, 375 px and `/es/`. `CHANGELOG.md` 2026-12-04 (1).
- ✅ Owner 2026-12-04: "pushed and deployed" — 12-03 (2), (6), (7), (8) and 12-04 (1) are LIVE (production not checked by Claude). IndexNow not run (optional, when asked).

## Start Here (2026-12-03 (6)–(7) — 🏪 Visit Us + 🪙 two coin photos on `/gold-silver-coins` — ✅ PUSHED + DEPLOYED by the owner 2026-12-04; NO SQL, no env vars)

- (6) The `/contact` Visit Us panel (address, hours, Get Directions, storefront, map) now sits on the coins page after "How Selling Works", Follow Us tiles off (`showFollow={false}`). (7) Owner's Krugerrand (CC BY-SA 4.0 — credit + licence link on the page, owner's yes) and Mexican 50 pesos (CC0) photos replace two drawn discs. Gate green (tsc 0 · lint 0 errors · vitest 2706/2706 · build 0); dev checked desktop, 375 px phone and `/es/`. `CHANGELOG.md` 2026-12-03 (6)–(7).
- (8) The "Gold rounds" card now shows the owner's cowboy-round photo (`coin-gold-round-cowboy.webp`, from an eBay listing — not openly licensed, owner's call; DECISIONS line 12). Gate green again (tsc 0 · lint 0 · vitest 2706/2706 · build 0).
- ✅ PUSHED + DEPLOYED by the owner 2026-12-04 (with 12-04 (1)).

## Start Here (2026-12-03 (5) — 📞 Google Ads after a read-only audit: phone number 24/7 on ALL campaigns, "Walk-Ins Welcome" in the coins + bullion ads, 3 bullion duplicates paused in the coins group — APPLIED; no code, no SQL, no env vars)

- Call asset `2394048505`: its 9:30 AM – 6 PM schedule removed (ads were already 24/7 since 09-20, the number was not) and added at ACCOUNT level — Lee County + Competitors had no number. Coins ad 833476262116 + bullion ad 833556537500: `Private Appointments` → `Walk-Ins Welcome`, the "Private precious-metals service…" description → "Walk-ins welcome at 6240 Shirley St, Naples…", coins ad's 15th headline `6240 Shirley St, Naples`. `"sell bullion"` `"sell gold bullion"` `[sell silver bars]` paused in Gold & Silver Coins (Bullion & Bars keeps them; reverses 12-02 (3)). All verified on fresh loads. `CHANGELOG.md` 2026-12-03 (5).
- ◻ Owner's calls (`TASKS.md` 2026-12-03 (5)): Visit Us mockup v1 on `/gold-silver-coins` (nothing built); whether to catch "coin shop / coin dealer" searches (crosses the 12-02 metal-only rule). Check-up ~Dec 16 with item 7.
- Still open from (2) below: push the test-print fix, then try it.

## Start Here (2026-12-03 (2) — 🖨️ TEMPORARY "Print test (No. 1)" now prints the ID photo + thumbprint from an UNSAVED form — ✅ PUSHED + DEPLOYED by the owner 2026-12-04; NO SQL, no env vars)

- The owner's first desktop test printed without the ID photo and thumbprint (they lived only in the laptop's browser). Now the test print sends them along; the route stores them privately under `buy-receipt-ids/test-print/` (cleared after an hour, emptied at removal) and the station prints them like a real receipt's. Gate green (tsc 0 · lint 0 errors · vitest 2704/2704 · build 0). `CHANGELOG.md` 2026-12-03 (2).
- ✅ Pushed + deployed by the owner 2026-12-04. ◻ Owner: try it (`TASKS.md` 2026-12-03 (2)). Removal still ~Dec 9 (`TASKS.md` 2026-12-02 (13), now incl. `SaleStationPrint` `formBody` + emptying `test-print/`).
- ✅ Owner confirmed the coins work is LIVE. ✅ IndexNow 200 ×4 (coins EN + ES, bullion EN + ES) 2026-12-03 (3). ✅ Both running Gold & Silver Coins ads → `/gold-silver-coins` 2026-12-03 (4) (verified on a fresh load; check-up ~Dec 16, `TASKS.md` 2026-12-02 (1) item 7); photos left for later.

## Start Here (2026-12-03 (1) — 🪙 Coin/bar placeholder photos: walk at spot 1 of 11; ⚠️ coins work PROBABLY LIVE already — session CLOSED, docs only)

- **Ask the owner first:** the 12-02 (12)/(13) pushes copied the whole folder, which already held the staged coins work (12-02 (7) + (9) + (11)). So `/gold-silver-coins`, the Sell menu split, footer links and "Bars We Buy" on `/bullion` are most likely live with drawn placeholders. The owner had planned to wait for photos; not checked live (not asked). If live → IndexNow (`/gold-silver-coins` + `/es/gold-silver-coins`) and, with the owner's OK, point the Gold & Silver Coins ads' Final URL at it (`TASKS.md` 2026-12-02 (1) item 5).
- **Placeholder photos, one at a time** (list in `TASKS.md` 2026-12-02 (1) item 10). Spot 1 = Krugerrand / Maple Leaf (gold). The owner said "backgroundless photos" were put in Downloads, but they are NOT on this PC (`CHANGELOG.md` 2026-12-03 (1)) — ask which computer/folder, or have them dropped into any `OneDrive` folder.

## Start Here (2026-12-02 (13) — 🖨️ TEMPORARY "Print test (No. 1)" now prints on the DESKTOP printer via the Print Station — SQL `supabase/buy-receipt-test-print-2026-12.sql` RUN + PUSHED + DEPLOYED by the owner 12-02)

- One print request, no buy receipt saved; the station prints it with the real buy-receipt printer as No. 1. 12-02 (12) (print in the laptop's browser) was pushed + deployed by the owner and is replaced by this. Gate green. `CHANGELOG.md` 2026-12-02 (13).
- ✅ Owner 12-02: "sql ran, pushed and deployed". ◻ **Owner: try it** (station window open on the desktop → New receipt → "Print test (No. 1)"). ◻ Claude: remove the button after the owner has the print — dated check-up **Dec 9** in `TASKS.md` 2026-12-02 (13).

## Start Here (2026-12-02 (12) — 🖨️ TEMPORARY "Print test (No. 1)" (laptop browser print) — PUSHED + DEPLOYED by the owner; replaced by (13) above)

- Prints the form as receipt **No. 1** through the normal "Print here" printer; saves nothing (no row, no number, no upload, no email). Gate green. `CHANGELOG.md` 2026-12-02 (12).
- ◻ **Owner: push + try it.** ◻ Claude: remove the button after the owner has the print — dated check-up **Dec 9** in `TASKS.md` 2026-12-02 (12).

## Start Here (2026-12-02 (7) + (9) + (11) — 🪙 NEW `/gold-silver-coins` page (EN + ES) + Sell menu split + footer links + coin size lines + "Bars We Buy" on /bullion — BUILT + STAGED, ONE push, not pushed; no SQL, no env vars)

- Gold / silver / platinum coins we buy, public-domain coin photos, "Coins We Don't Buy" + "bring it in anyway", rare dates can pay more; sitemap + phone contact bar; ONE link added on `/bullion` (owner-approved). Gate green (tsc, lint, 2690 tests, build). `CHANGELOG.md` 2026-12-02 (7).
- ◻ **Owner: push.** Then Claude: IndexNow + point the Gold & Silver Coins ads at the new page (`TASKS.md` 2026-12-02 (1) item 5). Sellers $150 test read scheduled Thu Dec 3, 8:30 AM (item 9).

## Start Here (2026-12-02 (1) — 💵 Google Ads holiday budgets $66 → $107/day APPLIED; Coins campaign = gold/silver coins + bullion (2 new ads PAUSED for the owner's read); coins page MOCKUP 1 sent, not built; no code, no SQL, no env vars)

- Budgets: Sellers $75 · Coins $15 · Lee $12 · Competitors $5 (verified on a fresh load). Coins campaign renamed "NEJ Gold & Silver Coins + Bullion - Search": generic coin keywords paused, gold/silver coin keywords + everyday-coin negatives added, NEW "Bullion & Bars" group (paused) and a new coins ad (paused). `CHANGELOG.md` 2026-12-02 (1); rule `DECISIONS.md` top entry.
- 🔻 **2026-12-02 (4): Sellers at $150/day as a short test (account $182/day) — the owner lowers it back to $75 after today/tomorrow** (`TASKS.md` 2026-12-02 (1) item 9). (3): old coins ad kept.
- 2026-12-02 (2): both new ads ENABLED (owner); `dime` / `dimes` negatives removed + 3 silver dime/quarter keywords; "where to sell silver" confirmed caught by Sellers → Silver and Flatware.
- Next: owner's OK to pause the old "rounds" coins ad + move the 3 bullion keywords out of Gold & Silver Coins (`TASKS.md` 2026-12-02 (1) item 3); owner answers mockup 1's five questions → build `/gold-silver-coins` (item 5); check-ups ~Dec 9, ~Dec 16, seasonal step-down ~Jan 5.

## Start Here (2026-11-30 (1) — 🟢 Session CLOSED; everything LIVE; no SQL or env vars pending)

- Live: Text Deals photo shrink + 4 MB certificate cap (11-27), Buy-link length 1–720 whole hours on every custom Buy link + Change deadline / Reopen + buyer counter-backs (no cap, max 3) + Cancel Buy link (11-29). Nothing staged-but-unpushed except docs.
- Next: the owner's first real uses (`TASKS.md` top blocks: 11-29 (4) item 2, 11-29 (1) items 3–5, 11-27 (4) item 2); Claude's dated check-ups (~Dec 2, 5, 6, 9, 10, 14). `CHANGELOG.md` 2026-11-30 (1).

## Start Here (2026-11-29 (5) — 🟢 Buy-link deadlines, counter-backs and Cancel Buy link all LIVE; Chrome live check pass)

- Live (read-only, 0 writes): new code served; Daniel's live counter shows Change deadline with the hours chips and the Cancel Buy link section; Remote Sale shows the picker. Open = first real uses (`TASKS.md` 2026-11-29 (1) items 3–5 and (4) item 2) + the ~Dec 14 check-up. No SQL or env vars pending. `CHANGELOG.md` 2026-11-29 (5).

## Start Here (2026-11-29 (4) — 🟡 "Cancel Buy link" inside Change deadline BUILT + STAGED, not pushed; NO SQL, no env vars)

- Offers → Change deadline now has **Cancel Buy link** (confirm step) with **☑ Email the buyer that it's no longer available**. The link ends at once (status `counter_expired` + mark `counter_cancelled`, card "Link cancelled", Reopen still works). Gate green (2684/2684, build 0). `CHANGELOG.md` 2026-11-29 (4). ◻ Owner: push → first use (`TASKS.md` 2026-11-29 (4)).

## Start Here (2026-11-29 (3) — 🟢 Buy-link deadlines + Change deadline + counter-backs: SQL RUN + PUSHED by the owner)

- Owner-reported; production not checked by Claude (say "verify it live"). Open: first real counter with a custom length, first counter-back, first Change deadline (`TASKS.md` 2026-11-29 (1) items 3–5); check-up ~Mon Dec 14. No SQL or env vars pending.

## Start Here (2026-11-29 (1) — 🟡 Buy-link deadlines you set + "Change deadline" + buyer counter-backs BUILT + STAGED, not pushed; ⛔ SQL `supabase/offer-counter-back-link-hours-2026-11.sql` first; no env vars)

- Every custom Buy link (counter-offer, Check Availability "Available", Remote Sale "Pay online") now has a **Buy link good for** picker: 1 hour · 24 hours · 48 hours · 3 days · 7 days · Custom hours (whole hours 1–720). **Change deadline / Reopen link** on live or expired links. Buyers can **counter back** from the counter page (any amount above their last offer — no cap at your counter since 11-29 (2); PayPal hold, max 3); the Offers card shows the round and the back-and-forth. Gate green (2681/2681, build 0). `CHANGELOG.md` 2026-11-29 (1) + (2); rule `DECISIONS.md` top entry.
- ◻ Owner: run the SQL → push + deploy → first real uses (`TASKS.md` 2026-11-29 (1)).

## Start Here (2026-11-27 (5) — 🟢 Text Deals photo fix LIVE: pushed by the owner, Chrome live check pass)

- Live: a 44.33 MB test photo on the real Add photos box went out as 1.47 MB → "Photo saved."; a simulated dropped connection shows the plain message; the certificate screens say 4 MB. Nothing was saved (writes answered inside the tab). Only the owner's iPhone try is left (`TASKS.md` 2026-11-27 (4) item 2). `CHANGELOG.md` 2026-11-27 (5).

## Start Here (2026-11-27 (4) — 🟡 Text Deals photo "Load failed" FIXED — BUILT + STAGED, not pushed; no SQL, no env vars)

- Cause: Text Deals sent the full-size iPhone photo; over Netlify's ~4.5 MB request ceiling it is refused before our route runs → Safari "Load failed". Now every photo is shrunk to 2048 px first (`prepareSinglePhoto`), and a dropped connection says so in plain words. Scan of every other upload spot: all already shrink or bypass Netlify, except certificate PDFs (cap 5 → 4 MB, messages updated). Gate green (2662/2662, build 0). `CHANGELOG.md` 2026-11-27 (4); rule `DECISIONS.md` top entry.
- ◻ Owner: push + deploy, then add a full-size photo to a Text Deals draft on the iPhone (`TASKS.md` 2026-11-27 (4)).

## Start Here (2026-11-27 (2) — 🟢 Order-page zoom fix LIVE: pushed by the owner, Chrome live check pass)

- Live on NEJ-20261124-LL8G0: the Items box is `relative`; the page measures the phone's width at 320–440px (545px with the fix removed in a test frame). Only the owner's iPhone look is left (`TASKS.md` 2026-11-27 (1) item 2). `CHANGELOG.md` 2026-11-27 (2).

## Start Here (2026-11-27 (1) — Admin order page zoomed out on iPhone after Edit order: FIXED — now LIVE, see (2))

- Owner reports the 2026-11-26 set is pushed + deployed (owner's word; not checked live by Claude). On the live iPhone the order page sat zoomed out after Edit → Save / Cancel. Cause: the Items table's hidden "Line discount for …" label escaped its scroll box and made the page 562px wide on a 440px phone. One class (`relative`) on that box fixes it; every phone width 320–440 + every order-page pop-up now measures the phone's width. `CHANGELOG.md` 2026-11-27 (1).
- ◻ Owner: push + deploy, then the iPhone check in `TASKS.md` 2026-11-27 (1).

## Start Here (2026-11-26 (6) — 🟡 Menu toggle: icon only below 430px BUILT + STAGED, not pushed; no SQL)

- The three-line menu icon now shows only below 430px wide (where the worded button can't fit comfortably beside ES); from 430 to 1279px the worded MENU / CLOSE pill is back. Measured: it first fits comfortably at 422px. `CHANGELOG.md` 2026-11-26 (6).
- ⏸ Rides the same held push as 2026-11-26 (1)–(5); full gate already run over all six.

## Start Here (2026-11-26 (5) — 🟡 Get Directions in the phone/tablet menu + beside Call on /contact BUILT + STAGED, not pushed; no SQL)

- The phone/tablet menu has a "Get Directions" row under Call and Text; the top of /contact shows Call and Get Directions side by side (stacked on phones). Both use the one Google Maps link, so Ads counts the tap. Proposal 1, owner's "Build A". `CHANGELOG.md` 2026-11-26 (5).
- Also fixed in (4) before any push: the three-line icon was showing on desktop (1280px+); hidden again.
- ⏸ Rides the same held push as 2026-11-26 (1)–(4); full gate already run over all five.

## Start Here (2026-11-26 (4) — 🟡 Site header: three-line menu icon + ES/EN at every width BUILT + STAGED, not pushed; no SQL)

- Below 1280px the worded MENU / CERRAR button is now a three-line icon (an X while the menu is open), and the ES/EN button shows at every width (was 768px and up). Spacing and the cart badge are unchanged. Mockups 1–5, owner's yes to 5. `CHANGELOG.md` 2026-11-26 (4); rule `DECISIONS.md` → *"Site header below 1280px"*.
- ⏸ Rides the same held push as 2026-11-26 (1)–(3). First real check: the owner's own phone after deploy.

## Start Here (2026-11-26 (2) — 🟡 Chris signature block BUILT + STAGED, not pushed; no SQL)

- Every email signed by Chris now ends with ONE block: "— Chris Surette" above a white card with a gold top bar (octopus logo · NAPLES ESTATE JEWELRY · Call or text · email, then a cream address + website strip). Thank-you follow-ups always; offer / Check Availability / remote-sale invoice only when the owner typed a note (no more "— Chris" on the note); Email Campaigns sent as "Chris". Helper `lib/email-signature.ts`. `CHANGELOG.md` 2026-11-26 (2).
- 2026-11-26 (3): small-phone fix (mockup 7, owner's yes) — phone-only spacing rules keep the card one line per item on 360 px Android phones; the octopus hides at ≤340 px. Computers unchanged. `CHANGELOG.md` 2026-11-26 (3).
- ⏸ Rides the same held push as 2026-11-26 (1). First real check: the owner's next thank-you / campaign Test email on a phone.

## Start Here (2026-11-26 (1) — 🟡 ✎ Edit order FULL CONTROL BUILT + STAGED, not pushed; no SQL)

- Paid orders are no longer locked: prices, items, "Bullion — no sales tax" per line, tax, "Paid by" and Refunded all editable; the tax follows bullion / delivery / ship-to state at once; "Mark Refunded" asks first. Next: owner pushes, then fixes Dennis Gray's NEJ-20261124-LL8G0 (`TASKS.md` top block). `CHANGELOG.md` 2026-11-26 (1).
- ⏸ **Push held:** the owner is making a few more edits in a new session before deploying; everything above ships in that same push. Re-run the full gate over the combined changes first.

## Start Here (2026-11-25 (1) — 🟡 Follow-ups "Rob's blend" + AI-written opening line + "Note for the thank-you email" (internal only) BUILT + STAGED; 🗑️ Buy receipt "Customer input mode" REMOVED; ⛔ SQL `supabase/follow-ups-ai-openings-2026-11.sql`; no env vars)

- 2026-11-25 (5): "inside Sharon Lynch Collections" REMOVED from the whole site, emails and printed receipts (owner: own signage now) — staged, rides the same push, no SQL. Off-site listings + the Google Ads text still carry it → `TASKS.md` top block.
- 2026-11-25 (3): owner RAN `supabase/follow-ups-ai-openings-2026-11.sql` (owner-reported); the push is next — `TASKS.md` top block.
- Thank-you emails: a personal opening written by the AI from the receipt / order (and the owner's note), then (11-25 (2), owner) *"If any questions come up about your visit or your receipt (buyers: your order), just reply to this email, or call or text me…"*, then the same direct review ask + button for everyone, the "Here whenever you need us" box below it, two cards, "and the Naples Estate Jewelry Team". Standard line says "your piece(s)", not "jewelry". Note box beside the paper — never printed. Customer input mode and its lock are gone. Gate: tsc 0 · lint 0 errors · vitest **2631/2631** · build 0; AI prompt tried on made-up samples (all passed the checks after one prompt fix). Not seen behind the admin sign-in. `CHANGELOG.md` 2026-11-25 (1); `TASKS.md` top block (SQL → ONE push with 11-24 (10) + (11) → first look → check-up ~Dec 9).
- Also: owner corrected the Email Campaigns mailing address ZIP to 34109.

## Start Here (2026-11-24 (12) — 🟢 Session CLOSED; order-changes SQL RUN (owner); NOTHING pushed — owner continues updates in a new session, then pushes)

- No SQL and no env vars pending. **Staged, waiting for ONE push:** 2026-11-24 (10) Follow-ups fixes + "Email bounced" label, and (11) Edit order / Fix name / Change history. After the push: Fix Mary Conversano's "Braceleter -" with ✎ Fix name (`TASKS.md` top block item 3). Follow-ups is LIVE: 15 thank-yous go Wed Nov 25, 10:00 AM. ✅ 2026-11-25: owner corrected the Email Campaigns mailing address ZIP 34116 → 34109 (owner-reported, not checked by Claude).

## Start Here (2026-11-24 (11) — 🟡 Admin → Orders "✎ Edit order" + "✎ Fix name" + Change history BUILT + STAGED; ⛔ SQL `supabase/order-changes-2026-11.sql` (history only); one push carries (10) + (11))

- Details on any order; money only while unpaid; shipping fee also on paid non-PayPal single-payment orders with no refund; Trade-in money always locked. Gate: tsc 0 · lint 0 errors · vitest **2662/2662** · build 0; dev-browser checked on sample orders (not against the real database). `CHANGELOG.md` 2026-11-24 (11); `TASKS.md` top block (SQL → push → fix Mary's "Braceleter" → check-up ~Dec 8).

## Start Here (2026-11-24 (10) — 🟢 Follow-ups LIVE: grant SQL run (owner), 16 thank-yous queued (15 go Wed Nov 25 10 AM); small fixes STAGED for the next push)

- After the owner ran `follow-ups-receipts-grant-2026-11.sql`: banner gone, Upcoming 16, People 53 (37 older than 14 days — only by Send now). Staged, not pushed: sturdier sweep + item-name fixes (trailing dash, Spanish titles). `CHANGELOG.md` 2026-11-24 (10).
- Earlier in (10), before the SQL:

- Owner ran the follow-ups SQL and pushed everything staged ((1), (3), (4), (6), (8), (9)). Production check in Chrome: Follow-ups page, previews, `/review`, sweep lock (401), `/magnet`, Subscribers Language column, bullion box all ✅ — but the page shows "permission denied for table buy_receipts" and **nothing is queued** (sellers or buyers). Fix = a nine-column read grant (no ID data) + the sweep no longer lets a seller failure block buyers (staged, next push). Also found: the Email Campaigns mailing address has ZIP 34116 (site: 34109) — owner's setting. `CHANGELOG.md` 2026-11-24 (10); `TASKS.md` top block items 0 / 0b.

## Start Here (2026-11-24 (9) — 🟡 Admin → Follow-ups: thank-you emails to sellers + shop buyers — BUILT + STAGED, not pushed; ⛔ SQL `supabase/follow-ups-2026-11.sql`; no env vars)

- New top-bar page **Follow-ups**: a thank-you email the morning after every buy receipt with an email and every paid order with an email (buyers: after pickup / delivery), review link as a soft last line; queue (Send now · Change time · Skip · Pause all), Sent log (with review clicks), People; step 2s built OFF. pg_cron `nej-follow-ups-sweep` every 15 min (existing secret). Gate: tsc 0 · lint 0 errors · vitest **2641/2641** · build 0 (620 pages). `CHANGELOG.md` 2026-11-24 (9); `TASKS.md` top block; runbook `features/follow-ups.md`.
- **Staged, waiting for ONE push:** this + bullion box (6) + `/magnet` ON (4) + shipping-updates box (3) + Subscribers fix (1) + `banner.png` removal (8). ⛔ Owner runs the follow-ups SQL; ⚠️ the first 10 AM after SQL + push sends thank-yous for the last 14 days — look at Upcoming first (Skip / Pause all).

## Start Here (2026-11-24 (7) — 🟢 Bullion SQL RUN (owner-reported); session CLOSED; NOTHING pushed — owner continues updates in a new session, then pushes)

- `supabase/order-items-bullion-2026-11.sql` run by the owner (not checked by Claude). No SQL and no env vars pending.
- **Staged, waiting for ONE push:** "Bullion — no sales tax" box (2026-11-24 (6)) + `/magnet` ON (2026-11-24 (4)) + shipping-updates box (2026-11-24 (3)) + Subscribers Language fix (2026-11-24 (1)). After the push: the first real bullion sale (TASKS top block item 3) and the accountant's line on shipping (item 4).

## Start Here (2026-11-24 (6) — 🟡 "Bullion — no sales tax" box on every Instant Sale item — BUILT + STAGED, not pushed; ⛔ SQL `supabase/order-items-bullion-2026-11.sql` BEFORE the push; no env vars)

- Florida law confirmed from the DOR's own notices: bullion exempt at any price since Aug 1, 2025 (TIP 25A01-03); 99.5% gold / 99.9% silver coins since July 1, 2026 (TIP 26A01-08). Owner approved mockup 1 with all five picks. Tax = 6% on the non-bullion items + their share of shipping; receipts mark the line and print the law line. Gate: tsc 0 · lint 0 errors (4 old warnings, all in `TextDealsManager.tsx`) · vitest **2608/2608** (34 new in `bullion-sale.test.ts`) · build 0 (614 pages). `CHANGELOG.md` 2026-11-24 (6).
- **Staged, waiting for ONE push (run the bullion SQL first):** this + `/magnet` ON (2026-11-24 (4)) + shipping-updates box (2026-11-24 (3), SQL already run) + Subscribers Language fix (2026-11-24 (1)). Without the SQL a bullion sale is refused with a "run the SQL" message; everything else works.

## Start Here (2026-11-24 (4) — 🟡 `/magnet` switched ON with the owner's truck photo — BUILT + STAGED, not pushed; no SQL, no env vars)

- Owner sent the truck photo; four truck mockups → **"A at 117 px"**: `magnet-truck-v1.webp` (1522 × 457, the full photo width at 10:3, truck a little low), strip 25:8 → 10:3. `MAGNET_TRUCK_PHOTO` is set, so **the next deploy makes the printed magnets open the page** (no longer the 302 to `/free-evaluation`). Gate: tsc 0 · lint 0 errors · vitest **2574/2574** · build 0; dev look at 360 / 390 / 430 + Spanish.
- **Staged, waiting for one push:** this + the shipping-updates box (2026-11-24 (3), ✅ SQL already run — verified read-only 2026-11-24 (5)) + the Subscribers Language fix (2026-11-24 (1)). After the push: TASKS `/magnet` block item 4 (production check + the owner's iPhone scan).
- ⛔ Dev `/magnet` now counts into the LIVE `qr_scans` — open it on dev only with a headless / bot user agent.

## Start Here (2026-11-24 (3) — 🟡 Order page: "Send customer shipping updates" — the automatic delivery emails on/off per order — BUILT + STAGED; ⛔ SQL `supabase/order-delivery-emails-2026-11.sql` before the push; no env vars)

- Owner asked whether unticking "Update customer via email" stopped the automatic shipping emails — it did not (that box only opens the hand-sent Shipped email). Now a second box per order controls them; Delivery line has Turn off / Turn on; turning back on sends only newer updates. Gate: tsc 0 · lint 0 errors · vitest **2573/2573** · build 0; checked on a temporary dev page with every request intercepted.
- **Staged, waiting for one push:** this (✅ SQL already run — verified read-only 2026-11-24 (5)) + Subscribers Language fix (2026-11-24 (1)) + `/magnet` (ON since 2026-11-24 (4)). `TASKS.md` top block.

## Start Here (2026-11-24 (2) — 🟢 Session CLOSED; NOTHING pushed — owner continues updates in a new session, then pushes)

- **Staged, waiting for one push (no SQL, no env vars):** (a) `/magnet` landing page 2026-11-23 (1) — HELD off until the truck photo, safe to push as is; (b) Admin → Subscribers Language fix + column 2026-11-24 (1).
- **Next session:** the owner's truck photo should arrive → set `MAGNET_TRUCK_PHOTO` (`TASKS.md` 2026-11-23 (1) step 2); otherwise the owner's next updates. After the push: check the Spanish customer's line reads Español (`TASKS.md` 2026-11-24 (1)).

## Start Here (2026-11-24 (1) — 🟡 Admin → Subscribers Language fix + Language column BUILT + STAGED; no SQL, no env vars)

- The switch DID save; the page dropped the language on load, so Edit opened on English and the ES label vanished after a reload. Fixed (`subscriberRowFromDirectory`), plus a sortable Language column (Español / English). Gate green, staged. Owner: push; then open the Spanish customer's line — it should already read Español.

## Start Here (2026-11-23 (1) — 🟡 `/magnet` landing page BUILT + STAGED, ⛔ HELD until the truck photo; no SQL, no env vars)

- Owner-approved mockup 4 "C1": truck strip + "Hi, I'm Chris", Schedule a Free Evaluation (gold) / Call / Text, today's hours, directory, a "more below" arrow. Switch = `MAGNET_TRUCK_PHOTO` in `next-app/src/lib/magnet-landing.ts` (null today → `/magnet` is still the counted 302 to `/free-evaluation`; safe to push). Next: the owner sends the truck photo → Claude sets it → push. Gate: tsc 0 · lint 0 errors · vitest **2553/2553** · build 0. `CHANGELOG.md` 2026-11-23 (1); `TASKS.md` top block.

## Start Here (2026-11-22 (10) — 🟢 Session CLOSED: Google Ads — Lee County $8/day + `"consignment"` negative on Lee (owner's yes, both verified); nothing to push, no SQL, no env vars)

- Account budgets $66/day (Sellers 45 · Coins 8 · Lee 8 · Competitors 5); real spend ≈ $61–62/day (Competitors can only spend ~$0.45/day). Next: Spanish keywords ~Nov 27, Lee check-up ~Sun Dec 6, the Dec 5 site check-ups, Competitors ~Jan 2 (`TASKS.md`). `CHANGELOG.md` 2026-11-22 (6)–(10).

## Start Here (2026-11-22 (6) — 📖 Google Ads overdue check-ups RUN (read-only); nothing changed; nothing to push)

- **11-22 (8):** ✅ **Lee County $5 → $8.00/day APPLIED** (owner's yes), verified on a fresh load; account **$66/day** (Sellers 45 · Coins 8 · Lee 8 · Competitors 5); check-up ~Sun Dec 6 (`TASKS.md` top block). **11-22 (9):** `"consignment"` phrase negative ADDED to Lee (owner), verified 127 → 128.
- **11-22 (7):** asked for recommendations → fresh read: ONE change recommended, **Lee County $5 → $8/day**; hold everything else. `CHANGELOG.md` 2026-11-22 (7).
- Competitors (id 24417990404) Oct 31 – Nov 22: 72 impr · 2 clicks · $9.94 · 0 conv; ad + keywords Eligible; terms all competitor lookups → KEEP; next look ~Sat Jan 2 or at ~$60 spent. `/jewelry-appraisal` Tagged (0 Not tagged). Still open in Ads: Spanish keywords ~Nov 27, Lee County $8–10 (owner's call). `CHANGELOG.md` 2026-11-22 (6).

## Start Here (2026-11-22 (5) — 🟢 DEPLOYED by the owner: pickup-email option (1), Spanish subscribers (2), Spanish inquiry email (3), Pickup↔Fulfillment sync (4); production checked — all pass; session CLOSED)

- Live in Chrome: Join window "¿Prefiere español?" switches to Spanish; `/es/free-evaluation` script sends `locale`; Ronal Lopez's order shows "Picked up" on both cards; Text Deals `spanishReady: true`; Email Campaigns chip "44 English · 1 Español". Nothing submitted or sent. Open (owner): switch the Spanish-speaking customer to Español in Admin → Subscribers, first Spanish deal (Test in Español), first Spanish email, one `/es` Free Evaluation test for the Spanish confirmation, translator review; Claude: ~Dec 5 check-up. Nothing staged-but-unpushed except docs.

## Start Here (2026-11-22 (4) — 🟡 Pickup card ↔ Fulfillment card in sync — BUILT + STAGED, not pushed; NO SQL, no env vars)

- Owner: Ronal Lopez's order showed "not picked up yet" on the Pickup card after Mark Picked Up in Fulfillment. The card now reads the order's Fulfillment status as well as its log (`pickupCardStatus`). `CHANGELOG.md` 2026-11-22 (4). Gate: tsc 0 · lint 0 errors · vitest **2545/2545** · build exit 0; four states checked in the dev browser on a temporary page (deleted). ONE push carries 11-22 (1)–(4).

## Start Here (2026-11-22 (3) — 🟡 the "we received your inquiry" email in Spanish (Free Evaluation / Sell by Mail / shop-inquiry forms sent from /es) — BUILT + STAGED, not pushed; NO SQL, no env vars)

- Owner ran the (2) SQL, then asked which customer emails still had no Spanish version. Audit: only two — this inquiry confirmation (fixed now) and the Supabase account emails (open, `TASKS.md` top block item 9). `CHANGELOG.md` 2026-11-22 (3). Gate: tsc 0 · lint 0 errors · vitest **2543/2543** · build exit 0. Not browser-checked (a test submission = a real lead). ONE push now carries 11-22 (1) + (2) + (3).

## Start Here (2026-11-22 (2) — 🟡 Spanish subscribers: "¿Prefiere español?" in the Join window, a Language switch in Admin → Subscribers, and Spanish texts / deals / deal pictures / emails for Spanish subscribers — BUILT + STAGED, not pushed; ⛔ SQL `supabase/spanish-subscribers-2026-11.sql` BEFORE the push; no env vars)

- Owner picks on mockup 1: **1B** (Spanish deal pictures too), **2A** (unread machine Spanish still goes out), **3A** (no Spanish email version → English), **4A** (accounts / buyers follow their latest order's language). `CHANGELOG.md` 2026-11-22 (2); rules `DECISIONS.md` top entry; `TASKS.md` top block (SQL → ONE push with 11-22 (1) → switch the owner's Spanish-speaking customer to Español → first Spanish deal + Test in Español → first Spanish email → translator → check-up ~Dec 5). Gate (from `next-app`): `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (the 4 pre-existing `<img>` warnings in `TextDealsManager.tsx`) · `npx vitest run` **2540/2540** (214 files) · `npm run build` exit 0 (dev stopped first, `.next/dev` cleared after the temporary check page was deleted, dev restarted after). Join window checked in the dev browser at 375 px (request intercepted: `locale: "es"`); the three admin screens checked on a temporary page with requests answered in the page. Not seen: a real machine translation, rendered Spanish pictures, a real Spanish text / email, the admin behind the sign-in.
- The 11-22 (1) pickup-email change below is still held and rides the same push.

## Start Here (2026-11-22 (1) — 🟡 Log Pickup: "To the email on the order" + "To a different email" (one, the other, or both) — BUILT + STAGED, not pushed; NO SQL, no env vars)

- `CHANGELOG.md` 2026-11-22 (1); rule `DECISIONS.md` → *Local Pickup* (different-email bullet); `TASKS.md` top block (push → first real use). Gate (from `next-app`): `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (the 4 pre-existing `<img>` warnings in `TextDealsManager.tsx`) · `npx vitest run` **2517/2517** (213 files; 10 new in `order-pickup.test.ts`) · `npm run build` exit 0 (dev stopped first, `.next/dev` cleared after the temporary page was deleted, dev restarted after). Checked on a temporary dev page with the save stubbed; not seen behind the admin sign-in or through a real send.
- **Push HELD by the owner (2026-11-22): "I'll push after next updates."** The next session starts from this staged state and the owner pushes everything together afterwards. Session ended with the dev server stopped.

## Start Here (2026-11-21 (7) — 🟢 Owner ran the Spanish-receipts SQL and PUSHED (5) Trade-in sale + (6) Spanish receipts — owner-reported, not checked live by Claude)

- Open: first real trade, first Spanish order, the order-page Language switch first look, translator/attorney review of two Spanish texts, accountant on trade-in tax, check-up ~Sat Dec 5 — `TASKS.md` top two blocks.

## Start Here (2026-11-21 (6) — 🟡→🟢 Spanish receipts: Spanish emails + printouts for Spanish customers, "Print in: English | Español" on every customer print — SQL run + PUSHED in (7))

- One language per order (`orders.customer_language`): set by /es checkout, /es offers, the /es pay page, the counter forms' **Receipt language** switch, the Trade-in **Both receipts** switch, or the order page's **Language** switch. `CHANGELOG.md` 2026-11-21 (6); rules `DECISIONS.md` top entry; `TASKS.md` top block (SQL → push → first look → translator review → check-up ~Dec 5). Gate: tsc 0 · lint 0 errors (4 old warnings, `TextDealsManager.tsx`) · vitest **2507/2507** (213 files; new `spanish-receipts.test.ts` 21) · build 0. Seen in the owner's Chrome on dev (view only): Spanish Print Invoice + Print Order on a real order, the In-store switch, "Both receipts". Not seen: a real Spanish email or checkout.

## Start Here (2026-11-21 (5) — 🟡 Trade-in sale: buy receipt + sale on one screen, one save, each names the other — BUILT + STAGED, not pushed; NO SQL, no env vars)

- Admin → Instant Sale → **Trade-in sale** (`/admin/instant-sale/trade`; also "Trade-in sale →" on the Buy Receipts tabs). `CHANGELOG.md` 2026-11-21 (5); rules `DECISIONS.md` top entry; `TASKS.md` top block (push → first real trade → accountant's answer on tax → check-up ~Dec 5). Gate: tsc 0 · lint 0 errors (4 old warnings) · vitest **2486/2486** · build 0. Checked on a temporary page with the save intercepted (both examples); the real route, prints, emails and the void boxes are not seen yet.

## Start Here (2026-11-21 (4) — 🟢 DEPLOYED by the owner: Local Pickup log (2) + Email History viewer (3); both SQL files run)

- Owner: *"SQL run, pushed"*. Claude did not check production (not asked). Open: the owner's first-use checks (`TASKS.md` top two blocks — pickup test on iPad + iPhone, Print Station copies, click Email History rows, buy receipt "Emailed to … View ›") and Claude's read-only check-up ~Sat Dec 5, 2026 (`order_pickups` rows; `order_emails` since the push with `body_html` null).

## Start Here (2026-11-21 (3) — 🟡 Email History viewer: click a sent email → the email as it went out (order page + buy receipts); every email now keeps its copy — BUILT + STAGED, not pushed; ⛔ SQL `supabase/email-copies-2026-11.sql`; ONE push with (2))

- `CHANGELOG.md` 2026-11-21 (3); `TASKS.md` top block (SQL → one push with the pickup log → first look → check-up ~Dec 5). Older emails rebuilt with a warning; automatic delivery emails cannot be. Gate: tsc 0 · lint 0 errors (4 old warnings) · vitest **2473/2473** · build 0. Real admin rows not seen by Claude.
- 11-21 (2) below: the owner RAN its SQL; it waits for the same push.

## Start Here (2026-11-21 (2) — 🟡 Local Pickup log + pickup sheet — BUILT + STAGED, not pushed; ⛔ SQL `supabase/order-pickups-2026-11.sql` BEFORE the push; no env vars)

- Admin → Orders → a Local Pickup order → **Pickup** card → Log Pickup (who · ID photo + AI fill · ID type / last 4 · finger or paper signature · email box) → store copy + customer copy (Print Here / Print Station) → pickup email. `CHANGELOG.md` 2026-11-21 (2); `TASKS.md` top block (SQL → push → owner's first try on the iPad + iPhone → Print Station → check-up ~Dec 5); runbook `features/local-pickup-log.md`. Gate: tsc 0 · lint 0 errors (4 old warnings) · vitest **2461/2461** · build 0. Nothing behind the admin sign-in and no real Safari touch verified.

## Start Here (2026-11-19 (7) — 🟢 Delivery emails: NEW one-time "expected delivery date" email — SQL RUN + PUSHED by the owner 11-19 (8); ◻ first real package = the test, check-up ~Dec 10)

- `CHANGELOG.md` 2026-11-19 (7); `TASKS.md` top block. Customer gets Shipped → Expected date (once, in transit, carrier date not passed) → Out for delivery → Delivered. Untested against EasyPost until the first package shipped after deploy + SQL. EasyPost itself CONNECTED 11-19 (6).

## Start Here (2026-11-19 (2) — 🟢 Buy receipts for Spanish-speaking sellers: "Seller's copy: English / Español" — SQL RUN + PUSHED by the owner 11-19 (3), with the eBay route removal; ◻ attorney OK of the Spanish statement, first real use, `EBAY_VERIFICATION_TOKEN` delete)

- `CHANGELOG.md` 2026-11-19 (2); rules `DECISIONS.md` top entry; `TASKS.md` top block (SQL → push with 11-19 (1) → attorney / translator OK of the Spanish statement → first real use; check-up ~Dec 10). Español: seller's copy + email in Spanish; shop copy English + the Spanish statement under the English one. English receipts unchanged. Gate: tsc 0 · lint 0 errors (4 old warnings) · vitest **2424/2424** · build 0. Real PDFs + switch clicked at 4 widths (21/21); not checked behind the sign-in or on the printer.

## Start Here (2026-11-18 (12) — 🟡 Temporary `?heroDebug=1` readout REMOVED after the owner confirmed the iPhone hero smooth — BUILT + STAGED, not pushed; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-18 (12); `TASKS.md` top block (push + deploy, then closed). Gate: tsc 0 · lint 0 errors (4 old warnings) · vitest **2424/2424** · build 0 (no readout chunk).

## Start Here (2026-11-18 (10) — 🟢 iPhone hero "double stutter" FIXED at the cause: slideshows B/C mount at pane A's reveal on Safari (were fixed timers mid-spin) — DEPLOYED + confirmed smooth by the owner (11-18 (11)–(12)))

- `CHANGELOG.md` 2026-11-18 (10); rule `DECISIONS.md` top entry; `TASKS.md` top block (push → owner re-runs `/?heroDebug=1` on the iPhone to confirm → Claude removes the readout). Gate: tsc 0 · lint 0 errors (4 old warnings) · vitest **2427/2427** · build 0. Safari path simulated in Chrome (idle callback deleted): 0 slow frames; the real iPhone run is the check.

## Start Here (2026-11-18 (8) — 🟡 iPhone "double stutter" at the hero's first transition: hidden readout `?heroDebug=1` — BUILT + STAGED, not pushed; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-18 (8); `TASKS.md` top block (push → owner opens `/?heroDebug=1` on the iPhone, waits 30 s, Copy report → Claude reads it → fix → remove the readout). Prime suspect (code, not yet proven on the phone): Safari has no `requestIdleCallback`, so `HomeHeroStack` mounts slideshows B and C on fallback timers at 2.5 s and +0.3 s, mid-spin. Gate: tsc 0 · lint 0 errors (4 old warnings) · vitest **2424/2424** · build 0; readout = own 5.5 KB chunk, not in the homepage HTML.

## Start Here (2026-11-18 (6) — 🟡 Hero carousel on iPhone: one hitch at the first new photo — decode upcoming photos ahead + make the preloader really load — 🟢 DEPLOYED (owner, 11-18 (7)); ◻ owner's iPhone look; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-18 (6); rule `DECISIONS.md` top entry; `TASKS.md` top block (push → owner's iPhone look). Owner confirmed 11-18 (4) on desktop: *"live in the browser stutter is gone"*. Gate: tsc 0 · lint 0 errors (4 old warnings) · vitest **2421/2421** · build 0. Desktop trace still 0 skipped frames. iPhone NOT verifiable from here.

## Start Here (2026-11-18 (4) — 🟡 Homepage hero carousel: the tiny hitch as each photo comes onto the screen FIXED (`will-change: transform` on each ring card) — 🟢 DEPLOYED (owner, 11-18 (5)); ◻ owner's look on computer + iPhone; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-18 (4); rule `DECISIONS.md` top entry; `TASKS.md` top block (push → owner watches computer + iPhone). Cause: Chrome's compositor missed one card tile per card step (`missing_tile_count: 1`) → one skipped frame every ~2.7 s; fixed on the real code: 0 skipped frames in two 20 s traces. Gate: tsc 0 · lint 0 errors (4 old warnings) · vitest **2418/2418** · build 0. iPhone not verified.

## Start Here (2026-11-18 (2) — 🟡 Admin → Orders: DELETE eBay / Etsy sales from the site (checkbox + Delete per row, "Delete N eBay / Etsy Sales" for the ticked ones → Recycle Bin → Restore / Delete Forever) — 🟢 SQL RUN + DEPLOYED (2026-11-18 (3), 7:49 PM, after a font-download build failure + retry without cache); ◻ owner's first use)

- `CHANGELOG.md` 2026-11-18 (2); rule `DECISIONS.md` top entry (⛔ hidden via `deleted_at` / `purged_at`, never erased — the row is the sales sweep's "already seen" mark; never touches a product or the marketplace order); `TASKS.md` top block (SQL → push → first use → check-up ~Dec 2). Gate (from `next-app`): `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (the 4 pre-existing `<img>` warnings in `TextDealsManager.tsx`) · `npx vitest run` **2416/2416** (208 files; 19 new in `marketplace-sale-hide.test.ts`) · `npm run build` exit 0 (609 pages). Real panel checked on a temporary dev page with made-up rows (desktop + 375 px, writes intercepted; page deleted after); the route answers 401 signed out. Not seen: the live admin page and a real write (SQL not run yet).

## Start Here (2026-11-16 (5) — 🟡 Instant Sale: SPLIT PAYMENT on the In-store form and the Remote invoice's "Record payment" (e.g. $500 cash + the rest on Zettle; up to 4; must add up to the cent) — 🟢 DEPLOYED (owner, 11-16); ◻ first real split sale; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-16 (5); `TASKS.md` top block (push → first real split sale → check-up ~Dec 14); rule `DECISIONS.md` top entry: online orders stay ONE payment. Stored as `in_store_split` / `remote_split` with the parts in `payment_response.payments` (no new column). Real form checked 52/52 on a temp page (saves intercepted, temp page removed); not seen behind the admin sign-in. Gate (from `next-app`): `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (the 4 pre-existing `<img>` warnings in `TextDealsManager.tsx`) · `npx vitest run` **2397/2397** (207 files; new `split-payment.test.ts` 19) · `npm run build` exit 0 (608 pages).

## Start Here (2026-11-16 (2) — 🟡 Lead emails (evaluation / contact / appointment) → info@ instead of the owner's personal Gmail — BUILT + STAGED, not pushed; no SQL, no env vars)

- ✅ 2026-11-16 (4) — owner pushed + deployed (2) and (3); production not checked by Claude. Read "BUILT + STAGED" below as deployed.
- `CHANGELOG.md` 2026-11-16 (2); `TASKS.md` top block. One shared constant `lib/lead-notification.ts`; a sitewide search (code, DB settings, Netlify variables) found nothing else sending to that Gmail. Gate: tsc 0 · lint 0 errors · vitest **2376/2376** · build 0.
- 11-16 (1) below: SQL run + pushed + deployed by the owner (11:52 AM ET); the fill-in result is the open check.

## Start Here (2026-11-16 (1) — 🟡 eBay / Etsy sales in Admin → Orders (records only, no buyer data) + eBay account-deletion opt-out GRANTED — BUILT + STAGED, not pushed; ⛔ SQL `supabase/marketplace-sale-records-2026-11.sql`; no env vars)

- `CHANGELOG.md` 2026-11-16 (1); rule `DECISIONS.md` top entry; `TASKS.md` top block (SQL → push → first look at the two filled-in sales → ~Nov 17 check that eBay's notices stopped, then remove the webhook route). Gate (from `next-app`): `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (the 4 pre-existing `<img>` warnings) · `npx vitest run` **2373/2373** (205 files) · `npm run build` exit 0. Admin → Orders not seen rendered by Claude (no admin sign-in; rows appear only after the SQL).
- The 11-10 (2) Check Availability batch is still staged and rides the same push.

## Start Here (2026-11-10 (2) — 🟡 Check Availability pieces: gold "Inquire" chip (card, list row, item page), one-label "Check Availability" card button, item page row Check Availability · Save · Call; card-button stylesheet bug fixed ("ADD TO CART ADD" on every card when a ticked piece sorted first) — BUILT + STAGED, not pushed; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-10 (2); rule `DECISIONS.md` top entry; `TASKS.md` top block (◻ push + deploy → phone look on Newest arrivals → check-up ~Nov 19). Gate (from `next-app`): `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (the 4 pre-existing `<img>` warnings in `TextDealsManager.tsx`) · `npx vitest run` **2361/2361** (203 files; 3 new in `availability-check.test.ts`) · `npm run build` exit 0 (dev stopped first, restarted after). Checked on the dev server at 360/375/1024/1278px, EN + ES; production NOT changed until the push (live Newest arrivals still shows the bug).
- Everything in the 11-09 (1) block below is unchanged and still open.

## Start Here (2026-11-09 (3) — 🟢 Tax Exempt: **Add photo & details** on each certificate row + **Add certificate photo** on an exempt order's Tax exemption card (one shared window: photo → AI fills → Save; a filed paper copy stays noted) — DEPLOYED + first use done (owner, 2026-11-10); no SQL, no env vars)

- ✅ **2026-11-10 — owner:** *"pushed and deployed, tested and added tax pic successfully.. form filled in"* (Tina Soriano). Claude did not check production. `CHANGELOG.md` 2026-11-10 (1). Nothing open.
- `CHANGELOG.md` 2026-11-09 (3); rule `DECISIONS.md` → *"Tax-exempt sales"* (11-09 bullet); `TASKS.md` top block (◻ push, then the first use on Tina Soriano's certificate / order NEJ-20261109-JY2RE). Gate (from `next-app`): `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (the 4 pre-existing `<img>` warnings in `TextDealsManager.tsx`) · `npx vitest run` **2358/2358** (203 files; 5 new in `tax-exempt.test.ts`) · `npm run build` exit 0. The dev server on :3007 belonged to another chat and was NOT stopped (Next 16 builds to `.next`, dev uses `.next/dev`); the build passed alongside it. Admin pages not seen by Claude (no admin sign-in).
- Everything in the 11-09 (1) block below is unchanged.

## Start Here (2026-11-09 (1) — 🟡 "Photos are a first look": every free evaluation / photo-submission spot now says the evaluation is almost always in person; "Outside Southwest Florida" sellers told plainly — DEPLOYED (owner, 11-09 (2)); IndexNow 200 ×22; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-09 (1); rule `DECISIONS.md` top entry; `TASKS.md` top block (pushed + deployed by the owner, IndexNow 200 ×22 — open = the check-up ~Wed Dec 9; production not otherwise checked by Claude). Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings, `TextDealsManager.tsx`) · `npx vitest run` **2353/2353** (203 files; 2 new in `inquiry-fields.test.ts`) · `npm run build` exit 0 (dev stopped first, restarted after).
- Everything in the 11-08 (3) and 11-05 (6) blocks below is unchanged and still open.

## Start Here (2026-11-08 (3) — 🟢 Session CLOSED; the Admin → Messages accordion is DEPLOYED (owner); nothing to push; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-08 (3). Next: the owner's first look at real messages (`TASKS.md` top block); then the 11-05 items below (EasyPost key ~Nov 11, check-ups ~Nov 19) and the overdue dated check-ups. Sister-site links: leave as is (owner, 11-08) — `DECISIONS.md`.

## Start Here (2026-11-08 (1) — 🟡 Admin → Messages: every message starts collapsed and opens to labelled lines (Appointment, Name, Phone, Email, Location, Preferred contact, Source → Message box → Photos) — DEPLOYED (owner, 11-08 (2)); nothing to push; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-08 (1); rule `DECISIONS.md` top entry; `TASKS.md` top block (pushed + deployed by the owner 11-08 (2); production not checked by Claude — open = the owner's first look at the live inbox). Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings, `TextDealsManager.tsx`) · `npx vitest run` **2351/2351** (203 files; 11 new in `admin-message-body.test.ts`) · `npm run build` exit 0 (dev stopped first, `.next/dev` cleared after the temporary check page was deleted, dev restarted after).
- Everything in the 11-05 (6) block below is unchanged and still open.

## Start Here (2026-11-05 (6) — 🟢 Session CLOSED; everything built this session is DEPLOYED; nothing to push)

- Delivery tracking emails: deployed; **11-19 (6): CONNECTED** (owner: $20 landed, Production key, 2 Netlify variables, redeploy, Connect) — the first real shipment is the test. Then 2 Netlify variables + redeploy + Connect (`TASKS.md` delivery block).
- Check Availability: deployed after the SQL; first use = tick a partner piece (`TASKS.md` top block). Both check-ups ~Thu Nov 19. Older dated items still due: Ads ~Nov 3 / ~Nov 4, store hours / Yelp ~Nov 6.

## Start Here (2026-11-05 (4)–(5) — 🟡 Check Availability — per-item "Confirm availability first": ask first (no payment) → owner's 48-hour Buy link or "sold" — SQL RUN + DEPLOYED (owner, 11-05 (5)); ◻ first ticked item + first real request; no env vars)

- `CHANGELOG.md` 2026-11-05 (4); rule `DECISIONS.md` top entry; runbook `features/availability-check.md`; `TASKS.md` top block (SQL → push → tick a partner piece → first real request → check-up ~Nov 19). Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings, `TextDealsManager.tsx`) · `npx vitest run` **2340/2340** (202 files; 20 new in `availability-check.test.ts`, one existing guard in `offers.test.ts` updated) · `npm run build` exit 0 (dev stopped first, restarted after) · dev server (LIVE Supabase, SQL NOT run): item page, `/shop`, `/availability/<id>`, `/meta-checkout` all 200; the item still shows Add to Cart + Make an Offer (the new column degrades alone); `/offer/<id>` shows "isn't taking offers" until the SQL runs (expected — `kind` is read).
- Delivery tracking (11-05 (2)–(3)) is deployed but waits on EasyPost: the production key needs a positive wallet balance; the owner's $20 bank funding is pending (check ~Nov 11, `TASKS.md` delivery block step 3).

## Start Here (2026-11-05 (2) — 🟡 Delivery tracking emails — Shipped (Track button) → Out for delivery → Delivered, automatic via EasyPost — SQL RUN + DEPLOYED (owner, 11-05 (3)); ◻ EasyPost sign-up; ⛔ new Netlify env vars `EASYPOST_API_KEY` + `EASYPOST_WEBHOOK_SECRET` + redeploy + Settings → Delivery Tracking → Connect)

- `CHANGELOG.md` 2026-11-05 (2); rule `DECISIONS.md` top entry; runbook `features/delivery-tracking.md`; `TASKS.md` top block (SQL → push → EasyPost sign-up → two Netlify variables + redeploy → Settings → Delivery Tracking → Connect → first real shipment). Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings, `TextDealsManager.tsx`) · `npx vitest run` **2320/2320** (201 files) · `npm run build` exit 0 (dev stopped first, restarted after).
- Not tested against EasyPost (no account yet) — the first real shipment is the check. Still due from before: the Ads check-ups ~Nov 3 / ~Nov 4 and store hours / Yelp ~Nov 6.

## Start Here (2026-11-05 (1) — 🟢 Session CLOSED; Add Subscriber with text deals + Edit any row / Combine are DEPLOYED (owner, SQL run first); nothing to push; no SQL, no env vars pending)

- `CHANGELOG.md` 2026-11-05 (1) lists the session. Last gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings) · `npx vitest run` 2291/2291 · `npm run build` exit 0. Production not checked by Claude (not asked).
- **Next:** the owner's first real Combine (Admin → Subscribers → Edit the customer's email row → type their number → Save → Combine) and first manual text add (`TASKS.md` top two blocks); the dated check-ups in `TASKS.md` — Competitors campaign (~Nov 3) and the Ads budget call + Lee County (~Nov 4) are now DUE; store hours / Yelp ~Nov 6.

## Start Here (2026-11-02 (3) — 🟢 (1) Add Subscriber with text deals + (2) Edit any row / Combine DEPLOYED by the owner, `supabase/subscriber-merge-2026-11.sql` RUN first; nothing staged-but-unpushed except docs; no SQL, no env vars pending)

- Owner: *"SQL run, pushed"*. `CHANGELOG.md` 2026-11-02 (3). Production not checked by Claude (not asked). **Open (`TASKS.md` top two blocks):** combine the customer's two rows (Edit the email row → type their number → Save → Combine) and the first manual text add — both are the first real checks against the live database and Twilio. Where the (1)–(2) blocks below say "STAGED" / "not pushed" / "SQL first", read "deployed".

## Start Here (2026-11-02 (2) — 🟡 Subscribers: Edit works on every row (text-only too) + COMBINE an email row with a text row (both directions) — BUILT + STAGED with (1), not pushed; ⛔ run `supabase/subscriber-merge-2026-11.sql` BEFORE the push; no env vars)

- `CHANGELOG.md` 2026-11-02 (2); rule `DECISIONS.md` top entry; `TASKS.md` top block. Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings) · `npx vitest run` **2291/2291** · `npm run build` exit 0. **Next (owner):** SQL → push + deploy → combine the customer's two rows (the first real check).

## Start Here (2026-11-02 (1) — 🟡 Admin → Subscribers: Add Subscriber can sign a customer up for text deals (mobile number + "Sign them up for text deals." → same "reply YES" text) — BUILT + STAGED, not pushed; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-02 (1); rule `DECISIONS.md` top entry; `TASKS.md` top block. Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings) · `npx vitest run` **2281/2281** · `npm run build` exit 0 (dev stopped first, restarted after). **Next (owner):** push + deploy, then the first real add (the check against real Twilio).

## Start Here (2026-11-01 (19) — 🟢 Session CLOSED; everything built 11-01 is DEPLOYED (owner); nothing to push; no SQL, no env vars pending)

- `CHANGELOG.md` 2026-11-01 (19) lists the session. Last gate: `npx tsc --noEmit` 0 errors; `npm run lint` 0 errors (4 pre-existing `<img>` warnings); `npx vitest run` 2273/2273; `npm run build` exit 0 (dev stopped first). Production not checked by Claude (not asked).
- **Next:** optional phone look at the homepage rating line, the `/card` gold "Leave a [G] Review" pill button and the /sellbymail reviews band (swipe once); the dated check-ups already in `TASKS.md` — Competitors campaign ~Tue Nov 3, Ads budget call + Lee County ~Tue Nov 4, store-hours/Yelp re-read ~Fri Nov 6.

## Start Here (2026-11-01 (18) — 🟢 (12)–(17) DEPLOYED by the owner: /sellbymail trust redesign, Google logo once per section (+ /card pill), stars/logo alignment, rating-line stars on a computer; nothing pending to push; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-01 (18). Production not checked by Claude (not asked). Open (`TASKS.md`): optional phone look at the homepage rating line + the /card pill button.

## Start Here (2026-11-01 (17) — 🟡 ONE push carries (12)–(17): /sellbymail trust redesign, Google logo once per section (+ /card pill), stars/logo alignment, and (17) the rating-line stars on a computer; BUILT + STAGED, not pushed; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-01 (17). Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings) · `npx vitest run` **2273/2273** · `npm run build` exit 0 (dev stopped first, restarted after). **Next (owner):** push + deploy.

## Start Here (2026-11-01 (16) — 🟡 ONE push carries (12) /sellbymail trust redesign + (13)–(15) Google logo once per section (+ /card pill) + (16) stars/logo vertical alignment; BUILT + STAGED, not pushed; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-01 (16). Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings) · `npx vitest run` **2273/2273** · `npm run build` exit 0 (dev stopped first, restarted after). **Next (owner):** push + deploy.

## Start Here (2026-11-01 (15) — 🟡 ONE push carries (12) /sellbymail trust redesign + (13)–(15) Google logo once per section sitewide (+ /card pill); BUILT + STAGED, not pushed; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-01 (15); rule `DECISIONS.md` top entry. Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings) · `npx vitest run` **2271/2271** · `npm run build` exit 0 (dev stopped first, restarted after). **Next (owner):** push + deploy. No IndexNow needed (wording on existing pages unchanged; /sellbymail is noindex).

## Start Here (2026-11-01 (13) — 🟡 Google's wordmark on the homepage reviews section, added to the (12) /sellbymail push; BUILT + STAGED, not pushed; no SQL)

- `CHANGELOG.md` 2026-11-01 (13). Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings) · `npx vitest run` **2268/2268** · `npm run build` exit 0 (dev server stopped first, restarted after). **Next (owner):** push + deploy (carries (12) too); pick which of the 9 other "Google" spots get the logo (TASKS first block).

## Start Here (2026-11-01 (12) — 🟡 /sellbymail trust redesign (5-star Google reviews, trust testimonials in the scrolling band, Google's own wordmark) BUILT + STAGED, not pushed; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-01 (12); rule `DECISIONS.md` top entry. Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings) · `npx vitest run` **2266/2266** · `npm run build` exit 0 (`/en/sellbymail` + `/es/sellbymail` prerendered). **Next (owner):** push + deploy. No IndexNow (the page is noindex).

## Start Here (2026-11-01 (11) — 🟢 UNLISTED `/sellbymail` (EN + ES, icons + owner/storefront photos) DEPLOYED; nothing staged-but-unpushed except docs; no SQL, no env vars pending)

- `CHANGELOG.md` 2026-11-01 (9)–(11). Send `https://naplesestatejewelry.com/sellbymail` (lowercase) to the people you choose; the first photo-form request arrives as "Sell by Mail Request". ⛔ Never link it publicly, never submit it to IndexNow / Search Console. Other open items: `TASKS.md` (Google Reviews Save, first eBay minimum, ~Jan 2 review check-up).

## Start Here (2026-11-01 (9)–(10) — 🟡 UNLISTED "Sell to Us by Mail" page `/sellbymail` (EN + ES) with icons + owner/storefront photos (option B) BUILT + STAGED, not pushed; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-01 (9); rule `DECISIONS.md` top entry. Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings) · `npx vitest run` **2262/2262** · `npm run build` exit 0 (`/en/sellbymail` + `/es/sellbymail` prerendered). **Next (owner):** push + deploy, then send `https://naplesestatejewelry.com/sellbymail` (Spanish: `/es/sellbymail`) to the people you choose. ⛔ Never link it publicly.

## Start Here (2026-11-01 (8) — 🟢 Everything from 11-01 is DEPLOYED (eBay minimum, social links, 50+ reviews line + 51 reviews, hover lift, sitewide hover sweep, "Sell Us Bullion & Coins"); nothing staged-but-unpushed except docs; no SQL, no env vars pending)

- `CHANGELOG.md` 2026-11-01 (1)–(8). Open (`TASKS.md`): Save once in Admin → Settings → Google Reviews (if not done); the first eBay minimum on a live item; ~Jan 2, 2027 review check-up. Where the (1)–(7) blocks below say "STAGED" / "not pushed", read "deployed".

## Start Here (2026-11-01 (6)–(7) — 🟡 READY TO PUSH: hover lift on the social buttons + card tiles (5), sitewide hover sweep (6), Sell menu "Sell Us Bullion & Coins" (7) — BUILT + STAGED, not pushed; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-01 (5)–(7); rule `DECISIONS.md` top entry ("EVERY button reacts to hover"). Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings) · `npx vitest run` **2255/2255** · `npm run build` exit 0. **Next (owner):** push + deploy (one push carries (5)–(7)).

## Start Here (2026-11-01 (5) — 🟡 Hover lift on the social buttons + every business-card tile BUILT + STAGED, not pushed; rule "every button reacts to hover" recorded; no SQL, no env vars)

- `CHANGELOG.md` 2026-11-01 (5); rule `DECISIONS.md` top entry. Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings) · `npx vitest run` **2239/2239** · `npm run build` exit 0. **Next (owner):** push + deploy whenever convenient (cosmetic, safe either way).

## Start Here (2026-11-01 (4) — 🟢 DEPLOYED (owner): eBay Best Offer minimum, social links (official logos), "★★★★★ 50+ Google reviews · All five stars" (Admin → Settings → Google Reviews) + 51 reviews; both SQL files run; IndexNow 200 ×10; nothing staged-but-unpushed except docs; no SQL, no env vars pending)

- `CHANGELOG.md` 2026-11-01 (4). Open (`TASKS.md` top blocks): **press Save once in Admin → Settings → Google Reviews**; the first eBay minimum on a live item; the ~Jan 2, 2027 review check-up. Where the (1)–(3) blocks below say "STAGED" / "not pushed" / "SQL first", read "deployed".

## Start Here (2026-11-01 (3) — 🟡 READY TO PUSH after ONE SQL file: the eBay minimum (SQL done), social links, and now "★★★★★ 50+ Google reviews · All five stars" (Admin → Settings → Google Reviews) + 51 reviews — BUILT + STAGED, not pushed; ⛔ run `supabase/google-reviews-2026-11.sql` first; no env vars)

- `CHANGELOG.md` 2026-11-01 (3), (2), (1); `TASKS.md` top three blocks. Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings in `TextDealsManager.tsx`) · `npx vitest run` **2238/2238** (195 files) · `npm run build` exit 0.
- **Next (owner):** run `supabase/google-reviews-2026-11.sql` → push + deploy → in Admin → Settings → Google Reviews press Save once (stores 51). Then Claude: IndexNow for the changed pages.

## Start Here (2026-11-01 (2) — 🟡 READY TO PUSH: social links (Instagram · Facebook · TikTok · Nextdoor, official colour logos) on the homepage, footer, Contact, About, business cards + sameAs, AND the eBay Best Offer minimum (SQL already run by the owner) — BUILT + STAGED, not pushed; no SQL, no env vars pending)

- `CHANGELOG.md` 2026-11-01 (2) (socials) and (1) (eBay minimum); `TASKS.md` top two blocks. Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings in `TextDealsManager.tsx`) · `npx vitest run` **2224/2224** (194 files) · `npm run build` exit 0. Dev check 68/68 at 1280 + 390 px.
- **Next (owner):** push + deploy. Then: IndexNow for the four changed pages (Claude); first minimum on a live eBay item (owner).

## Start Here (2026-11-01 (1) — 🟡 eBay Best Offer **minimum** per item (none / $ off asking / % off asking / fixed $) BUILT + STAGED, not pushed; ⛔ run `supabase/ebay-best-offer-minimum-2026-11.sql` BEFORE the push; no env vars)

- `CHANGELOG.md` 2026-11-01 (1); rule `DECISIONS.md` top entry; `TASKS.md` top block (SQL → push → first real minimum on a live item). Gate: `npx tsc --noEmit` 0 errors · `npm run lint` 0 errors (4 pre-existing `<img>` warnings in `TextDealsManager.tsx`) · `npx vitest run` **2213/2213** (193 files) · `npm run build` exit 0.
- The box lives under "Allow offers" in each item's eBay section; sent as eBay's auto-decline price (minimum − 1¢), recalculated from the current eBay price; minimum items take a full offer update on every price push. Also staged and riding the same push: 10-31 (22), the deleted placeholder image.

## Start Here (2026-10-31 (23) — 🟢 session CLOSED; all 10-31 work DEPLOYED except (22) (placeholder image deleted, staged — rides the next push); no SQL, no env vars pending)

- `CHANGELOG.md` 2026-10-31 (23) lists the day. Open (`TASKS.md`): the owner's first per-item "% off asking price" use; QR artwork on the apex `/magnet`; Ads check-ups ~Nov 3 (Competitors) / ~Nov 4 (budgets) / ~Nov 6 (hours cards).

## Start Here (2026-10-31 (21) — 🟢 Item trade-in "% off / $ off asking price" DEPLOYED (owner), SQL run first; nothing staged-but-unpushed except docs; no SQL, no env vars pending)

- 10-31 (22): the unused `evaluation-desk-placeholder.webp` is DELETED — staged, rides the next push (no SQL, no env vars; nothing references it).
- `CHANGELOG.md` 2026-10-31 (21). Open (`TASKS.md`): the owner's first use (set one item to 20% off, check its product page); QR artwork on the apex `/magnet`; Ads check-ups ~Nov 3 / ~Nov 4 / ~Nov 6. Where the (20) block below says "STAGED" / "not pushed", read "deployed".

## Start Here (2026-10-31 (20) — 🟡 Item trade-in price "% off asking" + "$ off asking" BUILT + STAGED, not pushed; ⛔ run `supabase/product-trade-in-off-asking-2026-10.sql` BEFORE the push; no env vars)

- `CHANGELOG.md` 2026-10-31 (20). Two new choices in the item form's Override Type. The deploy is safe even if the SQL lags (only the two new columns degrade), but the new choices can't be saved until it runs. After: set one item to 20% off and check its product page.

## Start Here (2026-10-31 (19) — 🟢 Everything from 10-31 is DEPLOYED, incl. the Insights per-code Clear button (SQL run, owner cleared the magnet test scan); nothing staged-but-unpushed except docs; no SQL, no env vars pending)

- `CHANGELOG.md` 2026-10-31 (18)–(19). Open (`TASKS.md`): QR artwork on the apex `/magnet`; unused placeholder image (owner's call); Ads check-ups ~Nov 3 / ~Nov 4 / ~Nov 6.

## Start Here (2026-10-31 (18) — 🟡 Admin → Insights "Clear" button per code BUILT + STAGED, not pushed; ⛔ re-run `supabase/qr-scans-2026-10.sql` (adds DELETE) before using it; `/jewelry-appraisal` duplicate-key fix rides along; no env vars)

- `CHANGELOG.md` 2026-10-31 (18). Everything else from 10-31 is deployed (see (17) below). Open: run the SQL, push + deploy, then press Clear on one code and confirm only that code goes to 0.

## Start Here (2026-10-31 (17) — 🟢 Everything from 10-31 is DEPLOYED and live-checked, including (16) no entrance fade on the first page of a visit (46 live pages, 0 blank-outs); nothing staged-but-unpushed except docs; no SQL, no env vars)

- `CHANGELOG.md` 2026-10-31 (16)–(17). Open (`TASKS.md` top blocks): the owner's phone scan of a magnet + a card (page appears once, Insights shows 1 each); QR artwork on the apex `/magnet`; unused placeholder image (owner's call); Ads check-ups ~Nov 3 / ~Nov 4 / ~Nov 6.

## Start Here (2026-10-31 (16) — 🟡 First page of a visit no longer blanks and fades back in (the QR "load, flash, load again") — BUILT + STAGED, not pushed; no SQL, no env vars)

- `CHANGELOG.md` 2026-10-31 (16): `CustomerReveal` skips its entrance fade on a full page load (as it already did on a language switch); page-to-page clicks still fade. Only this file + its test are unpushed. After the push: open `/card` from a QR scan on the phone — it should appear once and stay.

## Start Here (2026-10-31 (15) — 🟢 Everything from 10-31 is DEPLOYED and live-checked (magnet redirect + counters + Insights + photo/reviews + no cookie notice for magnet arrivals); nothing staged-but-unpushed except docs; no SQL, no env vars)

- `CHANGELOG.md` 2026-10-31 (13)–(15). Open (`TASKS.md` top block): the owner's Insights look + first real magnet/card scan; QR artwork on the apex `/magnet`; unused placeholder image (owner's call); Ads check-ups ~Nov 3 (Competitors) / ~Nov 4 (budgets) / ~Nov 6 (hours cards).

## Start Here (2026-10-31 (14) — 🟡 No cookie notice on the first page for car-magnet arrivals — BUILT + STAGED, not pushed (cards already hide it, confirmed live); no SQL, no env vars)

- `CHANGELOG.md` 2026-10-31 (14). Gate: `tsc` 0 · lint 0 errors · **2174/2174** · build 0. After the push: the live notice check (`TASKS.md`).

## Start Here (2026-10-31 (13) — 🟢 DEPLOYED + production-checked: `/magnet` 302 (all variants), scan counters (magnet, /card, /kittcard) at 0, Admin → Insights live, `/free-evaluation` photo + reviews live (EN + ES), IndexNow 200; nothing staged-but-unpushed except docs)

- `CHANGELOG.md` 2026-10-31 (13). Open (`TASKS.md` top block): owner's Insights look + first real scans; QR artwork on the apex `/magnet`; cookie notice on first visits (owner's call); unused placeholder image (owner's call).

## Start Here (2026-10-31 (12) — 🟢 SQL done + live-checked (qr_scans: server key OK, public key blocked, 0 rows); everything from 10-31 (1)–(10) is BUILT + STAGED and READY TO PUSH; no env vars)

- `CHANGELOG.md` 2026-10-31 (11)–(12). After the push: `TASKS.md` top block (Insights look, `/magnet` curls, IndexNow for `/free-evaluation`, phone screenshot).

## Start Here (2026-10-31 (10) — 🟡 Admin → Insights (scan counts + every scan's time, grouped by code) for the car magnets, `/card` and `/kittcard` — BUILT + STAGED with everything from (7)–(9), not pushed; ⛔ run `supabase/qr-scans-2026-10.sql` (renames the magnet table the owner already ran); no env vars)

- `CHANGELOG.md` 2026-10-31 (10); `TASKS.md` top block (SQL → push → Insights look → curls → IndexNow → phone screenshot). Gate: `tsc` 0 · lint 0 errors · **2173/2173** · build 0.

## Start Here (2026-10-31 (9) — 🟡 Car-magnet scan counter (time-only, first-party; Admin → Marketing) BUILT + STAGED with `/magnet`, the photo and the review strip — not pushed; ⛔ run `supabase/magnet-scans-2026-10.sql` (any time); no env vars)

- `CHANGELOG.md` 2026-10-31 (9); `TASKS.md` top block (SQL → push → Admin box → curls → IndexNow → phone screenshot). Gate: `tsc` 0 · lint 0 errors · **2169/2169** · build 0.

## Start Here (2026-10-31 (8) — 🟡 `/free-evaluation`: owner photo after "I'm Chris" (face on the first phone screen) + three verbatim Google reviews under the Call buttons — BUILT + STAGED with `/magnet`, not pushed; no SQL, no env vars)

- `CHANGELOG.md` 2026-10-31 (8); rule `DECISIONS.md` top entry; `TASKS.md` top block (push → IndexNow + `/magnet` curls + phone screenshot). Gate: `tsc` 0 · lint 0 errors · **2165/2165** · build 0. Counting magnet scans is still the owner's call.

## Start Here (2026-10-31 (7) — 🟡 `/magnet` 302 (vehicle-magnet QR → tagged `/free-evaluation`) BUILT + STAGED, not pushed; review strip MOCKUP sent (owner picks placement + quote set); magnet-visit counting = owner's call (no analytics exists); no SQL, no env vars)

- `CHANGELOG.md` 2026-10-31 (7); `TASKS.md` top block. Gate: `tsc` 0 · lint 0 errors · **2160/2160** · build 0.

## Start Here (2026-10-31 (5)–(6) — 🟢 Google Ads: "NEJ Competitors - Search" ENABLED (owner) — $5/day, Eligible (Learning); account **$63/day**; check-ups ~Nov 3 + ~Nov 21; Sellers keeps its `covenant` negative while Competitors runs (DECIDED, owner); no code, no SQL, no env vars)

- `CHANGELOG.md` 2026-10-31 (5)–(6); `TASKS.md` top block; rule `DECISIONS.md` top entry.

## Start Here (2026-10-31 (4) — 🏗️ Google Ads: "NEJ Competitors - Search" (id 24417990404) BUILT and PAUSED — $5/day, 5 competitor names, one ad → `/free-evaluation`, 112 negatives; waits for the owner's "enable"; ⚠️ Sellers has a `covenant` negative (owner's call); no code, no SQL, no env vars)

- `CHANGELOG.md` 2026-10-31 (4); `TASKS.md` top block.

## Start Here (2026-10-31 (2) — 📖 Google Ads on Maps: we're eligible (location asset active, account level) — same format as Covenant's Sponsored card; Covenant showed on "Elemetal" because it bids on competitor names, we don't; nothing changed)

- 📖 `CHANGELOG.md` 2026-10-31 (2). (3): the competitor-name campaign is DRAFTED for review (`TASKS.md` top block) — nothing built; waits for the owner's approval.

## Start Here (2026-10-31 (1) — 🟡 Call buttons beside a Text button now say only "Call" (homepage owner block, `/free-evaluation`, every `/sell/<city>`) — BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 `CHANGELOG.md` 2026-10-31 (1); `TASKS.md` top block. Gate: `tsc` 0 · lint 0 errors · **2156/2156** · build 0. **Next (owner):** push + deploy — the same push carries the staged 10-30 `HOURS` fallback change.

## Start Here (2026-10-30 (5) — session CLOSED — 🟢 GBP Offer "Free Estate Jewelry Evaluations" RENEWED through Dec 31 (Published); 🟢 "New showroom hours" Update post PUBLISHED (storefront photo + Call now); holiday special hours set — Veterans Day + Black Friday open 10–4, Thanksgiving / Christmas Eve / Christmas Closed (pending ≤10 min); main GBP hours edit already approved)

- `CHANGELOG.md` 2026-10-30 (5). Check-ups ~Nov 2 (Update published?) and ~Jan 1 (renew the Offer again) in `TASKS.md`.

## Start Here (2026-10-30 (4) — session CLOSED — 🟢 Store hours now **10 AM–4 PM Mon–Sat, Sunday closed** — LIVE on the site (admin editor, no deploy) + GBP (pending ≤10 min), Bing, Yelp, Facebook, Nextdoor saved and read back; Apple In Review (≤5 business days); 🟡 code fallback + tests BUILT + STAGED, not pushed; satellite edited in its own folder, owner pushes)

- 🟢 `CHANGELOG.md` 2026-10-30 (4) has every before → after + "To reverse". Site pages already render `10:00 AM – 4:00 PM` (curl). Gate on the fallback change: `tsc` 0 · lint 0 errors · **2153/2153** · build 0.
- ✅ Satellite DEPLOYED by the owner 10-30 (*"no need to deploy the main NEJ site"*). ⚠️ **Owner:** (1) the `next-app` fallback/test change just rides the next push, whenever that is (harmless either way — the DB row is the source of truth); (2) done; (3) ✅ decided: the contact-form appointment window stays 10–5 (owner, 10-30); (4) GBP's Google-added *Offers delivery* attribute; (5) the July Nextdoor post that still says 11–3.
- ◻ Check-up **~Nov 6** in `TASKS.md` (top block): Google Search/Maps card, Apple Maps place card, Bing Maps.
- **Staging:** ✅ synced 2026-10-30 — dry run listed exactly the 11 touched files (6 app: `business-location.ts`, `store-hours.ts`, `layout.tsx`, 3 tests · 5 docs), 0 Extras, 1363 total; real run 11 copied, 0 FAILED; follow-up dry run 0. SHA-256 MATCH on `business-location.ts`, `store-hours.ts`, `CHANGELOG.md`; leak check 0 (no `.env*`/`.log` in staging, no stray files in the source root). This staging line was added after the sync and re-synced.

## Start Here (2026-10-30 (3) — 📖 Google Ads: the Gold ad wording swap (#5) re-audited and WITHDRAWN — already in place, "8K–24K" is not the page's words; nothing changed)

- 📖 `CHANGELOG.md` 2026-10-30 (3). Gold CTR already 8.2–8.7% since 10-22 (was 5.6%); both ads carry the proposed lines; Gold's open question is 20 clicks / 0 conv → ~Nov 9 (`TASKS.md` 10-28 (6)–(7) item 5).

## Start Here (2026-10-30 (2) — 🟢 Google Ads: NEJ Coins **$8.00/day** (was $4) + five Spanish keywords added (Pending); account **$58/day**; no code, no SQL, no env vars)

- 🟢 `CHANGELOG.md` 2026-10-30 (2) (before/after + "To reverse"); check-ups **~Nov 13** (Coins) and **~Nov 27** (Spanish) in `TASKS.md` 10-28 (10) block item 5. Owner's reason: coin searches are the cheapest conversions (≈ $43 vs $56) and Coins was budget-starved (~31% lost to budget). No passkey prompt fired for either save on the desk Chrome.

## Start Here (2026-10-30 (1) — 📖 Google Ads early read after the 10-28 changes; nothing changed; no code, no SQL, no env vars)

- 📖 `CHANGELOG.md` 2026-10-30 (1). No account edits since 10-28 3:37 PM. Sellers $45 paces (~$44/day) but clicks flat (~14/day) at a higher CPC (~$3.00 vs $2.28); Lee County ads Eligible, 3 clicks, clean seller terms; no new Google-AI sitelinks. Next: ~Sat Oct 31 look + ~Tue Nov 4 budget call (`TASKS.md` 10-28 (10) block, new item 4).

## Start Here (2026-10-29 (11) — 🟢 `/contact` title "Contact Us & Request an Appointment" DEPLOYED; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 Title + meta description (EN + ES) at `next-app/src/app/[locale]/contact/page.tsx:17–20` now lead with appointments (`CHANGELOG.md` 2026-10-29 (10)). Owner deployed; live titles confirmed, IndexNow 200, Search Console *Indexing requested* for both (`CHANGELOG.md` (11)). Open: check-up ~Nov 26 (`TASKS.md` top block).

## Start Here (2026-10-29 (8) — 🟢 Gift checkout + contact-form appointment request DEPLOYED (owner ran the gift SQL first); nothing staged-but-unpushed except docs; no env vars)

- 🟢 Owner: *"sql run, pushed and deployed too"* (`CHANGELOG.md` 2026-10-29 (8)). **Production checked 10-29 (9) on the owner's ask — everything from this session passes** (pages, refused requests, DB columns, live contact / checkout gift / offer pay box in Chrome, probes; gate re-run green: 2153/2153, build 0). Open: one real appointment request from the owner's phone; the first real gift order (`TASKS.md` top two blocks).

## Start Here (2026-10-29 (7) — 🟡 "🎁 This is a gift" at checkout BUILT + STAGED, not pushed; ⛔ SQL `supabase/order-gift-2026-10.sql` to run BEFORE the push; no env vars)

- 🟡 Checkout gains a gift box (recipient's name, message ≤ 250, price-free gift slip printed from admin, recipient's name to PayPal, buyer types their own card billing); `CHANGELOG.md` 2026-10-29 (7), rule `DECISIONS.md` top entry. Gate green (2153 tests, build 0). **Next (owner):** run the SQL, then push + deploy — the same push carries the appointment box (5)–(6). Then the first real gift order (`TASKS.md` top block).

## Start Here (2026-10-29 (5)–(6) — 🟡 "Request an appointment" on the contact form BUILT + STAGED, not pushed; times 10 AM–5 PM; calendar pages month by month up to 12 months ahead; no SQL, no env vars)

- 🟡 (6): the calendar now shows one month at a time with ‹ › arrows, October 2026 → October 2027, and a "Your day: …" line under it (`CHANGELOG.md` 2026-10-29 (6)). Gate green (2145 tests, build 0). One push carries (5) + (6).

- 🟡 Message Us gains a tick box that opens a calendar + times inside the form; the request arrives in the usual email with the day/time in the subject; the owner confirms by call/text (`CHANGELOG.md` 2026-10-29 (5); rule `DECISIONS.md` top entry). Gate green (2144 tests, build 0). **Next:** owner pushes + deploys; then one real request from a phone to see the email (`TASKS.md` top block).

## Start Here (2026-10-29 (4) — 🟢 Make an Offer hold step on the new pay box DEPLOYED (owner); "How did you hear about us?" LIVE; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 Owner: *"Pushed and deployed"* (`CHANGELOG.md` 2026-10-29 (4)); production not checked by Claude. Open: the first real card offer (PayPal should show an authorization, not a payment) and the Apple Pay wallet test (`TASKS.md` top block items 2–3); the first real "Heard About Us" answer + check-up ~Nov 28 (second block).

## Start Here (2026-10-29 (3) — 🟡 Make an Offer hold step on the new pay box (PayPal + card boxes, "Send offer · Hold $…") BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 **Waiting for the owner's push** (`CHANGELOG.md` 2026-10-29 (3); rule `DECISIONS.md` top entry; `TASKS.md` top block). No Venmo / Apple Pay / Google Pay on offers until a real Apple Pay hold is proven (`TASKS.md` item 3). Checkout's billing boxes moved into a shared component — same behavior, re-checked in dev.
- Gate: `tsc` 0 · lint 0 errors · **2130/2130** (187 files) · build 0. ⛔ Not run: a real card hold or decline.

## Start Here (2026-10-29 (2) — 🟢 "How did you hear about us?" LIVE (owner ran the SQL, pushed + deployed); 🟡 Make an Offer hold step on the new pay box — MOCKUP in progress, no code)

- 🟢 Owner-reported live 10-29; production not checked by Claude. Open: the first real order with an answer → Admin → Orders (`TASKS.md` top block item 3); check-up ~Nov 28. Where the (1) block below says "STAGED" / "not pushed" / "SQL to run", read "done".
- 🟡 The Make an Offer hold step (`/offer/<id>`) still shows PayPal's old buttons only; every other payment uses the new pay box (`CHANGELOG.md` 2026-10-29 (2)). Owner asked for a mockup.

## Start Here (2026-10-29 (1) — 🟡 "How did you hear about us?" card on the Order Received screen BUILT + STAGED, not pushed; ⛔ SQL `supabase/order-heard-about-2026-10.sql` to run BEFORE the push; no env vars)

- 🟡 **Waiting for the owner:** (1) run the SQL in Supabase, (2) push + deploy, (3) after the first real order with an answer, open it in Admin → Orders (`TASKS.md` top block). Record `CHANGELOG.md` 2026-10-29 (1); rule `DECISIONS.md` top entry; runbook `features/paypal-checkout.md` → *How did you hear about us?*
- One optional card under the Order Received buttons: 11 choices + Other (typed), one answer, EN + ES; saved write-once on the paid order; Admin order page → Customer card → **Heard About Us**. Main checkout only; no tally.
- Gate: `tsc` 0 · lint 0 errors · **2119/2119** (186 files) · build 0. ⛔ Not seen: a real save (SQL not run), the admin line (sign-in), a real phone.

## Start Here (2026-10-28 (13)–(19) — 🟢 Declined-card fix + PayPal Advanced Checkout (card boxes, Apple Pay, Google Pay) DEPLOYED; Apple Pay domain registered; no SQL, no env vars)

- (13) Joey Windsor's ring order: two PayPal card declines (7:05 / 7:10 PM), then paid at 7:14 PM — the decline was the card; ⛔ never Cancel / Restore-to-inventory the three leftover attempts (re-lists the sold ring) — `TASKS.md` top block.
- (14) A declined card now reads "declined — NOT charged — try again above" (was "below" — changed 10-28 (16)), the buttons stay live, the next tap reuses the same order, and Netlify logs the reason (`CHANGELOG.md` 2026-10-28 (14); rule `DECISIONS.md` top entry). Gate: `tsc` 0 · lint 0 errors · **2094/2094** · build 0. Not run with a real declined card.
- One push carries (11) + (12) + (14) unless the owner already pushed (11)/(12) — Netlify showed a production deploy at 7:12 PM 10-28.
- (16) The decline line now says "try again **above**" (owner); mockup 1 answers in (wallets on top, billing ticked, Venmo kept, Pay Later off); the owner is requesting PayPal advanced-card approval — build waits for it (`TASKS.md` (15) item 2). Rides the same push as (14).
- (19) ✅ Advanced Checkout **DEPLOYED** (owner) and the **Apple Pay domain registered** in PayPal (`NaplesEstateJewelry.com`). Open: the owner's first-week checks (`TASKS.md` (15) item 2 — iPhone Safari Apple Pay, desktop Chrome Google Pay, first real card / wallet sale). Where (14)/(16)/(18) say "not pushed", read "deployed".
- (18) 🟡 **PayPal Advanced Checkout BUILT + STAGED, not pushed**: card boxes on our page, Apple Pay, Google Pay, Venmo; retry after a decline now gets a new PayPal order (bug fix). Gate: tsc 0 · lint 0 errors · **2109/2109** · build 0. ◻ Owner: push + deploy; then the Apple Pay **Add Domain** step (Claude can do it in Chrome) — `TASKS.md` (15) item 2.
- (17) ✅ PayPal **approved** advanced card payments + Apple Pay + Google Pay (+ Fastlane, Venmo) on the live app 10-28 ~9:10 PM (owner clicked Agree and Submit). Nothing built yet; the Apple Pay domain step waits for the build (`TASKS.md` (15) item 2).

## Start Here (2026-10-28 (11) — 🟡 Diamond guide polish BUILT + STAGED, not pushed: hero padding on phones, chart result box centred, clarity chips name their abbreviation; no SQL, no env vars)

- 🟡 **Waiting for the owner's push** (`CHANGELOG.md` 2026-10-28 (11); `TASKS.md` top block). Files: `src/app/[locale]/diamond-buyers/what-is-my-diamond-worth/page.tsx`, `src/components/GradeChartScale.tsx`, `src/lib/__tests__/diamond-guide.test.ts`.
- ✅ **(12) the same hero padding on the other 11 dark-hero pages** (owner: *"Yes, fix all 11"*; `CHANGELOG.md` 2026-10-28 (12)) — all 48px / 48px at 375px; same push. Gate after (12): `tsc` 0 · lint 0 errors · **2084/2084** · build 0.
- The (10) block below still holds for Google Ads.

## Start Here (2026-10-28 (10) — 🔴 SESSION CLOSED — **next thing to do: the Google Ads performance read ~Sat Oct 31 and the budget call ~Tue Nov 4** (Sellers $45, Lee $5, account $54/day); no code, no SQL, no env vars)

- `TASKS.md` top block = the reminder + the budget rulebook (hold / raise / reverse per campaign, with the numbers); `CHANGELOG.md` 2026-10-28 (10). Nothing staged-but-unpushed except docs. The owner's words: *"check up on the performance soon and possibly adjust budgets"*.

## Start Here (2026-10-28 (9) — 🟢 Google Ads: "NEJ Lee County - Search" reviewed and **ENABLED** at $5/day (10-28 ~3:40 PM); account $54/day; **check-ups ~Oct 30 + ~Nov 4**; no code, no SQL, no env vars)

- `CHANGELOG.md` 2026-10-28 (8) = the build, (9) = the review + enable; `TASKS.md` top block = the Oct 30 ad-review/search-terms look and the Nov 4 continue-or-pause read. Fort Myers + Cape Coral + North Fort Myers (presence), Search only, Maximize clicks $6 cap, three groups (Gold / Sterling / Estate & Inherited), 29 phrase keywords (the 6 Cape Coral ones land on `/sell/cape-coral`), **127 negatives** (the Sellers list + coins/bullion/bars/pawn/prices/mail-in/plate/estate-sale). Sellers $45 + Coins $4 + Lee $5. ⛔ The "Drafts in progress: 1" row on the Campaigns table is the empty wizard draft — ignore.

## Start Here (2026-10-28 (7) — 🟢 Google Ads: NEJ Sellers budget **$45.00/day** since 10-28 ~1:50 PM (was $33; owner's yes + passkey; verified); account $49/day; **check-up ~Wed Nov 11**; no code, no SQL, no env vars)

- `CHANGELOG.md` 2026-10-28 (7); the check-up rule + reversal in `TASKS.md` top block item 1. Recommendations #2–#5 (free-evaluation experiment, Spanish keywords, Lee County campaign, Gold copy) still await the owner's call.

## Start Here (2026-10-28 (6) — 🟡 Google Ads: five ranked recommendations await the owner's call; nothing applied; no code, no SQL, no env vars)

- 📖 `CHANGELOG.md` 2026-10-28 (6); the list with check-up rules = `TASKS.md` top block. #1 **Sellers budget $33 → $45/day** (22–28% of eligible searches lost to budget; needs the owner's passkey), #2 Estate → `/free-evaluation` experiment, #3 five Spanish keywords, #4 a Lee County campaign, #5 Gold ad copy. Hour-of-day: noon–4 PM = 12 of 18 conv on 34% of spend; 8–11 AM = 1 conv on 31% — noted, not acted on.

## Start Here (2026-10-28 (5) — 📖 Google Ads: the impressions drop explained — ads steady, DEMAND fell; nothing changed; no code, no SQL, no env vars)

- 📖 `CHANGELOG.md` 2026-10-28 (5). Impression share 30–40% and lost-to-rank ~40% every week incl. after the pins; all keywords Eligible; no competitor surge; change history clean. The eligible-search pool/day fell from an Oct 23–24 peak (526–551) back to ~280–345, in step with US "sell gold" searches (Trends: lowest of 90 days on Oct 27–28) and gold's steepest weekly drop since June (~$4,052/oz). GBP October ≈ September (monthly only). ⛔ No bid/budget/keyword move for a demand dip (09-23 rule). Nov 9 pin rule now = impression share, not raw impressions (`TASKS.md`). Six IS columns left on the owner's campaigns-table view (harmless; removable on request).

## Start Here (2026-10-28 (4) — 📖 Google Ads AUDIT, read-only, nothing changed; no code, no SQL, no env vars)

- 📖 `CHANGELOG.md` 2026-10-28 (4). No account changes since the 10-26 pins. Life: 472 clicks / $1,038.97 / 20 conv. Both campaigns now "Limited by search volume"; Oct 27 (first full day after the pins) = 85 impr (14-day low) but 14% CTR → watched at ~Nov 9 (`TASKS.md` 10-26 (7) item 1). Last 14 days: 9 of 11 conv are website "Get directions" taps (7) + call taps; **Spanish group 5 conv at $10.37 = best**; Gold 26 clicks / 0 conv; Diamond's first conversion. New sitelink + callout **Eligible**; **no new Google-AI sitelinks**. Brand term 26 clicks / $55.54 (≈ 11% of spend; owner's "leave" stands).

## Start Here (2026-10-28 (2) — 🟢 `/guides` index + the diamond guide with the collapsible color/clarity chart (chart B) DEPLOYED by the owner; live-checked at five widths; IndexNow 200 ×4; Search Console requested 4/4; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 **Deployed 10-28** (`CHANGELOG.md` 2026-10-28 (2)). Live checks: all four URLs 200 with chart B markup; in the owner's Chrome the tap → expand → reload-remembered cycle works on production (key cleared afterwards); 320/375/768/1024/~1044 px with no horizontal overflow; `/guides` 8 cards. IndexNow 200 ×4; Search Console "Indexing requested" 4/4. Open: the owner's counter check on a real phone + a read of the page (`TASKS.md` top block 4–5); check-ups ~Nov 12–19 (Search Console) and ~Nov 26 (`/guides`). Where the lines below say "waiting for the push" / "BUILT + STAGED, not pushed", read "deployed".
- 🔒 **Session CLOSED 2026-10-28 (3)** (`CHANGELOG.md` 2026-10-28 (3)): the owner asked about a GIA / Rapaport chart sheet on the diamond guide → advised against (Rapaport = paid copyrighted list + wholesale asking price sellers would anchor to; GIA artwork = copyright/trademark; the scale itself is already on the page in our words) → owner *"skip that"*; ⛔ recorded in `DECISIONS.md`. No app change; no SQL; nothing to push except docs.

### Earlier the same day (2026-10-27 (10)–(12) + 2026-10-28 (1) — as written before the push)

- 🟡 **Waiting for the owner's push + deploy** (`CHANGELOG.md` 2026-10-27 (10); rule `DECISIONS.md` top entry; `TASKS.md` top block). After the push Claude runs IndexNow for `/guides` + `/es/guides` and asks Search Console to index both.
- What it is: `/guides` lists the seven existing guides (one card each: clay mark, section, the guide's own title, one line, link) and ends with the Free Appraisal + Call band; "Guides" sits in the About menu (between Reviews and Live Metal Prices) and the footer's Company column. Nothing on the guides themselves changed; ⛔ it is an index, never a copy (owner asked about duplicating — advised against).
- 🟡 **Diamond guide (2026-10-27 (11)–(12)) BUILT + STAGED, same push:** `/diamond-buyers/what-is-my-diamond-worth` (EN + ES), seller-framed, with the owner's answers (lab-grown bought at a nominal price; GIA fee = the seller's; old cuts priced as antique) and **the full color + clarity chart** (D–Z, FL–I3, in order, one line each) at `#color-clarity-chart` — the owner's counter reference. 8th card on `/guides`; linked from `/diamond-buyers` and the hallmarks guide; sitemap 0.6. Gate: `tsc` 0 · lint 0 errors · **2082/2082** (183 files) · build 0. Seen in the pane at pane width + 375 px; not on a real phone. After the push: IndexNow + Search Console for both new URLs (EN + ES each). ✅ **Chart B BUILT 10-28** (`CHANGELOG.md` 2026-10-28 (1)) on the owner's *"Build B"*: NEW `src/components/GradeChartScale.tsx` — compact by default (chips; tap a chip → its line in the box under the chips; one line per band), "Show every grade" expands to the full list and is remembered per device and per scale (`localStorage`, try/catch). Same 23 + 11 lines in `page.tsx`; guard test now 5 tests. Gate: `tsc` 0 · lint 0 errors · **2083/2083** (183 files) · build 0. Pane: 375 px EN + ES, tap / expand / reload-remembered checked; 1,883 px compact vs 3,049 px expanded. Staged 10-28 ~7:32 AM (dry run 0). The mockup's two sub-questions went unanswered → built as shown (line under the chips; phone opens expanded once tapped).
- Gate: `tsc` 0 · lint 0 errors · **2078/2078** (182 files) · build 0. Seen in the pane at pane width + 375 px (EN + ES); not seen on a real phone.

## Start Here (2026-10-27 (4)–(7) — 🟡 Verify from My Account, AI caps, paper-copy override, "Not listed" default — DEPLOYED 10-27 (owner-reported); first uses pending; no SQL, no env vars)

- Customers can send their Florida certificate from **My Account → Tax-exempt status** before shopping (also reached from a new homepage line in *Why Buy Estate Gold?*). You get the usual text marked "for their account, no order yet"; approving saves it to their account and checkout drops the tax automatically. Checkout shows "still waiting" while you haven't approved; guests see a line pointing to My Account. Customer AI reads are now capped (5/account/day, 30/day site-wide); past a cap the upload reaches you unread.
- 🟡 **Waiting for the owner:** ~~push + deploy~~ ✅ done 10-27; **live-checked 10-27** (`CHANGELOG.md` 2026-10-27 (8)); the first uses in `TASKS.md` top blocks (a My Account verify with a real certificate; an in-store sale with "I kept a paper copy"). Record `CHANGELOG.md` 2026-10-27 (4)–(7).
- (5) In store with no photo: tick *Customer showed me the physical certificate*, then *I kept a paper copy for our files* OR enter the Florida authorization # — Florida needs a copy or that number (Rules 12A-1.039(3) / 12A-1.038(3)).
- Gate: `tsc` 0 · lint 0 errors · **2072/2072** · build 0. ⛔ Signed-in card states and the account text not seen by Claude.

## Start Here (2026-10-27 (2)–(3) — 🟡 Tax-exempt sales LIVE: owner ran `supabase/tax-exempt-2026-10.sql`, pushed + deployed 10-27; first uses pending; no env vars)

- 🟡 **Waiting for the owner:** ~~(1) run the SQL, (2) push + deploy~~ ✅ done 10-27; **live-checked 10-27** (admin page, both boxes, checkout link, forged codes keep tax, AI refuses a non-certificate — `CHANGELOG.md` 2026-10-27 (3)), (3) the first uses in `TASKS.md` top block (in-store photo + physical copy, a website request approved from the text, the account card). Record `CHANGELOG.md` 2026-10-27 (2); rule `DECISIONS.md` top entry; runbook `features/tax-exempt.md`.
- What it does: Instant Sale (in-store + remote) gets a *Tax-exempt sale* box — AI reads a photo of the Florida certificate, or tick "physical copy seen"; website checkout lets a buyer upload a Florida certificate in the same cart, you approve from a text, their total drops to no tax and they pay right there; signed-in buyers can save it to their account; everything is noted on the order and listed in **Admin → Tax Exempt**.
- Gate: `tsc` 0 · lint 0 errors · **2064/2064** (181 files) · build 0. ⛔ Admin screens, the AI read, the text and the approval round-trip not seen yet (need the SQL + admin sign-in).

## Start Here (2026-10-26 (3)–(10) — session CLOSED; Google Ads: audit, 2 Google-AI sitelinks removed, click-jump explained, "free evaluation" changes APPLIED and corrected on the owner's word; **check-ups dated** ~Oct 28 / ~Oct 30 / ~Nov 9; no code, no SQL, no env vars)

- 🟢 Applied 10-26 ~10 PM (owner: *"do whatever you recommend"*): a "Free … Evaluation" headline **pinned at position 2** in all 6 Sellers RSAs (four headlines replaced — table in `CHANGELOG.md` 2026-10-26 (7)) + NEW sitelink **Showroom or Home Visit → /free-evaluation** (reworded on the owner's word: store first, home visit second) + NEW callout **Free Appraisals**; every ad now has BOTH a "Free … Evaluation" and a "Free … Appraisal" headline pinned at position 2, rotating per search ((8)–(9)). Reversal recipes in (7)–(8); decision rules + baseline in `TASKS.md` top block (**~Nov 9**).
- 🟢 Removed 10-26 9:31 PM: the 2 Google-AI sitelinks (Coins and Bullion, both campaigns); no switch exists to stop them (every control was already off) → **re-check ~Oct 30**, ticket text in `TASKS.md` if they return ((4)).
- 📖 Reads: account $1,000.82 / 455 clicks / 19 conv to date ((3)); the Oct 25–26 click jump = Gold group top-of-page placement, not the sitelinks ((5)); appraisal searches ≈ 6 clicks in 5 weeks → no appraisals ad group ((6)).
- Owner's standing rule from this session: every change gets a dated record + a dated check-up with reversal steps (memory `record-changes-with-dated-checkups`).

## Start Here (2026-10-26 (2) — 🟢 desktop printer for in-store sales DEPLOYED (owner), SQL run; nothing staged-but-unpushed except docs; no env vars)

- 🟢 Owner: *"pushed and deployed"*, then *"Yes, I ran sale-print-requests-2026-10.sql before the push."* (`CHANGELOG.md` 2026-10-26 (2)). Claude did not check production (behind the sign-in; not asked).
- ◻ **Open (`TASKS.md` top block):** reload the Print Station window on the desktop once; the first laptop sale with **Record & send to desktop printer**. Where the (1) block below says "STAGED" / "not pushed", read "deployed".

## Start Here (2026-10-26 (1) — 🟡 In-store sale receipts print on the desktop Print Station BUILT + STAGED, not pushed; ⛔ SQL `supabase/sale-print-requests-2026-10.sql` to run BEFORE the push; no env vars)

- 🟡 **Waiting for the owner:** (1) run the SQL in Supabase, (2) push + deploy, (3) reload the Print Station window on the desktop once, (4) one test sale from the laptop (`TASKS.md` top block). Record `CHANGELOG.md` 2026-10-26 (1); rule `DECISIONS.md` top entry; runbook `features/instant-sale.md`.
- Instant Sale → In-store sale gains **Record & send to desktop printer**, and the "Sale recorded" screen gains **Send to desktop printer** (one copy each press). The station prints them in the same loop as buy receipts and lists **Sale receipts today**.
- Gate: `tsc` 0 · lint 0 errors · **2038/2038** (180 files) · build 0. ⛔ Not seen behind the sign-in, not printed on the real printer.
- Everything older is deployed (block below).

## Start Here (2026-10-25 (31) — session CLOSED; everything DEPLOYED; nothing staged-but-unpushed; no SQL, no env vars)

- 🟢 Deployed this session (`CHANGELOG.md` 2026-10-25 (31) summarizes (16)–(30)): trade-in "% off the asking price"; short admin fields; listing photo uploads that never drop a photo silently (notice in the editor, retry + Try again keep the photo's place); shop Sort / Per page lists (Option B); one desktop product layout; "8k–24k" gold everywhere (IndexNow 200 for 16); the reviews band on product pages (stops on hover, drags).
- ◻ **Open (owner's checks only):** `TASKS.md` top blocks. Dates: GBP Offer renewal ~Nov 1, Google Ads read ~Nov 7, Search Console ~Nov 12–19.
- Last gate: `tsc` 0 · lint 0 errors · **2027/2027** (179 files) · build 0.

## Start Here (2026-10-25 (30) — 🟢 everything DEPLOYED (owner): (26) dropdown lists, (27) one product layout, (28) 8k–24k, (29) reviews band; IndexNow 200 for 16; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 Owner: *"Pushed and deployed."* (`CHANGELOG.md` 2026-10-25 (30)). IndexNow 200 OK for the 16 "8k–24k" URLs.
- ◻ Open — the owner's checks only (`TASKS.md` top blocks). Where the (26)–(29) blocks below say "STAGED" / "not pushed", read "deployed".

## Start Here (2026-10-25 (29) — 🟡 reviews band on product pages (stop on hover, drag both ways; homepage too) BUILT + STAGED, not pushed; one push carries (26)–(29); no SQL, no env vars)

- 🟡 **Waiting for the owner's push** of four changes: (26) shop dropdown lists, (27) one desktop product layout, (28) 8k–24k gold copy, (29) reviews band (`CHANGELOG.md`; `TASKS.md` top blocks). After the push Claude runs IndexNow for (28)'s 16 URLs.
- Gate (29): `tsc` 0 · lint 0 errors · **2027/2027** · build 0. ⛔ Touch drag not tried on a real iPhone/iPad.

## Start Here (2026-10-25 (28) — 🟡 "8k–24k" gold on the product page + `/jewelry-appraisal`, `/sell/<city>`, the inherited-jewelry guide (+333) BUILT + STAGED, not pushed; one push carries (26) + (27) + (28); no SQL, no env vars)

- 🟡 **Waiting for the owner's push** (`CHANGELOG.md` 2026-10-25 (28); `TASKS.md` top). Gate: `tsc` 0 · lint 0 errors · **2022/2022** · build 0. After the push: IndexNow for 16 URLs (Claude).

## Start Here (2026-10-25 (27) — 🟡 product page: 2000px+ uses the 1280–1999px layout BUILT + STAGED, not pushed; one push carries (26) + (27); no SQL, no env vars)

- 🟡 **Waiting for the owner's push** (`CHANGELOG.md` 2026-10-25 (27); rule `DECISIONS.md` top entry; `TASKS.md` top). Rendered at 2133/2560 px: notes + policies under the photos, badges full width below. Gate: `tsc` 0 · lint 0 errors · **2022/2022** · build 0.
- (26) — the shop Sort / Per page lists (Option B) — is staged too, also not pushed.

## Start Here (2026-10-25 (26) — 🟡 shop Sort + "Per page" open lists styled to match the site (Option B, computers only) BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 **Waiting for the owner's push** (`CHANGELOG.md` 2026-10-25 (26); rule `DECISIONS.md` → the shop-select entry; `TASKS.md` top). Measured in dev Chrome: both lists open with the new look, sorting still works; phones unchanged. Gate: `tsc` 0 · lint 0 errors · **2020/2020** · build 0.
- Everything else is deployed (10-25 (25) block below).

## Start Here (2026-10-25 (25) — 🟢 everything DEPLOYED (owner), incl. (24) "Try again" keeps a photo's place; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 Owner: *"Pushed and deployed."* (`CHANGELOG.md` 2026-10-25 (25)). Claude did not check production (behind the sign-in; not asked).
- ◻ Open — the owner's iPad checks only (`TASKS.md` top blocks): Try again on the next failed photo; any failure's reason text → Claude (the clue to the 10-25 failure); the short admin boxes; the trade-in "% off the asking price" choice. Where the (24) block below says "STAGED" / "not pushed", read "deployed". The 10-25 (15) open checks still apply.

## Start Here (2026-10-25 (24) — 🟡 "Try again" puts photos back into their place BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 **Waiting for the owner's push** (`CHANGELOG.md` 2026-10-25 (24); `TASKS.md` top block). Gate: `tsc` 0 · lint 0 errors · **2017/2017** · build 0. ⛔ Not tried on the iPad. Everything else is deployed (10-25 (23) block below).

## Start Here (2026-10-25 (23) — 🟢 everything DEPLOYED (owner): (21) in-editor photo upload notice + retry/fallback/Try again, (22) retried photo keeps its place; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 Owner: *"Pushed and deployed."* (`CHANGELOG.md` 2026-10-25 (23)). Claude did not check production (behind the sign-in; not asked).
- ◻ Open — the owner's iPad checks (`TASKS.md` top blocks): a big library batch on a listing (the notice under "Take photos"; any failure's reason text → Claude); the short admin boxes; the trade-in "% off the asking price" choice. Where the (21)/(22) blocks below say "STAGED" / "not pushed", read "deployed". The 10-25 (15) open checks still apply.

## Start Here (2026-10-25 (22) — 🟡 a retried photo goes back into its place (not the end) BUILT + STAGED, not pushed; one push carries (21) + (22); no SQL, no env vars)

- 🟡 **Waiting for the owner's push** (`CHANGELOG.md` 2026-10-25 (22); `TASKS.md` top block, now covering (21) + (22)). Gate: `tsc` 0 · lint 0 errors · **2014/2014** · build 0. ⛔ Not tried on the iPad.

## Start Here (2026-10-25 (21) — 🟡 listing photo upload: result shown inside the editor, retry-at-end + original fallback + Try again — BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 **Waiting for the owner's push** (`CHANGELOG.md` 2026-10-25 (21); rule `DECISIONS.md` → the photo-prep entry; `TASKS.md` top). Storage proved the 10-25 skipped photo failed on the page (13 of 14 reached the server, twice, the 2nd photo each time); its message was invisible behind the editor.
- Gate: `tsc` 0 · lint 0 errors · **2007/2007** (176 files) · build 0. ⛔ Not tried on the iPad.
- The owner's open editor is safe to save (unused session uploads are deleted on save).

## Start Here (2026-10-25 (20) — 🟢 everything DEPLOYED (owner): (18) short admin fields + (19) listing photo uploads; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 Owner: *"Pushed and deployed."* (`CHANGELOG.md` 2026-10-25 (20)). Claude did not check production (behind the sign-in; not asked).
- ◻ Open — the owner's iPad checks (`TASKS.md` top three blocks): a batch of library photos on a listing ("Received N photos · N added"); the short trade-in / eBay / Etsy / carousel boxes; the trade-in "% off the asking price" choice. Where the (16)/(18)/(19) blocks below say "STAGED" / "not pushed", read "deployed". The 10-25 (15) open checks still apply.

## Start Here (2026-10-25 (19) — 🟡 listing photo uploads no longer drop photos + a "Received N · N added" message BUILT + STAGED, not pushed; one push carries (18) + (19); no SQL, no env vars)

- 🟡 **Waiting for the owner's push** (`CHANGELOG.md` 2026-10-25 (19); rule `DECISIONS.md` top entry; `TASKS.md` top). Edit listing → Photos → library: each photo is released before the next and a failure is named, never silently dropped. The grey ✓ in the iPad picker is Apple's and cannot be changed by the site.
- Gate: `tsc` 0 · lint 0 errors · **2000/2000** (176 files) · build 0. ⛔ Not tried on the iPad.
- The (18) block below rides the same push.

## Start Here (2026-10-25 (18) — 🟡 short admin fields made short (15 fields; trade-in box + "%" on one line) BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 **Waiting for the owner's push** (`CHANGELOG.md` 2026-10-25 (18); rule `DECISIONS.md` top entry; `TASKS.md` top). One CSS change: `.form-field`'s full width moved into `@layer components`, so the 15 fields that already asked for a short width get it (trade-in %, eBay/Etsy %, carousel counts, the inline editor's purity/quantity/length/brand/year/weight/stone). Public forms unchanged (measured).
- Gate: `tsc` 0 · lint 0 errors · **1993/1993** (175 files) · build 0. ⛔ Not seen behind the sign-in or on the iPad.
- The 10-25 (17) block below still applies (the trade-in "% off asking" iPad check can be done after this push).

## Start Here (2026-10-25 (17) — 🟢 Customer Trade-in Price "% off the asking price" DEPLOYED (owner), SQL run; nothing staged-but-unpushed except docs; no env vars)

- 🟢 Owner: *"Pushed and deployed."* (`CHANGELOG.md` 2026-10-25 (17)). Claude did not check production (not asked; the panel is behind the sign-in).
- ◻ Open: the owner's iPad check of the new choice (`TASKS.md` top block, item 3). Where the 10-25 (16) block below says "STAGED" / "not pushed", read "deployed". The 10-25 (15) open checks still apply.

## Start Here (2026-10-25 (16) — 🟡 Customer Trade-in Price "% off the asking price" choice BUILT + STAGED, not pushed; ⛔ SQL `supabase/shop-trade-in-asking-discount-2026-10.sql` to run BEFORE the push; no env vars)

- ✅ **SQL RUN** (owner, 10-25; the check listed both columns, basis default `'melt'`). Only the push + deploy is left; staging re-verified 10-25 (dry run 0).
- 🟡 **Waiting for the owner:** push + deploy (`TASKS.md` top block). Record `CHANGELOG.md` 2026-10-25 (16); rule `DECISIONS.md` top entry; runbook `features/live-metal-pricing.md` → *Customer trade-in price*.
- Admin → Settings → Customer Trade-in Price now offers **Percent over melt value** (unchanged) or **Percent off the asking price** (new). Product pages: asking price × (1 − %); per-item override still wins; same items show the line.
- Gate: `tsc` 0 · lint 0 errors · **1990/1990** (174 files) · build 0. ⛔ The admin panel is not seen behind the sign-in.
- Everything in the 10-25 (15) block below still applies (Meta shop live; the owner's open checks).

## Start Here (2026-10-25 (15) — session CLOSED; everything DEPLOYED; Instagram / Facebook shop LIVE; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 **Meta shop live** (`CHANGELOG.md` 2026-10-25 (15) summarizes (6)–(14)): catalog `28466931839669076` reads `/api/merchant-feed?channel=meta` hourly (Replace) — 61 pieces with brand, quantity, JPEG photos; `.com` verified; checkout → `/meta-checkout` → `/checkout`; shop `997292439422811` Active on the Facebook Page + @naples_estate_jewelry. Rules: `DECISIONS.md` top entry. Map: `STRUCTURE.md` → *Product feeds* row.
- ◻ **Open (owner):** the tagged reel's "View products" + the cow creamer in stock in Instagram; first-week catalog Issues; the iPhone look at `/shop` (sort / per page); the Text Deals test text. Dates: GBP Offer renewal ~Nov 1, Google Ads read ~Nov 7, Search Console ~Nov 12–19.
- Last gate: `tsc` 0 · lint 0 errors · **1977/1977** (173 files) · build 0 · 92 = 43 + 43 + 6.

## Start Here (2026-10-25 (14) — 🟢 everything DEPLOYED; Meta quantity CONFIRMED on the cow creamer (Quantity to sell 1, In stock); nothing staged-but-unpushed except docs; no SQL, no env vars)

- `CHANGELOG.md` 2026-10-25 (14). Open: the owner sees the cow creamer in stock in Instagram; first tagged reel; first-week catalog checks (`TASKS.md` top block).

## Start Here (2026-10-25 (13) — 🟢 everything DEPLOYED, incl. the Meta quantity fix; ◻ confirm "Quantity to sell: 1" on the cow creamer once Meta's upload finishes; nothing staged-but-unpushed except docs; no SQL, no env vars)

- Live Meta feed sends `quantity_to_sell_on_facebook` on all 61 items. Meta's re-upload was still running at 7:55 PM 10-25 (`CHANGELOG.md` 2026-10-25 (13); `TASKS.md` top block, 5e). Where the 10-25 (12) block says "STAGED" / "not pushed", read "deployed".

## Start Here (2026-10-25 (12) — 🟡 Instagram "out of stock" fix (Meta feed sends `quantity_to_sell_on_facebook`) BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 **Waiting for the owner's push.** The shop is published, but Meta stored "Quantity to sell: 0" for every piece, so Instagram shows them out of stock. Record `CHANGELOG.md` 2026-10-25 (12); steps `TASKS.md` top block, 5d.
- Gate: `tsc` 0 · lint 0 errors · **1977/1977** (173 files) · build 0 · 92 = 43 + 43 + 6. Everything else is deployed (block below).

## Start Here (2026-10-25 (11) — 🟢 Instagram / Facebook shop PUBLISHED, both channels Active; everything DEPLOYED; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 Meta shop live: catalog 61 items (hourly feed), checkout → `/meta-checkout` → `/checkout`, Facebook Page + @naples_estate_jewelry Active (`CHANGELOG.md` 2026-10-25 (11)).
- ◻ **Owner:** first reel with **Tag products**; first week: catalog Issues + a sold piece dropping off within the hour (`TASKS.md` top block, 5c + 6). Also still open: the iPhone look at `/shop` (sort / per page); the Text Deals test text.

## Start Here (2026-10-25 (10) — 🟢 everything DEPLOYED; Meta checkout URL submitted + tested; ◻ **Publish shop** waits on one owner decision; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 `/meta-checkout` live; Meta's own test landed on /checkout with the right 2 pieces (`CHANGELOG.md` 2026-10-25 (10)).
- ◻ **Owner's call:** Meta greys out Publish until "Optimize your shop" is confirmed, and its only option is "Display ratings and reviews from your website" + a rights statement. Claude cancelled it; yes → Confirm → Publish (`TASKS.md` top block, 5b).
- Where the 10-25 (9) block says "STAGED" / "not pushed", read "deployed".

## Start Here (2026-10-25 (9) — 🟡 Meta shop CREATED + submitted, shipping profile saved; the required checkout URL page `/meta-checkout` BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 **Waiting for the owner's push:** `/meta-checkout` (Meta's checkout URL: fills the cart, opens /checkout). Record `CHANGELOG.md` 2026-10-25 (9); steps `TASKS.md` top block, item 5a.
- After the push, Claude: Commerce Manager → checkout URL `https://naplesestatejewelry.com/meta-checkout` → test → **Publish shop**. Then tags in reels, once Meta approves.
- Gate: `tsc` 0 · lint 0 errors · **1975/1975** (173 files) · build 0 · 92 = 43 + 43 + 6. Everything older is deployed (block below).

## Start Here (2026-10-25 (8) — 🟢 everything DEPLOYED (owner); Meta catalog LIVE: `.com` verified, hourly feed, 61 products, 0 issues; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 Deployed: the Meta feed + JPEG photo route + verification tag (10-25 (7)) and the shop sort / "Products per page" boxes (10-25 (3)+(4)). Record `CHANGELOG.md` 2026-10-25 (8).
- ◻ **Owner:** Commerce Manager → Shops → connect the catalog to Instagram `naples_estate_jewelry` → submit for review; then tag products in reels once approved. First week: catalog Issues + a sold piece dropping off within the hour (`TASKS.md` top block). Also the iPhone look at `/shop` (sort / per page).
- Where the 10-25 (7) and (3)/(4) blocks below say "STAGED" / "not pushed", read "deployed".

## Start Here (2026-10-25 (7) — 🟡 Instagram shop part 1: Meta catalog CREATED (empty) + `.com` added to Meta; Meta feed + JPEG image route + verification tag BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 **Waiting for the owner's push** (one push also carries the 10-25 (3)+(4) shop sort / "Products per page" changes below). Record `CHANGELOG.md` 2026-10-25 (7); rule `DECISIONS.md` top entry; steps `TASKS.md` top block.
- After the push, Claude: verify `.com` in Meta Domains, add the hourly Replace feed `…/api/merchant-feed?channel=meta` to catalog `28466931839669076`, read the first upload. Then the owner submits the shop for review (Claude stops before that).
- ✅ Google Merchant Center read 10-25: 60/60 Approved, daily fetch running (`CHANGELOG.md` 2026-10-25 (6)).
- Gate: `tsc` 0 · lint 0 errors · **1966/1966** (172 files) · build 0 · 92 = 43 + 43 + 6.

## Start Here (2026-10-25 (5) — session CLOSED; 🟡 the shop sort + "Products per page" changes are STAGED, not pushed (owner: "will push later today"); no SQL, no env vars)

- 🟡 **Waiting for the owner's push:** 2026-10-25 (3) + (4) — the `/shop` toolbar sort box and the "Products per page" box back to their original small bold size on phones/tablets (real 16px select laid invisibly over a label, so no iOS zoom), and "Per page" beside its box on phones. Staging holds both (synced, follow-up dry run 0). After the push: the owner's iPhone check (`TASKS.md` top block, items 2–3).
- 🟢 **Deployed earlier this session:** the Text Deals form (photos first, Comparable price, Metal + Purity, Size, Description) + the list-format text; SQL run. ◻ Open: the owner's test text on the iPhone, then the first real deal (`TASKS.md` 2026-10-24 block, item 3).
- Last gate: `tsc` 0 · lint 0 errors (4 old `<img>` warnings) · **1956/1956** (171 files) · build 0 · 92 = 43 + 43 + 6. Record `CHANGELOG.md` 2026-10-25 (5).
- Still open from before (unchanged): the ~Nov 1 GBP Offer post renewal; the ~Nov 7 Google Ads read; Search Console ~Nov 12–19 for the Native American guide.

## Start Here (2026-10-25 (4) — 🟡 shop sort box + "Products per page" box back to their original small size on phones/tablets, "Per page" beside its box — BUILT + STAGED, not pushed; no SQL, no env vars)

- (4) on top of (3) below: the "Products per page" box got the same treatment, and on phones "Per page" now sits right beside its box, centred (`CHANGELOG.md` 2026-10-25 (4)). Gate: `tsc` 0 · lint 0 errors · **1956/1956** · build 0 · 92. One push carries both.

## Start Here (2026-10-25 (3) — 🟡 shop sort box back to its original small size on phones/tablets BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 **Built and staged** (`CHANGELOG.md` 2026-10-25 (3); rule `DECISIONS.md` top entry; `TASKS.md` top): the `/shop` toolbar's sort box ("Inventory order") reads 0.78rem bold again on phones and tablets — the choice is a label with the real 16px select laid over it, invisible, so iPhone still does not zoom. Desktop unchanged.
- Gate: `tsc` 0 · lint 0 errors · **1954/1954** · build 0 · 92 = 43 + 43 + 6. ⛔ Not seen on a real iPhone / iPad.
- The 10-25 (2) block below (Text Deals deployed; the owner's test text) still applies.

## Start Here (2026-10-25 (2) — 🟢 Text Deals form + list-format text DEPLOYED (owner), SQL run; nothing staged-but-unpushed except docs; no env vars)

- 🟢 Owner: *"pushed and deployed.. form looks good.. will send test txt later"* (`CHANGELOG.md` 2026-10-25 (2)). Claude did not check production (behind the sign-in; not asked).
- ◻ Open: the owner's test text on the iPhone (the list layout), then the first real deal (`TASKS.md` top block, item 3). Where the blocks below say "STAGED" / "not pushed" / "SQL to run", read "deployed" / "run".

## Start Here (2026-10-24 (2) — 🟡 Text Deals form changes + the text as a LIST (layout B, "Our price") BUILT + STAGED, not pushed; ⛔ SQL `supabase/text-deals-details-2026-10.sql` to run BEFORE the push; no env vars)

- ✅ **SQL RUN** (owner, 10-25; the check listed all five columns). Only the push + deploy is left; staging re-verified 10-25 (dry run 0, hashes MATCH).
- (2) on top of (1) below: the deal text is now one box per line — Item / Metal / Size / Comparable retail / Our price, then the description, the closing message, and Reply STOP on its own line (`CHANGELOG.md` 2026-10-24 (2)). Gate: `tsc` 0 · lint 0 errors · **1951/1951** · build 0 · 92. One push carries both.

## Start Here (2026-10-24 (1) — 🟡 Text Deals form changes BUILT + STAGED, not pushed; ⛔ SQL `supabase/text-deals-details-2026-10.sql` to run BEFORE the push; no env vars)

- 🟡 **Built and staged** (`CHANGELOG.md` 2026-10-24 (1); rule `DECISIONS.md` top entry; `TASKS.md` top): Admin → Text Deals — photos can go first (nothing else typed); new **Comparable price** (optional, "Comparable retail: $X" in the words only), **Metal** + **Purity** (must-pick, "Other / leave off"), **Size / length** (optional), **Description** (optional, 1,000 chars, line breaks kept); "One line" → **What it is**; the picture line is built from Purity + Metal + What it is + Size; the text is paragraphs, cap 1,500.
- Gate: `tsc` 0 · lint 0 errors · **1951/1951** · build 0 · 92 = 43 + 43 + 6.
- ⛔ Not seen behind the sign-in, no real Preview / test text yet. Everything older is deployed (block below).

## Start Here (2026-10-22 (13) — session CLOSED; all app code DEPLOYED (owner); nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 Owner: *"are we done?"* → done (`CHANGELOG.md` 2026-10-22 (13)). Live: `/estate-jewelry` keyword additions + Signed & Designer section + the NEW `/estate-jewelry/native-american-jewelry` guide (EN+ES), IndexNow 200 ×4, GSC requested ×4. Google Ads: `"jewelry appraisal"` → `/jewelry-appraisal`; Sellers **$33/day** (account $37); 7 ads re-headlined for the near-me / sell-silver / sell-jewelry searches (+ "Sell Jewelry for Cash"); 4 new callouts; Coins Types snippet; "Sell Scrap Gold" sitelink; Google's dynamic sitelinks / callouts / snippets OFF and its two sitelinks removed; `"cash for gold"` running. Nextdoor cancelled (runs to Nov 11); Yelp $5/day untouched. Last gate: `tsc` 0 · lint 0 errors · **1945/1945** · build 0.
- ◻ Open: Google's reviews of the new assets (< 1 day); the **~Nov 7** Google Ads read (`TASKS.md` 10-22 blocks); Search Console ~Nov 12–19 for the new guide's queries; optional iPhone look at the two pages; a real Native American photo for the guide some day.
- ⛔ Owner's standing priority (10-22): coins and bullion are LOW priority next to jewelry, gold and silver.

## Start Here (2026-10-22 (6) — 💵 ad spend moved: Nextdoor subscription CANCELLED (runs to Nov 11, no further charge); Google NEJ Sellers $28 → $33/day (account $37/day); Yelp unchanged at $5/day)

- Applied on the owner's yes, both read back after a reload (`CHANGELOG.md` 2026-10-22 (6)); the owner completed Google's passkey. Read in `CHANGELOG.md` 2026-10-22 (5).

## Start Here (2026-10-22 (3) — 📖 Google Ads read (read-only, nothing changed); one keyword URL change awaits the owner's yes; nothing staged-but-unpushed except docs)

- 📖 Life: 386 clicks · $839.95 · 14 conversions ($60 each); Sellers $28/day since 10-12 (the only change since 10-10); this week (Oct 19–22) 5 conversions for $134, last week 1 for $229 (`CHANGELOG.md` 2026-10-22 (3)).
- ✅ APPLIED 10-22 (owner's yes): `"jewelry appraisal"` keyword → final URL `/jewelry-appraisal`, "Pending / Under review" (`CHANGELOG.md` 2026-10-22 (4)); re-read in a few days. Keep `"sell jewelry"` (real seller searches). No Maximize conversions. Re-read at ~30 conversions.

## Start Here (2026-10-22 (2) — 🟢 `/estate-jewelry` keywords + NEW Native American guide DEPLOYED (owner) + verified live + IndexNow 200 for 4 + GSC Request Indexing for all 4; nothing staged-but-unpushed except docs)

- 🟢 Owner: *"pushed and deployed"*. Claude: production curl — all 4 URLs 200 with the new content, sitemap lists the guide; IndexNow 200 OK for 4; Search Console (desk Chrome): both guide URLs "unknown to Google" → Indexing requested; both estate pages already indexed → re-crawl requested (`CHANGELOG.md` 2026-10-22 (2)).
- ◻ Left: an optional iPhone look; a real photo for the guide some day; read Search Console in ~3–4 weeks (turquoise / navajo / zuni / designer queries). Where the block below says "STAGED" / "not pushed", read "deployed".

## Start Here (2026-10-22 — 🟡 `/estate-jewelry` keywords + NEW Native American guide BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 **Built and staged, waiting for the owner's push** (`CHANGELOG.md` 2026-10-22 (1); rule `DECISIONS.md` top entry; `TASKS.md` top): `/estate-jewelry` names more eras, stones and sterling silver next to gold and platinum, gains a **Signed & Designer Jewelry** section (24 makers in three groups, David Webb included) and a band to the NEW guide **`/estate-jewelry/native-american-jewelry`** ("most of the value is in the artist"), EN + ES. `/faq` and `/silver-services` touched by one sentence each; sitemap updated.
- Gate: `tsc` 0 · lint 0 errors · **1945/1945** · build 0. ⛔ Not seen on a real phone or in production.
- ◻ After the push: IndexNow for 4 URLs (Claude runs it); GSC Request Indexing for the guide (EN) optional. The 10-21 (9) block below otherwise still applies.

## Start Here (2026-10-21 (9) — session CLOSED; everything from 10-21 DEPLOYED (owner); nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 Owner: *"update docs and end session"* (`CHANGELOG.md` 2026-10-21 (9)). Live: photo-ID wording · Instant Sale (In-store + Remote sale + Save draft) · the one-page paper receipt + Record & print · in-store email fixes. Last gate: `tsc` 0 · lint 0 errors · **1938/1938** · build 0 · 90 = 42 + 42 + 6.
- ◻ Open — the owner's first uses only (`TASKS.md` top two blocks). When the business Zelle is approved: one line, `ZELLE_PAY_TO` in `next-app/src/lib/remote-sale.ts` + its test.

## Start Here (2026-10-21 (8) — 🟢 everything from 10-21 DEPLOYED (owner); nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 Owner: *"Pushed and deployed."* — the one-page paper receipt (Record & print receipt + the order page's Print), the in-store email fixes, no photo / no box, the kept photo space (`CHANGELOG.md` 2026-10-21 (8)). Claude did not check production (behind the sign-in).
- ◻ Open — the owner's first uses (`TASKS.md` top two blocks): Record & print on the real printer (one page?); an older order's Print; the next in-store receipt email; a two-item in-store sale with a photo; a remote invoice to yourself; the first draft. Where the blocks below say "STAGED" / "not pushed", read "deployed".

## Start Here (2026-10-21 (5) — 🟡 one-page paper receipt + "Record & print receipt" + in-store email fixes BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 Built and staged (`CHANGELOG.md` 2026-10-21 (5); rule `DECISIONS.md` top entry; `TASKS.md` top): In-store sale gains **Record & print receipt** (prints the new ONE-page receipt in place); the order page's **Print** uses the same paper (was the email's HTML — 2 pages for 1 item); the in-store receipt email says how/when it was paid and drops the shipping lines and the pickup block.
- (6) + (7) on the owner's asks before the push: **no photo, no box** on the paper and in the email, and the email keeps the empty photo space so titles line up on a phone (`CHANGELOG.md` 2026-10-21 (6), (7)).
- Gate: `tsc` 0 · lint 0 errors · **1938/1938** · build 0 · 90. Measured 1 page for 1 / 3 / 9 items, shipped, and no photos. ⛔ Not seen on a real printer or behind the sign-in.
- Everything older is deployed (block below).

## Start Here (2026-10-21 (4) — 🟢 everything from 10-21 DEPLOYED (owner); SQL fully run; nothing staged-but-unpushed except docs; no env vars)

- 🟢 Owner: *"Re-ran the SQL and pushed + deployed."* Live (owner's word; Claude did not check production — the Instant Sale pages are behind the sign-in): (1) photo-ID wording on three seller pages, (2) Instant Sale (In-store sale with several items + photos + Email copy; Remote sale invoices with the PayPal pay link), (3) Save draft. `supabase/remote-sales-2026-10.sql` run with both sections.
- ✅ IndexNow 200 OK for the six photo-ID URLs (`CHANGELOG.md` 2026-10-21 (4)).
- ◻ Open — the owner's first real uses (`TASKS.md` top): a two-item in-store sale with a photo; a remote invoice to yourself (then Cancel); the first draft (iPad → laptop). Where the blocks below say "STAGED" / "not pushed" / "SQL to run", read "deployed" / "run".

## Start Here (2026-10-21 (3) — 🟡 Remote sale **Save draft** added before the push; ⛔ run `supabase/remote-sales-2026-10.sql` AGAIN (drafts table); then push)

- Owner asked for Save draft after running the SQL for (2) and before pushing. Built + staged (`CHANGELOG.md` 2026-10-21 (3)): Save draft beside Email invoice; Instant Sale lists **Drafts** (Continue · Delete); a draft is NOT an order; sending deletes the draft; draft photos kept by the Storage clean-up.
- ⛔ **SQL:** the same file again — section 1 already ran (*"ran the sql, got 0"*), section 2 (drafts) is new. Safe to re-run.
- Gate: `tsc` 0 · lint 0 errors · **1929/1929** · build 0 · 90 = 42 + 42 + 6. ⛔ Not seen behind the sign-in.

## Start Here (2026-10-21 (2) — 🟡 Instant Sale BUILT + STAGED, not pushed; ✅ SQL section 1 RUN by the owner (count 0); no env vars)

- ✅ Owner, 10-21: *"ran the sql, got 0"*. Where the bullets below say "SQL to run", read "run" — but see (3) above: the file gained section 2.

- 🟡 **Built and staged, waiting for the SQL + the push** (`CHANGELOG.md` 2026-10-21 (2); rule `DECISIONS.md` top entry; runbook `features/instant-sale.md`; `TASKS.md` top):
  - Admin menu **"In-Store Sale" → "Instant Sale"**: two cards, **In-store sale** and **Remote sale**, plus the Open invoices list. The old address forwards.
  - **In-store sale:** several items (listed or not), an optional photo each (camera or file), **Email copy** that ticks itself when an email is typed.
  - **Remote sale:** the same items → **Email invoice** = an unpaid order + a private `/pay/<link>` (PayPal or a card through the site's checkout) and the ways to pay ticked: Zelle **(239) 304-6229** (owner's number for now), checks to **Naples Estate Jewelry**, call to pay. Paid online it closes itself; Zelle / check → **Record payment**. Nothing is reserved.
- Gate: `tsc` 0 · lint 0 errors · **1925/1925** · build 0 · **90 = 42 + 42 + 6** (+2: the old address is a static redirect per language).
- ⛔ Not verified: the SQL, a real invoice / email / PayPal payment / photo upload, anything behind the sign-in, a real iPad camera. `TASKS.md` top items 3–4 are the owner's tests.
- The 10-21 (1) block below rides the same push.

## Start Here (2026-10-21 (1) — 🟡 "what to bring" + photo ID BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 **Built and staged, waiting for the push** (`CHANGELOG.md` 2026-10-21 (1); rule `DECISIONS.md` top entry; `TASKS.md` top): one sentence telling a seller to bring a government photo ID ("Florida requires it when we buy precious metals"), EN + ES, on `/diamond-buyers` (FAQ "What should I bring…", also in its FAQ schema), `/free-evaluation` (Visit the Showroom) and `/sell` (Bring everything). The city pages already said it.
- Gate: `tsc` 0 · lint 0 errors · **1905/1905** (168 files) · build 0 · 88 = 41 + 41 + 6.
- ⛔ Not seen on a phone or in production. After the push: optional IndexNow for the six URLs (`TASKS.md` top, item 2).
- The 10-20 (4) block below otherwise still applies.

## Start Here (2026-10-20 (4) — session CLOSED; everything from 10-20 DEPLOYED (owner); nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 Owner: *"deployed.. update docs and end session"*. Live, on the owner's word (production not checked by Claude — not asked; these pages are behind the sign-in):
  - (3) Buy Receipts on a phone + no Qty (form, paper, seller's email);
  - (2) In-Store Sale Paid by: Cash App, Venmo, Store credit;
  - (1) In-Store Sale Pickup or ship.
- ◻ **Open, all the owner's first real uses** (`TASKS.md` top three blocks):
  - the Buy Receipts form on the iPhone, and the next printed copy and email without Qty;
  - the next sale paid by Cash App / Venmo / Store credit;
  - the first real shipped in-store sale (receipt shows "Ship to"; Orders → Mark Shipped + tracking).
- Last gate: `tsc` 0 · lint 0 errors · **1901/1901** (168 files) · build 0 · 88 = 41 + 41 + 6. Record `CHANGELOG.md` 2026-10-20 (4).
- Where the blocks below say "STAGED" / "not pushed", read "deployed".

## Start Here (2026-10-20 (3) — 🟡 Buy Receipts phone layout + no Qty BUILT + STAGED, not pushed (rides with (2) Paid by); no SQL, no env vars)

- 🟡 **Built and staged, waiting for the push** (`CHANGELOG.md` 2026-10-20 (3); rule `DECISIONS.md` top entry; runbook `features/buy-receipts.md` → *On a tablet or a phone*; `TASKS.md` top):
  - **Admin → Buy Receipts on a phone** (owner mockup v1): the ID photo / thumbprint strips are no longer squeezed; each item is one line; State + ZIP and ID type + ID last 4 pair up; the items heading stays on one line; the buttons are two to a row.
  - **No Qty box at any size.** The paper and the seller's email show Qty only for an older receipt with a real quantity.
- Gate: `tsc` 0 · lint 0 errors · **1901/1901** · build 0 · 88. Real form 148/148 at 320–1280 px.
- ⛔ Not seen on the owner's iPhone or behind the sign-in.
- The 10-20 (2) In-Store "Paid by" change below is still staged too — one push carries both.

## Start Here (2026-10-20 (2) — 🟢 Pickup or ship DEPLOYED (owner); 🟡 Paid by + Cash App / Venmo / Store credit BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟢 Owner: *"pushed and deployed"* — the 10-20 (1) Pickup or ship change below is live (owner's word). ◻ The first real shipped sale is still the owner's test (`TASKS.md` 10-20 (1) item 2).
- 🟡 **Built and staged, waiting for the push:** In-Store Sale → Paid by now has **Cash App, Venmo, Store credit** (`CHANGELOG.md` 2026-10-20 (2); `TASKS.md` top). Stored as `in_store_cashapp` / `in_store_venmo` / `in_store_store_credit`; the order page labels them. Gate: `tsc` 0 · lint 0 errors · **1893/1893** · build 0 · 88. Real form 13/13 (save intercepted).
- Where the block below says "STAGED, not pushed", read "deployed".

## Start Here (2026-10-20 — 🟡 In-Store Sale "Pickup or ship" BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 **Built and staged, waiting for the owner's push** (`CHANGELOG.md` 2026-10-20 (1); rule `DECISIONS.md` top entry; `TASKS.md` top):
  - Admin → In-Store Sale has a new **3. Pickup or ship** section. Pickup is the default and is unchanged, with an optional mailing address.
  - **Ship** takes a U.S. address and a charge: the website's Insured or Express fee, No charge, or a custom amount. Florida tax applies to a Florida address (item + shipping); out of state there is none.
  - A shipped sale is saved like a shipped web order and waits under Orders (Fulfillment: Pending) until Mark Shipped + tracking.
  - Built from mockup v1 plus the owner's "Custom amount" chip.
- Gate: `tsc` 0 · lint 0 errors · **1893/1893** · build 0 · 88 prerendered. The real form 55/55 in headless Chrome with stand-in data (save intercepted).
- ⛔ Not seen behind the real sign-in; no real sale or receipt yet. After the push, the owner's first shipped sale is the real test (`TASKS.md` top, item 2).
- Everything in the 10-19 (2) block below still applies.

## Start Here (2026-10-19 (2) — 🟢 SEO heroes DEPLOYED (owner) + IndexNow 200 for 4; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 Owner: *"Pushed and deployed."* Claude ran `npm run indexnow -- --urls=/free-evaluation,/es/free-evaluation,/estate-jewelry,/es/estate-jewelry` → **IndexNow 200 OK for 4 URLs** (`CHANGELOG.md` 2026-10-19 (2)). Production was not fetched by Claude (not asked).
- ✅ GSC Request Indexing done 10-19 for `/estate-jewelry` + `/free-evaluation` (EN; both "Indexing requested"); ES left to the normal recrawl.
- ◻ Left: an optional iPhone look (`TASKS.md` top item 3); read Search Console in ~3–4 weeks. Where the block below says "STAGED" / "not pushed", read "deployed".

## Start Here (2026-10-19 — 🟡 SEO heroes BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 **BUILT + STAGED, awaiting the owner's push** (`CHANGELOG.md` 2026-10-19 (1); rule `DECISIONS.md` top entry; `TASKS.md` top):
  - `/free-evaluation` H1 is now **"Free Estate Jewelry Appraisal in Naples, FL"**, with the old "Bring Whatever You Have…" under it as a soft-gold line. New intro; description lists the items. The title is unchanged.
  - `/estate-jewelry`: eyebrow **"Estate Jewelry Buyers · Naples, FL"**, new intro, title **"Estate Jewelry Buyers in Naples, FL"**, description adds diamonds and vintage.
  - All of it in EN + ES; "Naples, FL" never splits.
  - Mockup v1 approved. Built from an outside SEO plan, minus the parts that would compete with `/jewelry-appraisal` or drop the phone from the descriptions.
- Gate: `tsc` 0 · lint 0 errors · **1881/1881** · build 0 · 88 prerendered.
- ◻ After the push: IndexNow for the four URLs (Claude runs it). ⛔ Not seen on a real phone.
- The 10-18 (7) block below otherwise still applies (the owner's looks; Google Ads read ~10-19 — judge it, don't touch bids while "Learning").

## Start Here (2026-10-18 (7) — session CLOSED; everything DEPLOYED; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 **Session closed** (`CHANGELOG.md` 2026-10-18 (7)). Three changes shipped today and verified live where they can be seen signed out: the headline letter tails, Admin → Offers **Item details**, and the buyer's "Keep an eye on your email" (+ success screens open at the top). Offer text updates were explored and **shelved**. First real counter-offer sale recorded. Last gate: `tsc` 0 · lint 0 errors · **1877/1877** · build 0 · 88 = 41 + 41 + 6.
- ◻ **Open — the owner's looks** (`TASKS.md` top three blocks): Item details on a real offer (computer + iPhone); the centred line in the next real "We received your offer" email; the headline load-in on the iPhone. Older open items unchanged (block below the 10-18 ones): Accept & charge never used for real; Google Ads read ~10-19 (don't touch bids while "Learning"); buy-receipt draft / "Fill form from ID" first uses; the first sale through each Text Deals mark-sold button.

## Start Here (2026-10-18 (6) — 🟢 everything from 10-18 is DEPLOYED (owner) and VERIFIED LIVE where it can be seen signed out; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 **Live** (`CHANGELOG.md` 2026-10-18 (6)): the headline letter-tail fix (`/`, `/es`), the offer form's Email hint, the centred "Keep an eye on your email" note with the page opening at the top (16/16 against production with a stand-in PayPal, no offer created), and the admin offers data locked when signed out (401).
- ◻ **The owner's own looks:** Admin → Offers → **Item details** on a real offer (computer + iPhone); the centred line in the next real "We received your offer" email; the headline load-in on the iPhone. Where the blocks below say "STAGED" / "not pushed", read "deployed".

## Start Here (2026-10-18 (5) — 🟡 THREE changes BUILT + STAGED, not pushed (one push carries all three, after the owner's next few features); no SQL, no env vars)

- 🟡 **NEW (5): Make an Offer, buyer's side — "Keep an eye on your email… we usually reply within an hour"** on the Offer sent screen (centred note), under the form's Email box, and centred in the "We received your offer" email; plus the success screens now open at the top (a phone used to land on the footer). `CHANGELOG.md` 2026-10-18 (5); `TASKS.md` top. Gate: `tsc` 0 · lint 0 errors · **1877/1877** · build 0 · 88 = 41 + 41 + 6; the real offer page 39/39 with a stand-in PayPal. ⛔ No real email / hold / iPhone seen.
- ℹ️ Offer text updates were explored and **shelved** (4) — `DECISIONS.md` Make an Offer entry.
- The two blocks below ((2) Offers item details, (1) headline tails) ride the same push.

## Start Here (2026-10-18 (2) — 🟡 TWO changes BUILT + STAGED, not pushed (one push carries both); no SQL, no env vars)

- ✅ **First real sale through a counter-offer** (owner, 10-18 — `CHANGELOG.md` 2026-10-18 (3)). The owner will push the staged work after the next few features.

- 🟡 **Admin → Offers "Item details" dropdown** (`CHANGELOG.md` 2026-10-18 (2); rule `DECISIONS.md` → Make an Offer entry; runbook `features/make-offer.md` step 3; `TASKS.md` top). A small button under the item name opens the specs, Listed today · Melt today · Your cost, the "× melt / over your cost" line, the description and "Open item page ↗" (new tab) inside the card — as mockup 1, approved. Gate: `tsc` 0 · lint 0 errors · **1875/1875** · build 0 · 88 = 41 + 41 + 6; the real panel 42/42 in headless Chrome with stand-in data. ⛔ Not seen behind the sign-in or on a real iPhone.
- 🟡 **Homepage headline tails** — the block below (`CHANGELOG.md` 2026-10-18 (1)).

## Start Here (2026-10-18 — 🟡 homepage headline fix BUILT + STAGED, not pushed; no SQL, no env vars)

- 🟡 **BUILT + STAGED, awaiting the owner's push — the hero headline's letter tails (g, J, y) no longer cut off during the load-in** (`CHANGELOG.md` 2026-10-18 (1); rule `DECISIONS.md` top entry; `TASKS.md` top). One CSS rule in `components/home/HomeHeroOverlay.tsx` (net-zero padding on the h1) + one test. Nothing moves; the entrance animation is unchanged. Gate: `tsc` 0 · lint 0 errors · **1867/1867** · build 0 · 88 = 41 + 41 + 6.
- ⛔ **Not proven fixed:** the crop does not reproduce in desktop browsers here (Chromium, Windows WebKit). The owner's iPhone (dev LAN `http://10.0.0.208.nip.io:3007` before the push, or production after it) is the test.
- The 10-17 (4) block below otherwise still applies (Offers first uses, Google Ads read ~10-19, buy-receipt draft / ID fill, Text Deals mark-sold).

## Start Here (2026-10-17 (4) — session CLOSED; nothing staged-but-unpushed except docs; no SQL, no env vars)

- 🟢 **Session closed** (`CHANGELOG.md` 2026-10-17 (4)). The homepage outage is fixed, deployed and confirmed (block below). Answered, nothing built: a sync sends every photo (store cap 20) to both eBay and Etsy — now in both runbooks. Last gate: `tsc` 0 · lint 0 errors · **1866/1866** · build 0 · 88 = 41 + 41 + 6.
- **Still open, unchanged from 10-15 / 10-12** (`TASKS.md` top): the owner's first real uses of the Offers features (iPhone look, Accept, Counter, delete) and the bulk Best Offer / Site offers runs; the Google Ads read ~10-19 (don't touch bids while "Learning"); the buy-receipt draft and "Fill form from ID" first uses; the first real sale through each Text Deals mark-sold button.

## Start Here (2026-10-17 — ✅ HOMEPAGE 404 CLOSED: fix deployed, verified live, and the owner's real carousel save left the homepage working; nothing staged-but-unpushed except docs; no SQL, no env vars)

- ✅ Owner, 10-17: *"added a photo to the carousel and saved... and homepage still works"* — the exact trigger, on Netlify's own runtime (`CHANGELOG.md` 2026-10-17 (3)). Nothing open from this incident. The ◻ in the block below is done.

## Start Here (2026-10-17 ~7:50 AM — 🟢 HOMEPAGE BACK: the fix is DEPLOYED (owner) and VERIFIED LIVE (Claude); nothing staged-but-unpushed except docs)

- 🟢 Production after the owner's deploy: `/` and `/es` → 200 with the real homepage, still 200 on a second fetch; city pages, `/gold-services`, `/shop` 200; `/money.jpg`, `/sell/nowhere-xyz` → 404, no 500 (`CHANGELOG.md` 2026-10-17 (2)). ◻ Owner: one carousel save in Admin, then the homepage again — the real-runtime test of the cause. Where the block below says "BUILT + STAGED" / "DOWN", read "deployed" / "back".

## Start Here (2026-10-17 — 🔴 HOMEPAGE DOWN in production (cached 404 on `/` and `/es`); fix BUILT + STAGED — the owner's push + deploy brings it back)

- 🔴 **Production, read 10-17 ~7:20 AM ET (curl):** `/` and `/es` → **404 "Page Not Found"**, served from Next's cache (`Age` ≈ 122,000 s → stored ~Oct 15 7:26 PM ET); every other page 200. The owner found it after updating the hero carousel in Admin.
- **Cause:** `dynamicParams = false` on the home route (added 09-07 against old-image-URL 500s). With it, Next answers any cache MISS on the route with a cached "no fallback" 404, even for `/en` / `/es`; Netlify reports a miss whenever a tag the page uses is expired — a carousel save (`revalidateTag('home-carousel', { expire: 0 })`) does that. Reproduced locally; rule `DECISIONS.md` top entry; record `CHANGELOG.md` 2026-10-17 (1).
- 🟡 **BUILT + STAGED, not pushed:** the home route and `sell/[city]` (same flag, same exposure) now use `dynamic = 'force-static'` + an explicit `notFound()`; new guard test. No SQL, no env vars. Gate: `tsc` 0 · lint 0 errors (the 4 old `<img>` warnings) · **1866/1866** (166 files) · build 0 · 88 = 41 + 41 + 6. On `next start`: cache-miss `/`, `/es`, `/sell/naples` → 200 re-rendered (were 404); `/money.jpg`, `/sell/nowhere-xyz` → 404 (no 500).
- ◻ **Owner: push + deploy** — a deploy replaces the stuck 404 (Netlify's page cache is per deploy). Re-saving the carousel BEFORE the deploy will not help (it would regenerate the same 404). Then a carousel save is safe again.

## Start Here (2026-10-15 (13) — session CLOSED; everything DEPLOYED; nothing staged-but-unpushed except docs)

- 🟢 **Session closed 2026-10-15** (`CHANGELOG.md` 2026-10-15 (13)). No SQL, no env vars, nothing to push. Last gate on the deployed code: `tsc` 0 · lint 0 errors · **1863/1863** · build 0 · 88 = 41 + 41 + 6. Open items are the owner's first real uses — see the block below and `TASKS.md` top.

## Start Here (2026-10-15 (12) — everything from 10-15 is DEPLOYED (owner's word); nothing staged-but-unpushed except docs)

- 🟢 **DEPLOYED (owner, 10-15: *"Pushed and deployed the offers batch (phone card, messages, footers, delete)"*) — `CHANGELOG.md` 2026-10-15 (12).** Live (owner's word, not checked by Claude): Make an Offer (tested by the owner), bulk Site offers, the phone Offers card, the Decline/Counter message, the centred email footers, delete old offers. No SQL or env vars pending. **Open, all on the owner's side:** a look on the iPhone, the first decline with a message, the next real receipt's footer, the first delete; Accept and Counter never used for real yet. Where blocks below say "STAGED", read "deployed".

## Start Here (2026-10-15 (9) — Offers phone card + decline/counter message + email footer BUILT + STAGED, not pushed)

- 🟡 **BUILT + STAGED, awaiting the owner's push** (`CHANGELOG.md` 2026-10-15 (9); `TASKS.md` top): Admin → Offers redrawn for a phone (mockup v3), an optional message to the buyer on Decline and on Counter (stored in `counter_note`, shown as "Your message"), and the offer emails' footer centred on two lines; **plus (10)** the order receipt / fulfillment emails' footer (website, address, phone — each centred on its own line) and the buy-receipt email's; **plus (11)** delete old offers by hand (trash-can + Delete all; open offers and live counters protected). No SQL, no env vars. Gate: `tsc` 0 · lint 0 errors (the 4 old `<img>` warnings) · **1860/1860** tests (165 files) · build 0 · 88 prerendered = 41 EN + 41 ES + 6; 29/29 in the browser. ⛔ Not seen on a real iPhone or mail client.

## Start Here (2026-10-15 (8) — Make an Offer TESTED in production; phone-card layout + decline message next (mockup first))

- ✅ **Tested by the owner (10-15):** a real offer held money, the owner's text and email arrived, Decline released it (`CHANGELOG.md` 2026-10-15 (8)). The live PayPal account allows authorizations. Accept and Counter not used for real yet.
- ◻ **Next (owner's asks):** the Admin → Offers card on a phone (the amount wraps) laid out more gracefully, and a message to the buyer on Decline — mockup first.

## Start Here (2026-10-15 (7) — everything from 10-15 is DEPLOYED (owner's word); nothing staged-but-unpushed except docs)

- 🟢 **DEPLOYED (owner, 10-15: *"Pushed and deployed the bulk offers buttons."*) — `CHANGELOG.md` 2026-10-15 (7).** Live now (owner's word, not checked by Claude): Make an Offer, the "Live + Offer" chip, and Actions → Site offers bulk on/off. No SQL or env vars pending. **Open, all on the owner's side:** the one real test offer (`TASKS.md` 2026-10-15 (4) item 3 — the only proof the live PayPal account allows holds) and the first bulk run (2026-10-15 (6) item 2). Where the block below says "STAGED", read "deployed".

## Start Here (2026-10-15 (6) — bulk "Set all accept offers" / "Set all no offers" BUILT + STAGED, not pushed)

- 🟡 **BUILT + STAGED, awaiting the owner's push — Products → Actions → Site offers → "Set all accept offers" / "Set all no offers"** for the selected items (`CHANGELOG.md` 2026-10-15 (6); `TASKS.md` top). One write via `POST /api/admin/offers/accepts`; the Offers column follows at once; open offers are left alone. No SQL, no env vars. Gate: `tsc` 0 · lint 0 errors (the 4 old `<img>` warnings) · **1855/1855** tests (165 files) · build 0 · 88 prerendered = 41 EN + 41 ES + 6; real window 7/7. ⛔ Not run for real (behind the sign-in).
- ℹ️ The 10-15 (5) block below still applies (Make an Offer deployed; the real test offer is next).

## Start Here (2026-10-15 (5) — **Make an Offer** + the "Live + Offer" chip DEPLOYED, SQL run (owner's word); the one real test offer is next)

- 🟢 **DEPLOYED (owner, 10-15: *"Ran the SQL and pushed + deployed"*) — `CHANGELOG.md` 2026-10-15 (5).** Nothing tried yet; Claude did not check production (not asked to). Next: the real test offer, `TASKS.md` top item 3. Nothing is staged-but-unpushed except docs; no SQL or env vars pending. **Where the block below says "STAGED" / "not pushed" / "SQL to run", read "deployed" / "run".**

## Start Here (2026-10-15 (4) — **Make an Offer** BUILT + STAGED, not pushed; ⛔ SQL `supabase/make-offer-2026-10.sql` to run; the push also carries the waiting "Live + Offer" chip)

- 🟡 **BUILT + STAGED, awaiting the SQL + the owner's push — Make an Offer on the site shop** (`CHANGELOG.md` 2026-10-15 (4); rules `DECISIONS.md` top entry; `TASKS.md` top; runbook `features/make-offer.md`). Per-item **Accept offers** box (new or edit; the AI ticks it only on the owner's words); a full-width **Make an Offer** under the four product buttons; the buyer's payment is **held** through PayPal and **charged automatically on Accept**; 72 hours to answer; no floor; **Counter** releases the hold and emails a private Buy-now link at the agreed price (72 h); email to info@ + a text to the owner's cell; **Offers** column after Price; Admin → **Offers** page.
  - Gate: `tsc` 0 · lint 0 errors (the 4 old `<img>` warnings) · **1854/1854** tests (165 files) · build 0 · 88 prerendered = 41 EN + 41 ES + 6 (the new pages render per visit). Browser 39/39 on the real components with stand-in data.
  - ⛔ **Not verified by Claude:** the SQL, any real PayPal hold/charge/release (the live account's authorize permission is the open question), real emails/texts, the admin pages behind the sign-in. The owner's one test offer is the proof.
- ℹ️ The 10-15 block below still applies (the "Live + Offer" chip is staged and rides this push).

## Start Here (2026-10-15 — session CLOSED; ⛔ the "Live + Offer" chip is STAGED and NOT pushed — it ships with the owner's next feature; Best Offer CONFIRMED working on eBay; the 10-12 block below still applies)

- 🟢 **Session closed 2026-10-15** (`CHANGELOG.md` 2026-10-15 (3)). The owner will push the staged chip *"after next feature"*: **staging already holds it, so the next feature's push carries both** — re-verify staging with a fresh dry run before asking for that push. No SQL, no env vars pending.

- ✅ **Best Offer works on a real listing** (owner, 10-15: *"tested it, make offer shows on ebay"*).
- 🟡 **BUILT + STAGED, awaiting the owner's push — the product table's eBay chip reads "LIVE + OFFER"** for a live listing that allows Best Offer (`CHANGELOG.md` 2026-10-15 (2)). Only "Live" changes; other states keep their labels. No SQL, no env vars. Gate: `tsc` 0 · lint 0 errors · **1823/1823** · build 0. ⛔ Not seen in the real table (behind the sign-in).


- 🟢 **DEPLOYED (owner, 10-15: *"pushed and deployed"*) — `CHANGELOG.md` 2026-10-15 (1).** The per-item "Allow offers" box and the bulk Best Offer on / off; SQL run 10-14. ✅ Make Offer confirmed on eBay by the owner (10-15). Claude did not check production (not asked to). **Where the bullets below say "STAGED" / "not pushed" / "only the push is left", read "deployed".**


- 🟡 **BUILT + STAGED, awaiting the owner's push — eBay Best Offer, chosen per item** (`CHANGELOG.md` 2026-10-14 (1); rule `DECISIONS.md` top entry; `TASKS.md` top; runbook `features/ebay-sync.md` → *Best Offer per item*). Each item's eBay section has a **"Allow offers"** box. Ticked on a live listing, the eBay listing gets "Make Offer" at once (and the box un-ticked takes it away); on an item not yet on eBay it is included when the item is synced. No auto-accept / auto-decline — offers are answered on eBay.
  - ✅ **SQL RUN by the owner 10-14** (`supabase/ebay-best-offer-2026-10.sql`, adds `products.ebay_best_offer`, default off — *"ran the sql successfully, didnt deploy yet"*). **Only the push is left.**
  - 🟡 **Also built + staged (10-14 (2)): Best Offer in BULK** — Products → select items → Actions → **Allow offers on eBay** / **Turn offers off on eBay**: a confirm screen, then one item at a time with progress and Stop, then a summary; items already in that state are skipped. `CHANGELOG.md` 2026-10-14 (2). Real components in headless Chrome: 22/22.
  - Found on the way: the old account-wide "Allow Best Offer" checkbox in Settings → eBay was never sent to eBay; it is removed.
  - Gate (both, final): `tsc` 0 · lint 0 errors (the 4 old `<img>` warnings) · **1821/1821** tests (164 files) · build 0 · 88 prerendered = 41 EN + 41 ES + 6. Drawer box 18/18; bulk 22/22 (real components, headless Chrome, stand-in routes).
  - ⛔ **Not verified by Claude:** the route behind the sign-in, any real eBay write. The first box ticked on a live listing, and the first bulk run, are the tests.
- ℹ️ Nothing else changed: no env vars; the 10-12 block below (Google Ads read ~10-19, the open buy-receipt / text-deal first uses) still applies.

## Start Here (2026-10-12 — session CLOSED: Google Ads audit read + the short phone cookie notice DEPLOYED and verified; read this, then the blocks below)

- 🟢 **Session closed 2026-10-12 ~8 PM ET. Nothing is staged-but-unpushed except docs; no SQL, no env vars, no pending manual site step** (`CHANGELOG.md` 2026-10-12 (3)).
- ✅ **DEPLOYED + VERIFIED in production (owner pushed; Claude checked, 10-12 evening): the cookie notice is SHORT on phones** (`CHANGELOG.md` 2026-10-12 (2) build, (3) verification; ruling `DECISIONS.md` top entry). One file, `components/legal/CookieNotice.tsx`: below `md` no title, smaller sentence, Privacy · Preferences as links inside the sentence, one row of two buttons — **113 px instead of 192 px** on a 390 px phone (ES 128 px), so the hero's second button, the hours line, the notice and the Call · Text · Directions bar fit on one screen. Desktop unchanged (153 px). Production: `curl` shows the new markup on `/estate-jewelry` and `/es/gold-services`; headless Chrome at 390 px measured 113 / 128 px with the bar `flex`. Gate on the deployed code: `tsc` 0 · lint 0 errors · **163/163** test files · build 0. ⛔ Not seen on a real phone — the owner's own first screen of an ad click is the human check.
- ℹ️ **Why that and not a call bar:** the owner asked for a sticky call bar mockup; the stills showed all seven ad landing pages already carry the Call · Text · Directions bar (approved 09-20). Nothing to add there.
- 📖 **10-12 — Google Ads account READ in full (desk Chrome, read-only)** — `CHANGELOG.md` 2026-10-12 (1); figures also in memory `google-ads-lean-2026-09`. Sep 20 – Oct 12: 2,795 impr · 245 clicks · $511.94 · **Conversions 9 = 6 call taps + 2 old "Calls from ads" + 1 website Get directions**; impression share 32.2%. NEJ Sellers is **"Bid strategy learning"** since the 10-10 edits — judge it after ~10-19, not now. Nothing in the account changed; the ads agent has not touched it since 10-10.
- ✅ **CLOSED: the five 10-10 assets are all Eligible** (Sell Your Watch sitelink, Types snippet, edited Sell Silver / Sell Gold) — `TASKS.md` 2026-10-10 (1) is done.
- ✅ **CLOSED: the ~10-12 "Google Ad" chip count = 0** — no inquiry since 10-02 carries a gclid; the lead-form conversion has never fired ("Needs attention" = inactive, not broken).
- ✅ **A real Free Evaluation lead arrived today (10-12): Philip O'Connor, Bonita Springs, gold/silver, prefers TEXT — NOT from an ad. The owner replied by text the same day** (*"i replied to philip O'conner today via text"*). The row may still read NEW until "Mark replied" is clicked.
- **What the read says (ranked by calls):** `"sell jewelry"` is the biggest spender ($46.96 / 22 clicks / 0 conv) but 22 clicks is still too few to act on; the brand search "naples estate jewelry" took 5 of 16 visible clicks in Oct 9–11 ($18.52 lifetime — owner's call, 10-09); Saturday converts best (3 of 9), Friday 0; Gold is the best running group at $30.89 per conversion. Not to be re-raised (rulings 10-10 / 10-06 / 10-02 / 09-23): pausing Diamond or Coins, diamond / buy-wording negatives, a $3 cap, Maximize conversions, a form test on production, a manual tally, dynamic images.
- ℹ️ The 10-10 block below is the previous close and still applies.

## Start Here (2026-10-10 — session of 10-09/10 CLOSED; read this, then the blocks below, which still apply except where this one closes an item)

- 🟢 **Session closed 2026-10-10 morning. No app code changed since the 10-09 ~6:30 PM deploy — nothing to push for the site; no SQL, no env vars** (`CHANGELOG.md` 2026-10-10 (2)). The session was Google Ads only: a full read + audit of the ads agent's plan (10-09 (6)), then the "agree" items applied in the account (10-10 (1)). Ruling: `DECISIONS.md` top entry — **Diamond Jewelry and NEJ Coins stay running; no diamond negatives; `"jewelry store"` is not a negative.**
- ◻ **Re-read ~10-11:** five assets are "Pending / Under review" (Sell Your Watch sitelink, the edited Sell Silver and Sell Gold sitelinks, the Types snippet). Get directions is now a Primary conversion — the Conversions column's base changed on 10-10.
- ℹ️ The 10-09 block below is the previous close and still applies.

## Start Here (2026-10-09 — session of 10-09 CLOSED; superseded only by the 10-10 block above)

- ✅ **10-10 morning — the audit's "agree" items APPLIED in Google Ads** (`CHANGELOG.md` 2026-10-10 (1)): Calls from ads → Secondary; website Get directions → Primary; `"jewelry store"` negatives removed from both campaigns; new "Sell Your Watch" sitelink; "coins" out of the Sell Gold / Sell Silver sitelink lines; new Types structured snippet. New/edited assets are "Pending / Under review" — re-read ~10-11. ⛔ By the owner's word: Diamond Jewelry stays ENABLED (no diamond negatives), NEJ Coins untouched.
- 📖 **10-09 evening — Google Ads account READ in full (read-only) and the ads agent's plan AUDITED; nothing changed in the account or the code** (`CHANGELOG.md` 2026-10-09 (6); figures in memory `google-ads-lean-2026-09`). Headline facts: 195 clicks / $395.10 / 7 "conversions" = 5 call taps + 2 dead call-reporting calls; coin searchers gave 3 of the 7 at the lowest cost; call asset shows on 5.3% of impressions; $6 cap, Max Clicks. The verdicts (agree / already done / disagree) were given to the owner; the owner decides what the ads agent applies. ⛔ Still true: no production form test, no manual tally, no buy-wording negatives, no call reporting.
- 🟢 **Session closed 2026-10-09 ~6:45 PM ET. Nothing is staged-but-unpushed except docs; no SQL, no env vars, no pending manual site step** (`CHANGELOG.md` 2026-10-09 (5)). Last gate, on the deployed code: `tsc` 0 · lint 0 errors · **1796/1796** (163 files) · build 0.
- **What the session built — all in Admin → Buy Receipts, all DEPLOYED by the owner on 10-09 ~6:30 PM, SQL run** (rules: `DECISIONS.md` top three entries):
  - **The webcam window has no dashed frame;** the ID fills the whole picture and the saved photo is the whole picture, as before. ((1))
  - **"Fill form from ID":** a ticked box on the Seller ID photo strip. The AI reads the photo as soon as it is taken or chosen and fills only the EMPTY seller boxes; never phone or email. ⚠️ With the box ticked the photo goes once to Anthropic (owner's yes). No "what was filled" line; no Privacy-page sentence. ((2))
  - **Drafts:** **Save draft** (name only; the BUY number is taken then) → the Log's **Draft** tag and **Continue** → the usual three save buttons finish it under the same number. Built for: start on the iPad, finish on the laptop with the thumbprint reader. SQL `supabase/buy-receipts-drafts-2026-10.sql`, run by the owner. ((3))
- ⛔ **Tried by the owner: nothing reported.** Claude checked nothing in production (not asked to). The first real license (sharp held close? every box right?) and the first iPad → laptop draft are the tests — `TASKS.md` top; what is most likely to need a touch afterwards is in `CHANGELOG.md` 2026-10-09 (5) → *For the next session*.
- **Answered, nothing built:** the SecuGen reader cannot be used on an iPad through a USB adapter.
- **Open, dated, untouched this session:** the D&B profile re-read ~10-09 (Case #34898777); the ~10-12 count of Inquiries with the "Google Ad" chip; one real read of the Google Ads account; the first real sale through each Text Deals mark-sold button.
- ℹ️ The block below is this same day at its last stage before the close; the three under it are the same work earlier and say so.

## Start Here (2026-10-09 ~6:35 PM — the day's THREE buy-receipt changes are DEPLOYED, SQL run (owner: *"sql ran, pushed and deployed"*); none has been reported tried; the blocks below still apply)

- 🟢 **DEPLOYED (owner, 10-09 ~6:30 PM ET) — `CHANGELOG.md` 2026-10-09 (4).** One push: drafts (3), "Fill form from ID" (2), the webcam window without its frame (1); `supabase/buy-receipts-drafts-2026-10.sql` run. **Nothing is staged-but-unpushed except docs; no SQL, no env var pending.** ⛔ **The owner said deployed — not that anything was tried, and Claude did not check production** (not asked to). Open, all on the owner's side (`TASKS.md` top): the first real license in front of the camera (is it sharp held close? is every filled box right?), and the first draft from the iPad to the laptop. **Where the three bullets below say "STAGED", "not pushed" or "SQL to run", read "deployed" / "run".**

- 🟡 **BUILT + STAGED, not pushed (10-09 ~12:05 PM ET): buy receipt DRAFTS** (`CHANGELOG.md` 2026-10-09 (3); rules `DECISIONS.md` top entry; `TASKS.md` top; runbook `features/buy-receipts.md` → *Drafts*). **Save draft** on the New receipt form keeps a receipt in progress under a real BUY number with only the seller's name required; the Log shows it with a **Draft** tag and a **Continue** button that reopens it in the form on any device; the usual three save buttons then finish it under the same number. Built for: start on the iPad, finish on the laptop with the thumbprint reader.
  - ⛔ **SQL to run: `supabase/buy-receipts-drafts-2026-10.sql`.** Order does not matter for the rest of the site — without it only "Save draft" fails ("Could not save the draft"); every existing page works.
  - Gate: `tsc` 0 · lint 0 errors · **1796/1796** (163 files) · build 0. Browser checks on the real form and Log with stand-in routes: 32/32.
  - ⛔ **Not verified by Claude, more than usual:** the SQL has never been run; no real draft has been written to the real database; nothing behind the sign-in; no iPad, no second device.
  - Decided by Claude and told to the owner: Customer input mode is offered only before the first Save draft; a draft cannot be printed, emailed or voided; the finished receipt carries the date of the first Save draft.

- 🟡 **BUILT + STAGED, not pushed (10-09 ~11:40 AM ET): "Fill form from ID" on the New receipt form** (`CHANGELOG.md` 2026-10-09 (2); rules `DECISIONS.md` top entry; `TASKS.md` top; runbook `features/buy-receipts.md` → *Seller ID photo*). A small ticked box on the Seller ID photo strip: with it ticked, the photo is read by the AI as soon as it is taken or chosen and the seller boxes that are still EMPTY fill in (name, street, city, state, ZIP, ID type, ID last 4, date of birth — never phone or email, never a box with something in it). No line lists what was filled (owner's instruction). Unticked, nothing is sent.
  - ⚠️ **The privacy rule changed, by the owner's yes** (*"sending license to anrhtopic is ok"*): with the box ticked the ID photo is sent once to Anthropic to be read. Nothing is stored by the read and nothing off the card is logged.
  - No SQL, no new env var — it runs on the listing assistant's `AI_PROVIDER` / `ANTHROPIC_API_KEY` / `AI_MODEL` (optional `AI_ID_READ_MODEL`). ⚠️ Those were tried with the LOCAL values only; Netlify's are not readable from here.
  - Gate: `tsc` 0 · lint 0 errors · **1772/1772** (162 files) · build 0. A real read of a MADE-UP specimen card with the local key: all eight values right in 3.3 s (`claude-sonnet-4-6`). Browser checks on the real form with a stand-in route: 18/18.
  - ⛔ **Not verified by Claude:** a real license, the owner's camera, anything behind the sign-in, the route on Netlify. The first real ID is the test.
- 🟡 **BUILT + STAGED, not pushed (10-09 ~11:20 AM ET): the seller-ID webcam window has no dashed frame any more** (`CHANGELOG.md` 2026-10-09 (1); rule `DECISIONS.md` top entry; `TASKS.md` top). The frame was only a drawing — Capture has always saved the whole camera picture, so a license held inside the frame came out small with the background around it. Owner's choice: no crop; the ID fills the whole picture. One line under the picture now says "Hold the license so it fills the whole picture, then press Capture." One component (`components/admin/buy-receipts/IdPhotoCapture.tsx`) + one test. No SQL, no env vars; the printed paper, the storage and "Choose a photo" are unchanged.
- Gate at that step: `tsc` 0 · lint 0 errors · **1748/1748** (161 files) · build 0. Seen on the real component in headless Chrome with a fake camera (no frame, the saved still = the camera's full 1920 × 1080).
- ⛔ **Not verified by Claude:** a real camera, a real license, anything behind the sign-in. Open question only the owner's camera can answer: does the picture stay sharp with the card held close enough to fill it?

## Start Here (2026-10-08 — session of 10-07 CLOSED; read this, then the blocks below, which still apply except where this one closes an item)

- 🟢 **Session closed 2026-10-08. Nothing is staged-but-unpushed except docs; no SQL, no env vars, no pending manual site step** (`CHANGELOG.md` 2026-10-08 (1)). Last gate, on the deployed code: `tsc` 0 · lint 0 errors · **1747/1747** (161 files) · build 0 · 88 prerendered (41 + 41 + 6).
- **What the session built — all in Admin → Text Deals, all DEPLOYED by the owner on 10-07** (rules: `DECISIONS.md` top entry):
  - **Up to five photos per deal, sent as ONE text** — one main picture, up to four detail shots. Composer: "Add photos" (several at once), small squares with × and **Make main**, "Pictures as they will be sent" after Preview. SQL `supabase/text-deals-photos-2026-10.sql` run by the owner. (`CHANGELOG.md` 2026-10-07 (2), (3))
  - **The price is on every picture.** Phones show the pictures of one text in a RANDOM order (the owner's first test: the price picture came second on one phone, last on another — (4)). So: the main picture keeps its full card, unchanged; each detail shot has a small price strip (price + the one line over the same soft fade); every picture of a multi-photo deal has a gold **"Photo N of M"** tag (written "Photo", not capitals). ((5), (6))
  - **Pickup only.** No text the feature writes offers shipping: the pre-filled message, the reopened-deal message and the buyer's "It's yours" text. ((6))
  - **A long line shrinks** to stay on one row instead of wrapping over the price. ((6))
  - **Mark sold three ways:** the gold button (the first reply), **Mark sold** on any reply's row (asks first; the buyer's row then says "Buyer"), and **Mark sold to someone else** (a walk-in — no buyer text; everyone the deal reached gets the "spoken for" line). ((7), (8), (9))
- **Tried by the owner:** the multi-photo text on two phones, the price strip, the tag, the wording (*"tested successfully"*). ⛔ **Not used yet:** the two new mark-sold paths — a click sends real texts, so the first real sale each way is the test. Claude checked nothing in production (not asked to).
- ✅ **Closed on the owner's word on 10-07, no code** ((10), (11)): the **buy-receipt thumbprint is confirmed working**; **`/gold-services` looks good**; **the ads-agent work is done** (⚠️ no list was shown to Claude and the account was not read — account figures below remain "as reported"). Where the blocks below still call these open, read "closed".
- **Open, dated:** the D&B profile re-read ~10-09 (Case #34898777); the ~10-12 count of Inquiries with the "Google Ad" chip; one real read of the Google Ads account before quoting its figures. Older items in the blocks below (the Google Ads display name, the overdue account reads) are unchanged.

## Start Here (2026-10-07 — session of 10-06/07 CLOSED; read this, then the block below it)

- 🟢 **Session closed 2026-10-07 ~10:55 AM ET. Nothing is staged-but-unpushed except docs; no SQL, no env vars, no pending manual site step** (`CHANGELOG.md` 2026-10-07 (1)). The session built one thing, in the buy receipt, and the owner deployed it on 10-06 ~1:30 PM (*"pushed and deployed"*):
  - **Seller thumbprint** from the SecuGen reader, with no paid SecuGen software: the owner saves the print from SecuGen's free utility (File → Save Image (BMP)) and the form's **Seller thumbprint** strip picks it up from a watched folder (**Wait for a print**), or **Choose a file**. Private, beside the ID photo. SQL run by the owner.
  - **The shop copy's paper changed:** ONE signature row (Seller signature + Date | Received by + Date, level) on every shop copy and on the form, with the ID photo and the thumbprint side by side UNDER it — the first thing to move to a second sheet. With a picture: one sheet up to 2 items, two from 3 (accepted). The seller's copy is unchanged.
  - **The default print choice follows the ID photo:** with a photo, the default shop copy is the one WITH the ID.
- ⛔ **Deployed is the owner's word; tried is not known.** Claude did not check production (not asked to) and has never run the reader, Chrome's folder window on the laptop, any route behind the sign-in, or a printer. The owner's try-out list is `TASKS.md` top; what is most likely to need a touch afterwards is in `CHANGELOG.md` 2026-10-07 (1) → *For the next session*.
- Last gate, on the deployed code: `tsc` 0 · lint 0 errors · **1731/1731** · build 0. Runbook: `features/buy-receipts.md` → *Seller thumbprint*. Rules: `DECISIONS.md` top entry.
- **Still open from 10-05/06, untouched this session** (next block but one): the owner's look at `/gold-services`; the negatives instruction for the ads agent and the check of the list that comes back; the coins campaign's $4/day; the ~10-12 "Google Ad" chip count; one real read of the Google Ads account; the D&B profile re-read ~10-09.
- ℹ️ In the block below, the top bullet is current; the two under it are the same work at earlier stages and say so.

## Start Here (2026-10-06 ~1:30 PM — NEWEST: thumbprint + new shop-copy layout DEPLOYED by the owner, not yet tried; the block below it still applies)

- 🟢 **DEPLOYED (owner, 10-06 ~1:30 PM ET: *"pushed and deployed"*; SQL run ~12:10 PM) — `CHANGELOG.md` 2026-10-06 (10).** One push: the seller thumbprint (5), the shop copy's one signature row with the ID photo and thumbprint side by side under it (8), and the default print choice following the ID photo (9). **Nothing is staged-but-unpushed except docs; no SQL, no env vars pending.** ⛔ **The owner said deployed — not that it was tried, and Claude did not check production** (not asked to). Still to be seen for real, all on the owner's side (`TASKS.md` top): Chrome's folder window on the laptop, the SecuGen program saving into the watched folder, the upload behind the sign-in, the Log's quick buttons, and real paper (do the pictures clear the top of a second sheet?). **Where the bullets below say "STAGED", "awaiting the push" or "READY TO PUSH", read "deployed".**

- 🟡 **READY TO PUSH (10-06 ~12:50 PM ET): the thumbprint build + the new shop-copy layout. SQL is DONE; nothing else is needed before the push.** The paper changed after the first build, on the owner's direction (`CHANGELOG.md` 2026-10-06 (8)): **every shop copy, and the form, now has ONE signature row** (Seller signature + Date | Received by + Date, level) **with the ID photo and the thumbprint side by side UNDER it**; the pictures are the first thing to move to a second sheet. A copy with a picture is one sheet up to 2 items, two from 3 — accepted (*"yes second sheet is fine"*). The seller's copy is unchanged. Gate on the final code: `tsc` 0 · lint 0 errors · **1730/1730** · build 0; browser checks 25/27 + the other two read from the PDF. ⛔ Real paper not seen. **Where the two bullets below disagree with this one about the paper (sizes, "7 items", "beside the signature lines", the signature overlap), this one is right.** ~~Open question to the owner: should the default print set include the ID photo when a receipt has one?~~ ✅ **Answered and built 10-06 ~1:05 PM (`CHANGELOG.md` 2026-10-06 (9)): yes — with a photo, the default shop copy is the one WITH the ID** (form, print panel, the Log's quick buttons, a print request that names no copies); a hand-made choice is kept. Gate on that final code: `tsc` 0 · lint 0 errors · **1731/1731** · build 0; 12/12 on the real form and panel. **One push carries (5) + (8) + (9).**
- 🟡 **(first build, 10-06 midday — its storage, folder watch and SQL facts still hold; its paper layout was replaced, see above) BUILT + STAGED, awaiting the owner — ⛔ ONE SQL STEP FIRST, THEN the push: seller thumbprint on the buy receipt** (`CHANGELOG.md` 2026-10-06 (5); `TASKS.md` top; runbook `features/buy-receipts.md` → *Seller thumbprint*; rules `DECISIONS.md` top entry). The owner's new SecuGen Hamster Pro 20 reader, with no paid SecuGen software: the owner captures in SecuGen's free utility and uses File → Save Image (BMP); the receipt form's new **Seller thumbprint** strip watches that folder (**Wait for a print**) and attaches the new print by itself, or **Choose a file** by hand. Stored privately beside the ID photo; printed on the shop copy (and small beside the ID on the with-ID copy), never on the seller's copy or in the email.
  - ✅ **SQL RUN by the owner 10-06 ~12:10 PM ET** (column confirmed from here, signed out — `CHANGELOG.md` 2026-10-06 (6)); **not pushed yet, by the owner's choice:** *"lets fix the layout issue first"* → signature mockup 1 (Now / A / B) was replaced at the owner's direction by **mockup 2** (signatures side by side, ID photo + thumbprint side by side under them, the pictures the first thing to move to a second sheet — `CHANGELOG.md` 2026-10-06 (7)); two questions are with the owner (`TASKS.md` top, item 5); no code changed for it yet. Was: ⛔ **Order matters:** run `supabase/buy-receipts-thumbprint-2026-10.sql` BEFORE the deploy — without the column every receipt page, the Log and the Print Station answer "could not be loaded".
  - Gate: `tsc` 0 · lint 0 errors · **1728/1728** · build 0; browser checks 33/33 on the real components.
  - ⛔ **Never run for real:** Chrome's folder window on the owner's laptop, the SecuGen program saving into the watched folder, anything behind the admin sign-in (the upload, the bucket, the SQL), real paper. The owner's try-out list is `TASKS.md` top.
  - Two things the owner was told and has not answered: the plain shop copy with a thumbprint holds 7 one-line items on one page (9 without); and — pre-existing, unrelated to this build — the cursive signature on the with-ID copy wraps over the "Seller signature" label.
- ℹ️ The reader and the SecuGen program are on the **laptop** the owner worked from (a third connected Chrome, `e67d1b70…`, Claude's inference from when it connected), not on the desk PC.

## Start Here (2026-10-06 — session of 10-05/06 CLOSED; the 10-03 and 10-02 blocks below still apply)

- 🟢 **Session closed 2026-10-06 ~11:05 AM ET. (Superseded an hour later by the block above: the thumbprint build IS staged and needs one SQL step.) At that close: nothing staged-but-unpushed except docs; no SQL, no env vars, no pending manual site step.** One app change this session — the `/gold-services` hero photo — and the owner reports it deployed (next bullet). Last gate: `tsc` 0 · lint 0 errors · **1710/1710** · build 0 (10-05, on the deployed code). Everything else was ads-agent correspondence and owner rulings, recorded in `DECISIONS.md` top entry. **Open, in `TASKS.md` top:** the owner's look at `/gold-services` on the phone and the desk monitor; the owner handing the negatives instruction to the ads agent, then Claude checking the list that comes back; the coins campaign's $4/day; the ~10-12 count of Inquiries with the "Google Ad" chip; one real read of the Google Ads account (every account figure in this block is as the ads agent reported it).

- 🟢 **DEPLOYED (owner, 10-05 ~11:15 PM ET: *"pushed and deployed"*; Claude did not check production — not asked to) — nothing is staged-but-unpushed. `/gold-services` hero photo — gold bars and coins → the shop's own hand of rings** (owner's "option D" from four stills; `CHANGELOG.md` 2026-10-05 (1)–(2), `TASKS.md` top, rule `DECISIONS.md` top entry). Still open: the owner's own look at the page on the phone and the desk monitor. Two files: NEW `public/assets/images/pages/gold-rings-hero.webp` (900 × 1600, 169 KB) and the hero `src` + `alt` in `[locale]/gold-services/page.tsx`. Frame, overlay and every word unchanged; no SQL, no env vars. Gate: `tsc` 0 · lint 0 errors · **1710/1710** · build 0; built page diffed before/after (only the image and its preload differ); rendered on the local production server at 1440 and 375 px. Known and accepted by the owner: the photo is 900 px wide, soft on a wide screen.
- ℹ️ **The change came from an ads-agent brief the owner pasted in.** Its other two requests (Google tag on every page; a `/contact` conversion "via Netlify Forms") were NOT built — both already exist in the form ruled on 10-02 (tag for ad-click visitors only; lead conversion after `res.ok` on the two seller forms; no Netlify Forms). The owner handed Claude's reply back to that agent, which answered twice (10-05, 10-06 — next bullet). How to treat such briefs: `DECISIONS.md` top entry.
- 🟡 **Google Ads changed on 10-05 — by the ads agent, as reported in a note the owner pasted; NOT read in the account by Claude** (`CHANGELOG.md` 2026-10-05 (3), `TASKS.md` top): two campaigns now — "NEJ Sellers - Search" $21/day (coins ad group paused) + NEW "NEJ Coins - Search" $4/day; new watch / diamond / gold / silver keywords; one new ad per main ad group. The "one campaign, 77 keywords, 99 negatives" figures below are out of date. ✅ **10-06 follow-up (same source, `CHANGELOG.md` 2026-10-06 (1)):** the two changes that ran against the 10-02 rulings were reversed (the `[buy … near me]` negatives and the coins campaign's `value` / `worth` / `appraisal` negatives are out; "coin appraisal" runs again); new ad groups Watches → `/watch-buyers` and Diamond Jewelry → `/diamond-buyers`; ad wording now "Offers Based on Live Spot", "cash, check or wire, depending on the sale", "15+ Years of Experience", no dental gold in headlines. ⛔ **Owner ruling 10-06 (`DECISIONS.md` top entry, `CHANGELOG.md` 2026-10-06 (2)): no negative may cost us a "places that buy gold / silver / gold coins" search** — no phrase or broad negative pairing buy / buys / buying with a metal, coins or jewelry; the instruction for the ads agent is with the owner (to remove `"buy gold online"`, `buy coins` unless exact, and any like them, then list what is left). ✅ Owner 10-06 (`CHANGELOG.md` 2026-10-06 (3)): "15+ Years Buying in Naples" is true and stays in the original ads; "15+ Years of Experience" is equally fine. 🟡 Still with the owner: handing the negatives instruction to the ads agent; the coins campaign's $4/day against a $6 bid cap (it is the only place coin searches can show).
- Google Ads account reads are still owed (the 10-05 read after the $25/day raise, the image-asset statuses, the first weekly report + Yelp decision, the offer-post check, the brand-search check) — none was done this session; since Oct 4 any budget / keyword / ad save needs the owner's passkey.

## Start Here (2026-10-03 — the 10-02 block below still applies)

- 🟢 **Everything below marked 10-03 (1)–(4) is DEPLOYED** — the owner pushed it in one go (~3:30 PM ET) and reports it verified live (*"no need to check"*; Claude did not check production). Where a bullet below still says "STAGED, awaiting the owner's push", read "deployed". **Nothing is staged-but-unpushed except docs.**
- 🟢 **DEPLOYED (owner, 10-03 ~10 PM: *"pushed and deployed"*) — buy receipt: "Mailing list" box on the form, and customer input mode as the form itself** (built 10-03 ~8:45 PM; `TASKS.md` 2026-10-03 (8), `CHANGELOG.md` 2026-10-03 (10)–(11); runbook `features/buy-receipts.md`). (1) A second small box, **Mailing list**, beside "Email copy" on the form — the Email box is one column wider and the Name box one narrower (the owner's "layout B"); ticked, the email joins the list when the receipt is saved. (2) In customer input mode the seller now sees **the form itself**, locked to the whole screen, with only their seven boxes switched on and everything else greyed (22%) and untouchable; the separate big-box screen is gone. Lock, staff code, keypad, Thank-you: unchanged. The printed paper: unchanged. No SQL, no env vars. Gate: `tsc` 0 · lint 0 errors · **1710/1710** · build 0; browser checks on the real components 77/77 (mouse) + 77/77 (touch tablet). ⛔ **The owner said "pushed and deployed" — not that it was tried.** Claude did not check production (not asked to) and has never seen this build on a real iPad or behind a real sign-in. The owner's try-out list is still open in `TASKS.md` (8): the iPad sideways and upright, a saved receipt with "Mailing list" ticked, one printed receipt.
- 🟢 **DEPLOYED — buy receipt "Customer input mode", the first build** (⚠️ its seller's big-box screen was replaced the same night by the build in the bullet above; the button, the lock, the staff code and the mailing-list wiring described here still hold) (owner, 10-03 evening: *"pushed and deployed, manually verified in production. Period."*; built ~5 PM) (`TASKS.md` 2026-10-03 (5)–(7), `CHANGELOG.md` 2026-10-03 (7); runbook `features/buy-receipts.md` → *Customer input mode*). The receipt form is unchanged and still does everything by itself; the ONE change to the page is a small **Customer input mode** button at the right end of the tabs. It locks that browser on the server, then shows the seller seven boxes (name, phone, street, city, state, ZIP, email-optional — no ID, no date of birth), Save, flags, "Submit unfinished" behind the staff code, a locked Thank-you, and — with an email typed — "Add me to the mailing list" (added when the owner saves the receipt). While locked, that browser cannot open any admin or account page or call any admin API, and other admin tabs step aside. No SQL, no env vars. Gate: `tsc` 0 · lint 0 errors · **1704/1704** · build 0; browser checks 108 + 11 + 11. Verified in production by the owner (Claude never checked it live: no admin sign-in on the dev server, no iPad). A web page cannot remove the browser's own bar — iPadOS Guided Access is the hard lock (steps in the runbook).
- 🟢 **Buy Receipts — Cash App + PayPal in "Paid by", and a Delete button on every Log row** (`CHANGELOG.md` 2026-10-03 (4)). Delete is permanent (row + ID photo, photo removed first; asks in a pop-up window; recorded and void alike; no recycle bin) and is meant for test/mistaken entries — Void still keeps a real record. No SQL (the grant, the `on delete set null` link and the update-only guard already allowed it). Gate: `tsc` 0 · lint 0 errors · **1651/1651** · build 0; 38/38 on-screen checks on a temporary preview page (deleted). **Unverified against the real database** — the owner's first delete of BUY-00002 / BUY-00001 is the live test.
- 🟢 **DEPLOYED 10-03 ~3:30 PM ET (owner; see the first bullet): new storefront photo + homepage row Option B** (`CHANGELOG.md` 2026-10-03 (2)). The photo with the teal and green neighbours and the shop's own signs (`showroom-storefront-v2.webp`, 1552 × 1142, 288 KB) replaces the old one on the homepage, contact page, `/sell/naples` and `/card`. Homepage: the photo keeps its wide shape beside the square map at the same height (`md:grid-cols-[4fr_3fr]`; were two squares) — approved from three mockups ("option B, curb is fine, crop is good, yes update description"). `StorefrontPhoto` has no square frame any more; alt text EN + ES updated. Gate: `tsc` 0 · lint 0 errors · **1647/1647** · build 0; measured on the local pages at 1280 and 390 px. The old `showroom-storefront.webp` was removed on the owner's word (`CHANGELOG.md` 2026-10-03 (3)). **Same photo is now on Google Ads** (two new image assets Pending review; the two old storefront images removed from the campaign; 28 assets) **and on the Business Profile** (uploaded, PENDING) — the older storefront photo on the profile is left for the owner to delete once the new one is approved.
- 🟢 **DEPLOYED 10-03 ~3:30 PM ET (owner; see the first bullet): Print Station desktop shortcut fix** (`CHANGELOG.md` 2026-10-03 (1)). The text to paste was 260 characters and Windows keeps 259, so the owner's shortcut opened `…/buy-receipts/statio` (a dead page). Now 247 characters via the short address `/admin/station`; both that and the cut-off `/admin/buy-receipts/statio` forward to the station (`lib/legacy-redirects.ts`), so the shortcut already on the printer PC works after the deploy without being re-made. Length is pinned by a test (`stationShortcutTarget` in `lib/buy-receipts.ts`). Gate: `tsc` 0 · lint 0 errors · **1643/1643** · build 0. No SQL, no env vars. Owner: push, then open the shortcut once.
- Google Ads (10-02 night, unchanged): budget **$25/day**, 99 negatives, read ~10-05; ⚠️ Google's "Confirm it's you" Skip ends **Oct 4** — sensitive saves then need the owner's passkey. The orange "Accept Call and Messaging Ads Terms" banner needs nothing (Click-to-Call terms read *Accepted*). Call ads as a format: advised "not now", revisit mid-October (`TASKS.md` 2026-10-02 (8)).

## Start Here (2026-10-02; the 09-30, 09-28 and 09-25 blocks below still apply except where this block overrides them)

- 🟢 **Google Ads conversion tracking — LIVE, final form (10-02 evening): the tag loads only for ad-click visitors; every call from the site AND from the ad dials the real (239) 404-8505 (no Google forwarding number anywhere — call reporting is OFF in the account); conversions = seller form accepted (Primary), call-link tap (Primary), Directions click (Secondary); click ID on every lead; Okay + Essential only notice** (`CHANGELOG.md` 2026-10-02 (3) build, (4) live, (5) taps-only build, (6) live + Google Ads; rules `DECISIONS.md` top entry; runbook `features/google-ads-conversion-tracking.md`). Live-verified 55/55 against production after the (5) push; Google Ads read back: tap Primary · forwarding Secondary · Calls from ads enabled but idle · auto-tagging Yes. What is left (`TASKS.md` top): the first real ad click; the weekly read. Google's tag loads ONLY for visitors who arrived from an ad (click ID in the URL, or one remembered for 90 days); everyone else gets the site exactly as before. Conversions the site fires: seller form accepted, call-link tap, Directions click (the 60-second forwarding-number call action exists in Google Ads but is unused after (5); the visible number never changes). The click ID is saved with every lead (Admin → Inquiries "Google Ad" chip, owner email "Source: Google ad", ` · Google ad` subject). Ad personalization off. Cookie notice now Okay + **Essential only** (owner's Option A); `/cookie-preferences` has the Turn off / Turn on switch; Privacy + Cookie Preferences rewritten EN + ES (no more "no Google tag was found"); Global Privacy Control honoured. Security header allows Google's hosts + `www.gstatic.com` in both files. Auto-tagging is ON (read 10-02). Gate: tsc 0 · lint 0 errors · **1642/1642** · build 0 · prerender 88 = 41 EN + 41 ES + 6 · headless-Chrome acceptance 62/62 (dev) + 16/16 notice/switch · built-vs-live diff of nine ranking pages identical on every SEO-bearing part.
- 🟢 **Google Ads budget $19 → $25.00/day (owner's decision, 10-02 ~10:10 PM ET, done in the owner's second-PC Chrome; read back on fresh loads; campaign *Eligible (Learning)* while Max Clicks re-learns).** Google's "Confirm it's you" prompt was skipped via its own Skip button — Google says that option ends **Oct 4, 2026**; afterwards budget/keyword/ad saves need the owner's passkey confirmation on the PC in use (Claude cannot do that step). Next read ~10-05 (two clean days). `CHANGELOG.md` 2026-10-02 (8); `TASKS.md` top.
- 🟢 **Google Ads negatives 90 → 99 (10-02 ~9 PM ET): the "bullion buyers / device trade-ins" warning from the other agent was checked against every search term since launch and does NOT hold** — 0 device terms, 1 buy-side click ($2.64) of 48, 0 price terms; apple.com / kitco / moneymetals overlap 6–8 % because they bid on the same seller searches. Added on the owner's yes, as insurance only: `iphone ipad macbook "apple watch" samsung galaxy laptop electronics "cell phone"` (campaign level). ⛔ The owner DECLINED the buy-side list (`"buy gold naples"` etc. — "some people may search 'buy gold naples' when they actually want to sell"); `"coin appraisal"` left alone (locals asking what coins are worth, $0 so far). Budget headroom: impression share 31 %. Side fact: the campaign's 2 conversions so far were "Calls from ads" (1 ad call button, 1 location asset) — that counter is dead with call reporting OFF; the location asset drew 19 clicks → 8 directions requests. `CHANGELOG.md` 2026-10-02 (7); full table `TASKS.md` 2026-10-02 (7).
- ✅ **$500 Google Ads credit: DENIED** (owner-reported 10-02; case `3-2562000042146` closed). Nothing to follow up — every "$500 credit follow-up" line below is void. `CHANGELOG.md` 2026-10-02 (1).
- 🟢 **GBP reviews: mostly reinstated, the profile is at 41** (owner-reported 10-02; case `4-6430000041313`). A few of the 12 stayed off. Open (`TASKS.md` top): replies for the reviews that came back or are new (28 were answered on 09-25), and reading which of the eight `/reviews` quotes are live again before any decision on them.
- 🟢 **D&B update PROCESSED** (read in the owner's second-PC Chrome 10-02 ~3:15 PM ET): the profile and D&B's public directory page show Doing Business As **Naples Estate Jewelry** and phone **(239) 404-8505**; principal title reads "Member"; no pending banner. `CHANGELOG.md` 2026-10-02 (2).
- 🟡 **D&B website: requested 10-02 ~3:25 PM ET — D&B support Case #34898777** (it can only be set through D&B's support form, `support.dnb.com/?CUST=UpdateSMB`; filled by Claude with `https://naplesestatejewelry.com`, submitted by the owner). D&B answers by email to info@; re-read the profile ~10-09. `TASKS.md` top.
- App code: both tracking batches ((3) and the taps-only (5)) are DEPLOYED and live-verified; nothing is staged-but-unpushed. Gate 10-02 for (5): `tsc` 0 · lint 0 errors · **1641/1641** · build 0.
- Still overdue, unchanged: the ads clean-days read + the three replacement image statuses, the first weekly ads report + the Yelp decision, the GBP offer-post check, the brand-SERP site-name check. Google Ads display name: Google's answer to the owner's 09-28 email is still awaited.

## Start Here (2026-09-30 — the 09-28 and 09-25 blocks below still apply)

- 🟢 **NEW: Admin → Buy Receipts — DEPLOYED 09-30 ~8:45 AM ET (owner ran the SQL and pushed); live-verified signed out AND signed in (read-only)** — form renders, Log reads 0 receipts, the station connects and polls, the ID bucket is private (`CHANGELOG.md` 2026-09-30 (2)–(3)). **Save / edit / void proven live with a test receipt (BUY-00001, void — `CHANGELOG.md` 2026-09-30 (4)). Not yet exercised: the webcam, the photo upload, real printing.** The receipt for what the shop buys at the counter: filled in on the laptop, saved to a log, printed by the desktop "Print station" with no dialog. Split payments, an optional private seller ID photo (webcam or file), print sets with or without the ID. `CHANGELOG.md` 2026-09-30 (1); rules `DECISIONS.md` top entry; runbook `features/buy-receipts.md`.
- 🟡 **Open, owner** (`TASKS.md` top): the one-time desktop Chrome shortcut + "Use this computer as the print station" + Test print; the first real receipt from the laptop (webcam, Save and send); report back.
- 🟢 **10-01 (23) DEPLOYED with (22)** (owner pushed; not verified live, by the owner's instruction — `CHANGELOG.md` 2026-10-01 (24)): buy receipt field labels sit UNDER their lines on the form and on every printed copy; the email box is a short "Email copy" beside the Email label (`CHANGELOG.md` 2026-10-01 (23)).
- 🟢 **10-01 (22) DEPLOYED** (not verified live; never exercised end to end — the first print sent from the iPad's Log is the check): the Buy Receipts Log watches rows that are "Waiting for the desktop" and flips them to Printed by itself (owner's iPad stayed on "waiting" until a manual refresh) — direct Supabase read, 3 s then 15 s, and at once when the tab returns (`CHANGELOG.md` 2026-10-01 (22)). Unverified end to end until a real print.
- 🟢 **10-01 (20) DEPLOYED and live-verified** (BUY-00002 emailed again at 10:18 PM ET Sep 30 — `CHANGELOG.md` 2026-10-01 (21)). What shipped: seller email round two — Paid by + Total on one bold line (total under the item amounts), "Received by:" above a 17 px signature sitting on its rule, name + Date captions at body size, three centred footer lines (`CHANGELOG.md` 2026-10-01 (20)). Owner approved mockup v10 and saw the real render.
- 🟢 **09-30 (18) DEPLOYED and live-verified** (pushed by the owner; BUY-00002 emailed again at 9:29 PM ET with the new layout — `CHANGELOG.md` 2026-09-30 (19)). What shipped: the seller's receipt email restyled to the owner's light, compact layout (octopus logo, one details list, "Items purchased by Naples Estate Jewelry", "The seller certifies…", signature + date on one shared line); the paper's section heading renamed to match (`CHANGELOG.md` 2026-09-30 (18)). The owner saw the real render in chat before the push; the inbox check is theirs.
- 🟢 **09-30 (11)–(16) DEPLOYED and live-verified** (email SQL run + pushed by the owner; test receipt BUY-00002 saved and emailed to the owner from production — `CHANGELOG.md` 2026-09-30 (17)). Shipped in that batch: (16) "Email a copy to the seller when saved" — the seller's copy by email through Resend, never the ID photo (`CHANGELOG.md` 2026-09-30 (16)); (15) the form reflows on tablet and phone widths, checked in headless Chrome at 390 / 768 / 1280 px (`CHANGELOG.md` 2026-09-30 (15)); (14) the shop copy's Received-by line is pre-signed and pre-dated as well — the owner never signs (`CHANGELOG.md` 2026-09-30 (14)); (13) the printer now waits for the cursive font — the owner's first signature printed in a plain face because a hidden sheet never fetched it; verified with a fresh browser profile (`CHANGELOG.md` 2026-09-30 (13)). Also: the station's on-page shortcut target is now 253 characters (fits the Windows wizard) and keeps the two background switches — a job took over a minute because the station ran as a background tab in the everyday Chrome. The owner has the target from chat. `CHANGELOG.md` 2026-09-30 (11)–(12).
- 🟢 (5)–(7) DEPLOYED by the owner 09-30 and verified live. 🟢 **09-30 (8)+(9) DEPLOYED and live-verified** (SQL run + pushed by the owner; a Print here on production put a shop copy and a seller's copy with the Alex Brush signature into one job — `CHANGELOG.md` 2026-09-30 (10)): shop copy with blank sign-and-date lines + seller's copy with the printed signature; more top margin; "Print here" on every Log row; the station's dialog detection + on-page shortcut setup — the paper's small-screen layout was reaching the owner's printout (header stacked, last line on page two). ⚠️ The desktop still shows the print dialog: that means the station is not running in a Chrome started with `--kiosk-printing` — after the push, open the station from the shortcut in its own setup box and press Test print.
- ⚠️ **One sitewide header changed:** `Permissions-Policy` `camera=()` → `camera=(self)` (both `next.config.ts` and `netlify.toml`), so the admin webcam capture can work. No page content, title, schema or sitemap entry changed.
- ⚠️ **Unverified until the owner's first use:** everything behind the admin login — saving, the webcam, the photo upload, the station's live loop, the real printer. Verified here: the gate, the signed-out responses, the paper's layout and behaviour, and real print output (one Letter page, plain and with ID).
- Gate 09-30 (re-run after (9)): `tsc` 0 · lint 0 errors · **1592/1592** · build 0. Earlier: `tsc` 0 · lint 0 errors · **1591/1591** · build 0.
- The 09-28 items below: the Google Ads display name and the overdue ads reads are still open. (10-02: the D&B review is done and the $500 credit was denied — see the 10-02 block above.)

## Start Here (2026-09-28 — the 09-25 block below still applies)

- 🟢 **Google Ads advertiser verification COMPLETE 09-28** — verified as **Naples Antiques LLC** through a Dun & Bradstreet match (D-U-N-S 14-442-0694); the "complete by Oct 28 or the account is paused" requirement is gone. The Google payments-profile organization name is now Naples Antiques LLC. `CHANGELOG.md` 2026-09-28 (1); `DECISIONS.md` top entry.
- 🟡 **Owner wants "Naples Estate Jewelry" shown publicly** in the Google Ads disclosure (the only public place still showing the LLC). The owner emailed Google Ads support 09-28 asking for the switch; answer awaited (fallback: reset + upload the Florida fictitious-name registration). `TASKS.md` top.
- ✅ **(10-02: PROCESSED — DBA + phone are on the profile and the public directory page; the website goes through D&B's support form, see the 10-02 block above.)** 🟡 **D&B profile update SUBMITTED 09-28** — DBA Naples Estate Jewelry, phone 239 404-8505, principal title Managing Member; pending D&B review (under ~7 days). The website can only be added after that review clears (the Overview is locked meanwhile) — Claude does it at the ~10-05 check. `CHANGELOG.md` 2026-09-28 (2)–(3).
- ⚠️ **Still overdue from 09-26/27** (nothing was logged those days): the ads clean-days read + image statuses, the first weekly ads report + Yelp decision, ~~the GBP review-count / support-thread check~~ (10-02: reviews mostly reinstated, profile at 41), the offer-post check. Due now: brand-SERP site-name check (~09-28). ~~$500 credit follow-up (~09-29; window ~Oct 4)~~ (10-02: denied).
- No app code changed; nothing to push. Last recorded gate stands (09-24: tsc 0 · lint 0 · 1549/1549 · build 0).

## Start Here (2026-09-25 — SUPERSEDES the blocks below)

**Read this, then `TASKS.md`.** Session 09-25 evening: Google accounts and docs only. **No app code changed — nothing to push; staging = source** (`CHANGELOG.md` 2026-09-25 (1)–(6)).

- 🟢 **Google Ads image assets:** the 3 "Collage" disapprovals (blurred-sides landscapes of 01/06/08) were swapped for straight 1.91:1 crops at 7:40 PM, Pending review. Images now = 13 Eligible + 3 Pending. ⛔ Never pad an image asset. Re-read the statuses Sat 09-26.
- ✅ **Google support cases — both CLOSED 10-02 (owner-reported): the reviews were mostly reinstated (profile at 41); the $500 credit was DENIED.** State on 09-25, for the record:
  - GBP reviews `4-6430000041313`: the owner's reply was sent 09-24 8:46 PM; no human answer yet.
  - Google Ads $500 credit `3-2562000042146`: acknowledged 09-24 and an advisor made contact, but the credit is **NOT applied** (Billing → Promotions empty). Follow up before the ~Oct 4 window closes.
- 🟢 **GBP reviews:** 28 of 30 replied (10 tonight — the owner posted each; style rules in `DECISIONS.md` → *"Google review replies"*). **J. W. and Lan Kremkau** (both Sep 21) refuse replies ("removed or marked as spam"). They are the two uncounted reviews behind 30 → 28. Re-check Sat 09-26; if they drop off, add them to the support case.
- 🟢 **GBP Offer post "Free Estate Jewelry Evaluations" is LIVE:**
  - Runs Sep 25 – Oct 31, links to `/free-evaluation`; a free evaluation, no new page.
  - Photos: the 1:1 testing crop, plus the owner's ring close-up.
  - Visible on phones under "What's new" → View All; desktop Search shows no posts.
  - Layout rule: one photo is shown wide, 2+ photos as square tiles.
  - Check it is still published ~09-27; renew by Nov 1.
- ℹ️ Verification: no build/test gate this session (docs only). The last recorded gate stands: 09-24 tsc 0 · lint 0 · 1549/1549 · build 0.
- **Open, `TASKS.md` top:**
  - Sat 09-26 reads: ads clean days, image statuses, GBP count / J. W. / Lan, the support thread.
  - 09-27 ads weekly report + the Yelp decision.
  - ~~$500 credit follow-up by ~Oct 1–4.~~ (denied 10-02)
  - Owner decision on the eight `/reviews` quotes whose Google reviews are gone.
  - Satellite push; `/card` phone look.

## Start Here (2026-09-24 — superseded by the 09-25 block above)

**Read this, then `TASKS.md`.**

(superseded 09-24 9:36 AM: deployed `main@9d29dae`, toggle back ON, first sweep verified — `CHANGELOG.md` 2026-09-24 (6)) 🔴 **2026-09-24 early morning — Etsy high-value listings OFF; a latent sweep bug found and fixed; DEPLOY OWED and a toggle is PAUSED** (`CHANGELOG.md` 2026-09-24 (1), `TASKS.md` top). Owner's new policy: Etsy carries only items with **melt value ≤ $300**. From the production admin, **33 active Etsy listings with melt > $300 were deactivated** through the site's own delist route (33/33 ok; verified on Etsy: #83 "This item is unavailable", control #64 still live). Etsy now has **35 active listings**, all ≤ $300 melt. Then: the 30-minute reconcile sweep treats *available product + delisted listing* as drift and would have **re-activated all 33** — so *Auto-delist when sold/archived on the site* was switched **OFF** in Admin → Settings (stopgap, read back `false`), and the code fix was built: manual deactivations are now a sticky hold; only a delist automation wrote (`auto:` in the log message) is ever auto-restored. **Then the owner ruled the same for eBay** (*"if I manually delist something on eBay or on the site from eBay, I don't want it automatically relisted"*): eBay's Withdraw/End was already never auto-restored, but Hide (quantity 0) — from the drawer or zeroed on eBay itself — was; the same hold now applies (`CHANGELOG.md` 2026-09-24 (2)). **Both rules verified together: tsc 0 · 1548/1548 · lint 0 · build 0.** 🟢 **DEPLOYED 09-24 9:36 AM ET** (`main@9d29dae` "sweep rule", Netlify Published) and the Etsy *Auto-delist when sold/archived* toggle is **back ON** (~9:45 AM, `autoDelistOnSold: true` read back); first armed sweep 10:00 ET **0 drifted / 0 repaired**, 35 active — `CHANGELOG.md` 2026-09-24 (6). Nothing on eBay changed today (its sweep has no toggle and was never paused). First armed sweep result: `TASKS.md` top block, item 3. **GSC read-only pass the same morning: nothing owed** — Product snippets + Merchant listings validations **Passed** (Invalid 0), Breadcrumbs Valid 36 / no issues, sitemap read today, manual actions / security clean, the 10 "404" rows are deleted products + bundle strings (correct 404s); ⛔ nothing rankings-adjacent was changed.

## Start Here (2026-09-23)

**Codex orientation / folder-rename review (2026-09-23):** all ten core memory
documents and 17 feature runbooks are present in this `.com` source folder.
The September 21 changelog records the 69-file Claude memory migration; this
review stayed inside the project and did not independently inspect the external
Claude memory store. The NEJ launch configurations use relative `next-app`
paths. Existing `.next/required-server-files.json` still contains the old `.co`
absolute app/root paths; regenerate it with the next required build before using
that production artifact. The ignored throwaway worktree still has a dangling
old-folder pointer and remains an optional owner cleanup. No active source-path
repair or memory import was identified. Older deployment, scheduler and feature
status passages conflict with newer evidence; the reconciliation scope is now
listed at the top of `TASKS.md`. This review changed documentation only, did not
run app checks or live probes, and did not sync the external staging folder.
The staging-equality statements below describe the earlier handoff, before these
documentation edits.

🟢 **09-24 ~8:38 AM — Google Ads image assets: 8 owner-approved photos (16 files, square + landscape) uploaded as manual campaign-level image assets on "NEJ Sellers - Search". 09-25: 3 were Disapproved (Collage) — the landscapes of 01 Chris, 06 cameo and 08 Patek, whose sides were a blurred copy of the photo (Google: "combined together in post production"). On the owner's yes they were SWAPPED the same evening for straight 1.91:1 crops: the new three uploaded (Pending / Under review) and the three disapproved removed. Now 16 images = 13 Eligible + 3 Pending; statuses re-read 09-26 (`TASKS.md` 2c); `CHANGELOG.md` 2026-09-25 (1)–(2).** Set: Chris arms-crossed portrait · showroom door · Waterford flatware · chains tray · hand of rings · coral cameo · assorted sterling · Patek watch (files in `OneDrive\Pictures\nej-google-ads-images`). ⛔ Dynamic Image Assets stays declined. Next: performance in the 09-27 report, storefront swap when the new sign is up. `CHANGELOG.md` 2026-09-24 (4)–(5).

🟢 **Ads/card session closed 2026-09-24 ~10:10 AM — the morning batch is DEPLOYED (`main@9d29dae`, Published 9:36 AM ET, recorded by the parallel session in `CHANGELOG.md` 2026-09-24 (6)): Etsy/eBay manual-hold rule + the `/card` email line. That session also turned the Etsy auto-delist toggle back ON and verified the first armed sweep (10:00 AM, 0 repaired) — nothing from the Etsy block is owed. Staging = source. `/card` not production-checked by this session (not asked).** Open: owner's phone look at the `/card` email line and photo crop; ~~Google Ads image statuses 09-25~~ (read 09-25: 3 disapproved, swapped the same evening — see the image-assets line above); Sat 09-26 clean-days read; 09-27 weekly report. `CHANGELOG.md` 2026-09-24 (7).

🟢 **09-24 morning — `/card` + `/kittcard`: readable `mailto:` email line under the phone hours (owner's Option B), storefront thumbnail 16:9 → 2:1 so the page is not taller (−1.7px at 375px, dev-measured). DEPLOYED 09-24 (gate tsc 0 · lint 0 · 1549/1549 · build 0).** `CHANGELOG.md` 2026-09-24 (3), `TASKS.md` top. The email lives in `lib/card-holders.ts` beside the name and number.

🟢 **09-23 later night — independent Google Ads audit reconciled (read-only), then A, C and D-columns APPLIED on the owner's yes** (`https://claude.ai/artifact/HnMfKo2BUqjW738nfgzFci`, `CHANGELOG.md` 2026-09-23 (12) + (13), `TASKS.md` top). Ads state now: **90 negatives** (82 campaign incl. six Spanish phrase rows replacing broad `kilates`/`gramo`; 8 ad-group: Coins 6, Silver 2), Phone calls / Phone impr. / PTR columns on the Campaigns table (14 call-button impressions, 0 calls so far); everything else unchanged ($19/day, Max Clicks $6, 3 locations, 77 keywords). Owner rulings 09-23: ⛔ never negative a competitor's name (`gold center` stays visible), ⛔ never propose a hand-kept log. Facts that govern reading the account: Top placements 99 impr → 26 clicks vs Other 255 → 4 (judge Top CTR, not blended); Palm Beach 21/4 = Collier "regularly in" users, never exclude; the audit's "Lee 65" included targeted Bonita + Estero. Next read Sat 09-26 (Thu + Fri clean days); 09-27 report stands. Still no app code changed; staging = source after the docs sync.

🟢 **Session closed 2026-09-23 night. NEJ app code: untouched all day — nothing to build, nothing to push; staging = source.** The day was Google Ads + the satellite site. Verification gate not run (no app code changed); the last recorded baseline stands (tsc 0 · lint 0 · 1544/1544 · build 0, 09-21).

**Google Ads — state at close (`CHANGELOG.md` 2026-09-23 (1)–(10)):** campaign "NEJ Sellers - Search", **$19.00/day** (raised from $13 on the owner's explicit decision; $577.60/mo, above the 09-20 approved range — owner chose it knowingly), Maximize Clicks $6 cap, **3 locations** (Collier, Estero, Bonita — Lee County added in the afternoon and REMOVED at night), **77 keywords** all phrase except `[sell silver bars]` exact, **82 negatives** (78 campaign + 4 Coins ad-group). The afternoon reach expansion (+43 keywords, +Lee) doubled impressions and quartered clicks (Mon 72/9/12.5% · Tue 97/11/11.3% · **Wed ~170/3/1.8%**) — a dilution problem (Spanish price-checkers, silver queries mis-routed to the Coins ad, "Naples" ads shown in Lee), NOT a position problem; the Target-Impression-Share idea was proposed, re-audited at the owner's request and **withdrawn**. The corrected plan (restore Mon/Tue conditions) is fully applied. Estate ad re-headlined in place (`Jewelry Buyers in Naples, FL` etc.), Eligible, strength "Pending". ⚠️ **Judge on 09-25 onward** — new keywords are under review and the edited ad restarted learning. Yelp: **left alone** ($15/day; downgrading forfeits the unused **$104.56** bonus credit) — revisit 09-27. Owner rulings that override earlier Claude advice: ⛔ never negative `naples jewelry buyers` (generic phrase; WIN it), consignment searchers are WANTED, no appraisals ad group (volume/intent) but `"jewelry appraisal"`-family keywords now exist with `"insurance appraisal"` / `"written appraisal"` as guards.

🟡 **Satellite `naplesjewelrybuyers.com` — BUILT + STAGED in its OWN project (`…\Documents\NaplesJewelryBuyers\`), awaiting the owner's drag-and-push:** a competitor owns the exact-match "Naples Jewelry Buyers" GBP (5.0★/49, 11542 Tamiami Trl E), and Maps resolves that name straight to them. The satellite now leads every brand cue with **Naples Estate Jewelry** — nav lockup (octopus + name), hero = typeset Cinzel wordmark (crest image retired; Cinzel was already loaded and unused), trust pill, footer, all 10 sub-page footers — plus the dead schema `logo` URL (404) fixed. Rendered + measured at 1243/375/320 px, 0 console errors. ⚠️ **11 files now, `nej-mark.webp` is NEW** — if it doesn't travel, nav and hero show a broken image. Reasoning + steps in that project's `staging/README-DEPLOY.md`. `logo.webp` (old crest) is unreferenced but kept; deletion is the owner's call. Mockup: `https://claude.ai/artifact/VhYk8xe9SGQoCoWGPe74AG`.

⏭️ **Instagram token refresh: DROPPED on the owner's decision** (auto-refresh 09-28; token expires 09-30; if posting stops → manual Reconnect in Admin). Not a task.

**Open (`TASKS.md` top):** owner's drag-and-push of the satellite; Claude's 09-25/26 ads read + 09-27 weekly report (incl. Yelp call, Estate ad strength, appraisal keywords' first CTR, Top-vs-Other segment); owner's iPhone check of the form "Success!" panel; GBP WhatsApp update accept/decline; `naplesjewelrybuyers.com` strategic keep/drop; sister-site baseline 10-19.

🟢 **09-21, later session — the source folder is now `…\Documents\NaplesEstateJewelry.com`
(renamed from `.co` by the owner).** Claude memory migrated to the new path key
(69 files), stale folder-name references fixed in STRUCTURE / ARCHITECTURE /
TASKS (robocopy `$src`) / SEO_LEAD_AUDIT, and the owner repointed this folder's
vestigial `.git/config` remote to `NaplesEstateJewelry.com.git` so the app's
project chip stops saying `NaplesAntiquesLLC.com`. Docs-only; no app code, no
deploy. `CHANGELOG.md` 2026-09-21 (5). Staging re-synced (docs only).

🟢 **Session closed 2026-09-21 night — nothing is staged-but-unpushed; staging = source.**
Done today: Google Ads first read (all assets approved, 17 impr / 5 clicks / $9.08);
sister-site audit of naplesantiquesllc.com → antiques agent implemented the
handoff (own cell number, redirects back to NEJ, no address in schema) and it
was verified live; NEJ `/estate-services` sister link + dead-code cleanup
DEPLOYED + verified; GitHub repo renamed + Netlify relinked.
Open (`TASKS.md` top): owner's iPhone look at the form "Success!" panel;
GBP pending Google update (WhatsApp chat link) — accept/decline;
naplesjewelrybuyers.com overlap review (owner decision); ⚠️ the Instagram
`token_refresh` row (due after 09-21 12:15Z) was NOT read this session — read it
next session (backup run 09-28, token expires 09-30); ads weekly report 09-27;
Links-report list from the antiques agent ~3–4 weeks after its GSC property;
sister-site baseline re-check 2026-10-19.

🟢 **09-21 night — DEPLOYED + live-verified (`main@585ab40`): batch (3) below.
GitHub repo renamed `NaplesAntiquesLLC.com` → `NaplesEstateJewelry.com`
(old URL 301s); Netlify relinked to the new name, build settings unchanged;
owner's GitHub Desktop remote + folder updated. `CHANGELOG.md` 2026-09-21 (4).**

(was 🟡) **09-21 (3) — BUILT + STAGED, awaiting push (no SQL, no env vars):
`/estate-services` links to the sister antiques site (one sentence, EN+ES) +
dead naplesantiquesllc redirect code removed.** Antiques site verified live
against the handoff first. Gate green; built-HTML diff = only the two
estate-services pages. `CHANGELOG.md` 2026-09-21 (3).

🟡 **09-21 — Sister-site audit (naplesantiquesllc.com) done, read-only: "safe with
changes".** Redirects back to NEJ + silver-page re-angle belong on the antiques
site; no second GBP; owner decisions in `TASKS.md` top; baseline re-check
2026-10-19. `SEO_LEAD_AUDIT.md` 2026-09-21.

🟢 **09-21 morning — Google Ads first read (Chrome, read-only):** everything
passed review (5 ads, 6 sitelinks, 4 callouts, call asset, showroom location);
17 impressions · 5 clicks · $9.08 · Eligible (Learning); search terms all
genuine sellers. Next: weekly report 09-27. `CHANGELOG.md` 2026-09-21.

🟢 **Session closed 2026-09-20 late night — nothing is staged-but-unpushed.**
Open items are owner phone checks and dated ads follow-ups (`TASKS.md` top):
the iPhone look at the new form confirmation; Google Ads check 09-21/22 (first
impressions, assets out of review, showroom under the location asset); first
weekly ads report 09-27.

🟡 **09-20 (15) — PUSHED 09-20 late night (owner's iPhone check open; not
production-checked by Claude): lead-form confirmation lands in view, says
"Success!", offers "Send another" + a call/text line** — one shared
`FormSuccessPanel` on all three lead forms (owner-approved mockup B); 429 gets its
own message. Dev-tested 375 + 1280 px, gate 1544/1544. `CHANGELOG.md` (15).

🟢 **09-20 (10) — LIVE + owner-confirmed on the iPhone (with (9)): iOS no longer auto-zooms on ANY field**
— one sitewide 16px rule for touch screens in `globals.css` (desktop keeps
14px); measured on dev, gate 1536/1536. iPhone check after the push is the
proof. `CHANGELOG.md` 2026-09-20 (10).

🟢 **09-20 (9) — LIVE + owner-confirmed: photo cap is 10 on BOTH lead forms** (was 6 on
`/contact`, 10 on `/free-evaluation`, both silent — owner's phone test). Shared
`LEAD_PHOTO_MAX`, "up to 10 photos" on the pickers, red warning past 10.
Dev-tested, gate green, STAGED. `CHANGELOG.md` 2026-09-20 (9).

🟢 **09-20 (7) — DEPLOYED + production-verified 09-20 evening: the phone contact
bar no longer shows on desktop** (an unlayered `display: flex` had beaten
`md:hidden`; fix in `globals.css` + component + test). All 46 bar pages + 11
no-bar pages as expected, live stylesheet correct, 15 rendered loads `display:
none` at 2560 px. 🟢 Same session: **the lead-form photo fix is PROVEN on
production** — 5 photos, 9.58 MB shrunk to 0.80 MB in the browser, HTTP 200,
five `.webp` objects in Storage. `CHANGELOG.md` 2026-09-20 (7).

🟡 **09-20 (2) — PUSHED by the owner 09-20 evening; photo fix since proven on
production by Claude; owner's iPhone run + phone look still open (no SQL, no env
vars): the lead-form photo fix and the phone contact bar.**
- Photos are shrunk in the browser to fit Netlify's 6 MB request cap and stored
  as WebP (dev: 24.5 MB → 0.79 MB; 10 photos 61.5 MB → 0.56 MB; too-large path
  shows a plain message). After the push: **owner submits the free-evaluation
  form from the iPhone with 4+ camera-roll photos** — that is the production
  proof (a dev server has no cap). It creates one real test lead.
- Phone contact bar Call · Text · Directions on the seller pages only, mounted
  from the layout — no ranking page file edited; built-HTML diff of 14 ranking
  pages: title, description, canonical, H1, JSON-LD, hreflang and visible text
  IDENTICAL.
- 09-20 (3), same batch: the owner said yes → the `/bullion` hero button pair
  and the five real Text links (`components/cta/TextUsLink.tsx`; existing
  wording and call links untouched) are BUILT + STAGED too. Gold / silver /
  estate-jewelry / sell pages byte-identical; nothing removed anywhere. Gate
  tsc 0 · lint 0 · 1522/1522 · build 0. `CHANGELOG.md` 2026-09-20 (2) + (3).
- 🟢 **Google Ads account CREATED 09-20: 321-137-8976, under
  info@naplesestatejewelry.com**, made through Business Manager (the route that
  avoids the Smart funnel and the 404). Business Profile + Merchant Center
  linked automatically; call reporting on; auto-apply off; 0 campaigns; no
  payment method → it cannot spend. Research done; proposal
  https://claude.ai/artifact/J7KQwYDbLyiEu8X8opQM4t **APPROVED by the owner
  09-20: $13/day, wording as written, Spanish included.** 🟢 **Campaign "NEJ
  Sellers - Search" (ID 24265714239) is fully BUILT and now LIVE** — five ad
  groups (Gold, Silver and Flatware, Estate and Inherited Jewelry, Spanish;
  Coins and Bullion paused on its own until the site push), 55 negatives,
  sitelinks, callouts, call asset 9–6, Business Profile location asset; Search
  Network only, presence-only Collier + Bonita Springs + Estero, EN + ES,
  ads run 24/7 since 09-20 night (was 7 AM–9 PM; call asset stays 9–6),
  Maximize clicks $6.00 cap, $13.00/day, every AI/auto option off.
  The earlier save failures were a missing PASSKEY on the info@ login (Admin →
  Access and security → Security tasks); the owner created it and saves worked
  at once. 🟢 **LIVE since 09-20 ~4:19 PM ET** — owner added billing and said
  "go"; campaign Enabled at $13.00/day, "Pending" while Google reviews the ads;
  Coins and Bullion enabled the same evening after the owner's site push;
  auto-tagging off, six sitelinks; owner accepted the Click-to-Call terms 09-20
  (the orange "new terms soon" banner is an announcement — nothing left to do). Weekly reports 09-27 ·
  10-04 · 10-11 · 10-18. `TASKS.md` top · `CHANGELOG.md` 2026-09-20 (4)–(6). The old
  shell 238-352-7909 (info@surettesystems.com) is abandoned.

🟡 **09-20 — Google Ads plan APPROVED in its lean form; four seller-contact
helpers started.** (Superseded in part by the block above: two of the four are
now built.)
- Rules (`DECISIONS.md` top entry): NO tracking tag (owner does not want ad
  tracking), ads land on the existing pages UNTOUCHED, goal = any seller
  contact (walk-ins lead), organic visibility is the overriding rule, small
  isolated deploys are fine now.
- 🔴 **Finding, not yet confirmed on production:** the lead forms post photos
  raw in one request (up to 10 × 15 MB) while Netlify caps a request at 6 MB
  (~4.5 MB of photos). Every photo submission that ever succeeded totalled
  under 1.5 MB. Two or three iPhone photos probably fail. Owner's call: allow
  the harmless production probe, test from the iPhone, or go straight to the
  fix. `CHANGELOG.md` 2026-09-20.
- Built: `src/lib/contact-links.ts` + test (not yet used by any page).
- ◻ Owner: pick from the mockups —
  https://claude.ai/artifact/YTKAs3Se2wzvUiPZV928TG (phone bar A or B,
  `/bullion` buttons, the five Text-link spots).
- ◻ Owner: create the Google Ads account (Expert Mode, no campaign). Then the
  keyword research and the proposal. Plan file:
  `C:\Users\rcman\.claude\plans\wondrous-twirling-bunny.md`; steps in `TASKS.md` top.

🟢 **09-19 — citation look-back (read-only, no code): Apple Maps and BBB are
both live and match the citation standard.** Apple's review passed (hours
Mon–Fri 11–3 · Sat 11–4 · Sun closed, buyer-first About, the untrue
delivery/curbside/appointment items gone). The BBB profile is published
(name, address, phone, website correct; "Not Rated — under 6 months", Gold
Buyers only; optional owner claim). `CHANGELOG.md` 2026-09-19. Nothing is
staged; next dated reads: GSC validations ~09-20, Instagram token row Mon
09-21 after 12:15Z.

🟢 **09-18 (2) — DEPLOYED + live-verified: Text Deals admin gets "Reopen — edit & resend" (clones a sold deal into a new draft with the photo + price and a "back available" message), a real "Choose photo" button, and "Delete deal" (never mid-send; shared photos kept). `CHANGELOG.md` 2026-09-18 (2).**

🟢 **09-18 — DEPLOYED + live-verified (buyer MMS delivered): Mark sold texts the buyer
("It's yours…") and tells everyone else who got the deal it's taken** —
picture messages, idempotent per phone, best-effort. Gate tsc 0 · lint 0 ·
1456/1456 · build 0. After the push: a fresh TEST deal end to end.
`CHANGELOG.md` 2026-09-18. The 09-17 logo re-test PASSED (confirmation
now arrives as an MMS).

🔴 **09-17 — Twilio toll-free registration APPROVED (Sep 17). BLOCKER found
before the first text: the four text-alert tables (`text_deals`,
`text_deal_sends`, `text_inbound`, `text_system_messages`) have no
`service_role` grant → every server path would fail "permission denied" on
first use. Owner runs `supabase/text-alerts-service-role-grant-2026-09.sql`
once, then Resend YES on the personal cell (the 09-16 confirmations were
stamped sent but the carrier refused the unverified number) and the test
plan in `TASKS.md`. Live gates still 403/403/401.** → ✅ SQL run + re-probed; **first live text round-trip PASSED 22:45Z** (sign-up → confirmation `delivered` → YES → `confirmed`) and **the full deal loop PASSED 23:08Z** (deal MMS → reply forwarded `1ST` → Mark sold → late-reply auto-reply). 🟢 **Text alerts are LIVE end to end.** 🟢 DEPLOYED + live-verified 09-17 night (all five): **`/order-lookup`** — guests open their order with the order number + the email or phone on it (no account; noindex; rate-limited; public view only), the order emails now link there with the number prefilled and print **NaplesEstateJewelry.com**; the admin order page names the shipping SERVICE bought (Priority / Express / Registered, derived from the fee — `lib/shipping-service.ts`), the `logo2.webp` retired wordmark deleted + its redirect repointed. The iPhone two-thread quirk (SMS vs MMS from the same number) is FIXED + DEPLOYED 09-17: every customer text is now an MMS with the brand picture (one-thread result CONFIRMED 09-18 on the owner's phone). 🟢 **09-18 (3) DEPLOYED + owner-approved on the phone ("looks good", 04:1xZ): the picture is the gold wordmark on navy + "DEALS" as a third line (`text-brand-wordmark-v5.jpg`, 800×400 — a 2:1 canvas the bubble crops to 16:9, artwork on the central 600 px so it stays whole, 22 KB, NEW file name because `/assets/*` is immutable-cached) replacing the square octopus; v1 800×300 went live 03:0xZ and the iPhone bubble cropped its edges, v2 4:3 went live 03:3xZ and showed whole but too tall, v3 5:3 built then shortened again on request, v4 approved on the phone, then DEALS added (mockup C) = v5, YES → whole picture in the short bubble.** Nothing pending on text alerts. `CHANGELOG.md` 2026-09-17 (evening). `CHANGELOG.md` 2026-09-17.

🟡 **09-16 — Twilio toll-free verification still *In review*** (checked in
the console; submitted 09-15 late evening = one business day; Twilio says
allow ~3–5 business days → expect a decision ~09-18 to 09-22). Nothing is
pending on our side, no rejection, no console notification; the email will
land at **info@** (check spam). Details `CHANGELOG.md` 2026-09-16. Still
the only open item.

🟢 **09-16 late night (3) — DEPLOYED + live-verified (column, header box and button render; ticking one row → "Delete 1 Forever"): Orders Recycle
Bin multi-select** — checkbox per row (desktop + phone), select-all in the
header, one "Delete … Forever" button for the selection (confirm first, one
query). Pure helpers + 5 tests in `lib/trash-selection.ts`. Gate tsc 0 ·
lint 0 · 1435/1435 · build 0; admin screen unverified until the owner uses
it. `CHANGELOG.md` 2026-09-16 (late night, 3).

🟢 **09-16 late night (2) — DEPLOYED + live-verified: `/kittcard`**,
the second employee's business-card landing page — identical to `/card`
(one shared `CardLanding` component; the name + number per card live in
`lib/card-holders.ts`, Kitt's entry = Chris's values until his line is
ready). Both pages noindex + off the sitemap → no GSC effect. Gate tsc 0 ·
lint 0 · 1430/1430 · build 0; dev diff shows only the page URL differs.
`CHANGELOG.md` 2026-09-16 (late night, 2). ✅ Owner ran the invoices grant
SQL the same night.

🟢 **09-16 late night — In-Store Sale LIVE and TESTED** (a $1 unlisted Cash sale recorded on production: order paid / picked up / `in_store_cash`, product-less line, automatic receipt row, then moved to the Recycle Bin). ✅ **Both follow-ups closed the same night:** the "Receipt: Not emailed" label fix is DEPLOYED (in the `/kittcard` batch), and the **pre-existing** invoices gap — automatic invoices had NEVER been written because `service_role` had no grant on `invoices` — is fixed: the owner ran `supabase/invoices-service-role-grant-2026-09.sql`, verified 09-16 late night (service role reads `invoices`; `INV-20260916-OFM07` was written automatically at 01:52Z). `CHANGELOG.md` 2026-09-16 (late night). Earlier: DEPLOYED + live-verified (gates 307/401 on production): Admin → In-Store Sale**, a one-screen recorder for showroom
sales — the card is taken on PayPal Zettle (owner decision), the page
records the sale as a paid, picked-up order (listed item by inventory # or
an unlisted piece by description), marks a listed item sold through the
same RPC a web sale uses, and emails the receipt. No SQL, no env vars.
Unlisted items create no product row. Gate tsc 0 · lint 0 · 1428/1428 ·
build 0; auth gates checked on dev; the admin screen itself is unverified
until the owner's first test (`TASKS.md`). `CHANGELOG.md` 2026-09-16 (night).

🟢 **09-16 evening — DEPLOYED + live-verified (#77 → 237, #53 → 1026, SoldOut; in-stock unchanged) and Validate fix STARTED 9/16 on BOTH GSC reports (result email in days to ~2 weeks): the Product schema now
reads the canonical price value, so SOLD product pages carry `price` +
`SoldOut` and the 2 Search Console "Missing field price" errors (Product
snippets + Merchant listings) are fixed for good** — the visible page still
says "Sold"; a page with no numeric price at all emits no Product schema.
New `src/lib/product-ld.ts` + test. Gate tsc 0 · lint 0 · 1421/1421 · build
0; verified on `next start` (#77 → 237, #53 → 1026, /es, in-stock page
unchanged). After the push: I click Validate fix on both GSC reports.
`CHANGELOG.md` 2026-09-16 (evening).

🟢 **09-16 — GSC "Some fixes failed" email = the *Page with redirect*
validation (Failed 9/15). Noise:** every URL is a correct 308 (curl-verified);
a redirect can never validate as "indexed". Never re-validate that reason.
Discovered-not-indexed is now 0. `CHANGELOG.md` 2026-09-16 (GSC).

🟢 **09-15 late night — DEPLOYED (owner pushed + checked production
manually):** Join the List window fields 16px on touch (no iOS focus zoom),
"monthly-ish" + a roomier desktop window, and `/card` has a tinted "Join the
List" tile under its grid (opens the same window) with the card page
tightened so the grid ends on the same line as before. `CHANGELOG.md` 09-15
(late night, 1–3). Only Twilio's toll-free verification is still open.

🟢 **09-15 night, later — STEP 2 DEPLOYED** (SQL run + Vault secret + all
five Netlify variables + push; live: both webhooks 403 unsigned, sweep 401,
admin 401; the number's inbound webhook saved — primary + backup — and
confirmed on the summary). ◻ Left: Twilio's toll-free verification email
→ "verified" → first test with the owner's cell (`TASKS.md` step 5). Nothing
is texted until then. The block below is the build record.

🟡 **09-15 night — STEP 2 BUILT + STAGED (now deployed, see above): Twilio sending
(`lib/text-alerts/`), reply-YES confirmation at sign-up + 15-min sweep,
STOP/HELP recorded (Twilio answers them), Admin → Text Deals (photo + price
overlay → picture message to confirmed numbers, replies forwarded to the
cell with `[1st]`, Mark sold auto-reply), Resend YES on pending rows.**
Owner steps in `TASKS.md` top: run `supabase/text-deals-2026-09.sql` (+ the
Vault secret), paste `TWILIO_AUTH_TOKEN` + `TEXT_ALERTS_CRON_SECRET` in
Netlify (the other three are set), push, set the number's inbound webhook,
then the first real test once Twilio verifies the number. Gate: tsc 0 ·
lint 0 · 1411/1411 · build — `TASKS.md` staging line. Rules `DECISIONS.md`
→ *"Text deals: the reply is the claim…"*.

🟢 **09-15 evening — DEPLOYED + live-verified** (owner ran the SQL + pushed;
real Text sign-up round-tripped to Admin as *Pending YES*). **Twilio:**
account + approved compliance profile + **+1 (888) 423-7522** bought;
**toll-free registration SUBMITTED** (late evening, after the follow-up
deploy: window copy "photo with the details (metal, weight, size) and the
price. These often go at scrap price or just above, never full price" + the
two opt-in proof PNGs under `public/assets/images/compliance/` the
registration links to). Now waiting on Twilio's review (days to ~2 weeks;
email to info@) → then Step 2. Nothing is texted until then. Details `CHANGELOG.md` 2026-09-15 (evening),
steps `TASKS.md` top. The block below is the build record.

🟡 **09-15 — BUILT + STAGED (now deployed, see above): the hero's email form is now ONE
"Join the List" button that opens an Email / Text / Both window; text-alert
phone list (Step 1).** Owner-approved mockup v2
(https://claude.ai/artifact/Wnst13mirihcKMmoSgfT7B), answers recorded in
`DECISIONS.md` → *"The hero sign-up is one button…"*. Text preselected,
store-voice checkbox, never pre-ticked, text-only sign-ups allowed, texts are
for pieces NEVER listed on the site (photo + price overlay from Admin, reply
= claim — Step 2). ⚠️ **Owner steps before/at deploy:** run
`supabase/text-subscribers-2026-09.sql` FIRST (the route calls
`subscribe_homepage_v2`; without it every sign-up fails), then push. Nothing
sends a text yet: phone rows sit `pending`. Step 2 (Twilio toll-free,
pay-as-you-go account + toll-free verification, then the confirmation text,
STOP/HELP, Text Deals composer, replies) waits on the owner's Twilio account.
Hero compact limits re-measured for the shorter block (seven limits, table in
`DECISIONS.md`; compact-ON sweep: 0 fitting sizes changed, 0 overlaps). Gate:
tsc 0 · lint 0 · 1394/1394 · build 0. Twilio: account created by the owner
2026-09-15, stopped at plan/card (owner); no number yet.

🟢 **09-14 (night) — DEPLOYED + live-verified; GSC re-crawl of `/` requested
("Indexing requested"): Google site-name `WebSite` entity tightened**
(`lib/site-ld.ts`: trailing-slash `url`, `@id`, `publisher` → JewelryStore,
`alternateName: ["NaplesEstateJewelry.com"]` as the fallback site name).
The WebSite JSON-LD already existed since 08-15; Google shows the bare domain
because it isn't confident in a descriptive name yet. Live-verified on `/`
and `/es`; GSC re-crawl of `/` requested. Recheck the brand SERP ~09-28.
Gate: tsc 0 · lint 0 · 1368/1368 · build 0. **Nothing is staged.**
`CHANGELOG.md` 2026-09-14 (evening, late).

🟢 **09-14 (evening) — DEPLOYED `main@beaf772` (2:07 PM ET): Instagram token
refresh window 7 → 14 days** (`lib/instagram/auth.ts:26`). Proof comes with the
Mon 09-21 12:15Z `token_refresh` row (token expires 09-30).

🟢 **09-14 — DEPLOYED `main@ee231dc` (9:19 AM ET) and live-verified** (Node
22 in the build log; phone first paint 860 ms median vs 1.06–1.12 s before; both
"30-minute checks" cards green; 13:30Z run clean). `CHANGELOG.md` 2026-09-14
(deployed). The batch: the price-push warning points at Supabase cron
history, Etsy/eBay request timeouts, the Deep Field batch-size pin, Netlify
Node 22, the new "30-minute checks" card on Settings → Etsy / eBay (red
after 60 min without a check), and the homepage `loading.tsx` deletion (first
paint no longer waits on React's swap; local prod build verified).** Checks ran
the same day:
- Google Search Console: the reviews and guide pages are indexed.
- Bing Places is published.
- First paint: the 08-14 image priorities ARE live. The ~1 s white screen on
  phones comes from `(home)/loading.tsx` hiding the whole page until React's
  swap. Fix = delete that file (phone replay 732 → 472 ms), DEPLOYED in
  `ee231dc`.

Details: `CHANGELOG.md` 2026-09-14. Everything built before that is DEPLOYED. The
real open list, triaged against the changelog, is the top block of
`TASKS.md` ("What's actually left"). Many older blocks below and in
`TASKS.md` still say STAGED / DEPLOY / ◻ but are done; treat them as history.

🟢 **09-13 night — DEPLOYED `main@12d76cb` (21:37 ET) and live-verified:**
pencil edits on every Etsy/eBay preflight, the Etsy photo sync fix and the
Instagram/Facebook Refresh Preview buttons (the three blocks below are all
live). ✅ Owner ran every post-deploy step successfully the same night:
- Etsy #33 re-created.
- #82 re-synced.
- A real pencil Save.
- The review window.

`CHANGELOG.md` 2026-09-13 (night, 21:37 ET).

🟢 **09-13 late night — "Refresh Preview" on the Instagram and Facebook
panels — DEPLOYED 12d76cb, live-verified, owner-confirmed.** Photos, title and price saved in the listing editor
now show up without closing the panel; unsaved lineup and caption edits are
kept. Verified on dev. `CHANGELOG.md` 2026-09-13 (late night, social refresh).

🟢 **09-13 late night — Etsy photo sync fix — DEPLOYED 12d76cb; the owner re-synced #33 and #82.**
- **Bug 1: new photos were recorded as uploaded but never sent.** The recovery
  step claimed the old Etsy photos (inv #33: 2 of 7 photos on Etsy; #82: 7 of 10).
  Fixed: never claim a tracked image, check records against the live listing,
  delete before uploading.
- **Bug 2: a listing deleted on etsy.com stayed stuck in error.** Fixed: it now
  resets to not-listed.
- Gate: 1341/1341 · build 0 · live dry run confirmed.
- ✅ Owner re-synced #33 (reset → new listing) and #82 on 09-13 night.
- `CHANGELOG.md` 2026-09-13 (late night, Etsy photos).

🟢 **09-13 late night — pencil edits on every Etsy/eBay preflight — DEPLOYED
12d76cb, owner-confirmed (a real Save + the review window).**
- Where: the listing editor's Etsy and eBay accordions and the Manage Etsy/eBay
  pages, with the same editors as the review window (shared
  `ProductFieldInlineEditor`).
- Safety: a pencil save is copied into the open form, so the drawer's Save and
  Undo cannot revert it.
- Gate: lint 0 · 1334/1334 · build 0 · dev pencils verified read-only.
- `CHANGELOG.md` 2026-09-13 (late night, pencils).

🟢 **09-13 night — DEPLOYED `main@71a77d8` (17:28 ET) and live-verified:** the
webhook fix, owner photo, one scheduler and hero short screens (details below,
all live). ✅ The 22:00Z drips logged one row per channel. Retention
job `nej-log-retention` scheduled by the owner; its first run is 09-14 07:20Z.
`CHANGELOG.md` 2026-09-13 (night, deployed).

🟢 **09-13 (late night) — eBay account-deletion webhook writes once per notice —
DEPLOYED 71a77d8, verified 22:26Z** (no SQL). The receipt is inserted `processed`, with
no `ebay_sync_log` row and no update (~3,500 fewer writes/day). Guarded by
`post-success.test.ts`. Gate: lint 0 · 1329/1329 · build 0. Separate and
owner-run: `supabase/log-retention-2026-09.sql` (run by the owner 09-13; first nightly run 09-14 07:20Z).

🟢 **09-13 (late night) — owner photo replaced sitewide — DEPLOYED 71a77d8,
live-verified.** The showroom-table photo (`pages/chris-owner.webp`, 140 KB WebP) now
shows on About, the homepage owner block and `/free-evaluation`; old
`chris.webp` deleted, its path and `/chris.png` 301 to the new file in
`netlify.toml`. Gate: tsc 0 · eslint 0 · 1326/1326. `CHANGELOG.md` 2026-09-13
(late night). **Whole staged batch (photo + one scheduler + hero short
screens) is ready to push:** full `npm run lint` 0 · `npm run build` 0 · no
Turbopack build cache; no SQL, no env vars.

🟢 **09-13 (late) — scheduled jobs: ONE scheduler — DEPLOYED 71a77d8,
live-verified (no SQL, no env vars).** Investigating GitHub run #606 (`facebook-drip` 502 —
a late scheduled GitHub call, 1 failure in 400 runs, nothing lost) showed
every job firing three times: Supabase pg_cron, the old Netlify scheduled
functions (executing since ~09-11) and GitHub's late `schedule`. The drips
claim nothing before publishing, so overlap risked double posts. GitHub
`schedule:` removed (manual "Run workflow" kept) and
`next-app/netlify/functions/` deleted; pg_cron is the only scheduler. Gate:
YAML valid · tsc 0 · lint 0 · 1326/1326 · build exit 0. After the push: one
log row per job per run. `CHANGELOG.md` 2026-09-13 (late).

🟢 **09-13 — homepage hero on short screens, three owner-approved steps —
DEPLOYED 71a77d8 (no SQL, no env vars):** (1) the headline shrinks in
place so it clears the sign-up form; (2) where it still cannot fit, the hero
goes compact — eyebrow hidden, sign-up block tightened; (3) compact heroes also
get much smaller fields and buttons and a higher phone headline, and the
tiniest windows keep a minimum hero height (no pinning there, a short scroll
reaches the buttons). **Owner rule: anything that fits today stays the same —
verified: 0 such sizes changed** (live sweep EN + ES, 34 widths × 40 heights).
Later that night the last overlaps closed with per-language compact limits
(0 fitting sizes changed): every tested size, 320×240 to 1920×1100, English and
Spanish, is clear — no overlaps, no cut-off buttons, no sideways scroll, no
clipped text — except one English window left tight on purpose (349 wide ×
660 tall, 12px). Mid-scroll resizing verified. Owner check after the push: a
real iPhone in Safari.
Files: `HomeHeroOverlay.tsx`, `HomeHeroStack.tsx`, `HomeSubscriberForm.tsx`,
`globals.css`, new guard test. Gate: tsc 0 · lint 0 · **1326/1326 (134 files)**
· build exit 0. `CHANGELOG.md` 2026-09-13 (day, afternoon, evening); rules
`DECISIONS.md` → *"The homepage headline shrinks in place"*, *"A hero too short
to fit goes compact"*, *"The hero keeps a minimum height on the tiniest
windows"*. (09-13 04:30Z sweep rows also checked clean — below.)

🟢 **09-13 04:00Z — LIVE and ARMED: a sale on Etsy or eBay now marks the
product sold on the site and ends it on the other marketplace.** SQL run,
deployed, both marketplaces reconnected with the order scopes (from a
local port-3002 dev server — production's Reconnect button pointed at
localhost because Netlify's `ETSY_REDIRECT_URI` was the dev value; that
Netlify value is fixed and goes live on the next deploy; eBay's RuName
already pointed at production, nothing to change — `TASKS.md` top). Both sweeps logged
"Auto-mark-sold armed" at 04:00:02Z. ✅ 04:30Z rows CHECKED 13:55Z: both
channels "0 orders read … 0 failed", outcome ok, on every half-hour
04:30 → 13:30Z, 0 warning/error rows — the order reads authenticate.
◻ The first real sale is still the proof (0 orders cannot prove the
parser). (Pre-deploy record follows.)

🟡 (superseded) **09-12 (night) — a sale on Etsy or eBay now MARKS THE PRODUCT SOLD ON
THE SITE, which ends it on the other marketplace — BUILT + gated + STAGED;
needs the owner to run `supabase/marketplace-sales-2026-09.sql`, deploy,
then Reconnect Etsy and Reconnect eBay once (new order-reading scopes).**
The 30-minute reconcile sweeps read paid orders, map lines to products and
apply the checkout rule through `apply_marketplace_sale()`; a product that
becomes sold fires the other channel's status hook. Armed from the first
run after the reconnects — earlier sales are ignored (owner: already
handled). Unverified against live marketplaces until the first real sale;
steps + what to look for at the top of `TASKS.md`. Gate: tsc 0 · lint 0 ·
**1319/1319 (133 files)** · build exit 0. `CHANGELOG.md` 2026-09-12 (night);
`DECISIONS.md` → *"A marketplace sale marks the product sold"*.

🟢 **09-12 — the marketplace review window now EDITS FIELDS IN PLACE, the
Etsy category is a grouped dropdown, length understands `mm`/`cm`, the
description prints "Purity: 14K", and (later the same day) Admin →
Subscribers sorts by any column header, default Subscribed newest-first
(`lib/subscriber-sort.ts`) — DEPLOYED 2026-09-12 23:14 ET (main@a985175); the
review window was owner-confirmed on production 09-13 (no SQL, no env vars).** Gate after the sort: tsc 0 · lint 0 ·
**1308/1308 (132 files)** · build exit 0. "Review before submitting to
Etsy/eBay" has a pencil on every product-backed row (length / ring size /
height, brand, year, weight, main stone, chain type, purity, metal colour,
type, quantity; eBay aspects one per line); a save goes to the PRODUCT via
the new `PUT /api/admin/products/fields` and re-runs the preflight. Price,
photos, condition, shipping and Style stay read-only with a note saying why.
Root cause of the mm problem: the whole pipeline is inches and the listing
assistant was told to strip units — fixed with one shared `parseLengthInches()`
(`470 mm` → `18.5`) used by the editor, the AI autofill, the product page and
both marketplace mappers. Etsy's taxonomy has NO finished-jewelry "Pendants"
leaf (both are craft-supply components), so `Pendant Necklaces` stays the
default; the dropdown shows the parent path so that cannot be missed. Gate:
tsc 0 · lint 0 · **1301/1301 (131 files)** · build exit 0. ⚠️ The window
sits behind admin login — **unverified in a browser until the owner opens
it** (checklist at the top of `TASKS.md`). Detail: `CHANGELOG.md` 2026-09-12;
rules: `DECISIONS.md` → *"Review-window edits write to the product"*,
*"Length is stored in inches"*, *"Purity prints as 14K"*.

## (superseded) Start Here (2026-09-11 night)

✅ **09-11 night — DEPLOYED and production-verified (no SQL, no env):**
`/free-evaluation` is now the call/visit-first "Free Estate Jewelry
Appraisal — Home or Showroom" (URL unchanged), with sitewide "Free
Appraisal" button labels, `/process.html` 308 (it 404'd before), Spanish
LLAMAR buttons and the QR claim removed. Gate was green (tsc 0 · lint 0 ·
1278/1278 · build 0); IndexNow **200 for 220 URLs**. **Staging equals
source; nothing is in flight.**

✅ **GBP update post is live** ("Free estate jewelry appraisals … Call
now") with the owner's testing photo, which the owner also added to the
GBP gallery. ◻ Recheck ~09-13 that the post still says Published — the
08-30 post passed the instant check and was removed ~2 days later.

✅ **GBP description now carries both call-driving lines** (phone hours was
already pasted by the owner; the agent added "Appraisals are free" plus the
free in-home appraisal cities 09-11) — pending Google review, ◻ confirm
~09-12.

✅ **Yelp Connect post live** ("Inherited jewelry? Free appraisal, no
pressure", Call now, runs Sep 11 – Dec 9), beside the 08-21 selling post.
Its photo was rebuilt so the whole frame survives Yelp's centre-square
tile — recipe in `DECISIONS.md` → "GBP operational facts".

✅ **GSC:** indexing requested for `/free-evaluation` + `/es/free-evaluation`
(both already indexed; the titles changed). Nothing else needed there.

**Dates, owner-clarified 09-11:** buying since 2010, the Shirley Street
showroom opened Sept 1 2026 — both true. Keep the GBP opening date at
Sept 2026 and Yelp's "established 2010"; ◻ once the pending GBP description
publishes, add a sentence that says both so they stop looking contradictory.

Left for calls: reviews that name the metal, buying photos beyond the new
testing shot, the 30-day caller question. Details:
`TASKS.md` top, `CHANGELOG.md`.

◻ **09-11 citation audit delivered** (report link in `TASKS.md` top): GBP
opening date now Sept 1 (Maps shows hours again); Apple Maps hours wrong,
Bing unpublished, BBB absent — owner sign-ins needed.

✅ **Yelp moved to buyer-first the same night (owner-approved, all 10 items
applied and re-read; `TASKS.md` top).** Two loose ends: the Estate
Liquidation category is pending Yelp review (recheck ~09-12), and Yelp says
established 2010 while GBP now says opened September 2026 — owner to pick one.

✅ **DEPLOYED and owner-confirmed: the Turbopack build-cache fix plus the
whole 09-10 SEO/seller batch** ("pushed and deployed successfully … no
production verification needed" — no probe run). The Netlify secrets scan
passes with `experimental.turbopackFileSystemCacheForBuild: false`.
**Staging equals source; nothing is in flight.** IndexNow submitted after
the deploy: **200 OK for 220 URLs** (live sitemap). Left: the gold-page and
qualified-call look-backs in `TASKS.md`. The block below is the pre-deploy record.

🟡 (superseded, pre-deploy record) **The Netlify "Exposed secrets" failure is FIXED and the fix is STAGED with
the 09-10 SEO batch, awaiting the owner's push (no SQL, no env vars).** The
staged files never held a secret. The prior agent's batch upgraded Next
16.2.12 → 16.3.4, and Next 16.3 turns the Turbopack persistent BUILD cache on
by default; that cache (`.next/cache/turbopack/*.sst`) stores every env value,
and Netlify publishes + scans `.next` → 16 secrets flagged, all in that one
cache file (Netlify log for deploy `6aa36b61…`, read in the owner's Chrome).
Fix: `experimental.turbopackFileSystemCacheForBuild: false` in
`next-app/next.config.ts`. Verified locally: cache deleted, build exit 0, no
cache dir recreated, build-output grep for every `.env.local` value = 0
secret hits. Gate: tsc 0 · lint 0 · 1276/1276 (130 files) · build exit 0.
Nothing was served (Deploying skipped; the log prints names, not values), so
rotation is not required — owner's call. Rule: `DECISIONS.md` → *"The
Turbopack build cache stays off"*; check: `INTEGRITY.md`. After the push:
IndexNow for the SEO batch (`TASKS.md` top).

## (superseded) Start Here (handoff, end of the 2026-09-10 session)

**Read this, then `TASKS.md`.**

**STOPPED at owner request: Netlify reports exposed secrets; staging is NOT cleared for deployment.**
The owner is assigning the repair to another agent. The 22:45 ET SEO deployment
failed during building; Deploying was skipped. The exact flagged variable/file
was not obtained before the stop. No repair, exclusion change, credential rotation
or staging rewrite was performed during the interrupted investigation. Local
**14 app source files plus package manifests** remain tested; that does not clear the Netlify failure.
Final checks after the responsive fix: **1276 tests / 130 files pass (18.24s)**,
TypeScript/lint/build pass; manifest **86 = 40 EN + 40 ES + 6**; production audit
**0 vulnerabilities**. EN/ES responsive and new-link checks pass. The estate offer
card now grows with its text, resolving clipping/overlap found at 320px. The
separate pre-existing homepage H1/newsletter overlap remains deferred.
Reviews and legitimate local business mentions/links are deferred at the owner's
request; no review requests or outreach now. Later tasks are in `TASKS.md`.
Full handoff: `SEO_LEAD_AUDIT.md`, final incident section; outstanding repair/SEO tasks in `TASKS.md`. These closing docs are source-only and have NOT been copied to staging.

**Gold-page follow-up — measure after deployment, ahead of cosmetic home fixes.**
Aug 19–28 → Aug 29–Sep 7, exact `/gold-services`: 60→68 impressions,
position 12.2→20.4. Of three shared queries, brand/antique were stable; **estate
jewelry naples fl** worsened 10→22.1. Exact page + U.S. + that query: desktop
6→7 impressions, 9.3→22.1; mobile 2→0, 12→missing (never rank 0). All clicks 0.
New low-ranking queries worsen the exposed mix, but its 34→43 impressions do
not reconcile the page's 60→68 headline. This is a specific follow-up, not proof
of a broad gold-search loss or the call decline's cause. Deploy the tested copy,
then compare the same page/query/country/device; the limited follow-up above is
implemented, without claiming it explains or guarantees recovery of rankings.
For that U.S. query, estate page position also worsened 10→18.3; homepage
clicks rose 1→2. No diamond page appeared among the 15 exposed URL rows.
Full scoped evidence is in `SEO_LEAD_AUDIT.md`.

**09-10 earlier seller-acquisition batch — verified before the three-file extension above.**
Gold/sterling/estate-jewelry copy is seller-first in EN/ES; centralized daily
9–6 phone hours appear by hero calls, footer and contact surfaces. Diamond
marketing now emphasizes jewelry evaluations; its route and historical buying
policy remain. That earlier batch changed **13 app source files plus package manifests**. Next/eslint
16.3.4, Sharp 0.35.4; production audit 0 vulnerabilities. Post-update gates:
TypeScript/lint/build pass; **1276/1276 tests (130 files)**; manifest **86 routes
= 40 EN + 40 ES + 6**. These checks apply to the earlier batch, before the new
three-file follow-up. Earlier seller-page responsive checks passed; the existing **320px EN/ES homepage
H1/newsletter overlap** is deferred for reassessment. **No new SQL/env.
Not deployed or copied in this session; IndexNow after deployment.**

Yelp saved: 11 boosted seller terms, seven exclusions, seller ad/Specialties,
9–6 phone CTA, Get more phone calls with call reporting OFF; $15/day and 15-mile
radius unchanged. Correct CTA number visually verified; no forwarding enabled.
Yelp Diamond Buyers removal was submitted but returned after reload: unconfirmed.
GBP secondary Diamond buyer removal accepted; Jewelry buyer remains primary.
GBP description accepted and number-free Update published. All four revised
services are saved but **Pending review**. OpenAI seller contexts and ad copy
reloaded/verified; landing now `/sell/naples` (live HTTP 200), still Serving,
14 Naples ZIPs and $25/day. Exact state and evidence:
`SEO_LEAD_AUDIT.md` → Authorized implementation. No lead-quality lift measured.

**09-10 initial seller-call audit — read-only evidence, before the follow-up.**
Read `SEO_LEAD_AUDIT.md` for the evidence. Equal ten-day GSC windows
(Aug 19–28 vs Aug 29–Sep 7): clicks 33→46, U.S. clicks 33→45,
mobile 21→39; GBP interactions 41→41. No single cause is established.
The prior “local-pack eligibility is the root cause” statement is withdrawn:
interactions are not calls and the old inquiry count included retained spam.
Owner clarified: opening date changed TODAY (not the August cause); Google
reviews dropped this past week, after calls slowed; Yelp reviews were always
present (filter-change date unknown). Priorities: reconstruct real calls,
check the 9 AM availability/phone path, measure paid lead quality, and resolve
documented profile/satellite inconsistencies in a later change phase.
The deployment records below are historical. The new local batch above is not
yet deployed; its authorized account changes supersede the initial audit's
read-only state.

✅ **09-10 (evening) — the "Newest arrivals" sort + hero "New Arrivals →"
link are DEPLOYED and owner-verified ("pushed and deployed successfully …
no live verification needed" — no probe run). Staging equals source;
nothing is in flight.** The paragraph below is the pre-deploy record.

🟡 (superseded) **09-10 (later) — shop gallery "Newest arrivals" sort + homepage hero
"New Arrivals →" link BUILT + dev-verified + STAGED, awaiting push (no SQL,
no env vars).** One new option in the existing Sort select (`?sort=newest`,
EN "Newest arrivals" / ES "Novedades"), `created_at` descending with
`sort_order` descending as the tie-break; `created_at` joins the gallery
column list. On the homepage the Buy · Sell · Visit Us trio is untouched and a
small underlined "New Arrivals →" / "Novedades →" line sits beneath it,
opening that sorted view (owner picked this "Option C" from a mockup over a
four-button row and over replacing Buy). Five files. Gate
tsc 0 · lint 0 · 1276/1276 (130 files) · build exit 0 (86 routes = 40 EN + 40 ES + 6). Detail: `CHANGELOG.md` 2026-09-10 (later); rule in
`DECISIONS.md` → *"Newest arrivals"*. The block below is the prior handoff.

✅ **09-10 — everything from 09-09 is DEPLOYED and owner-verified
("fix was successful, deployed successfully and tested"): the Smart
Listing Assistant now FILLS THE FORM (no accept/keep review, `{fields,
notes}`, three rules, one Undo; 50 s provider abort with a readable
message; rate limit counts successes only), product photos are encoded to
WebP on the SERVER (`/api/admin/product-images`, sharp, owned-buffer copy
— the first deploy 502'd with "SharedArrayBuffer is not allowed" until
`toOwnedBuffer()`), and the assistant's image payload is shrunk to 1600px
WebP. Staging equals source; nothing is in flight.** Open items are all
owner-timing or dated look-backs — top of `TASKS.md` (GBP items, GSC/Bing
look-backs, pg_cron overlap cleanup, optional PNG/JPEG batch conversion,
uncalled `ai-speech` route). Gate at close: tsc 0 · lint 0 · **1275/1275
(130 files)** · build exit 0 (86 routes = 40 EN + 40 ES + 6). Detail:
`CHANGELOG.md` 2026-09-09 (three entries) and 2026-09-10; rules in
`DECISIONS.md` → *"The Smart Listing Assistant fills the form"*.

🟡 (superseded) **09-09 (night) — the two batches below were PUSHED AND DEPLOYED, and the
new photo upload route 502'd on every photo in production
(`SharedArrayBuffer is not allowed` — sharp's output on Netlify is
SAB-backed, supabase-js's Blob rejects it; local Node does not reproduce
it). HOTFIX BUILT + STAGED (`toOwnedBuffer()` copy before upload) — pushed
and owner-verified 09-10. No objects were written by the failed attempts.
Gate tsc 0 · lint 0 · 1275/1275 (130 files) · build exit 0.
`CHANGELOG.md` 2026-09-09 (night).**

🟡 **09-09 (later) — product photos are now encoded to WebP on the SERVER
(`/api/admin/product-images`, sharp) because WebKit — every iPhone browser —
cannot encode WebP in a canvas; the assistant's image payload is shrunk to
1600px WebP before base64. BUILT + dev-verified (460 KB JPEG → 109 KB
`image/webp` 2048×1365 in 1.9 s; object metadata `max-age=31536000`) +
STAGED, rides with the assistant batch. Batch conversion of existing
PNG/JPEG objects deliberately NOT done (buyers already get WebP/AVIF from
the Image CDN — no UX gain, real risk; parked in `TASKS.md`).** Gate tsc 0 ·
lint 0 · **1274/1274 (130 files)** · build exit 0. Detail: `CHANGELOG.md`
2026-09-09 (later).

🟡 **09-09 — Smart Listing Assistant: "AI generation failed" was OUR OWN
30 s abort (4 production failures at 31–32 s, `This operation was aborted`;
Netlify's synchronous cap is 60 s, not 26) → the assistant was rebuilt to
FILL THE FORM on the owner's word: no Accept/Keep review cards, no chat
thread, no read-aloud/auto-read, no photo banner; `{fields, notes}` (≤5
short lines), three rules (filled field = correct · fill every empty field ·
an explicit statement wins), one Undo; abort 50 s with a readable message;
rate limit counts successes only (30/hr). BUILT + dev-verified in the
owner's Chrome (11.8 s / 453 tokens and 12.9 s / 493 tokens, rules 1–3 and
Undo all observed, nothing saved) + STAGED, awaiting push (no SQL, no env
vars).** Gate tsc 0 · lint 0 · **1270/1270 (129 files)** · build exit 0
(86 routes = 40 EN + 40 ES + 6). After the push: list one real item on the
phone and read the Netlify log line (`noteCount`, `elapsedMs`). Open,
owner's timing: phone uploads are 0.7–2 MB JPEGs (WebKit cannot encode
WebP) — `TASKS.md`. Detail: `CHANGELOG.md` 2026-09-09; rules in
`DECISIONS.md` → *"The Smart Listing Assistant fills the form"*.

✅ **09-08 (late night, session end) — storefront photo (`StorefrontPhoto`,
one component, no caption) on the homepage Visit Us block, the contact
panel, the `/sell/naples` band and `/card`, with the homepage Visit Us
block re-laid out as a CENTRED column + photo/square-map pair (owner's V2)
— DEPLOYED and production-verified.** **Staging equals source; nothing is
in flight.** Everything left is owner-only or a dated look-back — the
consolidated list (GBP description paste, reviews naming the metal,
photos, 30-day caller question; GSC validations ~09-20, Breadcrumbs report
mid-Sept, Bing ~09-10, GBP Calls + silver lander mid-Sept; optional
re-request/IndexNow for the changed landers) is the top item in
`TASKS.md`. Gate at close: tsc 0 · lint 0 · **1271/1271 (129 files)** ·
build exit 0 (481 pages).

✅ **09-08 (night) — the gold/silver visibility bundle is DEPLOYED and
production-verified** (FAQ schema on gold + silver; all five buy-side
descriptions ≤157 with the phone last; phone-hours line on `/card`, the
Visit Us block and `/spot-prices`; `contactPoint` in the schema; call
buttons in the gold and silver heroes). **Staging equals source; nothing
is in flight.** Owner-only left: paste the GBP description sentence
("Calls and appointments answered 9 AM to 6 PM, seven days a week."),
reviews that name the metal, buying photos, the 30-day caller question
(`TASKS.md` top). The blocks below are the pre-deploy record.

🟡 (superseded) **09-08 (night, latest) — Option C BUILT + STAGED: phone hours 9 AM–6 PM
daily as ONE constant (`PHONE_HOURS`) rendered on `/card`, the homepage
Visit Us block and `/spot-prices` and as `contactPoint` in the site
schema; call buttons replace the duplicate/rates buttons in the gold and
silver heroes; diamond / watch / appraisal descriptions trimmed to the
phone-last ≤155 rule. Gate tsc 0 · lint 0 · **1265/1265 (128 files)** ·
build exit 0.**

🟡 **09-08 (night, later) — gold + silver landers: FAQ schema + accordion
(new `FaqSection`) + phone in the meta description — BUILT + dev-verified +
STAGED, awaiting push (no SQL, no env vars).** Descriptions rewritten to
149–155 chars so the phone survives Google's phone truncation. GBP plan
items 1 + 4 verified read-only in the owner's Chrome (Gold dealer + Coin
dealer secondaries present; gold/silver services present; Diamond buyer
has none); items 2 (hours), reviews-that-name-the-metal, photos and the
30-day caller question are the owner's. Gate tsc 0 · lint 0 · **1256/1256
(128 files)** · build exit 0 (481 static pages). `TASKS.md` top;
`CHANGELOG.md` 09-08 (night, FAQ).

**09-08 call investigation — historical; causal conclusion superseded 09-10.**
Phone/FAQ parity was implemented, but the investigation did not establish
where calls originated or why their material mix changed. Its “3 months”
was Aug 1–Sep 6; GBP interactions were not a call count; product inquiries
included retained spam. August 30 added categories/services, not a documented
profile recreation that day. See `SEO_LEAD_AUDIT.md` and the original
September 8 `CHANGELOG.md` entries for evidence and limitations.

✅ **09-08 (late) — locale-switch fade fix + `/reviews` count removal
DEPLOYED and production-verified** (0 `pending` stamps on three live
switches in the owner's Chrome, fade intact on a real page change; count
gone in both languages). **Staging equals source; nothing is in flight.**
**GSC + IndexNow settled the same night:** `/reviews` → "Indexing
requested"; `/es/reviews` was already indexed (no request); IndexNow 200
for 212 URLs. **Nothing is owed.** The block below is the pre-deploy record.

🟡 (superseded) **09-08 (late) — the `/card` EN↔ES "flash" was the site-wide entrance
fade replaying on a remounted page, FIXED in `CustomerReveal` (a
locale-only pathname change gets no reveal, sitewide) + `/reviews` intro
and meta lose the review count — BUILT + dev-verified + STAGED.** Not a
reload (marker survived everywhere); three timing traps documented in the
file and in `DECISIONS.md` → *"A language switch is a text swap"*. Gate tsc
0 · lint 0 · **1252/1252 (126 files)** · build exit 0 (481 static pages).
`TASKS.md` top; `CHANGELOG.md` 09-08 (late).

✅ **09-08 (evening) — `/card` reviews button + `/reviews` page DEPLOYED
and production-verified** (`/reviews` + `/es/reviews` 200 with 22 cards and
no rating schema; `/card` carries the new pill + label; `/review` still
302; sitemap 212 with both new URLs, 0 `/card`; About + footer links live;
homepage band intact). Staging equals source; nothing in flight. GSC +
IndexNow for the new URLs were settled later the same night (see the
block above). The block below is the pre-deploy record.

🟡 (superseded) **09-08 (evening) — `/card` "Read Our Reviews" button + "View Full
Website & Shop" label, and a NEW `/reviews` page (EN + ES) — BUILT +
dev-verified + STAGED, awaiting push (no SQL, no env vars).** Owner chose a
page of our own over a Google link. The page renders the 22 verbatim
reviews from `lib/testimonials.ts` through the newly extracted
`TestimonialCard`, hands off to Google for leaving/seeing all, carries no
rating schema, sits in the sitemap at 0.5 and in the About ▾ menu + footer.
Found and fixed on the way: the proxy matcher's `review` carve-out was an
unanchored prefix that would have 404'd `/reviews` (now `review$`, tested).
Gate tsc 0 · lint 0 · **1249/1249 (125 files)** · build exit 0 (481 static
pages). After the push: curl `/reviews`, `/es/reviews`, `/review` (302),
`/card`; then GSC indexing for the two new URLs + IndexNow. `TASKS.md` top;
`CHANGELOG.md` 09-08 (evening).

**Session 2026-09-07/08 in one paragraph:** all seven scheduled jobs moved
from GitHub Actions (silently degraded since 08-27) to Supabase pg_cron
(verified to the second; 8 `nej-*` jobs incl. history cleanup); the
marketplace status sweeps now count repairs honestly and reconcile-on-refusal
(deployed, verified); Netlify Forms confirmed unused since June, ghost stub
deleted, form detection disabled by the owner; the lead forms gained
required Location + Preferred-contact fields (SQL applied, end-to-end tested,
deployed, verified). **Evening: the `/card` reviews button + `/reviews`
page DEPLOYED + production-verified; late: the toggle's entrance-fade
"flash" FIXED + `/reviews` count removed, also DEPLOYED + verified (blocks
above); GSC request for `/reviews` made, `/es/reviews` already indexed,
IndexNow 200 ×212. Staging equals source; nothing in flight; nothing
owed.** Next
batch when the owner is ready: pg_cron overlap cleanup (GitHub `schedule:`
block + five Netlify `.mts`) + an admin "last sweep ran N min ago" line —
after the 09-08 11:15/11:45Z price pushes are seen on the minute. Proposal
parked: inbound marketplace-sale detection (`TASKS.md`).

✅ **09-09 02:49Z — price pushes CONFIRMED on the minute (Etsy 11:15:04Z,
eBay 11:45:04Z on 09-08; GitHub duplicates 15:03 / 15:17 harmless); sweeps
54/54 boundaries since 09-08 00:00Z. All eight pg_cron jobs now observed →
the overlap window is CLOSED. Next batch = the cleanup (GitHub `schedule:`
block + five Netlify `.mts` + stale copy + admin "last sweep" line with a
mockup first) — `TASKS.md`. Read-only check; no code or docs beyond this
note touched.**

✅ **09-08 — lead-form fields + Netlify stub deletion DEPLOYED and
production-verified** (five form pages 200 with the fields, ES labels,
stub 404, API 400 on Email-without-address). Staging equals source;
nothing in flight; the test inquiry row is gone. Open, owner's timing: pg_cron overlap cleanup + the
admin "last sweep" line (next batch); the inbound marketplace-sale
detection proposal. The block below is the pre-deploy record.

🔴 **09-08 — lead forms gain "Where are you located?" (dropdown + city
reveal + out-of-area note) and "How should we contact you?" (Call · Text ·
Email), both required — BUILT + STAGED; SQL RUN by the owner and an
end-to-end test submission VERIFIED 09-08 00:12Z (columns populated,
message-center lines present). Left: owner deletes the leftover test
inquiry row (one SQL line in `TASKS.md`; the service role cannot), then push. Admin → Inquiries shows the
two facts as chips (red when outside SWFL); the email subject reads
`… · prefers Text · Naples`. Gate tsc 0 · lint 0 · **1243/1243 (124 files)**
· build exit 0. `TASKS.md` top; `CHANGELOG.md` 2026-09-08.**

🟡 **09-07 (night) — Netlify Forms are NOT used (since June; all forms →
`/api/inquire` → Supabase `inquiries` + Resend); the two recent free-evaluation
submissions are in the table with photos. Ghost stub
`public/netlify-forms.html` DELETED + staged (rides with the next push).
Owner-only click left: Netlify → Forms → Disable form detection (type
`naplesantiques`). `TASKS.md` top.**

✅ **09-07 (evening) — sweep fix DEPLOYED + production-verified** (20:30Z
rows on both channels in the new six-number format, all zeros). pg_cron
cadence 15/15 boundaries 13:30→20:30Z; all four Vault secrets proven (drips
fired 16:00–20:00Z). pg_cron history cleanup job added (jobid 8, in the
migration file; eight `nej-*` jobs). Staging equals source; nothing in flight. Open, owner's
timing: pg_cron overlap cleanup (bundle with the next push) and the
inbound marketplace-sale detection proposal — `TASKS.md`. The block below
is the pre-deploy record.

🟡 **09-07 (day, later) — status-sweep fix BUILT + dev-verified + STAGED,
awaiting push (no SQL, no env vars).** Both marketplace sweeps now count a
repair from the re-read state, fall back to the read-only status check when
the marketplace refuses a write, and log every refusal. Dev run against the
live DB: Etsy #19 → `delisted`, eBay #75 → `hidden_oos`, both channels
`1 reconciled`, second run `0 drifted`. Gate tsc 0 · lint 0 · **1235/1235
(123 files)** · build exit 0. After the push the production sweep rows read
in the new six-number format with all zeros. `TASKS.md` top; `CHANGELOG.md`
09-07 (day, later).

🟢 **09-07 (day) — ALL SCHEDULED JOBS NOW FIRE FROM SUPABASE pg_cron, verified
live (13:30:03Z Etsy / 13:30:10Z eBay).** Why: GitHub Actions `schedule` had
been silently degraded since 08-27 (6–16 runs/day created instead of ~64; the
"30-min" sweep ran 2–9×/day; price pushes 2–10 h late) and Netlify scheduled
functions are still dead. `supabase/scheduled-jobs-pg-cron-2026-09.sql` (owner
ran it; secrets in Vault; **no app code**). GitHub + Netlify copies deliberately
still in place for a 1–2 day overlap → verify + cleanup items at the top of
`TASKS.md`. Also found: both reconcile sweeps have reported "1 drifted, 1
repaired" every run since late August while repairing nothing (Etsy #19 sold
on Etsy → Etsy state `edit`; eBay #75 → `Completed`; the delist is refused and
the error swallowed) — fix proposed, owner's call. Owner's opening question
(auto-mark sold on the site when an item sells on eBay/Etsy): NOT built,
staged proposal in `TASKS.md`. Record: `CHANGELOG.md` 09-07 (day).

✅ **09-07 (night) — every GSC indexing request the project owed is
SETTLED**: the six new URLs (silver-marks, gold-marks, spot-prices, EN +
ES) each returned "Indexing requested"; `/es/sell/dont-melt-it` turned out
to be already indexed; IndexNow 200 for the six. **Nothing is owed and
nothing is in flight.** Next looks, none due yet: GSC validations ("Page
with redirect", "Blocked by robots.txt") ~09-20; Bing recheck ~09-10;
Breadcrumbs report mid-Sept. Owner-only: the optional `#item=`
contact-link change, GBP "Google updates (1)", the /free-evaluation bench
photo, a caption read-through. Working method for URL inspection is in
`CHANGELOG.md` 09-07 (night) and memory `gsc-url-inspection-method`.

✅ **09-07 (end of session) — admin timestamps DEPLOYED + owner-verified on
production** (Subscribed column, Joined line, Eastern-time stamps). Staging
equals source. The block below is the pre-deploy record.

🟡 (superseded) **09-07 (later still) — admin timestamps BUILT + STAGED, awaiting push:
Subscribers table gains a "Subscribed" column (subscription time, or the
account creation time tagged "(account)"), Users phone cards gain a
"Joined" line, and every admin Created / Updated stamp is now pinned to
Eastern time (the server-rendered Users page had been printing UTC).**
Display-only — no SQL, no env vars. Gate: tsc 0 · lint 0 · **1229/1229
(122 files)** · build exit 0. Owner eyeballs `/admin/subscribers` and
`/admin/users` on the dev server (behind login; unverifiable from here),
then pushes. `TASKS.md` top; `CHANGELOG.md` 09-07 (later still).

✅ **09-07 (later) — `/en/...` 307 → 308 DEPLOYED + production-verified;
GSC "Page with redirect" validation STARTED 9/6 (and "Blocked by
robots.txt" validation started earlier the same day).** Verified: nine
`/en/...` URLs → 308 in one hop with the query string kept; every control
route unchanged. Staging equals source; nothing in flight. **Still owed:
GSC indexing requests for silver-marks, gold-marks, spot-prices (EN +
ES).** Both validations: check the result in ~2 weeks. The block below is
the pre-deploy record.

🟡 (superseded) **09-07 (later) — Search Console "not indexed" reasons READ + DECODED; one
code fix STAGED, awaiting push: `/en` and `/en/...` now redirect with a
308 (was next-intl's 307) so Google consolidates the 46 "Page with
redirect" URLs instead of recrawling them.** Of the seven reasons, five are
by design or Google's discretion (the 129 "alternate canonical" URLs are all
`/contact?item=…` from the nofollow product links; the 13 noindex are the
legal pages; the 404s `/oz` `/$` `/&` are text and React markers Googlebot
read as links). The "Blocked by robots.txt" verdict on `/account` is stale
— **Validate fix started in GSC 9/6**. The Domain property shows the same
seven, so the "new reasons" email was its first report. Files:
`proxy.ts`, `lib/legacy-redirects.ts` (+ test). Gate: tsc 0 · lint 0 ·
**1228/1228 (122 files)** · build exit 0 · dev-verified 308s. After the
push: curl `/en/shop` → 308, then GSC → "Page with redirect" → Validate
fix. Table + provenance: `CHANGELOG.md` 09-07 (later); memory
`gsc-page-indexing-2026-09-07`. **Still owed: GSC indexing requests for
silver-marks, gold-marks, spot-prices (EN + ES).**

✅ **09-07 — old-site image URLs 500 → 404 DEPLOYED + production-verified**
(`/money.jpg` → branded 404; redirects, pages, product page, `/live` all
unchanged). Root `pics/` cache DELETED. Staging equals source. **Still
owed: GSC indexing requests for silver-marks, gold-marks, spot-prices (EN +
ES).**

🟡 **09-07 (pre-deploy record) — old-site image URLs 500 → 404, STAGED (one file:
`dynamicParams = false` on the home route; reproduced + verified on a
production start). Root `pics/` cache DELETED on the owner's word.** After
the push check `/money.jpg` → 404 on production.

✅ **09-06 (late night) — the whole 09-05/09-06 bundle is DEPLOYED and
production-verified** (owner: "pushed and deployed, verify it live"):
homepage fifth card, silver hero fix, silver marks guide + lander reorder +
tile fixes, `/spot-prices` (+ `/live` alias), gold marks guide + teaser +
hallmarks links, expand hints, seven unused images deleted. Every URL 200,
`/live` 307 → 200, sitemap carries the three new URLs EN + ES. Staging
equals source. **Owed: GSC indexing requests for silver-marks, gold-marks
and spot-prices (EN + ES).** The 🟡 blocks below are the pre-deploy record.


🟡 **09-06 (late night) — `/gold-services/gold-marks` BUILT + STAGED** (EN +
ES): the gold twin of the silver marks guide — 31 stamp photos (5 shop, 26
eBay sold listings, found by searching the item and reading the gallery —
the owner's method), teaser on /gold-services, hallmarks page links to both
guides, silver guide links to gold. Gate green, preview-verified, 1225
tests, 479 static pages. Rides with the push below; after the push request
GSC indexing for the new URL.

🟡 **09-06 (night) — photo audit: no placeholder slots left anywhere; 7
unused page images DELETED + 5 dead `netlify.toml` image redirects dropped
(owner's word, backed up in the session scratchpad). Only true stand-in
left: the /free-evaluation desk photo (owner owes a bench photo).**

🟡 **09-06 (night) — `/spot-prices` live-prices page BUILT + STAGED** (EN +
ES): live spot for four metals as text, ticker, four full-size TradingView
charts with range tabs, per-gram karat table tagged "not an offer", linked
from About ▾ / footer / the three sell pages, `/live` alias. Owner-approved
mockup, gate green, preview-verified (live figures + 5 TradingView frames),
1221 tests, 477 static pages. Rides with the push below; after the push
check `/live` redirects on production and the hero shows numbers.

🟡 **09-06 (evening) — `/silver-services` SPLIT + STAGED:** the marks section
moved to a new guide page `/silver-services/silver-marks` (EN + ES, sitemap,
breadcrumb, dark hero with the mug-base hallmarks in view) and the lander
was reordered around buying (what we buy → how we buy → sterling or plate →
four-photo teaser into the guide → recently → CTA; ~930 words, was 2,320).
Owner-approved mockup, gate green, preview-verified, 1216 tests. Rides with
the push below; after the push request GSC indexing for the new URL.

🟡 **09-06 — `/silver-services` "Reading the Marks on Your Silver" section
BUILT + STAGED** (26 mark photos — 16 own, 10 eBay by owner decision —
with click-to-expand; the two grey boxes and the flatware section now have
photos; EN + ES). Third same-day review: the "Fine Silver Estate Services"
tiles are square and served at real size (they were upscaled = "fuzzy"),
the flatware photo is rotated upright, and Bullion & Coins shows a SILVER
bar + Britannia coin (`silver-bullion.webp`, owner-supplied Pexels photo)
instead of gold. Rides with the fifth-card + hero-fix push. Gate green,
preview-verified. `TASKS.md` top; provenance in `CHANGELOG.md` 09-06.

🟡 **09-06 — `/silver-services` hero readability FIXED and STAGED** (owner
saw unreadable text on the phone; measured body contrast was 1.06:1 at
375px because the light gradient only covered the left half; now a 90%
wash below `lg` and a stronger gradient above — worst body contrast
≥7.4:1 at every width). Rides with the fifth-card push. `TASKS.md` top.

🟡 **09-05 (later) — homepage services strip has a FIFTH card, "We Buy
Estate Jewelry in Naples" (second, links `/estate-jewelry`), laid out
3 + 2 with the second row centered (owner: "option b"). BUILT + STAGED,
awaiting push.** Its own mark (`estate-jewelry`) is in; the root `icons/` source folder was
deleted on the owner's word (backed up to the scratchpad first).
Sitemap lastmod bumped to 09-05. Gate green; preview measured at three
widths. `TASKS.md` top.

✅ **09-05 — the whole 09-04/09-05 bundle is DEPLOYED and production-verified** (icon pack on every page with 0 clay references and retired files 404; `/card` cookie suppression live in HTML + CSS; banner button "Okay"/"De acuerdo"; `/card` toggle hrefs live; smoke 200 ×7). Staging equals source; nothing in flight. Detail: `TASKS.md` top, `CHANGELOG.md` 09-05.

✅ (deployed) **09-05 — icon pack COMPLETE and owner-approved spot by spot (10/10):
24 marks, 0 clay references, BUILT + STAGED.** Five icons arrived during
the check (shield, XRF, purity-test, dollar, photo-location) and the gold page's lab-
testing card got a 220px mark + Caslon caption. ✅ Old files DELETED on the owner's word (20 clay + the 24-PNG `icon
pack/`; backed up to the session scratchpad first). Only the push is
left. `TASKS.md` top. After
the OK: delete the four orphaned `clay-*.webp` + the root `icon pack/`
folder (excluded from staging meanwhile), then push the bundle. Gate
1207/1207 (118 files) · build exit 0. `TASKS.md` top.

🟡 **09-04 — `/card` EN/ES toggle switched to a soft navigation (Next
`<Link>`, prefetched) so the switch no longer flashes; internal links on
the page are `<Link prefetch={false}>`. BUILT + STAGED with the bundle
below.** Gate green; preview proved no document reload.

🟡 **09-03 (night) — cookie banner button now "Okay" / "De acuerdo"
(was Accept), BUILT + STAGED with the item below.** Owner asked for a
Reject / essential-only option; there is nothing to reject (essential
storage only, no analytics), so the single button became an
acknowledgement. "Got it" mocked up and declined; "Okay" chosen. One label
in `CookieNotice.tsx`; rule in `DECISIONS.md` → *"Cookie banner: one
Okay button"*.

🟡 **09-03 (night) — cookie notice suppressed on `/card`, BUILT + STAGED,
awaiting the owner's push.** `data-no-cookie-notice` on the card `<main>`
+ a `body:has()` rule in `globals.css`; consent untouched, banner still
shows on every other page. Gate `tsc` · lint · **1204/1204** · build exit
0 · preview: `/card` hidden with consent cleared, `/contact` visible.
After the push: `/card` HTML contains `data-no-cookie-notice`; deployed
CSS contains `body:has(main[data-no-cookie-notice])`. `TASKS.md` top.

✅ **09-03 (evening, session 2) — `/card` business-card landing page
DEPLOYED and production-verified** (200 + noindex + canonical + prefilled
sms + review link + 0 chrome on both locales; sitemap 206 with 0 `/card`
entries; smoke 200 ×6). Staging equals source; nothing in flight. Owner
side: generate the static QR from `https://naplesestatejewelry.com/card`,
tap through on the phone once. Build record (was): The QR on the new business cards
prints `naplesestatejewelry.com/card`. New `[locale]/card/page.tsx` (+
`/es/card`): slim English/Español toggle at the very top, wordmark (home
link) + octopus, "Gold, Sterling & Jewelry Buyers / Naples, FL", today's
hours line with the Today chip + a bold-days weekly summary (both from the
admin-editable hours), then Call (dark) · Text (prefilled "Hi Chris, I have
your card…") · **Leave a Google Review (gold)**, a 2×2 of What We Buy /
Shop / Instagram / Facebook, the address with the landmark + copy button,
then Get Directions and a "Visit Our Website" button (owner moved
Directions down to the address and asked for a tighter stack). **noindex, off
the sitemap, no header/footer/breadcrumb** — guarded by
`lib/__tests__/card-page.test.ts`. Mockup approved rev 3 + four owner
asks applied mid-build (ES toggle, name line, home links, compaction +
Directions under the address). Gate: `tsc` ·
lint · **1203/1203 (117 files)** · `npm run build` exit 0 (`/en/card` +
`/es/card` prerendered, 473 static pages) · dev preview at 375×812 fits
one screen in both locales (last element ends at 722px), no console errors. After the push: `curl -sI
https://naplesestatejewelry.com/card` → 200 with `noindex`; `/es/card`
same; then **generate the QR from the `.com/card` URL only** (a static QR,
never a paid dynamic-QR service). Record: `CHANGELOG.md` 09-03 (evening,
session 2); rules in `DECISIONS.md` → *"The /card page"*.

🟢 **09-03 late — GBP posting appears REINSTATED** (Add post available, composer opens, no block notice; the 08-30 post shows Rejected). Nothing was posted, and the owner's closing instruction is **DO NOT POST** — GBP posting is the owner's call from here; ⛔ no phone numbers in post text. "Google updates (1)" pending on the profile — review it.

✅ **09-03 late — "Don't Melt It Yet" page + resale hook DEPLOYED and
production-verified** (both URLs 200 + schema, hook live on `/` and all six
city pages, sitemap 206, IndexNow 200 for 2, GSC: EN page "Indexing requested" (the 10th success of the day); the ES page returned "Quota Exceeded" on the 11th attempt — so the daily allowance is 10, and `/es/sell/dont-melt-it` is OWED tomorrow (one request)). Staging equals
source; nothing in flight. Optional owner follow-up: a GBP post with the hook.

🟡 **(superseded) 09-03 night — "Don't Melt It Yet" page + resale hook BUILT and STAGED,
awaiting the owner's push.** `/sell/dont-melt-it` (+ES) on the guide
template (mockup approved as is), sitemap + `/sell` hub link, hook sentence
on the homepage gold card and in every city intro. Gate: `tsc` · lint · **1197/1197 (116 files)** · `npm run build` exit 0 · **76 = 35 EN + 35 ES + 6** · prerendered EN + ES page each with BreadcrumbList + FAQPage JSON-LD and one `<h1>`; "melt-only buyers" present in the homepage HTML, the melt sentence present in the city HTML.
After the push: verify, `npm run indexnow` for the two URLs, GSC requests
when quota allows — checklist at the top of `TASKS.md`.

✅ **09-03 evening — the two-file bundle below is DEPLOYED and
production-verified** (`/sell/nowhere-xyz` → 404, city pages 200, footer
`8505</a> <a` live on four pages, smoke 200). Nothing in flight; staging
equals source. Next looks: GSC ~09-10 (Pages report refresh, Breadcrumbs),
Bing ~09-10 (six re-requested URLs), and the `/shop` snippet whenever Google
re-reads the footer.

🟡 **(superseded) Later on 09-03 — Bing checked; one app fix STAGED, awaiting the next
push.** Bing: sitemap resubmitted (was on the 9/1 198-URL copy), six URLs
re-requested. Bing's "Indexing allowed: No" verdicts are NOT a `noindex` we
serve (verified every crawler variant + Bing's own Live test passes) — it is
index selection on a 2-day-old import; recheck ~09-10. **Two fixes staged:** (a) the Google-snippet run-together
`(239) 404-8505info@…` — the footer shipped the two anchors with no
whitespace between them, fixed with a `{' '}` text node (owner's
pre-deploy ask); (b) **a real bug:
unknown `/sell/<slug>` URLs return 500 in production.** Fix =
`dynamicParams = false` on the city route, gated (`tsc` · lint · 1197/1197 ·
build · manifest `fallback: false`), **deployed the same evening — see the ✅ block above.** Details: `TASKS.md` top two items, `CHANGELOG.md` 09-03.

🟢 **2026-09-03 — Search Console is current with everything deployed
through 09-02.** Read in the owner's Chrome: sitemap **last read Sep 3,
Success, 204 URLs**; 28-day performance **74 clicks · 1.96K impressions ·
position 31.7** (up from 44 · 1.09K · 36.7 at the 8/25 audit); Breadcrumbs
35 valid / 0 invalid (stamped 9/1, pre-trail); no removals, no manual
actions, robots.txt Valid. The page-indexing report is stamped **8/27**, so
it does not yet reflect the 09-01/09-02 deploys. **All 12 owed indexing
requests are settled:** 4 URLs were already indexed on their own
(`/es/watch-buyers`, `/es/silver-services/flatware-value`, both
`/diamond-buyers`), the other 8 were requested today and each returned
"Indexing requested" — no quota wall hit. **Two `.com` properties do not
hurt** (read-only views; the Domain property is the superset and carries the
AI "Include" setting the URL-prefix property inherits; the URL-prefix one
holds the history) — rule in `DECISIONS.md`. ⛔ The Domain property's
"unused verification token" is the DNS TXT that verifies both properties —
never REMOVE it. `info@naplesestatejewelry.com` was ADDED as Owner on both
`.com` properties later on 09-03 (owner's call); unused tokens now 0.
Housekeeping: stray `scripts/__pycache__/` deleted, `__pycache__/` + `*.pyc`
now gitignored. No app code changed. Next look: the ~2026-09-10 recheck in
`TASKS.md`. Record: `CHANGELOG.md` 2026-09-03.

## (superseded) Start Here — end of the 2026-09-02 session

**Read this, then `TASKS.md`.**

✅ **DEPLOYED + production-verified 2026-09-02 (end of night) — owner:
"pushed and deployed successfully".** Verified over HTTP: `/`, `/shop`,
product page 200; `/admin` 307; `Permissions-Policy` now
`microphone=(self)`; deployed CSS carries the dock/⋯ rules with no overlay
residue. Staging equals source. **Owner spot-checks still owed on the
phone against production** (Edit + Add Product; a Spanish re-translation
save; the mic on https) — `TASKS.md` top. The batch had PASSED the owner's
Safari review over the LAN dev server (`http://desktop-ssfdjdu.local:3007`)
before the push. Contents of the push: the revert of the failed overlay batch · option B compact action
row + ⋯ sheet (Clone / Undo / Save + Add Another / Regenerate Missing
Spanish) · option C hide-on-scroll dock with non-scroll show triggers and
the remaining-room guard · 16px editor fields on touch · slim phone header
(101 → 49px) · row action menu portaled to `<body>` with a tappable,
non-bubbling backdrop · thumbnail-rail `scrollLeft` fix · Permissions-Policy
`microphone=(self)` (the assistant's tap-to-talk was blocked by our own
header; mic still needs https/localhost) · save-time Spanish re-translation
when the English changed (existing listings included; hand-edited Spanish
never overwritten). Gate 1197/1197 ·
build 74 = 34/34/6 · staging synced (follow-up dry run 0). After deploy:
nothing to submit; owner spot-checks Edit/Add on the phone against
production once. Records: `TASKS.md` top; `CHANGELOG.md` 2026-09-02.

🟡 (superseded) **IN FLIGHT (2026-09-02, late): option B is BUILT on top of the revert
and awaits the OWNER's phone review on the LAN dev server before the
push.** Compact one-line action row on phones (Cancel · Save · Save &
Close · ⋯ sheet), in flow, no scroll logic; 16px editor fields on touch
(stops iOS tap-to-zoom). Phone URL `http://10.0.0.208.nip.io:3007/admin`
— needs the owner to add `nip.io` to the Turnstile widget hostnames in
Cloudflare once (raw IPs are not accepted). Gate green (1197/1197 · build
74 = 34/34/6). Staged together with the revert. Detail + owner checklist:
`TASKS.md` top; design rationale: `features/admin-listing-editor-mobile.md`.

✅ (done, bundled with the above) **2026-09-02, late: the phone listing-editor batch is
REVERTED — the editor is back to the layout that worked for months.**
Follow-up 3 went live and Safari mobile was "wonky" (row hid and never
returned — the in-flow collapse grew the scroll area until nothing could
scroll, so no event could bring it back) while Chrome iOS worked but put
the row behind Chrome's bottom toolbar (`h-svh` does not exclude it).
Owner: revert, then audit and PLAN instead of guessing. Reverted: admin
viewport lock, 16px touch inputs, `touch-action`, touch guards, the whole
hide-on-scroll row. Kept: the thumbnail-rail fix. Gate on the reverted
tree: `tsc` · lint · **1197/1197 (116 files)** · build 74 = 34/34/6.
**The audit + plan: `features/admin-listing-editor-mobile.md`** — step 1
is an instrumented diagnostic build measured on the owner's actual Safari
before any fix is chosen. Nothing is to be built until the owner picks
from the plan.

🟡 (superseded by the revert) **DEPLOY OWED (2026-09-02, night follow-up 3): follow-up 2 went live
and the collapsed editor STILL could not scroll on Safari mobile.** The
overlay design is abandoned: the Save row is back IN FLOW (the geometry
that worked for months) and hides by COLLAPSING its height as it slides
down, so the form grows into the space. No spacer, no padding, nothing
under the row. Handler ignores the scroll event a toggle causes and no
longer forces the row visible at the end. Built, gated (1203/1203 · build
74 = 34/34/6), **staged**. Detail: `CHANGELOG.md` 2026-09-02 (night,
follow-up 3). Owner walkthrough in `TASKS.md`.

🟡 (superseded by follow-up 3) **DEPLOY OWED (2026-09-02, night follow-up 2): the phone editor still
could not scroll on Safari mobile with follow-up 1 live.** Real cause:
**Safari drops the block-end padding of a flex-column scroll container**,
so the space reserved under the overlaid Save row never existed on the
phone; with all accordions collapsed nothing scrolled and the last
accordions were unreachable ("locks again when I close the accordion").
The space is now a `::after` flex item with an explicit height (every
engine counts it). Follow-up 1's `touch-action: manipulation` stands. Built,
gated (1202/1202 · build 74 = 34/34/6), **staged**. Owner-side after the
push: Safari mobile → Edit AND Add Product → scroll works immediately with
everything collapsed, Facebook accordion reachable, row hides/returns.
Detail: `CHANGELOG.md` 2026-09-02 (night, follow-up 2); checklist in
`TASKS.md`.

✅ **2026-09-02 (late night): the phone listing-editor + thumbnail-rail batch
is DEPLOYED and production-verified** (routes 200, deployed CSS carries the
editor rules, lightbox/page rail at 1920 move one card per click against
production). Staging equals source. Two owner-only checks remain in
`TASKS.md`: the phone editor (behind login) and a real-click look at the
lightbox on the 1920px computer. The block below is the build record.

🟡 (superseded) **The phone listing-editor batch
was BUILT and gated before deploy.** Admin-only
viewport zoom lock (new `admin/layout.tsx`), 16px editor inputs on touch +
`touch-action` + two-finger guard (the accidental zoom was iOS tap-to-zoom
on 14px inputs, not a pinch), and the mockup-approved hide-on-scroll Save
row on phones. Gate: `tsc` · lint · **1200/1200 (116 files)** · build ·
74 = 34/34/6. It sits behind admin login, so the verification is the
OWNER's phone at `http://10.0.0.208:3007/admin` (dev) — then bundle into
the next push. Details: `TASKS.md` top item, `CHANGELOG.md` 2026-09-02
(night). Staging NOT yet re-synced with it.

**Bundled into the same batch (late night): the product-gallery thumbnail
rail "fast total cycle" is FIXED** — the fit's width re-measure let the
browser clamp `scrollLeft` to 0 on displays wider than the strip (any
1920px monitor), so every lightbox arrow click eased from the first
thumbnail out to the active one. One-line save/restore in
`ProductImageGallery.tsx` + a source guard; pane-verified at 1920 and 2100
(lightbox AND page rail). Reproduced on the owner's second computer
against production, so **after deploy, the owner should re-check the
lightbox on that 1920px machine** (the only place it ever showed). Gate
now **1202/1202 (117 files)**. Detail: `CHANGELOG.md` 2026-09-02 (late
night).

Also learned this session: the newest product (#132, the 10K triple-row
diamond tennis bracelet, 18 photos) uploaded cleanly but every photo is
**JPEG** — the browser used could not encode WebP, so the honest fallback
fired exactly as designed. Nothing mislabeled, cache metadata correct, CDN
delivers 39 KB at `w=640`. Owner will try Chrome next time.

Otherwise nothing is in flight and staging equals
source. Two batches went live today, both production-verified: (1) the
three SEO guide pages (+ owner's FAQ corrections, IndexNow 200 for six),
and (2) sitewide breadcrumbs — schema AND a visible trail on every sitemap
page and product page — with the JewelryStore `alternateName` aliases
dropped. Open work is owner-side only: GSC Request Indexing (12 URLs,
quota-bound), the standing citation / GBP items in `TASKS.md`, and a look
at Search Console → Enhancements → Breadcrumbs in mid-September. Owner's
standing asks from this session: **use their real Chrome, not the in-app
Browser pane, for browser work**; **each Netlify deploy costs credits, so
bundle follow-ups before asking them to push**; dental gold is **never**
priced in store (sent out for karat testing first).

### ✅ 2026-09-02 (evening) — BreadcrumbList schema + VISIBLE breadcrumb trail on every sitemap page, schema aliases dropped — DEPLOYED and production-verified

**LIVE.** HTTP scan of 55 production URLs (EN + ES): one trail + one
schema each, names identical, homepage clean, `alternateName` gone;
screenshots in the owner's Chrome match the approved mockup. Nothing to
submit. The narrative below is the build record.

### 📜 2026-09-02 (afternoon) — build record

Owner asked about Google sitelinks (competitor shows them, we don't).
Answer recorded in `DECISIONS.md`: algorithmic, brand phrase is generic,
so we fixed the controllable signals — one breadcrumb helper
(`lib/breadcrumb-ld.ts` + `BreadcrumbJsonLd`) on all 26 sitemap pages
except `/` plus product pages, a **visible "Home › Sell Gold" trail**
(`BreadcrumbTrail`, mockup-approved) above the eyebrow of every one of
those pages, and `alternateName` removed from the JewelryStore schema.
Bundled into ONE deploy at the owner's request (Netlify credits). Gate:
`tsc` · lint · **1195/1195 (115 files)** · build · 74 = 34/34/6 ·
prerendered-HTML scan 58/58 pages (one trail + one schema, identical
names) · visual QA in the owner's Chrome (10 desktop pages) + 375 px pane.
Nothing to submit after deploy; Google re-reads on its own schedule.

### ✅ 2026-09-02 — THREE SEO GUIDE PAGES DEPLOYED and production-verified; IndexNow 200 for all six

**LIVE** (owner pushed the same day; verified over HTTP: six URLs 200 with
3/3 JSON-LD incl. FAQPage, corrected strings present, parent links live,
sitemap 200 URLs with the guides at 2026-09-02; `npm run indexnow` → 200 OK
for 6). Only GSC Request Indexing remains, quota-bound (12 URLs). The
narrative below is the build record.

### 📜 2026-09-02 batch — THREE SEO GUIDE PAGES built, gated, FAQ copy READ + CORRECTED by the owner (build record)

`/gold-services/what-is-my-gold-worth`, `/jewelry-appraisal/hallmarks`,
`/estate-services/selling-inherited-jewelry` (+ES), each on the
flatware-value template with FAQPage + BreadcrumbList schema, nested under
its parent service page, linked from all four parents and `/sell`, in the
sitemap at 0.6 with `CONTENT_LAST_MODIFIED` → 2026-09-02. Claims limited
to copy already on the site; legal questions deferred to an attorney; no
written appraisals promised. **Owner read all 15 FAQ answers on 09-02 and
corrected four things on the gold guide — ⛔ dental gold is sent out for
karat testing before purchase (never priced in store), the karat table
runs 8k–24k incl. 9k/12k/15k/20k/21k/23k, "14K HGE / 18K HGE" = plated,
"14KP" = plumb NOT plated — mirrored into the hallmarks tables; rules in
`DECISIONS.md`.** Gate on the corrected tree: `tsc` · lint · build ·
**74 = 34/34/6** · both guides re-verified over HTTP. **After deploy:**
the six-URL `npm run indexnow` command in `TASKS.md`, then GSC requests
as quota allows (12 owed in total now). Detail: `TASKS.md` top item.

### ✅ 2026-09-01 (night) — /watch-buyers + schema logo switch + "Naples Jewelry Buyers" logo removal DEPLOYED and production-verified

Owner pushed; verified over HTTP: JSON-LD `logo` = the octopus on `/`,
`/es`, `/sell/naples`; `/logo.png` 301 → `nav-logo.webp`; old `logo.webp`
404; watch pages 200 with 3/3 JSON-LD; sitemap 194; ES footer 25/26;
IndexNow 200 for the two watch URLs. GSC: parked requests still
quota-blocked. Citations: audited, kit delivered to the owner; every
remaining listing needs their own account. Review QR card delivered (no
repo asset). Detail: `TASKS.md`, `CHANGELOG.md`.

### ✅ 2026-09-01 — /silver-services internal-linking pass + homepage silver card DEPLOYED and production-verified

**Everything below is LIVE** (owner pushed the same evening; verified over
HTTP minutes later — 14/14 link combos, four homepage strip cards in both
locales, `.home-services-grid` in the deployed CSS, ES footer "Vender Plata
Esterlina", footer-scoped ES check unchanged at 24/25). No SQL, no env vars.
✅ **PSI re-checked the same evening: mobile 72 · 91 · 79 · 77 · 79 (median
79), desktop 70 · 95 · 99 — the documented distribution, no movement;
a11y/BP/SEO 100 on every run.** Nothing outstanding from the deploy. The
narrative below is the build record.

**🆕 Bing Webmaster Tools (owner imported from GSC 2026-09-01):** sitemap
imported and crawled the same day (Success, 198 URLs), but Bing's index
held only **~15 URLs** and the city pages were "Discovered but not
crawled". No block (Bingbot 200s, clean robots). **Done the same evening:
27 key URLs (EN + ES) submitted via Request indexing, all "Success"; the
two 08-30 pages were stuck on the 404's `noindex` from a pre-deploy crawl
and were re-requested. IndexNow DEPLOYED and the first push done the same
night — key file live (200 `text/plain`), `npm run indexnow` → 202
Accepted for 192 URLs. Bing Places IMPORTED from the GBP the same night
(verified, "Pending publish" 7–12 days, weekly sync on, every field matches
the site's JSON-LD).** The "alt missing" notice is a false positive on
decorative marks — do not "fix" it. Detail in `TASKS.md` (top two items).

Owner asked whether the homepage H1 should say "Sterling Silver" instead of
"Sterling". **Decided NO on evidence** (GSC: bare-"sterling" queries = 15
impressions / 0 clicks in 16 months, all already containing "silver";
`/silver-services` already owns the phrase and takes 22 of the 68 silver
impressions vs the homepage's 8; and the H1 would go 46 → 53 chars, past the
documented 4-line threshold). Rule recorded in `DECISIONS.md`.

The follow-up shipped: **every older sibling sell page now carries one
contextual link to `/silver-services`** — `/bullion`, `/gold-services`,
`/estate-jewelry` (previously zero silver mentions), `/faq`, `/about`,
`/trade-in` — plus two anchor fixes (footer ES "Vender Plata Esterlina";
`/sell` "Sterling silver flatware"). New `LinkedPhrase` component keeps
JSON-LD-fed copy single-sourced. ⛔ `/free-evaluation` deliberately NOT
linked (conversion endpoint). Gate: `tsc` · lint · **1192/1192 (114
files)** · build exit 0 · **66 = 30 EN + 30 ES + 6** · 14/14 page-locale
HTML checks · 0 console errors. No SQL, no env vars. Detail: `CHANGELOG.md`.

✅ **Staging synced 2026-09-01 (17 files, 0 Extras, follow-up dry run 0,
leak check clean vs a 184-`.tsx` control) — awaiting the owner's copy +
push.** After deploy, spot-check one page per locale for the new link (e.g.
`/gold-services` + `/es/faq`) and `/` for four strip cards; the
footer-scoped ES check now expects **"Vender Plata Esterlina"**, not
"Vender Plata". Evidence in `TASKS.md`.

**✅ Homepage services strip — fourth card BUILT (owner chose B, later
2026-09-01).** "We Buy Sterling Silver in Naples" → `/silver-services` now
sits second in the strip, an `<h2>`-weighted link from the page carrying 38
of 44 clicks. 🔴 Found while building: the strip's `md:grid-cols-3` had
NEVER applied — `.responsive-card-grid` is unlayered and Tailwind's
`grid-cols-*` live in `@layer utilities`, so no utility could ever win
there. Columns are now pinned 1 / 2 / 4 by `.home-services-grid` in
`globals.css`; measured on a restarted dev server at 375/700/900/1024/1280:
the fourth card is never stranded, 0px overflow. Re-gated: `tsc` · lint ·
**1192/1192** · build exit 0 · **66 = 30/30/6**. Deploys with the batch
above. ◻ After deploy, re-check PSI mobile across several runs (below the
fold + one lazy 88px WebP — expect no movement; bimodal rule applies).

### (superseded) ✅ THE SEO BATCH IS DEPLOYED (2026-08-31) and production-verified

A full local-SEO growth audit (Claude artifact, owner has the link) was
implemented item by item with owner approval. Staging synced 2026-08-31 (894
files, dry-run 0 to copy), owner pushed the same morning, and production was
verified: all new/changed routes 200 in both locales, new `/sell/naples` H1 +
showroom band live, feed live (76 items / 0 sold, correct headers), robots
carve-out live. **The Merchant Center swap is also DONE** (feed source added
US-only + daily, crawl source stopped) — details and watch-items in
`TASKS.md`. GSC: 1 of 6 indexing requests landed before quota ran out;
**the remaining 5 are PARKED by owner decision** (sitemap resubmitted covers
discovery). No SQL, no env vars.

**Also closed 2026-08-31, second deploy of the day:** the recurring hero
"blank second card on cold loads" was fully root-caused and fixed in three
layers — fetchPriority (08-30), Storage cacheControl backfill (942/942 at
31536000), and the reveal gates now waiting on the first two card images +
`decode()` (cap untouched). **Owner-confirmed fixed on a genuinely COLD
load.** Durable rules in `DECISIONS.md` → *Media & hero loading (2026-08-31)*.

**What deploys with the next push** (gate: `tsc` · lint · **1186/1186 (113
files)** · build exit 0 · **66 prerendered = 30 EN + 30 ES + 6 non-locale** ·
0 console errors):

1. `/sell/naples` retargeted to "Jewelry Buyers in Naples, FL" (buyer-noun
   family; ends the homepage title cannibalization) + Naples-only showroom
   band + walk-in FAQ. Other 5 city pages behaviorally unchanged (verified).
2. **3 NEW pages ×2 locales**: `/jewelry-appraisal` (free verbal offers vs
   written insurance appraisals — we REFER paperwork out, owner decision),
   `/silver-services/flatware-value` (the flatware value guide),
   `/diamond-buyers` (lab-grown: we BUY them, priced against their lower
   resale market — owner decision).
3. Internal-link pass: city-card headings → service pages; product pages get
   a category-gated "we buy gold/silver" crossover band; footer gains "Sell
   Diamonds" + "Free Appraisals"; sitemap +6 URLs.
4. **`/api/merchant-feed`** (2026-08-31): Google Shopping feed — available
   products only, `nej-<inventory#>` ids, canonical pricing, fail-closed 503
   on stale spot, `X-Robots-Tag: noindex`, robots.txt carve-out. After deploy:
   Merchant Center swap (scheduled daily fetch on, crawl source off) — steps
   in `TASKS.md`.

⚠️ **After deploy, the footer-scoped ES re-check reads 24/25, not 22/23** —
that is the new links landing, not a regression (trap note in `CHANGELOG.md`).

**GBP is transformed and LIVE** (detail in `CHANGELOG.md`): services filled
across all 7 categories (Diamond buyer added), ALL 23 reviews replied
(owner-approved each), first Google Post published (silver/flatware + Learn
more → /silver-services), booking link → /free-evaluation, Facebook social
link, opening date Jan 2010. ⛔ GBP Q&A seeding is impossible — Google retired
the module on this listing. ✅ **All 7 owed Request Indexing calls went
through** — that standing item is CLOSED.

**◻ Open owner items:** GBP photo batch (item 4, owner-held); Merchant Center
product feed (needs owner ToS clicks at merchants.google.com); flatware
"recent purchases" proof-strip data (2–3 real lots); decide whether to align
the /silver-services maker card with the new top-tier-only framing; decide
Facebook grow-vs-retire; gov-ID line question (owner rejected the gov-ID Q&A
for GBP — the /sell/naples checklist still carries the ID line, owner has not
yet said whether to remove it there too).

### (superseded) Start Here from the earlier 2026-08-30 footer/docs session

**Read this, then `TASKS.md`.**

### 🟢 END OF SESSION 2026-08-30 — four things shipped, nothing pending

All deployed and verified. **No SQL, no env vars, no manual steps owed** beyond
the standing Request Indexing item (7 URLs, still quota-blocked).

1. **Spanish-footer locale bug** — five pages served an English footer that
   stripped `/es` from every link. Fixed, deployed, and made structurally
   impossible to repeat (`SiteFooter`'s `locale` prop is now required).
2. **The "static page count" invariant was retired** — it was never an
   invariant. `STRUCTURE.md`/`INTEGRITY.md` carry the stable measure instead.
3. **Blank hero-carousel card** — owner-reported, deployed, **owner-confirmed
   fixed**.
4. **659 of 882 bucket objects were PNG under `.webp` names** (1,116.9 MB →
   99.4 MB), plus a pre-existing high-severity `nanoid` advisory closed.

⚠️ **Read this before trusting any measurement in today's entries.** Four
measuring mistakes were made and corrected; two would have caused real harm —
one declared a healthy deploy broken, one nearly aborted a correct 1 GB repair.
All four are durable traps in `DECISIONS.md`: unscoped `grep` for a chrome
assertion, `curl` without browser `Accept` headers, measuring the `src` fallback
instead of the `srcset`/`sizes` width, and `extractChannel(3).stats()` returning
RED rather than alpha.

ℹ️ **The session's own lesson: a green gate is not a fixed symptom.** The
carousel fix was proven only by the owner's cold load, and the payload theory
that looked well-evidenced turned out to be wrong.

### 🟢 2026-08-30 (later) — blank carousel card DEPLOYED, OWNER-CONFIRMED FIXED

Owner-reported: on first load the second hero card (a thick gold ring) stayed
blank until it had nearly rotated off-screen.

**Cause: `fetchPriority`, not payload.** Slot 0 was `high` and *every* other slot
`low`, so slot 1 — adjacent to the front card, among the first seen — shared a
bandwidth lane with slot 7. Now **`auto`** for slot 1 only (never `high`).
`src/lib/storefront-image-loading.ts`, +2 regression tests.

**Found along the way: 659 of 882 bucket objects (75%) were PNG under `.webp`
names**, because `canvas.toBlob` silently substitutes PNG and the upload
hardcoded a `.webp` name and content-type. Re-encoded: **1,116.9 MB → 99.4 MB**,
0 failed, backups at `C:\Users\rcman\NEJ-image-backup-2026-08-30`. Upload path
fixed so it cannot recur (`src/lib/image-encode.ts`).

Also closed a pre-existing **high-severity `nanoid`** advisory found by running
the `npm audit --omit=dev` checklist item (transitive via postcss, build-time
only, no direct use). `overrides` entry → 3.3.18; audit now **0 vulnerabilities**.

Gate from a deleted `.next`: `tsc` · lint · **1186/1186 (113 files)** · build
exit 0 · **60 routes = 27 EN + 27 ES**. ✅ Visual before/after confirmed on 3
re-encoded images (colour, gemstones and fine repoussé detail all preserved).
✅ Production product pages 200 with images serving as `image/webp`.

✅ **DEPLOYED and confirmed.** Production emits `high / auto / low…` across the
ring, and origin objects still return `image/webp`. **The owner confirmed the
symptom is gone** — the second card now appears with the rest instead of
staying blank until it has nearly rotated away.

🟢 That closes the loop the gate could not: no test proved the symptom fixed,
only a real cold load could, and it did.

ℹ️ Backups (1.1 GB) at `C:\Users\rcman\NEJ-image-backup-2026-08-30` are the only
rollback for the re-encode. Keep until the owner is satisfied, then delete.

⚠️ **Read the `CHANGELOG.md` correction before trusting any earlier note here
about image sizes.** Two measurement traps produced confident wrong answers:
`curl` without browser `Accept` headers, and measuring the `src` fallback
(`w=3840`) instead of the width `sizes` actually resolves to (`w=640`).

### 🟢 2026-08-30 — earlier in the session: footer + docs work (all deployed)

Two things happened today, both closed out. **Nothing is undeployed, no SQL, no
env vars, no manual steps owed** beyond the standing Request Indexing item.

1. **A Spanish-footer locale bug** — found, fixed, deployed, verified live, and
   made structurally impossible to repeat (`SiteFooter`'s `locale` prop is now
   required). Details below.
2. **The "static page count" invariant was retired** — it was never an
   invariant. `STRUCTURE.md` and `INTEGRITY.md` now carry the stable measure
   instead. Details below and in `CHANGELOG.md`.

◻ **Still the only open item, unchanged from 08-29:** the **7 Request Indexing
calls**, still property-wide quota-blocked. ⛔ Next attempt: submit ONE url and
continue only if it succeeds (list + rule in `TASKS.md`).

⛔ **A mail-in / "ship us your items" page was proposed and REJECTED this
session** — do not re-propose it without reading `DECISIONS.md` first. Florida
licenses it separately (Ch. 538 Part III), and the site's own copy actively
argues against mail-in.

### 🟢 2026-08-30 — Spanish footer fix DEPLOYED and production-verified

Five pages rendered `<SiteFooter />` with no `locale`, so on `/es` the footer
came out in English **and stripped `/es` from all 23 hrefs** — every footer
link ejected Spanish visitors into the English site. Fixed in
`silver-services`, `gold-services`, `faq`, `estate-services`, `bullion` by
passing `locale={locale}`, then the prop was made **required**.

✅ **Confirmed on production**, footer-scoped: all five now read **22/23
Spanish links + ES chrome**, matching the `/es/sell` control exactly (the 1 is
`/review`, by design). They were **0/23 with an English footer**. Negative
control passes — `/faq`, `/bullion`, `/shipping` still read **0** `/es/` footer
links with English chrome. Gate: `tsc` · lint · **1176/1176 (112 files)** ·
build clean at **60 prerendered routes = 27 EN + 27 ES**. No SQL, no env vars.

🔴 **If you ever re-check this, scope the grep to the `<footer>`.** A
whole-page `href="/es/` grep reports 24 on `/es/*` (header nav) and 1 on
English pages (the language switcher) — two false alarms that both read as a
failed deploy. Command and full trap in `TASKS.md`.

✅ **The prop is now REQUIRED** (`locale: string`, no default), so this cannot
silently recur — a missing prop is `TS2741` at the call site. Mutation-tested.
It needed no call-site changes: all 21 already passed `locale={locale}`.

⛔ Durable rule in `DECISIONS.md` → *"`SiteFooter`'s `locale` prop is REQUIRED —
never give it a default again"*. Detail in `CHANGELOG.md` 2026-08-30.

✅ **Staging synced and PUSHED** (2026-08-30): 11 files queued and copied,
0 Extras / 0 Mismatch / 0 FAILED, follow-up dry run 0. 888 files / 20.24 MB.
Leak check clean against a **181 `.tsx` positive control**; staged `SiteFooter`
verified to carry the required prop and **0** bare `<SiteFooter />` remain.
Full evidence in `TASKS.md`. (Staging now drifts by memory docs only — the
owner's accepted standing preference.)

### ✅ 2026-08-30 — the "static page count" invariant is RECONCILED (it was never an invariant)

`STRUCTURE.md` said 456, an entry below says 458, the build says 457 — **all
three were correct when written.** Measured this session: the
`✓ Generating static pages (N/N)` line is a **progress counter**, not a page
count, and it moves with the **catalog**, because
`shop/[id]/page.tsx:187` enumerates every `available`/`sold` product (2 per
product) during that phase. None of those pages are prerendered — `/shop/[id]`
builds as **ƒ dynamic**, since it reads visibility from the session.

⛔ **Stop treating that line as an invariant.** The stable figures, from
`.next/prerender-manifest.json`: **60 prerendered routes = 27 EN + 27 ES + 6
non-locale, 0 product pages.** ⭐ **`en === es` is the check worth making** —
it directly asserts the EN/ES pairing rule and inventory cannot move it.

The `<Suspense>`/`RouteProgressBar` regression it was meant to catch is real and
still guarded; `STRUCTURE.md` now carries the one-line manifest command to use
instead. Historical 454/456/458 figures in entries below are left as written.

### 🟢 2026-08-29 END OF SESSION — content batch DEPLOYED + verified; one quota-blocked item remains

**Everything from the 3-day SEO session (08-27 → 08-29) is live and
production-verified.** The final batch — `/sell` value guide, 12 city-intro
extensions, `/silver-services` flatware band, `CONTENT_LAST_MODIFIED` bump —
deployed and probed in both locales (table in `CHANGELOG.md`). Clicks ticked
44 → 49 during the session.

**◻ The ONLY open item: 7 Request Indexing calls**, still property-wide
quota-blocked even at a later-day retry. ⛔ Next attempt: submit ONE url,
continue only if it succeeds (rule + url list in `TASKS.md`).

**👀 Watch over the coming weeks (no action):** `/silver-services` position on
flatware queries (was ~12 — likeliest first non-brand click), the ~100 Spanish
URLs newly submitted via the bilingual sitemap, the 40 pages re-signalled with
`lastmod 2026-08-29`, and the two `/account` rows migrating from "Blocked by
robots.txt" to "Excluded by noindex".

**🟡 The real ceilings, unchanged:** Google Business Profile (reviews via
`/review`, the Spanish-speaking market) and backlinks. Content is now ahead of
authority.

### 🟡 2026-08-29 (mid-session) — /sell value guide + city-intro extensions + /silver-services flatware band BUILT — superseded by the block above

`/sell` (the hub — was 444 words, thinner than its own city pages, position 64)
gained the karat-purity table, the weight × purity × spot math with a worked
example, and the "Before You Sell" band, in both locales. ⛔ **Deliberately NOT
added to the six city pages** — they are 69% verbatim-identical already, and
their template renders the site's best-ranking pages (`/es/sell/cape-coral`
position 5.3). Contextual link added to `/silver-services` (position 12.2, the
striking-distance page and the plan's step 2). `CONTENT_LAST_MODIFIED` bumped
to 2026-08-29. Gate green; detail in `CHANGELOG.md`.

### 🟢 2026-08-29 — everything is DEPLOYED, verified, and nothing is outstanding

All 2026-08-27/28 work is live and production-verified: `robots.txt` unblocked,
`nofollow` on the inquire links, the **bilingual sitemap (198 URLs, 99 EN / 99
ES)**, the `sameAs` entity fix, `/review` (302 → the Google review form, linked
from the testimonials CTA and the footer in both locales), and **22 testimonials**.

✅ **Saturday hours resolved by the owner** in Admin → Settings → Store Hours.
Production emits two specs — Mon–Fri 11:00–15:00 and **Saturday 11:00–16:00** —
matching the Google Business Profile exactly. 🟢 First production proof the
split-week JSON-LD grouping works when one day diverges.

✅ **Google re-read the sitemap unprompted**: last read Aug 28, Success,
**198 discovered pages**. No resubmit needed — considered and skipped as a no-op.

◻ Only open item: **7 remaining Request Indexing calls** (daily quota, ~10/day,
shared per site). 🟢 Two of the batch were found already indexed, so Google is
reaching these on its own regardless.

### 🔴 2026-08-28 (later) — reviews 16→22, `/review` links BUILT; Saturday hours need an ADMIN fix

Testimonials caught up to the live profile (**22**, verbatim). "Leave a Review"
now appears in two places — the testimonials CTA (homepage + every product page)
and the footer Company column — both plain `<a>` to `/review`, both bilingual.

🔴 **Owner action, no deploy:** Google says **Saturday 11 AM–4 PM**, the site says
11–3. Fix in **Admin → Settings → Store Hours**. The `HOURS` fallback cannot
express per-day times and is knowingly one hour short on Saturday.

### 🟡 2026-08-28 — `sameAs` entity fix + `/review` (BUILT, not deployed)

`sameAs` claimed `naplesjewelrybuyers.com` — a competitor's trading name with
its own verified GBP — in **two** places (sitewide `layout.tsx` + every
`/sell/[city]` page). Now single-sourced as `SAME_AS` in
`business-location.ts`: verified GBP CID + Instagram + Facebook. Built output
contains **0** references to the old domain.

New `/review` route → the one-click Google review form (verified to be this
business: the link's embedded hex CID decodes to 17050430560749692864).
⛔ It is a route handler, not a `next.config` redirect (those never fire on
Netlify), and it needed `review` added to the proxy matcher exclusions.

ℹ️ An external SEO review suggested six items; **four were already done** —
single-sourced hours, the Spanish locale, and the testimonial `aria-hidden`.
Detail in `CHANGELOG.md` 2026-08-28.

### 🔴 2026-08-27 (latest) — Search Console audit; 2 SEO fixes BUILT, NOT deployed

A full Google Search Console audit, plus two code changes that came out of it.
**Both are locally verified and undeployed** — production still serves the old
`robots.txt` and the old product pages. No SQL, no env vars, nothing to run in
Supabase.

**Where search stands.** 192 indexed / 213 not indexed (report stamped 8/20/26);
89 / 26 when filtered to sitemap-submitted URLs. Performance 8/1–8/25:
**44 clicks · 1.09K impressions · 4% CTR · average position 36.7.** No manual
actions, no security issues. ✅ The **sitemap resubmission that had been open
since 2026-08-17 is DONE** — read Aug 27, Success, 99 pages.

**Fix 1 — `robots.txt` was defeating its own `noindex`.** `/account` and
`/checkout` were blocked in `robots.txt` *and* emitting
`robots: { index: false, follow: false }`. The crawl block stops Googlebot
fetching the page, so it can never read the `noindex` — the tag was
unreachable. Six entries removed from `src/app/robots.ts`. ⛔ **`/admin` stays
blocked**: it only *looks* noindexed because a logged-out request redirects to
`/account/sign-in`; its own metadata carries no robots directive.

**Fix 3 — the sitemap now submits BOTH locales**, 99 → **200 URLs** (100 EN +
100 ES, verified paired, 0 `noindex` leaks, 0 `/en/`), each carrying
`en`/`es`/`x-default`. No `/es` URL had ever been submitted — despite the
Spanish pages outranking their English twins (`/es/shop` **9.7** vs 42.6).

**Fix 2 — the two `/contact?item=` inquire links are `rel="nofollow"`**
(`shop/[id]/page.tsx` 758, 767). ⛔ Do **not** "improve" this by adding
`Disallow: /contact?item=` to `robots.txt` — that repeats Fix 1's bug and would
break the canonical consolidation that is currently working correctly.

**🔎 The 20 unindexed product pages are NOT sold — 19 are live inventory**
totalling **$9,633** ($49–$2,993), all in the sitemap, all `Last crawled: N/A`.
Only 1 is `SoldOut`, and it is correctly absent from the sitemap. Control that
settles it: a `SoldOut` chain (`14k-infinity-rope-chain-necklace-01`) **is**
indexed, so being sold does not cause "Discovered - currently not indexed."

**◻ 18 Request Indexing calls still owed.** Only 1 of 19 went through before
**Quota Exceeded**; the quota is **per site, shared across properties**, so the
new Domain property is not a workaround. Retry tomorrow.

**New GSC property:** `sc-domain:naplesestatejewelry.com` (Domain type),
auto-verified off the existing DNS TXT — no DNS change. ⚠️ Do not delete that
`google-site-verification` TXT; it now verifies two properties. The three
project properties do not conflict, and the `.co` → `.com` change of address is
intact (started Aug 2, 2026).

**🕐 Store hours: Monday is OPEN as of 2026-08-27 (owner-confirmed).** The live
site was already right; the repo was stale. `HOURS` in `business-location.ts`
now reads Mon–Sat, and `PROJECT_OVERVIEW.md` matches. ⛔ That constant is only
the fallback for a null/unreachable DB row — **the admin panel is the source of
truth and the owner changes hours on the fly.** Never hardcode days into prose
or metadata.

⚠️ **The real ranking problem is not indexing — it is CTR at position 36.7.**
"estate jewelry buyers" drew 60 impressions and **0 clicks**; `/sell/naples`
drew 220 impressions for 1 click. Detail in `CHANGELOG.md` 2026-08-27.

### 🟢 2026-08-25 — store hours + homepage banner are LIVE and in real use

The homepage promo strip is now editable from **Admin → Settings → Homepage
Banner**: both fragments (eyebrow + message), EN + ES with per-field fallback,
a link on/off toggle, an editable destination from a curated allow-list, and a
master show/hide. Stored as `shop_settings.home_banner` jsonb; degrades to the
current promo copy when unconfigured (verified byte-identical in EN and ES).
⚠️ The strip is `nowrap`, so the 2026-08-14 320px measurement is now
ENFORCED as a character budget (warn at 48, block at 53) in both the panel and
the parser. Link off = plain `<div>`, no arrow, no hover/focus (CSS rescoped
to `a.home-announcement`). Gate: `tsc` · lint · **1176/1176 (112 files)** ·
build **458/458**.

✅ **BOTH migrations are RUN** (`store-hours-2026-08.sql` and
`home-banner-2026-08.sql`) and both columns verified `null` via the anon REST
key — built-in defaults serve until an admin saves. ✅ **All three banner
render paths were then exercised against the real DB** (link off → `<div>` with
no arrow; banner off → no element, page still 200/one `<h1>`; custom
destination → `/shop` + `/es/shop` with ES falling back to English), and the
column restored to `null`. 🟡 **Nothing blocks the deploy**; the only remaining
checks need production (first save of each panel + the Netlify durable-cache
behavior of `revalidatePath('/', 'layout')`) — see `TASKS.md`. Durable rules:
`DECISIONS.md` → *"Homepage Announcement Banner"*. Detail: `CHANGELOG.md`
2026-08-25.

✅ **Staging synced and ready to push** (`C:\Users\rcman\NEJ-repo-staging`,
**887 files / 20.14 MB**): 44 files queued and copied, 0 Extras / 0 Mismatch /
0 FAILED, follow-up dry run 0, leak check clean against a **181 `.tsx`**
positive control. Gate from a deleted `.next`: `tsc` · lint · **1176/1176
(112 files)** · build **458/458**. Full evidence in `TASKS.md`.

🟢 **DEPLOYED and validated the same evening.** Post-deploy smoke: 10 routes
200, one `<h1>`, prose sweep landed. **The owner then used both panels for
real** (DB `updated_at` 2026-08-26T03:43Z): Wednesday marked closed — the
JSON-LD correctly emits the non-contiguous `["Tuesday","Thursday","Friday",
"Saturday"]` — plus a **link-OFF** banner announcing the closure, which
production renders as a `<div>` with 0 anchors and 0 arrows in both locales.

✅ **The open caching question is CLOSED: `revalidatePath('/', 'layout')` works
on Netlify's durable cache.** Both saves propagated to the statically
prerendered homepage in EN and ES with no code change. ⛔ The documented
`export const revalidate = 3600` fallback is **not needed** — do not add it.

◻ Soft follow-up only: the live copy is 51/52 chars, inside the 49–53 amber
band; it should fit but deserves a phone eyeball. ⚠️ And the site now advertises
Wednesday closed — mirror that to Google Business Profile, eBay and Etsy.

### 🆕 2026-08-25 (later session) — admin-editable STORE HOURS built; 🔴 SQL + deploy pending

The weekly showroom hours are now editable from **Admin → Settings → Store
Hours** (per-day open/closed + times; mockup approved before building).
Stored as `shop_settings.store_hours` jsonb; every surface — footer,
homepage/contact Visit Us, About, checkout pickup, product trust copy,
shipping policy EN/ES, order-invoice pickup block, JewelryStore JSON-LD —
now reads the schedule through `getStoreHours()` and **degrades byte-identically
to the historical Tue–Sat 11:00–15:00** when unconfigured (verified on the dev
server). ~14 hardcoded "Tue–Sat" prose/meta strings were reworded once to
day-agnostic copy. Gate: `tsc` · lint · **1159/1159 (111 files)** · build
**457/457**.

🔴 **Two manual steps before it's live** (top item in `TASKS.md`): run
`supabase/store-hours-2026-08.sql` in the Supabase SQL Editor, and deploy.
Until both, production is unchanged — the feature is inert-by-default.
Durable rules in `DECISIONS.md` under *"Store Hours"* (pure formatters, no
Intl, sitewide revalidate, prose never names days). Detail: `CHANGELOG.md`
2026-08-25.

### 🆕 UPDATE 2026-08-25 — the hero-freeze batch is DEPLOYED and LIVE

Owner pushed and deployed (~9:42 AM); live site confirmed normal on a normal
machine. The post-deploy "~24% errors" scare in Netlify Observability was
checked the same morning and is **pre-existing eBay-webhook 499s, not this
deploy** — zero server errors in the deploy window; details filed under the
eBay `account_deletion` item in `TASKS.md`. ◻ Still open: the one check that
motivated the whole batch — the owner's weak-GPU desktop (owner will check
later; expect brief choppiness, then a frozen ring, instant freeze on reload).
Original build record below.

### 2026-08-24 (earlier) — weak-GPU hero freeze BUILT, NOT deployed

Owner-reported: the hero carousel is very choppy on an older desktop (weak
GPU, confirmed), and stays choppy after load — the bound is per-frame
compositing of 8–10 large clipped 3D layers, so slowing the spin fixes
nothing. Built (owner chose freeze + housekeeping): **an FPS watchdog freezes
the rings on machines sustaining >40ms median frames** (warm-up 4s, gap
discard, one-way session latch, `?heroFreeze=1/0` debug overrides);
reduced-motion now fully stops the ring; CustomerReveal releases `will-change`
via a new `done` state; the testimonial marquee pauses offscreen. Gate on the
final tree from a deleted `.next`: `tsc` · lint · **1136/1136 (110 files)** ·
build **456/456**. Verified in the local browser: default behavior unchanged
(pane A running, B/C paused, no latch), force-freeze pauses all 3 rings
WITHOUT latching, reveal settles to `done` with the stretched-link overlay
intact, marquee pauses/resumes both directions. ✅ **Staging re-synced
2026-08-25** (12 files exactly as expected, 0 Extras/Mismatch/FAILED, leak
check clean against a 179-`.tsx` positive control — evidence in `TASKS.md`).
(Deployed 2026-08-25 — see the update block above; the weak-desktop check is
the open item.) Durable rules: `DECISIONS.md` *"A machine that cannot hold the
spin gets a FROZEN ring"*.

### 🆕 2026-08-24 (later session) — bot signups: cleaned up, gate LIVE

**UPDATE, end of session: the gate is ACTIVE and verified.** Deployed as
`main@94fe20c`, Netlify site key set, owner saved the Turnstile secret in
Supabase. Tokenless POSTs to signup / password sign-in / recover all return
400 `captcha_failed`. The owner signed in on the live site — the full human check passed.
**Also this session: Supabase auth email moved off the built-in mailer onto
Resend SMTP** (branded sender, 30/hr cap, sending-only scoped key) and
verified delivered — see `CHANGELOG.md`. ⚠️ Never disable the Turnstile gate
while custom SMTP is on: the gate is what makes Resend-backed auth email safe.
⛔ **Never load the live auth pages in the in-app Browser pane** — the real
Turnstile challenge crashed the Claude app twice (forced reinstall); verify
via curl or the owner's own browser only. Original block below kept for the
build/activation detail.

### (superseded) bot signups: cleaned up, gate built, NOT yet active

Five bot accounts (created via direct anon-key calls to Supabase
`/auth/v1/signup`, one every ~3h) were **deleted from admin** — the Users
page now shows 3 accounts / 1 admin, all real. A Cloudflare Turnstile gate on
all four client auth calls is **built, gated, tested (1125/1125, 456/456) and
deployed-inert**: it does nothing until `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
exists AND the Supabase CAPTCHA toggle is on. ⛔ The activation ORDER matters
(code+key first, Supabase toggle last) — the exact runbook is the top item in
`TASKS.md`. Until activated, nothing stops the next bot; expect new junk rows
at ~3h cadence until then. Also still true: `buildMarketingAudience()` counts
unconfirmed accounts as Reachable — the Phase 2 filter is listed in `TASKS.md`.

### The shape, in one glance

✅ **Everything below this line IS deployed (2026-08-24), no outstanding SQL —
and as of 2026-08-25 the hero-freeze batch above is deployed too, so nothing
is undeployed.** (Staging drifts from source only by memory docs — the owner's
accepted standing preference.) Six deploys' worth of work went out 2026-08-24
across two rounds — the five batches below, then the invoice heading fix.

**Second deploy (heading only):** the invoice email `<h1>` went **28px → 20px**
(`SUBJECT_HEADING_PX` in `order-invoice-email.ts`). That heading prints the
generated SUBJECT, so at 28px it wrapped to four lines and filled a phone screen
before any content. **Email-only — nothing on the site changed**, so the real
check is the next invoice or receipt that goes out, not a page load. Post-deploy
smoke check passed anyway: `/`, `/es`, `/contact`, `/es/contact`, `/shop`,
`/checkout`, `/sitemap.xml` all **200**, CSP `frame-src` still carries
`maps.google.com`, homepage still exactly one `<h1>` with the Visit Us block
serving.

**The five, oldest first:** the cookie-banner language-switch fix; the
order-email fixes (footer landmark, wrapping phone, shipping-method label); the
pickup block; the homepage "Visit Us" rebuild; and the contact-page match +
landmark removal + the dev console-warning filter.

### 🔴 TRAP — `CREATE MANUAL ORDER` pulls the product off the public shop

Found 2026-08-24 while sending a real pickup invoice. Creating a manual order
flips the chosen product to **`PENDING PAYMENT`** the moment it is created — no
payment required — which removes it from the public gallery and its product
page. A live $1,040 chain was off the shop until it was restored.

✅ **Recovery is built in:** the order detail page's **`RESTORE ITEM TO
INVENTORY`** button. Use it BEFORE deleting the order.

⚠️ **Two things made this hard to see, and both can mislead again:** `/shop` is
paginated, so a title missing from page one proves nothing; and the admin
product list defaults to a **`Status = Available` filter**, so a product whose
status changed disappears from search entirely rather than showing its new
status. Clear the filter.

⛔ **Never mark a throwaway manual order PAID** — that is what fires the
sold/delist hooks, which would withdraw a real eBay and Etsy listing.

### ✅ The pickup block was sent and confirmed, 2026-08-24

A real email was sent to `info@naplesestatejewelry.com` from the production
admin, and the block renders as designed (address on its own lines, landmark
muted beneath, hours under a hairline). It went as an **Invoice**, not a
Receipt, because the order was deliberately left unpaid; the pickup block,
footer, phone and shipping-method label are identical either way.
📧 Still unconfirmed: how it looks in **Outlook desktop** specifically.

### ✅ Production verification, 2026-08-24 — measured, not assumed

**The reported bug is fixed on the live site**, exercised as a user: accept the
cookie banner, switch EN→ES — it does **not** come back; switch back ES→EN — it
does not come back. ⚠️ And the negative control passes: with consent cleared, a
switch still shows the banner (in Spanish) and does **not** wrongly stamp the
gate attribute. So it does not over-hide.

| Check | Result |
| --- | --- |
| `/`, `/es`, `/contact`, `/es/contact`, `/shop`, `/checkout`, `/cookie-preferences`, `/sitemap.xml` | all **200** |
| `<h1>` per page (9 pages) | exactly **1** everywhere |
| JSON-LD blocks | **every block parses** on all 9 pages + 3 product pages |
| Product pages | 200, `JewelryStore` + `Product` + `BreadcrumbList` intact |
| CSP `frame-src` | still carries `www.google.com` + `maps.google.com` — maps render |
| Console errors on production | **zero**, including across two locale switches |
| Homepage Visit Us | 2 columns (504/504), 7 hour rows, 4 chips, gold + dark buttons, map still `loading="lazy"` |
| Contact panel | 2 columns, 7 rows, `<address>` retained, 0px overflow |
| **Today** badge | on **Monday**, reporting `America/New_York`, on both pages and in ES (`Lunes`/`Hoy`) |
| Landmark in either Visit Us block | **absent** (still present in footer/FAQ by design) |
| `/api/metal-prices` | 200, live spot returned |
| `/shop` | 48 cards, 91 prices rendered |

⚠️ **The sitemap reads 105 URLs where the old note says 107 — that is NOT a
regression.** It breaks down as **85 product + 20 static**, and the static count
is unchanged; the delta is two fewer PRODUCT urls, i.e. two items sold in the
week since. No route or sitemap code changed, and the build prerendered the same
456 pages. Do not chase it.

**Gate on the final tree, from a deleted `.next`:** `tsc` clean · `lint` clean ·
**1125/1125 across 109 files** · build **456/456 static pages**.

**Staging rebuilt 2026-08-24** — `C:\Users\rcman\NEJ-repo-staging`, **872 files
/ ~20.2 MB**. Dry run first: **23 files** queued, exactly the 19 app files and 4
memory docs this session touched, with **0 Extras / 0 Mismatch / 0 FAILED**. The
copy ran clean and a re-run dry run confirmed **0 remaining**. Leak check
clean — 0 `.git` (directory *or* file), 0 `node_modules`, 0 `.next`, 0
`worktrees`, 0 `.env*`, 0 `*.log`, 0 `*.tsbuildinfo` — against a **positive
control of 177 `.tsx`**, so the zeros are real rather than a broken scan.
`.claude/launch.json` and `.github/workflows/scheduled-jobs.yml` confirmed
present, and the staged copies were content-checked (guard mounted, pre-paint
scripts still inline in `<head>`, landmark absent from both Visit Us blocks).

ℹ️ Robocopy reports 875 total against 872 on disk. That gap is the three
`/XF`-excluded files and is expected, not a missing-file bug.

⚠️ **A `$home` variable collision made one staging spot-check report a false
NEGATIVE** — `$HOME` is read-only in PowerShell, so the assignment silently
failed and the check ran against the wrong value. Re-run under another name it
passed. Never name a PowerShell variable `$home`.

**React's "script tag while rendering" console error is filtered in dev**
(2026-08-24). `ScriptTagWarningGuard` — which already existed for the shop
page — is now mounted in the locale layout, so it covers every page. ✅ Nothing
user-facing changes: verified against a real production build that the warning
is dev-only (zero console output there, even across a locale switch). ⛔ Two
"proper" fixes were built, measured and rejected — `next/script`
`beforeInteractive` defers the pre-paint scripts past first paint, and raw-HTML
emission forces them out of `<head>`. See `DECISIONS.md`.

**The contact page now matches the homepage block, and the shared-suite
landmark is off both** (2026-08-24). `VisitUsPanel` was a centred single column
with grouped hours; it is now the same two-column layout, and "inside Sharon
Lynch Collections" is gone from the homepage block's address line and its
orienting sentence. 🔴 **It still appears in eight other places** — footer,
About, both FAQ surfaces, `/shipping`, checkout pickup, product trust copy,
Spanish legal copy, and the order-email pickup block — all listed by name in
`DECISIONS.md`. Not swept; owner decision pending.

**Homepage "Visit Us" is now a two-column block** (owner-supplied reference,
mocked up and approved before building): eyebrow → `<h2>` → address → all seven
days of hours → four feature labels → Get Directions + phone buttons → email,
with an orienting sentence and the map in the right column.
⛔ **The address leads and the phone is a button — this REVERSES the older rule
that the phone must stay the biggest thing here.** Owner's decision; do not
"fix" it back. A new **Today** badge marks the current day after mount, pinned
to Naples time (UTC and Naples genuinely disagreed while it was built). The map
is untouched — still square, still lazy. Detail: `CHANGELOG.md` 2026-08-23
(Visit Us); rules in `DECISIONS.md`.

**Order emails** (owner-reported from a real receipt, all three fixed): the
footer no longer names Sharon Lynch Collections, the phone number can no
longer break across two lines (`white-space:nowrap`, measured — 31 widths
between 200–620px used to break it, now zero), and the summary line reads
**"Shipping method: Insured Shipping / Express Overnight Insured / Local
Pickup"** instead of the redundant "Shipping method: Shipping".
**The pickup details are now a laid-out block**, not a run-on sentence
(owner request, mocked up and approved before building): payment sentence →
a *Pickup Location* panel with the address on its own lines and hours below a
hairline → contact line. ⚠️ The landmark is deliberately KEPT here, as its own
muted line — it is wayfinding to a door signed with another business's name —
and the business name is deliberately NOT a line, since the email is already
from that business.
⛔ The tier is INFERRED from `subtotal` + `shipping_fee` on an exact unique
match, never stored — storing it would mean altering `orders` and rewriting
the `create_paypal_order` RPC. Detail: `CHANGELOG.md` 2026-08-23 (order-email
entry). Everything else in production,
source and staging matches (staging drifts only by memory docs, per the
owner's standing docs-only-drift preference), and staging has NOT been
re-synced for this change.

**Owner-reported, reproduced, fixed, verified locally, not yet deployed:**
accepting cookies did not stick when switching EN↔ES. Consent was never
actually lost — `localStorage` read `accepted` throughout — but the switch is
a client-side navigation between two `[locale]` segments, which remounts the
root layout, and React drops the imperatively-stamped `data-nej-cookies-ok`
attribute that hides the banner. The inline `<head>` script that stamps it
does not re-run on a soft navigation.

Fixed with a pre-paint re-stamp in `CookieNotice` (layout effect keyed on
`locale`) plus a new `lib/cookie-consent.ts` owning the key and attribute.
⚠️ **The LCP design is untouched** — the banner still server-renders visible
with no hydration gate, which is the entire point of the earlier sweep.
Gate: `tsc`/`lint` clean · **1101/1101** · build **456/456**. Detail:
`CHANGELOG.md` 2026-08-23 (cookie banner entry); the durable rule is in
`DECISIONS.md`, *"An imperative attribute on `<html>` does NOT survive a
locale switch"*.

⛔ **The rule that came out of it, worth more than the fix:** any `<html>` or
`<body>` attribute written imperatively must have a React component that
re-applies it on mount. `--app-vh` survived the same event only because
`ViewportHeightToken` does exactly that.

✅ **FINAL performance state, DEPLOYED and verified on production:** the
PageSpeed/a11y sweep + the hero-reveal batch. The front-card LCP pin was
built, deployed, measured (72), and reverted the same day — owner's call,
preferring the state that loads fastest in practice.

**Scores, before → after this session:**

- Mobile: 80 / 93 / 96 / 100 → **80–98 band / 100 / 100 / 100** (best run 98
  with LCP 1.7s green; typical ~80)
- Desktop: 97 / 96 / 100 / 100 → **~96–98 / 100 / 100 / 100**
- **A11y, Best Practices, and SEO held a perfect 100 in every one of ~12 PSI
  runs.** The perf number is the only mover, and it is a DISTRIBUTION.

🔴 **Do not chase the mobile perf lab number further with reveal/priority
tricks.** Three configurations were measured extensively (no hero batch, hero
batch, front-card pin) and ALL show the same bimodal lab distribution:
~79–81 when the cookie banner's text wins LCP, ~71–73 when a hero card
image's paint registers instead (lantern balloons any post-FCP image LCP to
~9s sim), plus a rare high draw (98) when everything lands at first paint.
Untested levers if the owner ever asks again: font-display `optional`,
`experimental.inlineCss`, JS-graph reduction — listed in `CHANGELOG.md`
(front-card revert entry). CrUX field data (currently "No Data") is the
number that will actually matter, and the deployed state paints content at
first paint for real visitors.

**What is live from this session** (detail in `CHANGELOG.md` 2026-08-23):

- **Cookie banner SSR + pre-paint gate** — it was literally the mobile LCP
  element (render delay 2.4s). `CookieNotice.tsx`, `[locale]/layout.tsx`
  (inline head script), `globals.css`, `CookiePreferencesClient.tsx`.
- **Hero-reveal batch** — pane A's carousel fade and the boot splash no
  longer wait for React hydration (`nej-hero-go` stamp; `HomeHero.tsx`,
  `[locale]/(home)/page.tsx`, `globals.css`). Content paints at first paint.
- **A11y to 100**: carousel back/edge cards `tabindex=-1`/`aria-hidden`;
  footer tap targets `py-1.5`; ShowroomHours muted opacity 0.55/0.7 → 0.8;
  announcement/testimonial accessible-name fixes.
- **BP to 100**: carousel preloader spans card-sized (also killed a fake
  215 KiB image-delivery flag).
- **`images.minimumCacheTTL`** 1h → 31 days.

### State from the earlier 2026-08-23 session — still holds

✅ The 2026-08-22 email-validation batch is live and verified: inquiry-form
bot filter, checkout name+phone validation with field reorder, phone
validation on the three lead forms, the transactional email bounce handler
(confirmed by replaying a real bounce), and the `ContactForm.tsx` deletion.

✅ **Resend endpoint moved `.co` → `.com`** and re-verified after the move.

### ◻ What is actually open

Nothing is blocking, and nothing is waiting on a deploy.

1. ◻ **Two junk rows await a delete decision** — created by a bad verification
   probe (see the trap below). Ids and SQL in `TASKS.md`.
2. ◻ **The hard-bounce path has never run for real.** Every live exercise so far
   was the *soft* path, chosen deliberately because it writes nothing. Its first
   real test will be a genuine permanent bounce; expect an `[email-bounce]` log
   line and a red **Bounced** chip in the admin message center.
3. **Watch the Netlify function log for `[inquiry-spam]`.** Lines = the filter
   working. No lines and no new junk rows = the bot moved on. 🔴 No lines but NEW
   junk rows = it is being evaded, and `TASKS.md` has the playbook.
4. 🟡 **Marketplace clients have no request timeout** (`lib/{ebay,etsy}/client.ts`
   call `fetch()` with no `AbortSignal`, and both retry with 1s/2s/4s backoff).
   Latent, not urgent — it only strands background work today. It is also the
   specific reason awaiting a marketplace call in a buyer-facing route is unsafe.
   ⚠️ Not a drive-by fix: it touches every call site, including legitimately slow
   ones like Etsy image upload.
5. 🟡 **`ebay_sync_log` is ~97% eBay `account_deletion` webhook noise**
   (75k+ rows, ~3,000/day, pruned only at 90 days). Makes the real sync history
   hard to read. Not causing failures.
6. **A real website sale still has not exercised the auto-delist hook** since the
   fix. Nothing to do but wait; the reconcile sweep bounds it to ~30 min.
7. Older, unchanged: Google address verification, re-measure first paint on
   production (baseline 533KB / 30 requests), confirm the first real refund
   records itself, Search Console re-submit, and the phone-only checks never done
   on real hardware.

### 🔴 Staging: the documented robocopy command CHANGED — do not use an older copy

It now excludes `"$src\.claude\worktrees"`. Background agent sessions create git
worktrees there, and **a worktree's `.git` is a FILE**, so `/XD .git` does not
exclude it. The 2026-08-22 dry run wanted **1,122 files** under `.claude` against
**20** real ones — including that `.git`, which would have landed in the repo.
`.gitignore` now covers it too, but **robocopy does not read `.gitignore`** — the
`/XD` entry is what actually protects the copy.

⛔ **"0 Extras" is NOT a sufficient safety check.** Extras only catches junk in the
DESTINATION; it was 0 while 1,122 stray files were queued to flow IN. Read the
file COUNT and sanity-check it against what the session actually changed.

### ✅ Everything from 2026-08-21/22 is live AND verified in production

Not merely shipped: the marketplace price-push timeout fix, the Inventory #82
reattachment, the auto-delist `after()` fix, and the reconcile sweep. Each was
confirmed by an unattended run or a fetched result, never by assumption.

⚠️ The one thing with no production observation is the **auto-delist hook on a
real website sale** — the PayPal capture path has not run since the fix. The
reconcile sweep bounds that exposure to ~30 minutes regardless.

### ⚠️ Traps this session hit, worth not re-learning

- **`after()` is best-effort on Netlify, not a guarantee.** Next lists it as
  requiring graceful-shutdown support, which the Lambda freeze-on-response model
  does not provide. Work still in flight when the response flushes is frozen and
  finishes only if the container is reused. Measured: a log insert landed
  **127.6s late** on a thaw.
- **A "missing" row may just be late.** That 127.6s insert was first reported as
  lost. Check again before diagnosing.
- **Deleting `.next` under a running dev server 500s every route** with
  `ENOENT … build-manifest.json`. That is the deleted build dir, not the code —
  restart rather than debug.
- **A wrapped phrase makes `Select-String` return 0.** Searching staged
  `CURRENT_STATUS.md` for "reconcile sweep" found nothing because the phrase
  breaks across a line. Always pair a zero with a positive control.
- **The GitHub mobile app mislabels run triggers** — it showed a scheduled run as
  "Triggered via pull request". The web UI is authoritative.
- 🔴 **Probing `/api/inquire` or `/api/contact-message` with a PASSING payload
  writes production data.** A verification probe with a valid phone ran the whole
  success path: an inquiry row, an admin notification, an owner email, and a
  confirmation to a non-existent address that then bounced. **Test the REJECTION
  paths** — they return before any insert or email. Same rule for the Resend
  webhook: replay a `Transient` bounce, never a `Permanent` one.
- **`type="tel"` and `type="email"` validate NOTHING.** They hint at a mobile
  keypad. Presence-only checks behind them look adequate for years.
- **`ymail.com` is a REAL Yahoo domain** (`mta5.am0.yahoodns.net`), one character
  from `gmail.com`. Any edit-distance "did you mean?" check would flag a real
  customer's correct address. Verified by MX lookup, not memory.
- **DNS is blocked in the agent sandbox.** `dns.resolveMx` returns `ECONNREFUSED`
  for *everything*, `gmail.com` included — which is the tell. Use
  `new Resolver()` + `setServers(['8.8.8.8','1.1.1.1'])`. The only reason this
  was caught is that a known-good domain was in the same batch: **always include
  a positive control.**
- 🔴 **A single agent worktree adds ~860 files to a wholesale copy**, and its
  `.git` is a **FILE**, so `/XD .git` misses it. See the staging section above.
- ⛔ **Editing the Resend webhook: use "Edit endpoint" ONLY.** "Duplicate
  webhook", "Delete", and "Rotate signing secret" all mint a NEW secret, which
  401s every event until Netlify's `PROVIDER_WEBHOOK_SECRET` is updated to match.
  Confirm the edit was in-place by checking the webhook id and CREATED date are
  unchanged.
- **Python heredocs choke on Windows paths.** A non-raw triple-quoted string
  containing `C:\Users\...` raises `SyntaxError: truncated \UXXXXXXXX escape`.
  Use raw strings. It fails at parse time, so nothing is written — and a literal
  triple-quote inside the string ends it early, which bites when documenting
  this very trap.

### ✅ DEPLOYED — inquiry-form bot filter (the form was an EMAIL RELAY)

(Heading said 🔴 UNDEPLOYED until 2026-08-23; the filter shipped in the
2026-08-22 batch and is confirmed live — the narrative below is the design
record.)

A bot used the product-inquiry form to make Resend send confirmation mail **to
strangers** from `noreply@naplesestatejewelry.com` — 10 submissions in 18 hours
on 2026-08-22, one victim address hit twice. `.com` is the only verified Resend
sender, so this put order receipts and marketing at risk too.

**Root cause:** the `bot-field` honeypot was checked server-side but
`InquiryForm.tsx` never rendered it. It is the only one of the three inquiry
forms that was spammed — a perfect correlation.

**Fixed (undeployed):** honeypot added to that form; new `lib/spam-heuristics.ts`
catches generated names even when a bot POSTs JSON directly; drops are logged as
`[inquiry-spam]` rather than vanishing silently.

⚠️ **The threshold is measured, not guessed** — human max 5, spam min 7, so 6.
A first attempt at 4 would have silently discarded a real customer named
`VanDerBeek`. A false positive here is a lost customer; the constant is pinned
by tests from both directions.

✅ **Both owner decisions are settled (2026-08-22): leave the 10 spam rows, and
leave the confirmation email as-is — react if abuse recurs.** The rows are also
the labelled sample the heuristic was derived from and are referenced by name in
`spam-heuristics.test.ts`, so do not tidy them away.

⚠️ **Accepted residual risk, recorded so nobody re-discovers it in a panic:**
`sendEmails` still sends to whatever address is submitted. A next bot using
plausible two-word names walks past the name heuristic. `TASKS.md` carries the
if-it-recurs playbook — and its first rule is **re-measure before changing any
constant**.

### ✅ DEPLOYED AND CONFIRMED — the auto-delist hook was dropping ~1 sale in 20

Root-caused 2026-08-21. The marketplace auto-delist hook was launched as a bare
floating promise at six call sites, and Netlify freezes the container once the
response flushes — killing the eBay/Etsy call mid-flight. **39 of 41** sold
products delisted correctly; 2 did not, and stayed live and buyable.

⛔ **The hook did not fail, it was killed.** It logs an error row for any throw
(proven — it did so on 2026-07-29). The misses left **no row of any kind** and no
partial write. Silence meant termination.

Fixed with `after()` via new `lib/product-status-hooks.ts` (+ `allSettled`, +
real logging), plus a second hole where `adminRevalidateProduct` sat after the
video-commit early return in `AdminShell.tsx`. `queueDeepFieldSync` deleted.

⚠️ **The dangerous path was PayPal checkout, not admin.** Both misses were items
that had sold on eBay, so the marketplace zeroed its own quantity and covered for
us. A website sale has no such safety net.

✅ **Confirmed on production** (`main@e81f9f9`). Both previously-stale products
were run through the hook and are now `hidden_oos` qty 0 on eBay and
`delisted`/`inactive` on Etsy, with the log rows to match. `after()` proven live:
the Netlify function log shows `[deepfield] synced 1 product(s)` emitted from
inside the callback, where that work used to be killed.

⛔ **Never re-fire hooks via the "mark sold" quick action on an already-sold
item** — it recomputes and overwrites `sold_price` from current spot. Use a
no-change save in the edit modal.

🔴 **`after()` is an improvement, NOT a guarantee here — read this before
trusting the fix.** The `hide_oos` row first reported missing was not missing: it
landed **127.6s late**, when the frozen Lambda thawed on the next request. Two
sequential awaits cannot be 128s apart unless the process stops between them, and
clock skew is ruled out (the Monaco's identical pair is 0.469s).

Next's docs list `after()` as requiring **graceful shutdown support**; Netlify
freezes on response instead of draining. Work that finishes inside the response
window now lands reliably (Etsy, Deep Field); slower work (eBay, which adds a
token round-trip) still freezes and completes only if the container is reused.

⛔ This also sharpens the original diagnosis: the work was never *killed*, it was
*frozen* — lost only when the container was reclaimed before reuse. That is why
it was 39/41, not 0/41.

✅ **DEPLOYED AND CONFIRMED 2026-08-22 — the status-drift reconcile sweep is
live.** Run #153 ran both jobs green in 6s with all five other jobs skipped, and
wrote `124 scanned, 0 drifted` (eBay) / `128 scanned, 0 drifted` (Etsy).
✅ **Firing unattended** — 18 runs per channel overnight, all `ok` / `0 drifted`,
gaps 18–56 min (GitHub's best-effort spread, not a fault). **Every 30 minutes** it asks "is anything sold still live right now?"
and repairs what it finds — catching a missed delist regardless of cause (freeze, API error,
or an unhooked status path). `reconcile{Ebay,Etsy}StatusDrift()` +
`/api/admin/{ebay,etsy}/reconcile-status`, on the existing GitHub Actions
workflow, using each channel's existing cron secret.

Verified against production: read-only dry run found **0 drift on 124 eBay + 128
Etsy listings** (the negative result that proves it will not delist healthy
stock), then a real run completed in **1131ms / 781ms** and wrote its audit rows.

⛔ **Deliberately NOT awaiting the hook in the PayPal capture path.** The
payment is already captured before that line runs, so a hang there would turn a
successful payment into an error page. Neither marketplace client has a request
timeout and both retry with 1s/2s/4s backoff, against a ~26–30s gateway ceiling.
The sweep bounds the exposure from outside instead, with no buyer-facing risk.
Full reasoning: `CHANGELOG.md` 2026-08-21 (5); the standing decision is in
`TASKS.md`.

⚠️ **Static page count is now 456, not 454** — the two new API routes. That
number is a structural invariant in STRUCTURE.md; this is the new baseline.

Do not read a missing log row as a failed delist, or a present one as proof it
was timely; `sync_state` and `last_pushed_qty` are the operative state.

📱 **A real website sale still has not exercised this path** — the confirmation
ran through the admin route, not PayPal checkout.

### ✅ Inventory #82 is repaired ON PRODUCTION — the write-block list is now EMPTY

Done and verified 2026-08-21, owner-approved. The mug's live listing was an
external relist attached to **no** Inventory-API offer, so the daily push could
not reach it — it sat 17 days at **$928.69** when it should have been
**$1,068.35** (15% under), with a buyer holding it in their cart.

Repaired by end-and-republish: relist `800354878200` ended, offer
`204558136011` published as **`800547117368`** at $1,068.35 through the app's own
`runSyncStep`. `isEbayWriteBlocked` → false, planner reports **0 blocked**
(was 1), and the eBay-side price matches `last_pushed_price` exactly.

⛔ **The rule that came out of it:** never lift a write-block to fix an
unreachable listing — the push then writes to the orphaned offer, *succeeds*,
and the dashboard reads clean while the live price keeps drifting. DECISIONS,
*"A listing the Inventory API cannot reach must be republished, not unblocked"*.

⚠️ Shipping moved $15 → $59 on republish. Correct: that is the current tier for
its price band, and the old fee was a pre-tier leftover.

### ✅ Full eBay reconciliation: 84 of 87 healthy, 0 price drift

Every live listing was compared against eBay (one `getOffer` each). **84 exact
matches** — published offer, ACTIVE listing, eBay price equal to
`last_pushed_price`. Zero price drift, zero listing-id drift, zero API errors.
The other three were the mug (now fixed) and two sold items.

🟡 **Two sold products carry stale local state on BOTH channels** — verified not
purchasable on either, so no double-sale exposure, but **the auto-delist hook
logged nothing after either sale**. It has worked before. Worth understanding
before a future sale leaves something genuinely buyable. See `TASKS.md`.

### ✅ VERIFIED IN PRODUCTION — the price-push timeout fix

**Shipped in `main@e81f9f9`** alongside the auto-delist fix and the write-block
removal — one deploy carried all three. **No outstanding SQL.** Staging is stale
as of this session and must be rebuilt before the next batch.

✅ **Verified 2026-08-22 on the first unattended run.** eBay **success in 2s**
(`0 pushed, 85 unchanged, 0 blocked, 0 failed, 0 deferred`) where run #142 was
**38s and a 504**. Etsy **success in 14s** (`32 pushed, 0 deferred`) with its 32
item writes in **2.14s** against 20.9s for 41 items before — **per item 522ms →
67ms**. `0 deferred` on both channels, `0 blocked` on eBay, and **0 failed
workflow runs since #143**.

`ebay-price-push` failed on 2026-08-21 (run #142, 504 `Inactivity Timeout` after
32s) **having already pushed all 50 prices successfully** — the gateway hung up
a fraction of a second before the handler returned. Etsy carried the identical
defect and had been silently deferring **15–18 listings a day** since 2026-08-20
without ever going red.

Two causes, both fixed in `lib/{ebay,etsy}/{sync,store}.ts`:

1. **Bookkeeping was per-listing** — two awaited Supabase round-trips each.
   Measured: 100 round-trips at ~157ms = **15.7s of a 22.2s run**. The
   marketplace APIs were never the cost. Now batched.
2. **The budget could not bound the request** — it was measured from inside the
   push loop, so ~10s of setup fell outside it. Now an absolute `deadlineAt`
   stamped on entry, at 20s.

**Gate, from a deleted `.next`:** `tsc` clean · `lint` clean · **1033/1033
across 101 files** · build **454/454 pages**. The four new tests were
**mutation-tested** — reintroducing either bug fails them.

⛔ **A red scheduled job does not mean the work failed.** Read the
`scheduled_price_push` summary row in the sync log first. That row is what
proved the prices had landed.

🔴 **Still unexplained: ~5–7s of the ≥9.7s of setup.** Cold start, spot fetch
and the three Supabase reads only account for ~3s. Recorded rather than guessed
at; the fix does not depend on it.

✅ **Cold start is NOT the explanation, for these routes or the drip.** The
unauthenticated 401 path on production returns in **0.23–0.67s** across 5
attempts. This kills the unproven `sharp`/`next/og` cold-start theory carried
over from the 2026-08-20 `facebook-drip` investigation — **do not re-raise it.**

🟡 **`facebook-drip` (run #124) remains a WATCH, not a fix.** Still unexplained,
still one failure in 125 runs. **Do not do more surgery on it.**

### ✅ THE REST IS DEPLOYED AND VERIFIED.

Both 2026-08-19 — the checkout sign-in/guest gate and the review reconciliation — shipped
and were confirmed on production by fetching it. Staging mirrors the source.

### ✅ Google reviews reconciled — DEPLOYED 2026-08-19, `TESTIMONIALS` 13 → 16

Five reviews were missing (not the four the old note claimed — its arithmetic
never worked: 16 − 13 = 3). The earlier count came from a Maps feed that stopped
paginating after ten cards, so the tail was never seen. Five were added and
three stale entries reconciled away, landing on 16 — a 1:1 match with the live
profile.

⚠️ **The deploy looked like it "didn't land"; it had. Browser cache.** Before
re-deploying or re-syncing staging on that symptom, spend ten seconds proving it
from outside the browser — neither of those fixes a client-side cache:

```bash
curl -s "https://naplesestatejewelry.com/" | grep -c "Nolan Olivier"
```

⚠️ **Mayelin Pérez wrote in Spanish, and her entry inverts the verbatim pair** —
`quoteEs` is her original, `quote` is our translation. Google's card shows a
machine translation by default; the original sits behind *"See original
(Spanish)"*. Publishing the visible text would have attributed Google
Translate's words to a named customer.

✅ **The list is now RECONCILED against the profile — 16, matching 1:1.** Three
entries did not reconcile, and the owner explained why: **he accidentally
deleted his original Business Profile and rebuilt it.** Those reviews were real
and his, and did not survive. **Nolan Olivier** and **Onur** are removed;
**Yisel Perez** re-reviewed on the new profile, so her quote was replaced with
her current words rather than dropping her.

⛔ **Standing rule, now in the file header: every entry must still exist on the
live profile**, because each card renders a "Read on Google" link. Genuine but
unverifiable is, on a page that invites verification, the same problem as
invented. Reconcile the list against the profile — drop what has vanished,
refresh what has changed — rather than only appending.

⚠️ *Naples Jewelry Buyers* (the 5.0/33 Google profile) is **not the owner's** —
the name is coincidence. An earlier guess in this session said otherwise; it was
wrong.

### ✅ The checkout sign-in/guest gate — DEPLOYED 2026-08-19, owner-confirmed

**Owner report, from a phone:** proceeding to checkout signed out asked
"log in or continue as guest" **twice**, and the second prompt sat out of the
viewport so he had to scroll to it. Two separate defects, both confirmed:

1. **The double prompt was never mobile-only** — reproduced at **899px**. The
   cart drawer routed to `/checkout` without recording the buyer's answer, so
   checkout raised its own gate again. Desktop only *looked* clean because the
   suppressing sessionStorage key survives for the life of a tab.
2. **The second prompt was anchored to the wrong box.** It was
   `position: fixed; inset: 0` but rendered **inside** `.checkout-page`, which
   carries `data-customer-reveal="visible"` — whose transform/filter/will-change
   make it a containing block for fixed descendants. On a 375×812 phone the card
   landed at **top 1114px** inside a **2409px** overlay: below the fold,
   854px of scrolling away.

**Owner picked the four-option screen** (Log In / Create Account / Continue as
Guest / Cancel). The two-option one is **deleted**. New
`components/checkout/CheckoutGate.tsx` is now the single source for that screen
and for the choice; the drawer calls `rememberGuestCheckout()` before routing,
and checkout renders the same gate **outside `.checkout-page`** for buyers who
arrive without passing the drawer.

**Also in this batch:** the `<html>` **hydration warning is fixed** — it had
fired on every page in dev since the 2026-08-18 `--app-vh` work, because the
pre-first-paint script writes the token onto `document.documentElement.style`
while the element carried no `suppressHydrationWarning`. Correct resolution, not
a silencer: React already left the DOM alone, so the token always survived.

**Gate passed from a deleted `.next`:** `tsc` clean · `lint` clean ·
**1024/1024 across 100 files** · build **454/454 static pages** — re-run after
the root-layout change, since the prerender count is a structural invariant.
Browser-verified in both locales — measurements in `CHANGELOG.md` 2026-08-19 (4).

**Confirmed on production after the deploy**, by scanning all 15 JS chunks behind
`/checkout`: **0** `checkout-auth-overlay`, **0** `checkout-auth-card`, **0** of
the old two-option heading — against controls of **1** `checkout-page`, **1**
`How would you like to continue`, and **3** chunks carrying `--app-vh`. All four
of `/`, `/es`, `/checkout`, `/es/checkout` are 200.

⚠️ **Reusable trap worth carrying forward:** any `position: fixed` element placed
inside a `[data-customer-reveal]` subtree is anchored to that subtree, not the
viewport. It fails silently — the element renders, just in the wrong place.

⚠️ **A second trap, hit twice while verifying the above:** a grep that returns 0
proves nothing without a positive control in the same scan. The chunk files
saved with a **double** leading underscore so the glob matched nothing, and the
static `.css` files can never contain styled-jsx rules (those compile into the
JS). Both looked like clean passes.

**What else closed on 2026-08-19:**

| | |
| --- | --- |
| 🔴 **The in-app-browser viewport jump** | root cause found, fixed, owner-confirmed gone, diagnostic removed |
| **Google Business Profile hours** | `Mon–Sat 10–5` → **Sun+Mon closed, Tue–Sat 11:00 AM–3:00 PM**. Applied and live |
| **Google profile Description** | stopped claiming "private, mobile, and appointment-only"; now leads on the showroom. Applied and live |
| **Linda Cusumano's review** | published, minus its stray "Hi baby" line, by explicit owner decision. `TESTIMONIALS` 12 → 13 |
| **Hero text still drifting** | ✅ the first viewport fix stopped at the hero's frame; the offsets INSIDE it were still `svh`. Fixed, plus `.responsive-hero` (71.9px). Deployed and **owner-verified gone** |
| **Every remaining `svh` surface** | ✅ checkout shell (124px), `error`, `not-found`, both account washes, `.site-loading-screen`. Deployed and verified on production. **Nothing is left on `svh`** except transient-overlay max-heights and the token's own fallback, both guard-encoded |

**Verified on production, not assumed:** homepage 200, `<body class="min-h-[var(--app-vh)] flex flex-col">`,
`Linda Cusumano` present, **zero** `Hi baby`, and zero `vpdebug` across all 15 JS
bundles against a positive control of 8 `--app-vh` hits. The Google hours and
description were re-opened in the owner's own profile editor and are **applied,
not pending**.

**Gate at session end, from a deleted `.next`:** `tsc` clean · `lint` clean ·
**1024/1024 across 100 files** · build **454/454 static pages**.

✅ **The viewport work is finished and owner-verified.** Three rounds: the page
shell, then the hero's frame, then everything positioned inside it plus the last
six surfaces. Production carries the token on every one of them, and the guard
rejects a regression.

### 🔴 The one thing that matters most for the next session

**`svh` is not stable in an in-app browser, and that is now a governing rule.**
Measured on the live site inside Instagram: `vh`, `svh` and `dvh` all resolve to
the SAME value there and all three track the chrome (`innerHeight` 729 ↔ 853).
Instagram resizes the WKWebView natively, so WebKit sees a plain window resize
with no small-vs-large viewport to distinguish.

Anything customer-facing that is **positioned or sized to the viewport** must
read **`var(--app-vh)`**, never a viewport unit. ⚠️ It looks like a pointless
indirection around `100svh`, and "simplifying" it back is exactly how this
regresses. `lib/__tests__/viewport-units.test.ts` guards it. Full rationale:
DECISIONS, *"`svh` is NOT stable in an in-app browser"*.

⚠️ **`tsc` and `lint` both PASS on a broken styled-jsx template literal.** A
stray backtick in a comment inside a `<style jsx>` literal ends the string and
500s every route; the type-checker does not see it. The compile check for those
files is a **real build**. This bit twice on 2026-08-19.

⚠️ **That rule said "contributes to document height" for one day and it was too
narrow** — a second bug shipped because the hero's frame was converted but the
text positioned inside it was not, so the text moved alone against a stable
background (owner-reported 2026-08-19, fixed same day). Transient overlay
max-heights — modals, drawers, the boot splash — are the one deliberate
exception and stay on `svh`, because they *should* fit what is visible now.

### 🟡 Two undeployed defensive changes; one unexplained failure

`facebook-drip` failed once (run #124, 2026-08-19) with `curl (56)` after 25s —
Netlify's 26s ceiling. **123 of the 124 runs before it passed.**

✅ The 25s was startup or platform, not handler work: the queue was empty
(owner-confirmed), so the handler does three Supabase calls, and warm the
endpoint answers in **0.2s** — from the route itself, since `/api/*` is outside
the middleware matcher.

🔴 **What consumed the 25s is NOT established.** Two theories were formed and
both overstated: "published more than fit" (impossible — empty queue) and "the
`sharp` + `next/og` import graph makes cold starts expensive" (chain real,
causation unproven). A transient platform stall is not excluded. Detail and the
three failed measurement attempts: `CHANGELOG.md` 2026-08-20.

✅ **Deployed 2026-08-20:** a 20s wall-clock budget on both drip loops, and a
lazy `./images` import. Both correct on their own terms; **neither is a fix for
that failure** and the code comments say so. Gate: `tsc`/`lint` clean,
**1029/1029**, **454/454**.

✅ **Run #125 passed and proves the new code is live** — its `facebook-drip` log
returned `HTTP 200 {"published":0,"skipped":0,"deferred":0,...}`, and `deferred`
exists only in the new code. Step time **1s** against #124's 25s. It also
confirms the empty queue independently.

⚠️ Not proof the budget fixed anything: with zero rows the loop never iterates,
so 1s is the trivial handler on a healthy platform — which supports the
transient reading. The lazy `./images` import shipped later and has not yet had
a scheduled run. **Watch the next few; do not do more surgery on one failure in
125.**

### ◻ What is actually open

Nothing is blocking. In rough priority:

1. 🔴 **Google address verification** — owner going **2026-08-20**. The hours
   and description are already correct, so the profile is in good shape for it.
2. **Re-measure first paint on production** (snippet in `TASKS.md`). Baseline to
   beat: 533KB across 30 requests before FCP. Never done.
3. **Confirm the first real refund records itself** — the fix is proven locally
   against real PayPal refunds but its automatic path has never run in
   production.
4. ✅ **DONE 2026-08-19 — every Google review is on the site and the list is
   reconciled.** `TESTIMONIALS` is **13 → 16**, a 1:1 match with the live
   profile: five added, two removed (lost with the owner's deleted original
   profile), one refreshed.
5. **Search Console**: resubmit the sitemap and Request Indexing on the four
   pages whose titles changed. A nudge, not a repair.
6. 📱 **Phone-only checks** that have never been done on real hardware — listed
   in `TASKS.md`. The in-app-browser one is now moot; the rest are not.

### ⚠️ Three traps this session hit, worth not re-learning

- **A guard test that scans source must strip comments AND normalise newlines.**
  This repo mixes CRLF and LF; in JavaScript `
` is a line terminator, so
  `/(^|[^:])\/\/.*$/` silently fails to match on CRLF files and every `//`
  comment survives. A guard then reports its own rationale as a violation.
- **Tailwind's scanner reads comments.** `.min-h-screen{min-height:100vh}` is
  still emitted into the built CSS because the comments explaining the ban name
  the class. Its presence there is NOT evidence of use — check the served
  `<body class>`.
- **A hidden Browser pane freezes `requestAnimationFrame` AND suppresses
  `scroll` events** while still moving `scrollY` — measured: a 1200px
  programmatic scroll produced 0 scroll events and 0 frames, only `setTimeout`
  ran. Anything verified through that pane must not depend on either.

### ✅ DEPLOYED 2026-08-18 — THREE times, and the last one is what is live

The 2026-08-18 session shipped in three deploys, all confirmed on production and
all owner-confirmed. Read them in order or the middle one reads as a failure:

1. **The showroom-map / reviews / footer batch** — items (1)–(9) below.
2. **The `*-screen` → `svh` fix plus a temporary diagnostic overlay.** A real
   defect, and it did **not** fix the reported jump. That is not a wasted deploy:
   the overlay it carried is what produced the measurement that found the actual
   cause.
3. **The real fix, then its cleanup.** `svh` turned out not to be stable in an
   in-app browser at all; `--app-vh` replaced it, the owner confirmed **the jump
   is gone**, and the diagnostic was removed. Verified on production: 0
   occurrences of `vpdebug` / `nej-vpdebug` / `TURN OFF` across all 15 JS
   bundles, against a positive control of 8 `--app-vh` hits.

No SQL was outstanding at any point and none is now.

**The gate it passed, run from a deleted `.next`:** `npx tsc --noEmit` clean ·
`npm run lint` clean · **1016/1016 tests across 99 files** · `npm run build`
**454/454 static pages** (the prerender-count invariant holds).

**What is in it, newest first — full detail in `CHANGELOG.md` 2026-08-18 (1)–(9):**

| | Change |
| --- | --- |
| (9) | Map frame is **square**; footer address gains the copy button |
| (8) | **Copy-address button** on the homepage CTA, contact panel and About |
| (7) | Hero **Trade → Visit Us**, jumping to the CTA block; footer address stacks above hours |
| (6) | Footer address+hours move out of the brand column into a **centred band** |
| (5) | **Reviews 4 → 12** from the live Google profile; homepage band is a **scrolling marquee** |
| (4) | Homepage CTA **typographic ladder** (pulled back from bold after owner review) |
| (3) | Hours become a **day-by-day list** like Google Maps |
| (2) | Map **zoom buttons** + closer default; address stops splitting the landmark name |
| (1) | **"Visit us today"** copy, the **Google map**, and the About showroom section |

✅ **The CSP hazard cleared — checked on production, not assumed.** The risk was
that `frame-src`'s new `https://www.google.com https://maps.google.com` lived in
**two** files (`next-app/next.config.ts` and **root `netlify.toml`**, the latter
being what actually serves production) and that a copy missing the root file
would blank every map with only a console error. It travelled. The live header
reads:

```text
frame-src https://*.tradingview.com https://*.tradingview-widget.com
          https://*.paypal.com https://*.cloudflarestream.com
          https://*.videodelivery.net https://www.google.com https://maps.google.com
```

Re-run any time with:

```bash
curl -s -D - -o /dev/null https://naplesestatejewelry.com/ | grep -i "content-security-policy"
```

**Confirmed live on production the same day** — the homepage is 200 with the
correct title, and the batch's own markers are all serving: `Call or Visit Us
Today`, the `#visit-us` hero anchor, the `6240 Shirley` / `Sharon Lynch` address
block, the copy-address control, and the review marquee. **Both maps render** —
homepage and `/contact` each carry the lazy `maps.google.com/maps?q=26.222053,
-81.781429&z=17&output=embed` frame, pinned to the verified GEO pair.

👀 **Three things still have not been LOOKED at by a human**, each for a
*measured* reason recorded when they shipped, not an assumed one. All three are
now exercisable on the live site and are worth ten seconds each:

- **The smooth scroll** on the Visit Us button — a hidden Browser pane freezes
  `requestAnimationFrame` (no callback in 1500ms; a smooth scroll sat at scrollY
  0 for six seconds). The instant path was proven correct instead.
- **The clipboard** on the copy buttons — a hidden pane leaves
  `document.hasFocus()` false, which the browser blocks both copy paths on
  (`NotAllowedError`, and `execCommand` returned false). The graceful *failure*
  path was proven.
- **The scrolling review band** — measured moving at ~49px/s with an exact seam,
  but nobody has watched it loop.

✅ **Both of those owner actions are now CLOSED (2026-08-19).** The Google
Business Profile hours were corrected to **Tue–Sat 11:00 AM–3:00 PM, Sun + Mon
closed**, byte-identical to `HOURS`; its Description was also rewritten, since it
still claimed "private, mobile, and appointment-only" — the last place
contradicting the store-first rewrite. ✅ **Both Google edits cleared review and
are APPLIED**, re-checked in the owner's profile editor. Linda Cusumano's review is published
**without** its stray "Hi baby" line — an explicit, recorded owner override of
the verbatim rule (⛔ one exception, not a policy; see DECISIONS).
🔴 **Google address verification is next** — owner going 2026-08-20.

### ✅ DEPLOYED 2026-08-17 — the batch is LIVE

The long-pending batch (2026-08-09 through 2026-08-17) shipped.

🟢 **The showroom opened and the site has been rewritten for it (2026-08-17,
DEPLOYED 2026-08-18).** Address **6240 Shirley St, Ste 104, Naples, FL 34109**, inside
**Sharon Lynch Collections**, **Tue–Sat 11:00–15:00 or by appointment**. The
site had asserted "mobile, appointment-only, no physical storefront" in 61
strings across 15 files; all are rewritten in both locales to **store-first
with home visits by request**, and the address now appears on 8 surfaces.
Two strings were outright FALSE and are fixed: the schema claimed Mon–Sat
10:00–17:00, and the homepage strip said Mon–Sat. New single source of truth
`src/lib/business-location.ts` — never retype the address. `geo` is **26.222053,
-81.781429** (owner-supplied 2026-08-17, verified live); the previous downtown
pin measured 5.59 miles from the real door. The CAN-SPAM marketing address is
now handled in code (falls back to the showroom address, so it cannot send
empty). ❌ Owner has explicitly declined three NAP items — the eBay
item-location ZIP (anywhere in SWFL is fine), the Etsy shop location, and
`naplesjewelrybuyers.com`. **Do not re-raise them.** 🔴 The only external
item still open is the **Google Business Profile**. Detail in `CHANGELOG.md` 2026-08-17 (8), `DECISIONS.md`
*Business Model*, and `TASKS.md` *PHYSICAL LOCATION*.

🟢 **Product attribute colors (2026-08-17, deployed 2026-08-18):** the product page's
status/metal/karat/length row prints one color per fact (emerald / metal-true /
sapphire / amethyst) instead of one gold blob. ✅ **Owner-approved 2026-08-17,
including the amethyst — the palette is settled, do not re-open it.**
`CHANGELOG.md` 2026-08-17 (7).

🟢 **The site now invites people IN (2026-08-18, deployed 2026-08-18).** The showroom
rollout put the address on the site but never asked anyone to come. Fixed on
three surfaces: the homepage CTA is **"Call or Visit Us Today"** with a
walk-in sentence and a **small Google map**; the contact page's Visit Us panel
gained a **taller map** directly above *Get directions*; and the About page
gained a **"We Now Have a Naples Showroom"** section (text + directions, no map
by design). New shared `components/ShowroomMap.tsx` + `mapsEmbedUrl()` in
`business-location.ts` — keyless embed, pinned to the verified `GEO` pair, and
**always `loading="lazy"`** so a heavy third party stays off the critical path.
🔴 **CSP `frame-src` gained `www.google.com` + `maps.google.com` in BOTH
`next.config.ts` and root `netlify.toml`** — the embed 301s between those two
origins, and a CSP-blocked iframe blanks silently. `/privacy` gained a Google
Maps bullet. Full gate passed (`tsc`/`lint` clean, **1016/1016**, **454/454
pages**). ⚠️ Verified by DOM/network measurement only — the Browser pane was
hidden, so **nobody has looked at the rendered tiles**. Detail in
`CHANGELOG.md` 2026-08-18 (1) and `DECISIONS.md` *Business Model*.

**Then refined the same day (2026-08-18 (2)):** the map got its own **`+`/`–`
buttons** (top-right, z12–z20, default zoom **16 -> 17**) because a cross-origin
iframe cannot be scripted — each press *reloads* the frame at a new `z`, kept
sane by a 300ms debounce and by **remounting** the iframe rather than changing
its `src` (a live `src` change pushes history and would make Back rewind the
zoom). `ShowroomMap` is now a client component; **build still 454/454**. And the
footer's address stopped splitting the landmark — it read
"… inside Sharon / **Lynch Collections**" because the middot join offers no
break point. New `<ShowroomAddress>` puts the landmark on its own line with only
the **name** marked `nowrap`; `addressWithLandmark()` stays for prose and email.
Verified at **320px in Spanish**, the worst case for both. **And 2026-08-18 (3):** opening hours are now a
Google-Maps-style day-by-day list (`<ShowroomHours>`) instead of
"Tue–Sat 11am–3pm, or by appointment" — seven rows in the footer, contact and
About, a 2-row grouped form on the homepage CTA only. Closed days are shown,
dimmed, and **derived from `HOURS.days`** so display and schema move together;
"or by appointment" sits under the list because it qualifies every row. **And 2026-08-18 (4):** the homepage CTA gained a real
typographic ladder — the deck went full-strength colour (weight
deliberately NOT raised), street 600 with the landmark reset to 400, day 600 /
time 700 with **tabular figures**, closed rows at 0.55, and address+hours
grouped under a single top hairline. Emphasis is weight
and opacity only, never colour, because the two shared components render on four
surfaces with four inherited palettes. **And 2026-08-18 (5):** the homepage review band
is now a **continuous CSS-only marquee** (product pages keep the grid), and
`TESTIMONIALS` went **4 -> 12**, read from the live Google profile (16 reviews,
5.0) with every "More" expander opened. Quotes ship verbatim including posted
spelling/grammar. 🔴 **Two owner decisions are open** — Linda Cusumano's review
is held out because its text genuinely ends "Hi baby", and Google's profile
shows `Closed · Opens 10 AM`, which matches neither the site nor the schema
(Tue–Sat 11:00–15:00). See `TASKS.md`. **And 2026-08-18 (6):** the footer's address+hours moved out
of the brand column into a **centred band under all four columns** — the
seven-row list had made that column twice the height of the others. Column
heights are now 222/222/222/222, spread zero. **And 2026-08-18 (7):** that band now stacks
**address above hours** (side by side read as two unrelated columns), and the
hero's third button changed **Trade -> Visit Us**, jumping to the
"Call or Visit Us Today" block via `VISIT_ANCHOR_ID` + `scroll-margin-top`.
⚠️ `/trade-in` has lost its only prominent entry point. 🔴 The smooth-scroll
animation is unverified — the hidden Browser pane freezes rAF; the instant path
was proven correct instead. **And 2026-08-18 (8):** a 24px **copy-address
button** now sits beside the address on the homepage CTA, the contact panel and
the About showroom section (not the footer). It copies street+city only — no
landmark, no business name — because the paste target is a maps app. 🔴 The copy
itself is unverified: the hidden pane leaves `document.hasFocus()` false, which
the browser blocks both clipboard paths on; the graceful failure path WAS
proven. **And 2026-08-18 (9):** the map frame is now **square**
(`aspect-ratio: 1/1`, sized by `maxWidth`) — 448px on the homepage, 512px on
contact, 288px at a 320px viewport — because the old letterbox showed a corridor
of Shirley St with no context north or south of the door. The **footer address
gained the copy button** too, so all four address surfaces have it.

🟢 **Four owner-requested changes shipped in the same 2026-08-18 deploy:**
the octopus mark now shows at every viewport width (it was hidden below 768px);
the ES/EN chip moved out of the header into the mobile menu below `md` to pay
for the space; the route progress bar is now immediate on every navigation,
including shop filters and button-initiated navigations; and the photo swipe is
one shared gesture that triggers on a slight sideways move. Full gate passed
(`tsc`/`lint` clean, **1016/1016**, 454/454 pages). ✅ Staging was rebuilt after
this batch and is an exact mirror — **854 files / 19.59 MB**, 0-copy dry run. Detail in `CHANGELOG.md` 2026-08-17 (3)
through (6), and under *Storefront And Accounts* below.

**Confirmed on production, not assumed** — fetched from
`https://naplesestatejewelry.com` right after the deploy:

- Homepage: 200, title `Naples Estate Jewelry - Sell Jewelry, Gold & Silver in
  Naples, FL`, h1 `Naples Premier Gold, Sterling & Jewelry Buyers`, the eyebrow
  present, **exactly one `<h1>`** (the streaming-skeleton duplicate is gone in
  production, not just locally), `og:title` == `<title>`.
- Six pages spot-checked across both locales — `/es`, `/sell`, `/sell/naples`,
  `/services`, `/silver-services`, `/es/estate-jewelry`: all 200, all one `<h1>`,
  **all carrying `og:image`** (the blank-card fix is live), `og:locale` correct
  per locale, `og:title` == `<title>` on every one. Spanish serves Spanish.
- `/sitemap.xml`: **107 URLs**, **20 carrying `2026-08-17`**, zero left on
  `2026-07-11`, **zero `noindex` legal URLs leaked**.
- Brand assets all 200 — `favicon.ico` 11,486 B and `nav-logo.webp` 16,174 B,
  byte-identical to source.

**Staging** (`C:\Users\rcman\NEJ-repo-staging`, **843 files / ~19.3 MB**) was
re-synced after this doc update and re-verified as an exact mirror. It now
represents what is live, so the next batch starts from a clean baseline.

**No SQL is outstanding.** All three migrations this batch touched were applied
in Supabase and verified live. The 2026-08-15/16/17 work adds none.

**What went live in it:**

| | |
| --- | --- |
| Refund ledger rework | `paypal_refunds.amount` = this refund's own amount; order total SET from PayPal's cumulative |
| Checkout price-drift guard | `/api/checkout/quote` + `price_changed` 409 — a buyer can never be charged an unshown total |
| Cart drawer quoting | drawer and checkout now show the same live figure |
| First-paint fixes | 533KB was queue-jumping the 21KB stylesheet that gates the first pixel |
| Black header wordmark | owner request |
| **Whole-dollar item prices** (2026-08-15) | rounding moved onto the VALUE, so a card and its charge are one number; closes a live $5,533-vs-$5,533.47 gap |
| **Button font cascade fix** (2026-08-15) | a duplicated un-layered `font: inherit` was discarding every Tailwind font utility on every form control |
| **Touch tap feedback** (2026-08-15) | press states were gated by WIDTH, so phones had none; now `(hover: none)`, CSS-only so it cannot disturb the swipe gestures |
| **Route progress bar** (2026-08-15) | 2px gold bar at the header's base; renders only after 120ms and is removed the instant the route commits |
| **Nav closes on outside tap** (2026-08-16) | mobile menu + accordions dismiss on `pointerdown` outside the `<header>` and on Escape; previously the toggle was the only way out. Anchored to the header so the toggle cannot close-then-reopen |
| **Homepage hero + H2s** (2026-08-16) | eyebrow **"One Piece or an Entire Estate"** over h1 **"Naples Premier Gold, Sterling & Jewelry Buyers"**; homepage H2s gained the location (**"We Buy Gold in Naples"**, **"We Sell Estate Jewelry in Naples"**). Headings mentioning Naples went **0 → 3** per locale. ⚠️ The h1 is 46 chars, so the hero headline block was widened to `72rem` — **2 lines on desktop, 3 on phone/tablet** (`92vw` binds below ~1250px, so mobile is untouched; `.home-hero-bottom` stays `52rem` deliberately). ⚠️ Headline `line-height` is **1.15 and must not go below ~1.1** — at 0.95 the lines overlapped by 12.6px and the "p" of Naples collided with the "i" of Sterling. ⚠️ "Premier" not "Premiere". Says nothing about the service model, because a storefront is opening |
| **SEO audit + 4 fixes** (2026-08-16) | 8 ES pages served ENGLISH titles/descriptions — now localized; 6 `noindex` legal pages removed from the sitemap (113→107); the streaming skeleton's `<h1>` (the domain name) removed so `/`, `/es`, `/shop` have ONE h1; `/sell` 81→72 chars and `/services` given a real title |
| **`pageMetadata()` sitewide** (2026-08-16) | every public page now emits its OWN social card. Fixed **blank cards on `/sell` and every `/sell/[city]`** (hand-rolled `openGraph` with no `images`) and interior pages sharing as the homepage. `noindex` pages deliberately excluded |
| **Spanish social card** (2026-08-16) | `/es` served English `og:`/`twitter:` title AND description, plus an `og:url` pointing at the English homepage. Now localized, with `og:locale`. ⚠️ page-level `openGraph` REPLACES the layout's — restate `images` or the card goes blank |
| **New octopus mark** (2026-08-16) | owner's floating artwork replaces the old framed emblem in **both** places — header `nav-logo.webp` (157×120 transparent, 16KB, FULL artwork) and the favicon pair (square **crop**, so the creature fills 100% of a 16px tab rather than 77%). Icons keep transparency; header `width/height` corrected to 52/40 for the landscape ratio |
| **Favicon = octopus brand mark** (2026-08-16) | `icon.png` 96×96 + a multi-size `favicon.ico`, both cropped from the existing `nav-logo.webp`. Replaces the gold palm tree Google was showing |
| **Homepage title + WebSite entity** (2026-08-15) | title leads with the brand (Google strips a trailing one), trimmed to 65 chars; `WebSite` JSON-LD drives the site-name line; brand is "Naples Estate Jewelry", **no "Co"**. `/silver-services` title now carries "Sterling Silver". Other interior titles unchanged by design |

### Now open, in this order (post-deploy)

1. ✅ **The build published.** Owner-confirmed, and the live fetches above prove
   the new code is actually being served — not a `Canceled` build leaving the
   previous release up, which is how a past deploy failed.
2. 🔴 **Re-measure first paint on production.** The console snippet is in
   `TASKS.md`. Baseline to beat: **533KB across 30 requests before FCP.**
   Localhost reports `transferSize: 0` and cannot measure this — production is
   the only place it is real. Then check it **on a phone on cellular**, which is
   the condition the reported white screen actually lives in.
3. **Confirm the first real refund records itself** — order flips to
   `refunded`/`partially_refunded` and a ledger row appears carrying that
   refund's own amount and PayPal's real refund id.
4. **Watch for the price-change banner** the first time metal moves mid-checkout.
   Its payload contract and copy are test-pinned, but nobody has seen it render.
5. **Nudge the recrawl in Search Console** — resubmit the sitemap and Request
   Indexing on `/`, `/sell`, `/services`, `/silver-services` (the four whose
   titles changed). Optional, not required: nothing about this deploy can hurt
   search, since no URL, route, or robots directive changed. The sitemap needs
   no manual edit — it is generated by `sitemap.ts` at build time — and its
   `lastmod` was bumped to 2026-08-17 so the change is actually signalled.
   Expect titles to swap in over days-to-weeks and the favicon to lag longer.

### What this session produced

- **Discount codes** — admin tab + checkout field, percent or fixed-dollar, with
  optional minimum order, expiry and redemption cap. Live and verified in
  production.
- 🔴 **A PayPal refund bug** — every refund silently failed to record. Found by
  accident while testing discounts; verified fixed against one full and two
  partial live refunds.
- 🔴 **A checkout price-drift bug** — the buyer's screen could show a different
  total than the one charged. Reported from a sibling site; confirmed here by
  measurement ($6,462.72 → $6,393.39 on one bracelet within a day).
- **A first-paint investigation** — the reported "site appears to not exist" is
  load ORDER, not server speed. TTFB is a healthy ~0.19s.
- Two smaller items: the button-font fix and the black wordmark.

### Five things a future session should NOT re-derive

- ✅ **The "~205 buttons carry Tailwind font classes that do nothing" hazard is
  CLOSED (2026-08-15)** — and the fix was a *deletion*, not the re-layering the
  old note predicted. Tailwind's preflight already provided `font: inherit` in
  `@layer base`; `globals.css` carried an un-layered duplicate that outranked
  it. Measured blast radius was small: only the shop-card photo arrows, the
  drawer close, and the header Menu button moved. Do not re-add that
  declaration. See DECISIONS and CHANGELOG 2026-08-15.
- **Sandbox rows live permanently in the live `orders` table** (early July,
  before the 2026-07-09 go-live). Tell them apart by the host in
  `payment_response`, not by a 404 from PayPal.
- **`paypal_refunds.amount` means this refund's OWN amount** since 2026-08-13,
  and reconciling against a SUM of the ledger is valid again.
- **The homepage boot splash cannot fix slow first paint** — it is
  server-rendered, so the earliest it can appear is FCP, the very thing being
  waited for. It arrives *after* the white screen. Do not reach for it as a
  remedy.
- **Every surface showing a cart price must quote**, not read the stored label.
  A half-applied fix here manufactures a visible contradiction between two
  surfaces one click apart.

### ✅ Earlier in this batch: deployed and verified in production (2026-08-13)

The batch is live and was exercised end to end through an authenticated admin
session in the owner's own browser.

**One bug was caught in production and fixed without a redeploy:** the admin
Discount Codes page could READ but not WRITE —
`permission denied for table discount_codes`. The migration granted only
`SELECT` to `authenticated`, and Postgres checks GRANTS before RLS. Fixed by
`supabase/discount-codes-grant-fix-2026-08-13.sql` (already run). See DECISIONS,
*"An RLS policy without a table GRANT is a page that reads but cannot write"*.

Verified working live: create / edit / deactivate / delete, the percent↔dollar
type toggle, required-field validation, the codes table, the checkout chip and
discount line, and the checkout validation API. Button typography confirmed —
the font fix shipped correctly. **The pre-discount shipping-tier rule holds in
production**: a $5,518.10 order discounted to $4,414.48 still drew the $99.00
Registered Mail tier and still blocked Overnight. All test data removed.

**One thing remains unexercised in production:** the refund fix. Every refund
before this deploy failed to record; the corrected path has been proven locally
against real PayPal refunds but has not yet run automatically end to end.
**Confirm the first real refund records itself.**

### What this session produced

- **Discount codes** — new admin tab, checkout field, percent or fixed-dollar,
  optional minimum order / expiry / redemption cap. SQL applied, proven by a
  real purchase.
- 🔴 **A PayPal refund bug found and fixed** — the most consequential item here.
  Every refund silently failed to record. Verified against one full and two
  partial live refunds.
- **A button font bug** — Tailwind font utilities are inert on `<button>`
  sitewide; fixed in the discount components only.
- **A pre-deploy PayPal audit** — the four mysterious `refunded` orders are all
  pre-go-live test artifacts, two of them sandbox. No customer money involved.

### Three things a future session should NOT re-derive

- **~205 buttons across the codebase carry Tailwind font classes that do
  nothing.** Pre-existing, understood, deliberately not fixed sitewide.
- **Sandbox rows live permanently in the live `orders` table** (early July,
  before the 2026-07-09 go-live). Filter by the host in `payment_response`.
- **`paypal_refunds.amount` was reworked 2026-08-13** and now means *this
  refund's own amount*; `orders.refund_amount` is SET from PayPal's cumulative.
  Reconciling against a SUM of the ledger is valid again. ✅ **Both halves are
  now live** — the SQL was already applied, and the code shipped 2026-08-17.

### ✅ Discount-codes SQL applied and proven by a real purchase (2026-08-12)

`supabase/discount-codes-2026-08.sql` has been run in Supabase. A real $42.39
PayPal purchase with a 20% code passed **18 of 18 checks** — including the
atomic redemption inside `capture_paypal_order` and PayPal accepting the
discount breakdown, the two things that could not be verified any other way.
No manual SQL is outstanding again. Detail: CHANGELOG 2026-08-12.

✅ **Test data fully torn down 2026-08-12**, after the payment was refunded in
PayPal (full $42.39, zero fee). Verified clean: 0 test products, 0
`discount_codes`, 0 redemptions, 0 orders with a discount code, no orphaned
`paypal_refunds` row, and `DEEPFIELD_SYNC_DRY_RUN` restored to `false`.

🔴 **That refund exposed a real production bug, now FIXED (deployed 2026-08-17):
every PayPal refund silently failed to record.** The money moved correctly but
the order stayed `paid` with a null `refund_amount`, because a
`PAYMENT.CAPTURE.REFUNDED` resource is a REFUND, not a capture — so the refund
id was passed where the capture id belonged and `apply_paypal_refund` refused
the write. See CHANGELOG 2026-08-12 and DECISIONS.

✅ **Nothing needs repairing from it.** Audited 2026-08-13: **no refund-type
webhook has ever been received on a real order**, so no customer refund was
lost. The four orders sitting at `refunded` with a null `refund_amount` are all
pre-go-live test artifacts — two SANDBOX ($5,646.90 and $37.10, fictional money)
and two live $1.06 owner tests the database wrongly calls refunded. Owner is
deleting all four; see `TASKS.md`.

✅ **Refunds are verified both ways, both LIVE.** Full: end to end on a real
$42.39 capture. Partial: two real partial refunds ($0.50 then $0.56 on a $1.06
purchase, 2026-08-13) taking the order `paid` → `partially_refunded` →
`refunded`, plus 18 synthetic checks covering `PENDING`-ledger attachment,
idempotent replay and the over-refund clamp. **`total_refunded_amount` is
confirmed CUMULATIVE** — the assumption the incremental branch rests on. The
long-open "PayPal refund matrix" item is closed for refunds; capture races,
disputes and invoices remain untested.

⚠️ **Reconcile refunds against `orders.refund_amount`, never a SUM of
`paypal_refunds.amount`** — the ledger amount can drift on a repeat call for an
already-applied refund id. Unreachable from the real webhook path; see DECISIONS.

### ✅ That deploy happened — 2026-08-17

This section described the batch as finished and waiting. It shipped on
2026-08-17, together with everything added to it through 2026-08-16. See the top
of this file for the production verification. The staging figures once quoted
here (835 files, rebuilt 2026-08-13) are superseded by the current **843 files**.

**Nothing further is needed before deploying.** Copy the staging folder into the
repo folder, keeping that folder's `.git`, then push.

**What is in it:**

1. **eBay per-item exclusion** — the two Rolexes are held out of eBay by id
   (`EBAY_EXCLUDED_PRODUCT_IDS`). WARNING: **deploy before running any bulk eBay
   sync** — until it lands they sort FIRST in the enqueue order and would fail
   back to `error`.
2. **Bulk-enqueue ordering** — `orderEnqueueCandidates` (stale -> error ->
   published) so a repeated bulk run advances instead of redoing its first page.
3. **Marketplace flag split** — "Content stale" plus a separate price chip.
4. **In-app-browser stutter fix** — `svh` sitewide, guarded `resize` listeners.
5. **Announcement banner** — pinned inside the hero frame, now the
   free-evaluation promo, linked to `/free-evaluation`.
6. **Discount codes** (2026-08-11) — a new admin tab plus a checkout field.
   Percent or fixed-dollar, with optional minimum order, expiry, and a hard
   redemption cap. Its SQL is **already applied** in Supabase, and the feature is
   proven by a real purchase.
7. **PayPal refund fix** (2026-08-12) — 🔴 the highest-value item in this batch.
   Before it, **every refund silently failed to record**. Verified live on a
   full refund and two partial refunds.
8. **Button font fix** (2026-08-12) — Tailwind font utilities are inert on
   `<button>` in this app; the discount components now set font properties
   inline. Scoped to those components deliberately, not fixed sitewide.
9. **Refund ledger rework** (2026-08-13) — `paypal_refunds.amount` now has one
   meaning. **Its SQL is already applied**; the code is not.
10. **Checkout price-drift guard** (2026-08-13) — a live quote endpoint plus a
   `price_changed` rejection, so a buyer can never be charged a total their
   screen did not show. No SQL.

### How this folder ships

There is **no git workflow here**. Copy `C:\Users\rcman\NEJ-repo-staging`
wholesale into the repo folder (`OneDrive\Documents\GitHub\NaplesAntiquesLLC.com`),
keeping that folder's `.git`, then push. Rebuild staging after any edit — the
exact command is in `TASKS.md` under *Copying to the repo folder*.

WARNING: **never copy the project root directly** — it contains `.git` AND a
stray `next-app/.git`, and the latter would silently drop the whole app from
commits. **Check the deploy reaches `Published`**; one showed `Canceled` earlier
in this session (superseded, not lost, but do not assume).

### What changed structurally this session

- **GitHub Actions owns every cron now**, not Netlify. All five Netlify
  scheduled functions had NEVER executed — a platform fault, not our code.
  `.github/workflows/scheduled-jobs.yml` replaced them and is **confirmed firing
  on its own**. The `.mts` files remain only so the change is reversible.
- **The eBay shipping-tier campaign is COMPLETE** (85 of 86; #82 is
  write-blocked by design).

### Before writing code, read these DECISIONS entries

- *An absent record is a fault, not a clean slate* — why a never-run schedule
  must render red.
- *Content freshness and price-push health are two separate signals* — do not
  merge them; a successful price push cannot clear `out_of_date`.
- *A bounded bulk run must ORDER its queue, not just cap it*.
- *Watches are not listed on eBay* — do NOT implement the `Department`
  `TODO(ebay-verify)` in `mapping.ts`; it is answered.
- *Viewport height is `svh`, and `resize` is never listened to bare*.
- Hero/shop-card rules: *One solid background per slideshow*, *On touch, the hero
  snaps exactly one slideshow per gesture*, *Shop-card photos: swipe + windowed
  dots on touch*. Older entries describing the removed background sweep carry
  inline supersession notes — the newer entry is the rule.

### Verification at session end

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | clean |
| `npm run lint` | clean |
| `npm test` | **1016 passed / 1016**, 99 files |
| `npm run build` | compiled successfully, **454/454** static pages, no warnings |

Run **2026-08-17** from a deleted `.next` with the dev server stopped. Test
progression this session: 998 (as deployed) → 1004 (route bar: query-only
arming, `locationKey` normalisation) → **1016** (the shared photo-swipe
arbitration). Pages unchanged at 454 throughout — worth noting, because this
session introduced `useSearchParams` into the root layout, which deopts every
prerendered page if its `<Suspense>` boundary is ever removed. The page count is
the check that catches that.

⚠️ `npx tsc` resolves a stub in this repo — run the local binary:
`next-app\node_modules\.bin\tsc.cmd --noEmit -p next-app/tsconfig.json`.

Run from `next-app/`, with the dev server stopped and `.next` deleted first.

### Owner-owned, not blocking

eBay **#82** reattachment, the `/free-evaluation` hero photo, and the phone-only
checks (in-app-browser scroll, shop cards, hero flick) in `TASKS.md`.

## Marketplace Automation — current state

**GitHub Actions owns every scheduled job.** All five Netlify scheduled functions
had never once executed (a platform fault; the `.mts` files are kept only so the
change is reversible). `.github/workflows/scheduled-jobs.yml` replaced them and is
**confirmed firing on its own** — Etsy 11:54 UTC and eBay 12:27 UTC on
2026-08-11, ~40 min after their slots, which is normal GitHub best-effort
scheduling. Zero failures. Full history: CHANGELOG 2026-08-10 and 2026-08-11.

**The eBay shipping-tier campaign is COMPLETE.** 85 of 86 available listings
carry the correct tier, verified on the live listings across two bands ($35.00 at
$600–1,000; $99.00 "Signed" at $5,000–15,000). Zero listings sit in `error`.

Two items are deliberately not synced and are **not** open work:

- **#82** — write-blocked in code pending an owner-approved reattachment on eBay.
  It is the one remaining `out_of_date` row and can only be fixed on eBay.
- **#83 / #84 (the Rolexes)** — owner decided 2026-08-11 that watches are not
  listed on eBay. Held out per item by `EBAY_EXCLUDED_PRODUCT_IDS`. ⛔ Do NOT
  implement the `Department` `TODO(ebay-verify)` in `mapping.ts`; see DECISIONS,
  *"Watches are not listed on eBay"*.

⚠️ **`.env.local` is not authoritative.** It was out of sync with Netlify for the
eBay cron secret, which is exactly how that value broke. Netlify wins; check
rather than assume. A rotated cron secret must change in three places: Netlify
(plus a redeploy), the GitHub Actions secret, and `.env.local`.


## Deployment State

- 🟢 **The email/security/integration batch SHIPPED 2026-08-08.** Outbound email,
  the `?returnTo=` product-disclosure fix, the Deep Field integration, the
  eBay/Etsy price-push fixes, and the hero carousel work are all deployed. The
  `returnTo` fix was verified against production (28/28 anonymous probes 404).
- ✅ **The email surface is fully verified. `info@naplesestatejewelry.com`
  receives mail — owner-confirmed 2026-08-09**, closing the last outstanding
  check. That mailbox is the single point of failure for every inbound path
  (footer and account inquiries, order notifications, marketing From/Reply-To,
  bounce handling, both JSON-LD blocks), so it stays worth naming even though it
  is no longer an open task. The standing hazard for any FUTURE email change is
  unchanged: DMARC is at `p=quarantine`, so a DKIM or alignment fault delivers to
  **spam without erroring** — a green "sent" in Resend's log is never the check
  that matters, only an opened inbox is. Checkout is unaffected either way (send
  failures are caught and never throw) and missed receipts re-send from
  Admin → Orders.
- 🟡 **The batch grew substantially on 2026-08-09 and is now a real
  UX release** (still no security or delivery impact): the shop-card touch pass
  (mobile Add to Cart restored, cart icon sitewide, dot indicators + swipe,
  single-card-off-cover model), the hero touch snap + slowdown, the hero
  performance batch (double-fetch fix, q82, spinner), and **one solid
  background per slideshow** (the per-photo sweep is removed). Plus the
  earlier small items: Deep Field image budget 18 → 30 and test hardening.
  The one manual SQL for the batch (`add-slideshow-bg-colors.sql`) is ALREADY
  RUN and owner-verified, so deploying is copy-and-go. See CHANGELOG
  2026-08-09 and the smoke list in TASKS.
- **Production:** `https://naplesestatejewelry.com` is live on Netlify. The
  `.com` domain is primary; `naplesestatejewelry.co` and
  `naplesantiquesllc.com` redirect path-preservingly to it. The `.co/api/*`
  carve-out remains for registered external endpoints.

  **Email is fully `.com` as of 2026-08-08** — the earlier mailbox-vs-sender
  split is reversed. Verified 2026-08-09: **zero `@naplesestatejewelry.co`
  addresses remain in `next-app/src`** (18 `info@…com`, 8 `noreply@…com`).
  Contact addresses, Reply-To, schema.org `email`, and marketing campaign
  senders are all `.com`. Do not restore a `.co` address. Still true regardless:
  **never alter `.co` MX records as part of website work.**
- **External domain migration:** complete. GoDaddy DNS, Netlify primary/cert,
  environment URLs, Supabase Auth, PayPal/eBay/Etsy registrations, Search
  Console, sitemap, and Google Change of Address were completed and verified.
- **Local source-of-truth batch — FULL GATE PASSED 2026-08-09 (re-run at the
  end of the later session, covering the complete batch).** Dev server stopped
  and `.next` deleted first, so this is a clean from-scratch build, not
  incremental:
  - `npm test` → **846/846 across 87 files** (unchanged; the later session's
    changes are CSS and markup, and no suite covers them)
  - `npx tsc --noEmit` → clean
  - `npm run lint` → clean
  - `npm run build` → **exit 0**, compiled successfully in 10.9s,
    **449/449 static pages**; `BUILD_ID`, `server/`, `static/`,
    `prerender-manifest.json` all present, 56 prerendered `.html`,
    911 js files across the tree
  - **Compiled-output spot check** (1022 js/css/html files): removed markers
    `Hide date label on mobile` = **0** and `testimonial-card-link` = **0**;
    new markers all shipped — `testimonial-google-link` 5 files,
    `home-hero-actions` 4, `-webkit-line-clamp` 4, the `share.google` URL 4,
    `/trade-in` 80, `modern-card-date` still present in 2.
  - **Email invariant re-confirmed:** bare `@naplesestatejewelry.co` = **0**
    files and `aol.com` = **0**, against a control of `naplesestatejewelry`
    matching 138 files (`info@…com` 76, `noreply@…com` 19). ⚠️ Method note
    worth keeping: the first attempt reported 0 for *everything* because
    PowerShell 5.1's `Select-String` does not populate `.Matches` when
    `-SimpleMatch` and `-AllMatches` are combined. **Always run a positive
    control through the same scan** — a broken absence check looks exactly
    like a clean result.

  The earlier session-end run of this same gate is superseded by this one. Its
  figures were 449 pages / 846 tests / 58 prerendered `.html` / 961 js, and its
  spot check confirmed the hero sweep's removal (`shop-card-image-progress` = 0,
  the new dot classes present, `shopping_cart` × 23, `pan-y pinch-zoom` × 4,
  `quality:82` × 3). The small `.html` and js deltas between the two runs are
  ordinary build variation.
  - ⚠️ Node here is **v24**; Netlify pins **NODE_VERSION 20** and
    `package.json` declares no `engines`, so a green local build is strong but
    not identical to theirs. Watch the Netlify build log.
  The 2026-08-06 sign-off run additionally smoke-tested 38 route/locale
  combos under `next start` (all 200 bar the correct `/es/` 308); that smoke has
  not been re-run since, as the changes after it were test-and-docs only.
- **Deploy workflow:** this folder has no git workflow. The owner copies it to a
  separate repository folder and handles version control/deployment manually.

## Runtime And Data

- The only active application is the Next.js App Router app in `next-app/`.
  Root `netlify.toml` builds that directory and publishes `.next`.
- Supabase project `evzluixourmsefwdsieu` is the system of record for catalog,
  auth, customer state, orders, inquiries, admin data, marketplace state, and
  social state. Product rows store media references, never image/video bytes.
- New product images use Supabase Storage with WebP/downscale/cache defaults.
  Product-video bytes use Cloudflare Stream; marketplace video publishing is
  not enabled.
- EN/ES routing uses `next-intl`. Public routes, metadata, validation, and legal
  behavior are paired across locales.

## Storefront And Accounts

- The product purchase panel is its own query container: the scrap-value and
  live-spot tiles always sit side by side and compact their type/padding rather
  than stacking, and the buy actions are a flush grid (one row of four on a
  column ≥470px, otherwise Add to Cart full width above Save/Inquire/Call).
- Products whose first photo is shot on black render a dark page variant. The
  dark palette applies only to content on the dark page; any card that paints
  its own light background (related products, reviews) carries
  `product-light-surface` and restores the light text tokens. Both variants
  audit clean for WCAG AA text contrast in both locales.
- **The photo swipe is ONE gesture, shared by the product gallery and the shop
  cards (`src/lib/photo-swipe.ts`, 2026-08-17, deployed 2026-08-18).** It was duplicated,
  and the gallery's copy was never given the 2026-08-09 fix — it still used
  React `pointermove`, which by spec cannot cancel a scroll, so that surface was
  structurally unable to swipe. Arbitration is now asymmetric: horizontal locks
  at **4px** sideways within a **~58°** cone, vertical only at **12px**, and in
  between the gesture is **undecided** — never claimed, so the page still
  scrolls, but not yet discarded either. That undecided window is what rescues
  the arcing thumb whose first pixels read as downward. ⚠️ Keep the vertical
  trigger well above the horizontal one and the cone at ~1.6 or below; a
  greedier cone steals genuine page scrolls, and photos are most of the
  scrollable surface on both surfaces. See DECISIONS, *"An undecided swipe is
  not a scroll"*.
- The product gallery has no hover/touch magnifier (removed 2026-08-04);
  clicking the main photo opens the full-size lightbox, and the prev/next
  controls only navigate. Swiping the main photo changes it on touch devices at
  every size; below 768px that swipe is the only on-image control, since the
  edge bars are hidden there. From 768px up the bars return alongside it. Those
  bars are narrow full-height strips hugging
  each side of the photo — the bar is exactly the
  clickable area — each fading in as the cursor approaches that side and solid
  once it is over the bar, permanently visible on touch. Their translucent scrim
  reads on any backdrop (it darkens light content and lifts dark content), so it
  no longer depends on the frame's padding colour matching the photo, and they
  sit above every layer in the frame,
  with a flat scrim whose tone follows the frame's own backdrop. The middle
  15%–85% of the photo stays the lightbox's.
- `/shop` is the canonical catalog. Public visibility is Available and Sold;
  Draft, Pending Payment, and Archived remain private. Sold prices are masked
  unless a captured sale snapshot supplies the historical amount.
- Shop gallery cards (2026-08-09 batch, deployed 2026-08-17): the photo carries windowed
  DOT indicators (max 7, tapered edges when truncated; on the scrim pill +
  hover-revealed on pointer devices, permanent and floating with per-dot
  ring/halo contrast on touch), seated on the photo's bottom edge with the
  brand/link flag lifted above and the prev/next arrows bottom-aligned to the
  flag's baseline. On touch the arrows are hidden and SWIPE changes the photo
  (native non-passive touchmove, 5px slop, ~51° horizontal cone; vertical
  drags still scroll the page); a swiped card keeps its photo until a
  DIFFERENT card is swiped (`shop-card-photo-focus`), so at most one card is
  ever off its cover. Hover auto-cycling and the 1s mouse-leave reset are
  mouse-only. Every card shows the bottom Add to Cart button at all widths
  again (mobile also keeps the corner cart icon), and the cart icon is
  Lucide's ShoppingCart sitewide (header, drawer, checkout empty state, tiles);
  the admin's `shopping_bag` uses are Etsy marketplace icons and stay. The
  **"Ca. YYYY" date shows at every width** (the mobile hide was removed
  2026-08-09); "Your price" stays hidden at every width.
- Product cards, gallery/lightbox, shop filters/pagination, account/favorites,
  cart return state, live spot pricing, and checkout are active. Product
  detail pages end with three policy accordions (Shipping & Returns /
  Condition & Wear / Payment Options, linking to the full policy pages), a
  full-width Sustainably Sourced / Fully Insured / Local Pickup trust strip
  beneath both columns, and a
  compact band of the four curated Google reviews (single source:
  `src/lib/testimonials.ts`, shared with the homepage section; the grid is
  **2 columns minimum**, 4 from 1160px, the card compacts its padding and type
  on a narrow phone rather than dropping to one column, quotes clamp to 8 lines
  in CSS with the verbatim text intact in the DOM, and the whole card links out
  to the Google Business Profile), preceded by a
  "You Might Also Like" strip of four same-category available pieces ranked
  same-type-first, each card carrying the shop cards' purity/weight/length/width
  chips from the shared `lib/product-spec-chips.ts`.
  From md up the product page is a two-column layout that fills the space under
  the photo: column 1 is the gallery then notes + the policy accordions, and
  column 2 is the purchase panel, description, and Specifications (which
  include a chain/band Width in mm for necklaces and bracelets), so both
  columns end together (~947px at 1280-1920 for a typical piece, down from
  1337px). **At 2000px+ the page uses the `ultrawide-page-medium` tier (1600px),
  not wide (2200px), since 2026-08-14** — the gallery is square, so column width
  is also photo height, and the wide tier produced a 1120px-tall photo the owner
  reported as too big. The gallery is now capped at **736px** and is flat at
  every width from 2000px up. **Ultrawide also rearranges the band** (owner,
  2026-08-14): row 1 is gallery | purchase panel + description + specs, and row 2
  is the compacted trust strip | notes + policy accordions — so the accordions
  sit under the specs they describe and the trust strip sits under the photo
  instead of forming a full-width band below everything. That strip is now a
  CHILD of the layout grid; below 2000px it spans both columns from a third row
  and is visually unchanged. Below md everything collapses to the original
  single-column order. The trade-in
  service has a named page at `/trade-in` (Gold & Silver Trade-In Program),
  linked from the Sell menu, footer, each product page's trade-in line, and the
  homepage hero's **Trade** CTA (which pointed at `/contact` until 2026-08-09).
  Below 640px the hero's three CTAs are a two-column grid — always two up and
  one centred below, never three stacked rows — reverting to a single flex row
  of three from 641px.
  The homepage carries an announcement bar that never wraps — its type shrinks
  fluidly to hold one line. It is **not** part of the fixed header; since
  2026-08-11 it rides INSIDE the pinned hero frame (passed to `HomeHeroStack` as
  `banner`), so it stays put until the hero text releases and then travels away
  with it. The frame's height is unchanged, so the hero choreography and touch
  snap are unaffected. 🟡 **It now advertises the free-evaluation promotion
  ("Summer special · Schedule a free evaluation", owner reword 2026-08-14;
  "Oferta de verano · Programe una evaluación gratuita" in Spanish) and links to
  `/free-evaluation`** — time-limited copy that needs replacing when the promo
  ends; nothing expires it automatically. ⚠️ **This wording names a SEASON, so it
  reads wrong from roughly 22 September** — a real expiry date, not an open-ended
  one. Spanish also sits at only ~10% width headroom now (30.4px of 304px at
  320px), so lengthening it requires refitting the type clamp. The old 780px third-item reveal was
  removed with that change. It also carries
  a Meet the Owner story block, a Why Buy Estate Gold? education
  section, and four FAQ accordions linking to `/faq`, ordered hero →
  services → owner → education → FAQs → testimonials → call CTA. Checkout is a
  single-page two-column layout: one Shipping card on the left (delivery
  method → contact → address) and a sticky Order summary on the right holding
  items, totals, and the PayPal buttons, with a **Back to cart** link that
  reopens the cart drawer.
- **Touch controls confirm a tap immediately (2026-08-15, deployed 2026-08-17).** Press
  states live in an `@media (hover: none)` block in `globals.css` and are
  **CSS-only on purpose** — the shop cards and hero run their own touch gesture
  handlers, and JS press listeners risked disturbing them. ⚠️ Scope any future
  press state by POINTER, not width: the rules this replaced were behind
  `min-width: 641px`, which left every phone with no feedback. Product cards are
  deliberately excluded (they are swipeable; `:active` would fire mid-swipe).
  A 2px gold **route progress bar** (`components/layout/RouteProgressBar.tsx`)
  covers the wait after the tap. **Since 2026-08-17 (deployed 2026-08-18) it is
  IMMEDIATE and fires on every navigation** — the 120ms delay is gone. That
  delay is what made it look page- and viewport-dependent: a navigation faster
  than 120ms showed nothing, and prefetch coverage varies with how many links
  are on screen, so the same tap behaved differently on a phone and a desktop.
  It now also arms on **query-only** navigations (shop filter/sort/view/
  pagination) and on navigations started from a `<button>`, via the exported
  `startRouteProgress(href)`. It is still removed the instant the route commits,
  with no minimum display or fade tail — that half was re-offered to the owner
  and deliberately declined, so **a fast navigation flashes by design**. It sits
  at the **base of the header**, offset from the `--site-header-height` token and
  made conditional on `body:has([data-site-header])` so admin (which renders no
  site header) keeps a `top: 0` fallback rather than a bar floating mid-page.
  ⚠️ **Completion is keyed on path + query and therefore reads
  `useSearchParams`, so the `<Suspense>` wrapper in `[locale]/layout.tsx` is
  load-bearing** — without it all 454 prerendered pages deopt. ⚠️ The shop's
  centred spinner was removed as a duplicate (its screen-reader live region
  stays). See DECISIONS, *"The route bar is immediate, and that is the whole
  point"* and *"Tap feedback is CSS-only…"*, including the `popstate` trap.
- ✅ **In-app-browser viewport jump — ROOT CAUSE FOUND, FIXED AND DEPLOYED
  (2026-08-18, owner-confirmed).** Measured on the live site from inside Instagram's iOS browser,
  not inferred:

  | reading | value |
  | --- | --- |
  | `vh` / `svh` / `dvh` probes | **all three identical**, and all three moved |
  | `innerHeight` | **729 ↔ 853** — 124px of chrome |
  | homepage document height | **423px** swing |

  🔴 **`svh` is not stable in an in-app browser.** Instagram resizes the
  WKWebView natively rather than retracting browser chrome, so WebKit sees a
  plain window resize: there is no small-vs-large viewport to distinguish, the
  three unit families collapse into one number, and that number tracks the
  toolbar. The 2026-08-11 batch adopted `svh` *because* it is "stable across
  exactly this event" — true per spec, false here. That is why two rounds of
  fixes changed nothing.

  **The homepage hero is the amplifier and the arithmetic closes:** its runway is
  `(100svh - header) + 240svh` = **3.4 × the unit**, so 124px of chrome becomes
  3.4 × 124 = **421.6px** against **423px** measured. A page whose height moves
  under a scroll is the jump.

  **Fix:** `--app-vh`, written before first paint by an inline script in
  `[locale]/layout.tsx` and refreshed **only** through `onLayoutAffectingResize`
  (160px tolerance, above the 124px measured). `globals.css` keeps
  `--app-vh: 100svh` as the no-JS fallback. The hero runway/frame, `HomeHero`
  and the `<body>` shell read the token. Verified both ways: a 124px height
  change leaves the token, the document height (7820px) and the runway (2844px)
  unmoved — the `svh` rule would have taken the runway to 2423px — while a
  rotation updates them. See DECISIONS, *"`svh` is NOT stable in an in-app
  browser"*, which supersedes the premise of the older `svh` entry.

  ℹ️ Modal/panel max-heights stay on `svh` deliberately — they do not contribute
  to document height, so they cannot cause this.

  ℹ️ **The `*-screen` → `min-h-svh` change was a real defect and NOT the cause.**
  On the failing device `vh` and `svh` are the same moving number, so it could
  not have helped. Kept, because it is correct everywhere `svh` behaves per spec,
  and guarded by `lib/__tests__/viewport-units.test.ts`.

  ℹ️ **The hero touch snap is cleared** by this data: homepage `auto-scroll`
  maxed at 134px ≈ the 124px toolbar travel, i.e. the browser clamping scroll as
  the document resized — not the 1-second animated snap.

  ✅ **Deployed and owner-confirmed 2026-08-18: the jump is gone.** The
  temporary `?vpdebug=1` overlay and its DEBUG button have been removed; 0
  occurrences of `vpdebug` remain in the built JS.
- The fixed site header is fully opaque (`#f9f9f7`, no backdrop blur; the mobile
  menu panel likewise), and its height comes from one token,
  `--site-header-height` — 3.5rem on phones, 4.5rem from md up. The header is
  sized BY the token, so page offsets (`.site-header-offset`), sticky tops, and
  full-height panes derive from it and cannot drift. A source guard test rejects
  a reintroduced `pt-16` main, `top: 4rem`, or `calc(100svh - 4rem)`.
- **The octopus mark shows at EVERY width, and the ES/EN chip is md-and-up only
  (2026-08-17, deployed 2026-08-18).** The mark was `hidden md:block`, so phones and
  sub-768px tablets carried the wordmark alone; the language chip was a
  duplicate of a control the mobile menu already had, so it moved out of the
  header row below `md` to pay for the mark.
  ⚠️ **The brand row is genuinely full on a narrow phone**, and the brand link is
  `shrink` + `overflow-hidden` — so a mark that does not fit does not break
  visibly, it silently clips the tail off "Naples Estate Jewelry". Three numbers
  share one budget below `md` and must move together: the mark height
  (`clamp(1.75rem, 7vw, 2rem)`, bounded at 767px so it never fights `md:h-10`),
  the wordmark size (one fluid `clamp(8.75px, 2.9vw, 11px)`, replacing a pair
  of rules that STEPPED 10px → 11px at exactly 400px — the worst width in the
  band), and the brand gap (8px → 5px). Both mark heights are the header's own
  content budget (32px of the 56px mobile token, 40px of the 72px desktop one),
  so the token is unmoved. **Net effect: the mark was added and nothing else got
  smaller** — the `2.9vw` clamp is at or above the pre-mark wordmark size at
  every width.
  **Re-measure the 320–430px band in Spanish with the menu OPEN before changing
  any of the three** — that is the widest state (`Cerrar` is the longest toggle
  label) and English carries roughly twice the slack, so an English-only check
  will pass a layout that clips. Verified 0px clipping and 0 page overflow at
  320/350/400/430/639/640/767/768/1280, with 11.7–25.9px of slack across the
  phone band.
  ℹ️ Hiding the chip is safe for mobile-first indexing: hreflang lives in the
  HEAD via `pageMetadata()`, not in that link.
  ⚠️ `HEADER_STYLES` is a template literal — **never put a backtick in a comment
  inside it**; it ends the string and the error surfaces as a bogus
  "Expected a semicolon".
- The homepage hero is a scroll-pinned parallax stack (`HomeHeroStack`) of
  THREE slideshows handing over in overlapping crossings, everything traveling
  upward (the next slideshow rises from below); the headline/sign-up/CTA
  overlay stays pinned until the frame releases. Full choreography rules live
  in DECISIONS. Each slideshow shows **one solid admin-chosen background
  color** for its whole time on screen (2026-08-09, deployed 2026-08-17 — the per-photo
  sweep is removed; `add-slideshow-bg-colors.sql` already run and verified),
  and the overlay's light/dark text theme derives from the dominant pane's
  color by luminance. On TOUCH the hero SNAPS: one gesture advances exactly
  one slideshow however hard the fling (step measured from where the gesture
  began; B's snap point solved from the crossing constants), with a smooth
  ~1s scroll to the next slideshow (`SNAP_STEP_MS`) and free exit at both
  ends; wheel/desktop scrolling is untouched by the snap. **The runway is split
  by pointer type since 2026-08-14: 240svh on touch, 210svh on everything else**
  (owner asked for a slightly faster desktop scroll — ~12.5% less scrolling,
  measured 2280px → 1995px of travel at 1500×950). Pointer type is therefore
  geometry, not just the easing curve, so a pointer change re-measures.
  The scroll handler also bails on unchanged progress, so it no longer rewrites
  pane transforms while the visitor is anywhere below the hero. All three lineups are admin-curated (Slideshow 1/2/3 tabs;
  all migrations run; later lineups mirror A while empty), each with its own
  background color control; random draws FILL the editable lineup and saved
  lineups are always explicit manual lists. Lineups may include sold pieces
  (no price caption, product page shows Sold). B arms on first scroll intent
  or idle, C one idle beat later, so initial load carries one carousel.
- The local batch fixes thumbnail-rail clipping/wrap stutter, normalizes all
  seven password fields through one shared eye-toggle component, and expands
  large application canvases at ultra-wide breakpoints while preserving narrow
  prose/dialog surfaces.
- Admin Products fills surplus width at 2100px+, expanding Brand first and then
  distributing remaining space across flexible columns.

## Checkout, Orders, And Compliance

- PayPal Orders API v2 owns payment. Totals, product availability, U.S. address,
  shipping method/fee, and tax are recomputed server-side. There is no inventory
  hold; the first successful capture wins one-of-one inventory.
- **Item prices are whole dollars (2026-08-15, deployed 2026-08-17).** Every offered
  price — spot-computed or manual — is rounded in `getProductPriceValue()`, the
  single funnel feeding checkout, PayPal, eBay, Etsy, the social card, Deep
  Field, and sold-price capture. The rounding is on the VALUE, not in a
  formatter: before this, a card advertised $5,533 while checkout collected
  $5,533.47. `formatUsdPrice` is now the only price formatter. **Tax and order
  totals still carry cents** — 6% of a whole dollar is not a whole dollar — as
  do melt/scrap, the live spot ticker, and any already-captured `sold_price`.
  ⚠️ A price under $0.50 rounds to $0 and is refused everywhere, deliberately.
  See DECISIONS, *"Item prices are whole dollars"*.
- **The buyer is never charged a total they were not shown (2026-08-13,
  deployed 2026-08-17).** 64% of the catalog is spot-linked, so a cart's stored price
  label drifts from the chargeable price as metal moves — measured at $69.33 on
  one bracelet within a single day. Two halves: `POST /api/checkout/quote`
  (read-only, keeps the summary showing live figures) and a `price_changed`
  guard in `paypal/create-order` that returns **409 before creating anything**
  when the displayed total and the authoritative total disagree by a cent or
  more. The server always charges its own price; the client's `quotedTotal`
  only decides whether to stop and ask. See DECISIONS, *"Never charge a total
  the buyer was not shown"*.
  - **Both cart surfaces quote** — the checkout summary and the cart drawer.
    The drawer was missed in the first pass, which briefly made the two
    contradict each other one click apart; it now quotes on open. Any NEW
    surface that shows a cart price must quote rather than read the stored
    label, or it will reintroduce that contradiction.
  - ✅ The guard's rejection paths are **verified live in production**; the
    matching-quote path was deliberately not run there (it creates an order).
- **Discount codes (2026-08-11, deployed; its SQL is applied).** Admin →
  **Discount Codes** creates a code that is either a percentage or a fixed
  dollar amount off, each optionally carrying a minimum order subtotal, an
  expiry, and a total-redemption cap. Shoppers enter it at checkout.
  - The discount comes off **merchandise only**. Shipping tier and the $5,000
    Express cutoff key off the **pre-discount** subtotal; Florida tax is charged
    on the **discounted** merchandise plus shipping. A fixed discount is clamped
    to the subtotal, so merchandise can reach $0 but never negative.
  - **The cap is the real reuse control**, enforced by a conditional UPDATE
    inside `capture_paypal_order`'s existing row-locked transaction. "Once per
    email" also exists but is a **speed bump only** — guest checkout means a
    second email defeats it, and that is a deliberate accepted limit, not a bug.
    See DECISIONS, *"the cap is the control"*.
  - The checkout validation route is a **preview**; the charged discount is
    recomputed server-side in `buildOrderDraft` from the code string alone.
- Shipping is U.S.-only. Local Pickup is free. Insured shipping uses value-based
  tiers; $5,000+ Standard uses USPS Registered Mail, and Express is unavailable
  above that coverage threshold.
- Current tax policy is 6% on merchandise plus charged shipping for Florida
  destinations and no collected tax outside Florida. County surtax and any
  additional nexus rules remain blocked on accountant/legal review.
- Orders support invoices, receipts, fulfillment email/history, refunds,
  recycle-bin restore/permanent delete, and sold-price locking. The controlled
  live PayPal recovery/refund/race matrix remains open.
- **All outbound mail sends from `@naplesestatejewelry.com`** (Resend's only
  verified domain since 2026-08-05). Customer receipts and fulfillment updates
  carry `Reply-To: info@naplesestatejewelry.com`; marketing keeps
  `Reply-To: chris@naplesestatejewelry.co`, a live mailbox. Never "fix" a sender
  back to `.co` — it will not send at all. See DECISIONS.md for the
  mailbox-vs-sender split.
- The checkout form's fields are properly labelled (`id`/`htmlFor`) and carry
  full `autocomplete`; keep both when editing `CheckoutClient.tsx`, since the
  visible `.form-label` markup does not associate on its own.
- Privacy, Terms, Returns/Refunds, Shipping, Accessibility, and cookie controls
  are present. Auction and vendor pages are retired and redirect to current
  destinations. Counsel review remains recommended.

## Marketplace Integrations

- **The product table carries TWO chips per marketplace (2026-08-11, deployed 2026-08-17):**
  the state chip, relabelled **"Content stale"** (was "Out of date"), and a
  separate **price chip** ("Price failed" / "Price stalled") that appears only
  when `error_count > 0`. They measure different things and must not be
  conflated — a successful price push cannot clear content drift, because the
  push never writes `content_hash`. See DECISIONS, *"Content freshness and
  price-push health are two separate signals"*. The price chip is invisible today
  because no listing has a failure, which is correct.
- Etsy and eBay are independent, review-first one-way sales channels. Both have
  connection/settings, previews, per-item and bulk sync, status reconciliation,
  delist/relist behavior, price freshness, shipping policy/profile selection,
  and bounded observable daily price-push infrastructure.
- Seven insured-shipping tiers are provisioned on **both** marketplaces. One
  controlled listing update per marketplace still needs owner verification.
- **Daily price pushes: schedules were always correct but had never run** (zero
  `scheduled_price_push` rows ever, in a log that records even skips) — and as of
  2026-08-10 they **still** never have, because Netlify is not invoking any
  scheduled function on this site. See the red section at the top. eBay's
  `price_push_enabled` was also `false`; the owner enabled it 2026-08-08. Three
  code defects fixed the same day — sold products were permanent eBay
  price-push candidates and produced ~33 guaranteed HTTP 400s per run
  (pool 124 → 88), `error_count` never incremented so nothing could back off
  (33 failures became 139 error rows in one run), and `err.detail` was
  discarded so every failure logged an unusable generic message. Etsy carried
  the same defects but is clean in practice because its auto-delist moves sold
  listings outside the selection; fixed there too. ✅ **Deployed 2026-08-17** —
  production runs the fixed code, so the 7:45 a.m. EDT eBay cron should stop
  repeating those failures. Worth confirming on its next run.
- ✅ **A disclosure bug, fixed and now live (was: fixed but undeployed):**
  any hidden product (archived / draft / pending_payment) was readable on
  production by appending `?returnTo=/admin` to its URL, with no session. The
  gate used a back-link validator as an authorization check. Found by the Deep
  Field team in a port of this code. It was the highest-priority item in the
  queue and is no longer outstanding — see TASKS and the DECISIONS rule *"A
  query parameter is never an authorization signal"*.
- **Deep Field Gallery is LIVE.** One-way outbound product push to a separate
  site, server-side only, sharing nothing but a bearer token — no Supabase
  credential crosses either way and NEJ never touches their database. The
  128-product / 974-image import into **production** is complete and reconciled
  exactly, the Netlify vars are set, and the hook is proven end to end (a save
  logs `[deepfield] synced 1 product(s)`). All environments write for real,
  including local dev, deliberately — so there is no sandbox unless
  `DEEPFIELD_SYNC_DRY_RUN=true` is set locally. The archived-product push and
  `image_count` went live 2026-08-17. Their hourly reconciliation cron — on
  *their* side, not ours — is built but not yet
  running, so hard deletes and dropped pushes currently depend on a manual poll.
  The hooks fire from admin save/status-change and both checkout sold-flip
  paths. See `features/deepfield-sync.md`.
- All scheduled-function badges were production-confirmed — **but the badge only
  proves registration, not execution.** As of 2026-08-10 none of them has ever
  actually run; see the red section at the top of this file. Do not read a
  Scheduled badge or a "Next execution" time as evidence that a cron works.
- eBay inventory #82 remains write-blocked pending deliberate reattachment to
  its external relist — now enforced in code by a pinned id
  (`EBAY_WRITE_BLOCKED_PRODUCT_IDS`) rather than inferred from a `last_error`
  string that any later write could clear. ✅ **The sold-hidden freshness bug is
  CLOSED — the repair ran 2026-08-11**, moving 36 mis-flagged rows
  `out_of_date` → `hidden_oos` with no eBay writes; 2 remain by design (no
  `last_pushed_qty = 0` marker). Remaining controlled marketplace checks are
  tracked in `TASKS.md`.
- **eBay listings are flagged `out_of_date` because the new tier fulfillment
  policies are part of the content hash.** The count read 123, which was wrong:
  the freshness scan was also hashing `hidden_oos` rows, so 36 sold-and-hidden
  listings were mis-flagged. That is fixed and self-repairing on the next scan;
  the true figure is **87 available listings, 86 writable (#82 is blocked) ≈ 4
  capped runs**. The daily price push cannot clear the flag (price/quantity
  only), so applying the new shipping requires deliberate batched syncs. Every
  bulk enqueue is now bounded to 25 items and drops write-blocked and
  non-available products first. No live eBay write has been made — this is an
  owner-run campaign from the deployed admin, starting with one drawer-level
  sync verified on eBay. See `features/ebay-sync.md`.

## Instagram And Facebook

- Both channels use one guided owner flow: curate caption/photos/card → **Save
  & prepare** → review → schedule or publish. Downstream actions stay hidden
  until the prepared review is current. The generated card is always slide 1.
- Captions share the reviewed wording while retaining channel-specific link and
  hashtag blocks. Instagram uses `Store link in bio` plus an `Item:` short link
  and a larger hashtag set; Facebook uses a clickable `Shop:` URL and three
  hashtags. Tiffany references normalize to `Tiffany & Co.` and
  `#tiffanyandco`; em/en dashes receive one space on both sides.
- AI openers are manual and steerable. Skipping generation keeps deterministic
  copy. Generated/editable text must be conversational, use “this” naturally,
  never say “our,” and must be saved into a new prepared review before publish.
- Photo/card curation previews the exact contain-to-square prepared framing,
  sampled canvas, and source crop. Prepared slides have a full-size keyboard
  viewer with arrows. Caption, wording, photos, or both can be synchronized
  between channels without publishing.
- Published status reconciles conservatively. Confirmed remote deletion clears
  published state; ambiguous token/permission/network failures do not. Facebook
  publish recovery is receipt/checkpoint-safe and avoids duplicate posts.
- Facebook uses a validated Page token for **Naples Estate Jewelry**; candidate
  tokens must pass app/Page/read-access checks and have at least 30 days of
  finite life. The locally connected token reported data access through
  2026-10-31 at last verification. Instagram uses its refreshable Business token.
- `/admin/social-queues` shows independent Instagram/Facebook queues, readiness,
  exact scheduled and approval times, worker health, and actions to edit,
  publish now, reschedule, or remove without discarding prepared copy.
- Allowed Eastern posting times are **noon, 2 PM, 4 PM, 6 PM, 8 PM, 10 PM, and
  midnight**. UI, API validation, defaults, dashboard copy, and both Netlify
  workers share that allowlist. Due-row queries prevent early publishing across
  EDT/EST coverage hours.
- The queues have no owner-configured or application-enforced daily post cap.
  Each worker invocation processes at most 25 due rows as a runtime safety
  bound and later invocations continue any remainder. Instagram can still defer
  a post when Meta reports its provider-enforced rolling publishing quota.
- Queue **Post now** runs in a route-persistent lower-right background widget.
  Each channel also supports selecting any ready queued rows and posting the
  selection now with one confirmation. Bulk posts run sequentially in visible
  queue order. Only one social publish or batch runs per tab; success auto-
  closes, while a failed batch stops and can resume at its failed item without
  reposting completed entries.
- Social Queues also exposes **Latest Posts**, a modal backed by the 12 newest
  locally published receipts per channel. It supports live-post links, manager
  links, conservative status refresh, public owner-written comments, permanent
  Facebook removal with confirmation, and Instagram's honest manual-removal
  handoff. The Instagram and Facebook headers independently collapse their full
  sections so long histories can be managed one channel at a time. No comment
  text is persisted locally; only an audit outcome is logged.
- Signed-in 2026-08-03 QA observed item 39 queued on both channels at 6 PM EDT.
  The seven-choice Instagram picker was opened and cancelled; no reservation,
  queue state, or public post changed. At 600px and 900px, all four row-action
  labels stayed inside their responsive two-column button grid.

## Security And Operations

- Secrets stay in gitignored local environment files, Netlify environment
  contexts, or encrypted provider rows. Only public Supabase values reach the
  browser. Project docs record locations and variable names, never values.
- Public mutation routes use validation plus edge/distributed rate limiting;
  scanner probes are blocked. Security headers are defense in depth.
- Netlify environment values are the operating configuration; local
  `.env.local` is for development only. ⚠️ "`.env.local` is stale" is a
  tie-breaker rule, **not a blanket fact** — on 2026-08-11 the owner confirmed
  its four `*_CRON_SECRET` values matched Netlify's production values exactly.
  Check before assuming a local value is wrong.
- Generated build output, caches, logs, temp files, and dependencies remain
  ignored. No scratch artifact was left by the 2026-08-03 session.
- Project memory has one current source per feature. The retired Etsy/eBay plan
  folders, kickoff notes, legacy-removal report, and obsolete carousel handoff
  were removed after their live guidance was consolidated into feature docs.

## Immediate Priorities

1. ✅ **The in-app-browser viewport jump is FIXED and owner-confirmed
   (2026-08-18).** Root cause was that **`svh` is not stable in an in-app
   browser** — `vh`/`svh`/`dvh` all resolve to one moving number in Instagram's
   iOS webview. Replaced by the `--app-vh` token. The temporary diagnostic has
   been removed. See `TASKS.md` and DECISIONS.
2. **Deploy the viewport-jump batch.** ✅ Staging is CURRENT — rebuilt after this
   session, **854 files / 19.59 MB**, 0 Extras / 0 FAILED, follow-up dry run
   0-copy. Then run the rest of the focused production smoke list in `TASKS.md`,
   plus the three never-looked-at items (Visit Us smooth scroll, copy-address
   clipboard, review-marquee loop).
3. Complete accountant review before changing Florida surtax or other-state tax.
4. Run the controlled PayPal recovery/refund/concurrency matrix.
5. ✅ Marketplace price-push and shipping-tier work is **DONE** (2026-08-11).
   What remains is owner-side only: eBay **#82** reattachment on eBay itself.
6. Finish the owner/content/credential-record items in `TASKS.md`.
7. ✅ Deep Field env vars + production import are DONE (2026-08-08). Remaining
   Deep Field items are the budget-pin test and the 30→50 retune in `TASKS.md`.
