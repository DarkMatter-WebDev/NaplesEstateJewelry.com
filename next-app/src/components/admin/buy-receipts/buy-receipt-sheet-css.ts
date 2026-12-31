// Styles for the buy-receipt paper and its print host.
//
// Everything is scoped under `.buy-receipt-sheet` on purpose: the form shows
// the paper INSIDE the normal admin page, so nothing here may touch `body`,
// `header` or any other page element (the order print page styles those
// globally, which is fine there because that page is only the printout).
//
// Two levels of type, owner ruling 2026-09-30: section titles ("Seller",
// "Items purchased") are larger and near-black with a gold rule; field labels
// stay small, uppercase and muted so the title clearly outranks them.
//
// Field labels sit UNDER their line (owner, 2026-10-01: the way a paper form
// reads, and how the signature lines already worked). Table column headings
// stay on top — they head a column, they do not label one blank.
//
// The form's Seller section (`.brs-seller`, mockup 2, 2026-12-04) holds more
// boxes than the paper prints: the name in three parts, the full ID number and
// the sheriff's FinderPawn details. Its Email box is five columns, so the two
// small boxes "Email copy" and "Mailing list" fit on the Email label's line.
// The printed paper keeps Name 5 / Phone 3 / Email 4.

export const BUY_RECEIPT_SHEET_CSS = `
.buy-receipt-sheet {
  position: relative;
  box-sizing: border-box;
  width: min(8.5in, 100%);
  min-height: 11in;
  margin: 0 auto;
  padding: 0.5in;
  background: #ffffff;
  color: #1a1c1c;
  border: 1px solid #d5c697;
  box-shadow: 0 10px 34px rgba(60, 48, 0, 0.12);
  font-family: var(--font-body, Arial), Arial, Helvetica, sans-serif;
  font-size: 13px;
  line-height: 1.4;
  overflow: hidden;
}
.buy-receipt-sheet *, .buy-receipt-sheet *::before, .buy-receipt-sheet *::after { box-sizing: border-box; }

.buy-receipt-sheet .brs-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding-bottom: 10px;
  border-bottom: 2px solid #735c00;
}
.buy-receipt-sheet .brs-brand { display: flex; align-items: center; gap: 12px; min-width: 0; }
.buy-receipt-sheet .brs-logo { height: 46px; width: auto; flex: none; }
.buy-receipt-sheet .brs-name {
  font-family: var(--font-headline, Georgia), Georgia, 'Times New Roman', serif;
  font-size: 21px;
  line-height: 1.1;
  color: #735c00;
}
.buy-receipt-sheet .brs-contact { margin-top: 3px; font-size: 12px; color: #746b5b; }
.buy-receipt-sheet .brs-meta { text-align: right; font-size: 12px; white-space: nowrap; }
.buy-receipt-sheet .brs-doc {
  font-family: var(--font-headline, Georgia), Georgia, 'Times New Roman', serif;
  font-size: 16px;
  color: #735c00;
  margin-bottom: 4px;
}
.buy-receipt-sheet .brs-date-pick input.sheet-input { display: inline-block; width: auto; }
.buy-receipt-sheet .brs-link { margin-left: 8px; padding: 0; border: 0; background: none; font: inherit; font-weight: 600; color: #735c00; text-decoration: underline; text-underline-offset: 2px; cursor: pointer; }
.buy-receipt-sheet .brs-muted { color: #746b5b; }
.buy-receipt-sheet .brs-copy-tag { margin-top: 3px; font-size: 10.5px; letter-spacing: 0.08em; text-transform: uppercase; color: #746b5b; }

.buy-receipt-sheet .sheet-section-title {
  margin: 12px 0 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid #735c00;
  font-family: var(--font-headline, Georgia), Georgia, 'Times New Roman', serif;
  font-size: 15px;
  font-weight: 600;
  color: #1a1c1c;
}
.buy-receipt-sheet .brs-label {
  display: block;
  margin: 2px 0 0;
  font-size: 10.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #746b5b;
}

.buy-receipt-sheet .brs-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 8px 12px; }
.buy-receipt-sheet .brs-c1 { grid-column: span 1; }
.buy-receipt-sheet .brs-c2 { grid-column: span 2; }
.buy-receipt-sheet .brs-c3 { grid-column: span 3; }
.buy-receipt-sheet .brs-c4 { grid-column: span 4; }
.buy-receipt-sheet .brs-c5 { grid-column: span 5; }
.buy-receipt-sheet .brs-c6 { grid-column: span 6; }
.buy-receipt-sheet .brs-c8 { grid-column: span 8; }
.buy-receipt-sheet .brs-c12 { grid-column: span 12; }

.buy-receipt-sheet .sheet-input {
  display: block;
  width: 100%;
  height: 30px;
  padding: 0 6px;
  border: 0;
  border-bottom: 1px solid #d5c697;
  border-radius: 0;
  background: #fbf9f2;
  color: #1a1c1c;
  font: inherit;
  font-size: 13px;
  line-height: 30px;
  outline: none;
}
.buy-receipt-sheet select.sheet-input { padding: 0 2px; }
.buy-receipt-sheet textarea.sheet-input {
  height: 30px;
  min-height: 30px;
  padding: 5px 6px;
  line-height: 20px;
  resize: none;
  overflow: hidden;
}
.buy-receipt-sheet .sheet-input:focus { border-bottom-color: #735c00; background: #fffdf3; box-shadow: 0 1px 0 #735c00; }
.buy-receipt-sheet .sheet-input::placeholder { color: #a79e8b; }
.buy-receipt-sheet .brs-right { text-align: right; }
/* A saved receipt opened from the Log (2026-12-20): the form, locked. The fieldset adds nothing to the
   layout, and a disabled box keeps the colours of a filled one (Safari needs -webkit-text-fill-color). */
.buy-receipt-sheet .brs-view-set { border: 0; margin: 0; padding: 0; min-width: 0; }
.buy-receipt-sheet .brs-view-set .sheet-input:disabled { opacity: 1; color: #1a1c1c; -webkit-text-fill-color: #1a1c1c; cursor: default; }
.buy-receipt-sheet .brs-view-set select.sheet-input:disabled { appearance: none; -webkit-appearance: none; padding: 0 6px; }
.buy-receipt-sheet .brs-view-set input.sheet-input[type="date"]:disabled::-webkit-calendar-picker-indicator { display: none; }
/* The Email label and the two short boxes, "Email copy" and "Mailing list", share one line under the field. */
.buy-receipt-sheet .brs-label-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.buy-receipt-sheet .brs-email-copy { display: flex; flex: none; align-items: center; gap: 5px; margin-top: 2px; font-size: 11.5px; line-height: 1.3; white-space: nowrap; color: #746b5b; cursor: pointer; }
.buy-receipt-sheet .brs-email-copy input { width: 14px; height: 14px; margin: 0; accent-color: #735c00; }
.buy-receipt-sheet .brs-email-copy:has(input:disabled) { opacity: 0.55; cursor: default; }
/* That line holds the label and both boxes in full words down to about 264px. Narrower (a tablet
   held upright), the word "(optional)" leaves the label in place — nothing stacks, nothing moves.
   Measured against the Email box itself, not the window: the same paper is also shown, wider, in
   the seller's view. (A browser without container queries keeps the word.) */
.buy-receipt-sheet .brs-cell-email { container-type: inline-size; }
@container (max-width: 270px) {
  .buy-receipt-sheet .brs-two .brs-opt { display: none; }
}

/* The Seller section of the form (mockup 2, 2026-12-04). ▲ = prints on the shop copy only, ◇ = kept
   internally and never printed (dashed boxes). A grey box is empty and the sheriff's FinderPawn ticket
   asks for it — a reminder only, never required. The legend sits on the section title's line. */
.buy-receipt-sheet .brs-seller-title { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 12px; }
.buy-receipt-sheet .brs-legend { font-family: var(--font-body, Arial), Arial, Helvetica, sans-serif; font-size: 10.5px; font-weight: 400; color: #746b5b; }
.buy-receipt-sheet .brs-mark { margin-left: 4px; font-size: 8.5px; letter-spacing: 0; vertical-align: 1px; }
.buy-receipt-sheet .brs-legend .brs-mark { margin-left: 0; }
.buy-receipt-sheet .brs-mark-shop { color: #735c00; }
.buy-receipt-sheet .brs-mark-internal { color: #746b5b; font-size: 10px; vertical-align: 0; }
.buy-receipt-sheet .brs-hint { text-transform: none; letter-spacing: 0; font-style: italic; }
.buy-receipt-sheet .brs-seller .brs-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
/* "Date of birth" shrinks in place to "DOB" when its cell is narrow (94px at a 768 tablet; the full words need 96px and fit the 110px desktop cell). */
.buy-receipt-sheet .brs-f-dob { container-type: inline-size; }
.buy-receipt-sheet .brs-dob-short { display: none; }
@container (max-width: 100px) {
  .buy-receipt-sheet .brs-dob-long { display: none; }
  .buy-receipt-sheet .brs-dob-short { display: inline; }
}
.buy-receipt-sheet .is-internal .sheet-input { background: #f6f4ee; border-bottom-style: dashed; }
.buy-receipt-sheet .is-missing .sheet-input { background: #e6e4dd; border-bottom: 1px solid #a79e8b; }
.buy-receipt-sheet .is-missing .sheet-input:focus { background: #fffdf3; border-bottom-color: #735c00; }
/* A box a "Previous customer" pick filled (2026-12-12): gold-tinted until the owner types in it or clears the pick. */
.buy-receipt-sheet .is-filled .sheet-input { background: #fffdf3; border-bottom-color: #d4af37; }

/* Buying from a business (2026-12-31): the tick, and the note under the short form. */
.buy-receipt-sheet .brs-biz-row { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; margin: 2px 0 10px; font-size: 13px; color: #4d4635; }
.buy-receipt-sheet .brs-biz-box { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px 6px 10px; border: 1px solid #d0c5af; border-radius: 999px; background: #fffdf6; color: #1a1c1c; font-weight: 600; cursor: pointer; }
.buy-receipt-sheet .brs-biz-box:hover { border-color: #735c00; }
.buy-receipt-sheet .brs-biz-box:has(:checked) { border-color: #735c00; background: #fbf3d6; }
.buy-receipt-sheet .brs-biz-box:has(:focus-visible) { outline: 2px solid #735c00; outline-offset: 2px; }
.buy-receipt-sheet .brs-biz-box input { width: 17px; height: 17px; margin: 0; accent-color: #735c00; }
.buy-receipt-sheet .brs-view-set .brs-biz-box { cursor: default; }
.buy-receipt-sheet .brs-biz-note { margin: 10px 0 0; padding: 8px 12px; border-radius: 8px; font-size: 12.5px; line-height: 1.45; }
.buy-receipt-sheet .brs-biz-note.is-ok { background: #eef6ef; color: #16653c; }
.buy-receipt-sheet .brs-biz-note.is-warn { border: 1px solid #e3c97a; background: #fff6df; color: #4d3b00; }
.buy-receipt-sheet .brs-biz-id { margin-top: 10px; }

.buy-receipt-sheet .brs-value {
  display: block;
  min-height: 24px;
  padding: 2px 4px;
  border-bottom: 1px solid #cfc3a0;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.buy-receipt-sheet .brs-items { width: 100%; border-collapse: collapse; table-layout: fixed; }
.buy-receipt-sheet .brs-items th {
  padding: 2px 6px 4px;
  border-bottom: 1px solid #735c00;
  font-size: 10.5px;
  font-weight: 400;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  text-align: left;
  color: #746b5b;
}
.buy-receipt-sheet .brs-items td { padding: 4px 6px; border-bottom: 1px solid #eadfbd; vertical-align: middle; }
.buy-receipt-sheet .brs-items .brs-num { width: 28px; color: #746b5b; }
.buy-receipt-sheet .brs-items .brs-qty { width: 58px; }
.buy-receipt-sheet .brs-items .brs-amount { width: 118px; text-align: right; }
.buy-receipt-sheet .brs-items .brs-tools { width: 30px; padding-left: 0; padding-right: 0; text-align: center; border-bottom-color: transparent; }
.buy-receipt-sheet .brs-items td.brs-text { height: 30px; overflow-wrap: anywhere; }
/* The form's item row (mockup 2): Description · Type · Metal · Karat · Wt (g) · Amount. */
.buy-receipt-sheet .brs-items-edit th { white-space: nowrap; }
.buy-receipt-sheet .brs-items-edit .brs-type { width: 96px; }
.buy-receipt-sheet .brs-items-edit .brs-metal { width: 100px; }
.buy-receipt-sheet .brs-items-edit .brs-karat { width: 58px; }
.buy-receipt-sheet .brs-items-edit .brs-grams { width: 74px; }
/* The shop copy's line under an item: "Chain · Yellow gold · 14K · 18.6 g". */
.buy-receipt-sheet .brs-item-detail { display: block; margin-top: 1px; font-size: 11px; line-height: 1.35; color: #746b5b; }

.buy-receipt-sheet .brs-icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 1px solid #d5c697;
  border-radius: 4px;
  background: #ffffff;
  color: #735c00;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
}
.buy-receipt-sheet .brs-icon-button.is-quiet { border-color: transparent; background: transparent; color: #746b5b; }
.buy-receipt-sheet .brs-icon-button:hover { border-color: #735c00; color: #735c00; }
.buy-receipt-sheet .brs-icon-button:disabled { opacity: 0.35; cursor: default; }
.buy-receipt-sheet .brs-link-button {
  margin-top: 6px;
  padding: 2px 0;
  border: 0;
  background: transparent;
  color: #735c00;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.buy-receipt-sheet .brs-total {
  display: flex;
  justify-content: flex-end;
  align-items: baseline;
  gap: 24px;
  margin-top: 6px;
  padding: 8px 6px 0;
  border-top: 2px solid #735c00;
  font-family: var(--font-headline, Georgia), Georgia, 'Times New Roman', serif;
}
.buy-receipt-sheet .brs-total-label { font-size: 14px; }
.buy-receipt-sheet .brs-total-value { min-width: 106px; text-align: right; font-size: 16px; font-weight: 600; }

.buy-receipt-sheet .brs-pay { margin-top: 8px; }
.buy-receipt-sheet .brs-pay-row {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr) minmax(0, 1fr) 28px;
  gap: 8px 12px;
  align-items: end;
  margin-top: 6px;
}
.buy-receipt-sheet .brs-hint { margin: 6px 0 0; font-size: 11.5px; }
/* The Trade-in sale's locked first "Paid by" line (2026-11-21): worked out from the sale, never typed. */
.buy-receipt-sheet .sheet-input.brs-locked { background: #fbf5dd; border-bottom-color: #d4af37; font-weight: 600; color: #1a1c1c; opacity: 1; -webkit-text-fill-color: #1a1c1c; }
.buy-receipt-sheet .brs-trade-note { align-self: center; font-size: 11.5px; }
.buy-receipt-sheet .brs-lock { display: inline-flex; align-items: center; justify-content: center; color: #735c00; }
.buy-receipt-sheet .brs-hint.is-ok { color: #3b6d11; }
.buy-receipt-sheet .brs-hint.is-off { color: #a32d2d; }

.buy-receipt-sheet .brs-notes { margin-top: 10px; }
.buy-receipt-sheet .brs-attest { margin: 12px 0 0; font-size: 11.5px; line-height: 1.45; }
/* The statement again in Spanish, right under the English one, on a shop copy whose seller's copy is
   Spanish (owner, 2026-11-19, mockup 1). Same size; italic so the two read as one statement twice. */
.buy-receipt-sheet .brs-attest.brs-attest-es { margin-top: 4px; font-style: italic; }
.buy-receipt-sheet .brs-signatures {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 12px 24px;
  margin-top: 14px;
  break-inside: avoid;
}
.buy-receipt-sheet .brs-sign-line { height: 30px; border-bottom: 1px solid #1a1c1c; }
.buy-receipt-sheet .brs-sign-label { margin-top: 4px; }
.buy-receipt-sheet .brs-sign-line.brs-signature-ink { display: flex; align-items: flex-end; height: 40px; padding: 0 6px 2px; }
.buy-receipt-sheet .brs-signature { font-size: 34px; line-height: 1; color: #1f2540; }
.buy-receipt-sheet .brs-signature-date { font-size: 13px; line-height: 1.2; }

/* The SHOP copy's signatures (owner, 2026-10-06): the seller's line and the shop's printed signature
   on ONE level, side by side, each with its date. The halves are 272 : 328 and split 170 + 90 and
   226 + 90, measured for the printed page (6.5 in of content): the seller keeps a 1.77 in line to
   sign on, and the cursive signature fits its own line at 30px (208px wide in 226px) — at the 34px
   it has on the seller's copy it is 236px and broke into two lines over the label above it. Both
   lines are 40px tall so they sit on one level. (.brs-signatures, above, is now the seller's copy
   only: one signature, full width, 34px.) */
.buy-receipt-sheet .brs-sign-row {
  display: grid;
  grid-template-columns: 272fr 328fr;
  gap: 24px;
  margin-top: 14px;
  break-inside: avoid;
}
.buy-receipt-sheet .brs-sign-pair { display: grid; gap: 12px; align-items: start; }
.buy-receipt-sheet .brs-sign-seller { grid-template-columns: 170fr 90fr; }
.buy-receipt-sheet .brs-sign-shop { grid-template-columns: 226fr 90fr; }
.buy-receipt-sheet .brs-sign-row .brs-sign-line { height: 40px; }
.buy-receipt-sheet .brs-sign-row .brs-signature { font-size: 30px; white-space: nowrap; }

/* The pictures a shop copy carries — the ID photo (a copy that asked for it) and the seller's
   thumbprint — side by side UNDER the signatures (owner, 2026-10-06). They come last so that on a
   long receipt they are the first thing to move to a second sheet; break-inside keeps the two
   together and whole.
   The padding/negative-margin pair: there is no @page margin (see the print host), so a block that
   starts a new page starts at the paper's very edge, where the owner's printer cuts. A margin is
   dropped at a page break and padding is not — so on the first sheet the two cancel to the normal
   14px gap, and on a second sheet the pictures start 0.6in down. Read back from the PDF, 2026-10-06. */
.buy-receipt-sheet .brs-pictures {
  display: flex;
  gap: 24px;
  align-items: flex-start;
  break-inside: avoid;
  padding-top: 0.6in;
  margin-top: calc(14px - 0.6in);
}
.buy-receipt-sheet .brs-id img {
  display: block;
  width: 3.375in;
  height: 2.125in;
  border: 1px solid #d5c697;
  object-fit: contain;
  background: #fbf9f2;
}

/* The seller's thumbprint (owner, 2026-10-06): SHOP copies only. As tall as the ID card it sits
   beside (the reader's picture is 3 : 4, so 1.59 x 2.125 in), and the same size when a copy carries
   no ID photo. */
.buy-receipt-sheet .brs-thumbprint img {
  display: block;
  width: 1.59375in;
  height: 2.125in;
  border: 1px solid #d5c697;
  object-fit: contain;
  background: #ffffff;
}
.buy-receipt-sheet .brs-thumbprint .brs-label { white-space: nowrap; }

.buy-receipt-sheet .brs-thanks { margin: 12px 0 0; text-align: center; font-size: 11px; color: #746b5b; }

.buy-receipt-sheet .brs-void-mark {
  position: absolute;
  top: 38%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(-24deg);
  font-family: var(--font-headline, Georgia), Georgia, serif;
  font-size: 150px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: rgba(163, 45, 45, 0.13);
  pointer-events: none;
  user-select: none;
}
.buy-receipt-sheet .brs-void-line { margin: 8px 0 0; font-size: 12px; font-weight: 600; color: #a32d2d; }

/* The form's Email box: five columns where the paper has its full twelve (see the top of this file). */
@media screen and (min-width: 761px) {
  .buy-receipt-sheet .brs-grid > .brs-cell-email { grid-column: span 5; }
}

/* screen ONLY. When a print dialog applies its own margins the page is about 740px wide; without the
   word screen this rule stacked the header and halved the field rows ON PAPER and pushed the last line to a second sheet
   (owner's print, 2026-09-30). */
/* Tablet: the paper fills the screen, the header stacks, fields go two per row. */
@media screen and (max-width: 760px) {
  .buy-receipt-sheet { padding: 18px 14px; min-height: 0; }
  .buy-receipt-sheet .brs-head { flex-direction: column; }
  .buy-receipt-sheet .brs-meta { text-align: left; white-space: normal; }
  .buy-receipt-sheet .brs-grid > * { grid-column: span 6; }
  .buy-receipt-sheet .brs-grid > .brs-c5, .buy-receipt-sheet .brs-grid > .brs-c6 { grid-column: span 12; }
  /* The form's Seller section, three to a row: Last · First · Middle / DOB · Gender · Phone /
     Work phone · Email / Street · Apt · City / State · ZIP · Country · ID type / ID number · Issued by · Race /
     Height · Weight · Hair · Eyes / Employer · Marks (2026-12-13: Work phone, Apt, Marks added). */
  .buy-receipt-sheet .brs-seller > * { grid-column: span 4; }
  .buy-receipt-sheet .brs-seller > .brs-f-email,
  .buy-receipt-sheet .brs-seller > .brs-f-marks { grid-column: span 8; }
  .buy-receipt-sheet .brs-seller > .brs-f-street { grid-column: span 6; }
  .buy-receipt-sheet .brs-seller > .brs-f-apt,
  .buy-receipt-sheet .brs-seller > .brs-f-state,
  .buy-receipt-sheet .brs-seller > .brs-f-zip { grid-column: span 2; }
  .buy-receipt-sheet .brs-seller > .brs-f-height,
  .buy-receipt-sheet .brs-seller > .brs-f-weight,
  .buy-receipt-sheet .brs-seller > .brs-f-hair,
  .buy-receipt-sheet .brs-seller > .brs-f-eyes { grid-column: span 3; }
  /* The business short form: Business · Kind / Last · First · Phone / Email / Street / City · State · ZIP / Number. */
  .buy-receipt-sheet .brs-biz > .brs-f-bizname,
  .buy-receipt-sheet .brs-biz > .brs-f-bizkind,
  .buy-receipt-sheet .brs-biz > .brs-f-city { grid-column: span 6; }
  .buy-receipt-sheet .brs-biz > .brs-f-zip { grid-column: span 4; }
  .buy-receipt-sheet .brs-biz > .brs-f-email,
  .buy-receipt-sheet .brs-biz > .brs-f-street,
  .buy-receipt-sheet .brs-biz > .brs-f-biznumber { grid-column: span 12; }
}

/* Under 640px the shop's half of the signature row is narrower than the signature itself (it needs
   a 220px line): the seller's line, then the shop's, one under the other. screen ONLY, as above. */
@media screen and (max-width: 640px) {
  .buy-receipt-sheet .brs-sign-row { grid-template-columns: 1fr; gap: 14px; }
}

/* Phone (owner, 2026-09-30: usable on tablet and mobile too). One field per row,
   except State + ZIP and ID type + ID last 4, which share a line (owner, 2026-10-20);
   each item stays ONE line — number, description, amount, remove (owner, 2026-10-20:
   no Qty box at any size); each payment row becomes a small block. */
@media screen and (max-width: 520px) {
  .buy-receipt-sheet { padding: 14px 10px; font-size: 14px; }
  .buy-receipt-sheet .brs-grid { gap: 8px; }
  .buy-receipt-sheet .brs-grid > * { grid-column: span 12; }
  /* The form's Seller section, two to a row; the long boxes across; State · ZIP · Country three. */
  .buy-receipt-sheet .brs-seller > * { grid-column: span 6; }
  .buy-receipt-sheet .brs-seller > .brs-f-email,
  .buy-receipt-sheet .brs-seller > .brs-f-workphone,
  .buy-receipt-sheet .brs-seller > .brs-f-employer,
  .buy-receipt-sheet .brs-seller > .brs-f-marks,
  .buy-receipt-sheet .brs-seller > .brs-f-city { grid-column: span 12; }
  /* Street and its Apt share a line. */
  .buy-receipt-sheet .brs-seller > .brs-f-street { grid-column: span 8; }
  .buy-receipt-sheet .brs-seller > .brs-f-apt { grid-column: span 4; }
  .buy-receipt-sheet .brs-seller > .brs-f-state,
  .buy-receipt-sheet .brs-seller > .brs-f-zip,
  .buy-receipt-sheet .brs-seller > .brs-f-country { grid-column: span 4; }
  .buy-receipt-sheet .brs-biz > .brs-f-bizname,
  .buy-receipt-sheet .brs-biz > .brs-f-bizkind,
  .buy-receipt-sheet .brs-biz > .brs-f-phone,
  .buy-receipt-sheet .brs-biz > .brs-f-street,
  .buy-receipt-sheet .brs-biz > .brs-f-city { grid-column: span 12; }
  .buy-receipt-sheet .brs-biz > .brs-f-state,
  .buy-receipt-sheet .brs-biz > .brs-f-zip { grid-column: span 6; }
  /* Half a phone is too narrow for "ID number · prints last 4": the hint gives way in place. */
  .buy-receipt-sheet .brs-f-idnumber .brs-hint,
  .buy-receipt-sheet .brs-f-marks .brs-hint { display: none; }
  /* "Items purchased by Naples Estate Jewelry" stays on ONE line (owner, 2026-10-20): it shrinks in
     place with the screen (13.5px at 375 px wide) instead of wrapping. */
  .buy-receipt-sheet .brs-items-title { white-space: nowrap; font-size: min(15px, 3.6vw); }
  .buy-receipt-sheet .brs-items thead { display: none; }
  .buy-receipt-sheet .brs-items,
  .buy-receipt-sheet .brs-items tbody { display: block; }
  .buy-receipt-sheet .brs-items tr {
    display: grid;
    grid-template-columns: 22px minmax(0, 1fr) 96px 24px;
    grid-template-areas: 'num desc amount tools';
    align-items: center;
    gap: 4px 6px;
    padding: 6px 0;
    border-bottom: 1px solid #eadfbd;
  }
  .buy-receipt-sheet .brs-items td { display: block; width: auto; padding: 0; border: 0; }
  .buy-receipt-sheet .brs-items td.brs-num { grid-area: num; }
  /* The computer's fixed column widths (# 28, Qty 58, Amount 118, × 30) out-rank the plain td rule
     above; on a phone the grid columns size the cells, or the amount spills over the ×. */
  .buy-receipt-sheet .brs-items td.brs-num,
  .buy-receipt-sheet .brs-items td.brs-qty,
  .buy-receipt-sheet .brs-items td.brs-amount,
  .buy-receipt-sheet .brs-items td.brs-tools { width: auto; min-width: 0; }
  /* An older saved receipt with a real quantity still shows it (the paper prints the column then). */
  .buy-receipt-sheet .brs-items tr:has(> td.brs-qty) {
    grid-template-columns: 22px 34px minmax(0, 1fr) 96px;
    grid-template-areas: 'num qty desc amount';
  }
  .buy-receipt-sheet .brs-items td.brs-qty { grid-area: qty; }
  .buy-receipt-sheet .brs-items td.brs-amount { grid-area: amount; }
  .buy-receipt-sheet .brs-items td.brs-tools { grid-area: tools; align-self: center; text-align: right; }
  .buy-receipt-sheet .brs-items td.brs-desc { grid-area: desc; }
  .buy-receipt-sheet .brs-pay-row {
    grid-template-columns: minmax(0, 1fr) 28px;
    grid-template-areas: 'method tools' 'reference reference' 'amount amount';
    /* No row gap: the two optional rows are usually empty, and their gaps pushed the "Paid by" label away from its line. */
    row-gap: 0;
  }
  .buy-receipt-sheet .brs-pay-row > input { margin-top: 8px; }
  .buy-receipt-sheet .brs-pay-row > select { grid-area: method; }
  .buy-receipt-sheet .brs-pay-row > :nth-child(2) { grid-area: reference; }
  .buy-receipt-sheet .brs-pay-row > :nth-child(3) { grid-area: amount; }
  .buy-receipt-sheet .brs-pay-row > :nth-child(4) { grid-area: tools; }
  .buy-receipt-sheet .brs-pay-row > span:empty { display: none; }
  .buy-receipt-sheet .brs-total { gap: 12px; }
  .buy-receipt-sheet .brs-signatures { grid-template-columns: 1fr; gap: 14px; }
  .buy-receipt-sheet .brs-pictures { flex-wrap: wrap; }
  .buy-receipt-sheet .brs-signature,
  .buy-receipt-sheet .brs-sign-row .brs-signature { font-size: 28px; }

  /* The ID photo and thumbprint strips (owner, 2026-10-20). Their words keep the rest of the
     picture's line, so every button starts a new line: the tick box across, then the buttons two
     equal halves. ⚠️ The words' Tailwind min-w-[150px] never applied: globals.css sets
     div { min-width: 0 } unlayered, which beats every utility, so they shrank to ~70 px (and to
     one letter a line in the thumbprint strip). Not scoped to the paper: the receipt page also
     draws a strip outside it. */
  .brs-strip { gap: 10px 12px; }
  .brs-strip > .brs-strip-text { flex: 1 1 50%; min-width: 0; }
  .brs-strip > .brs-strip-check { flex: 1 1 100%; font-size: 13px; }
  .brs-strip > .brs-strip-btn { flex: 1 1 calc(50% - 6px); align-self: stretch; min-height: 40px; padding-left: 8px; padding-right: 8px; font-size: 13px; }
  .brs-strip > .brs-strip-remove { flex: 1 1 100%; text-align: left; }

  /* The buttons under the paper: the print choice across, then two to a line (Save draft · Clear,
     Print here · Save), then the gold button across. The two rows fold into the grid
     (display: contents) so the buttons can be ordered across them. */
  .brs-actions { grid-template-columns: 1fr 1fr; }
  .brs-actions > .brs-actions-row { display: contents; }
  .brs-actions > .brs-actions-row > span.flex-1 { display: none; }
  .brs-actions > p { grid-column: 1 / -1; }
  .brs-actions > p:last-child { order: 9; }
  .brs-actions select { grid-column: 1 / -1; order: 1; }
  .brs-actions .brs-act-lang { grid-column: 1 / -1; order: 1; }
  .brs-actions .brs-act-lang > .brs-lang-buttons { flex: 1; }
  .brs-actions .brs-act-draft { order: 2; }
  .brs-actions .brs-act-clear { order: 3; }
  .brs-actions .brs-act-print { order: 4; }
  .brs-actions .brs-act-save { order: 5; }
  .brs-actions .brs-act-send { grid-column: 1 / -1; order: 6; }
  .brs-actions .outline-button,
  .brs-actions .gold-button { width: 100%; min-height: 44px; }
}

/* The form's item rows below 640px: two lines each — number, description, amount, remove; then
   type, metal, karat, grams under the description (the table's fixed widths would leave the
   description a sliver). screen ONLY, as above. */
@media screen and (max-width: 640px) {
  .buy-receipt-sheet .brs-items-edit thead { display: none; }
  .buy-receipt-sheet .brs-items-edit,
  .buy-receipt-sheet .brs-items-edit tbody { display: block; }
  .buy-receipt-sheet .brs-items-edit tr {
    display: grid;
    grid-template-columns: 22px minmax(0, 1.25fr) minmax(0, 1.25fr) minmax(0, 0.75fr) minmax(0, 0.75fr) 24px;
    grid-template-areas: 'num desc desc amount amount tools' '. type metal karat grams .';
    align-items: center;
    gap: 6px;
    padding: 6px 0;
    border-bottom: 1px solid #eadfbd;
  }
  /* .brs-items twice: it must out-rank the computer's fixed column widths (.brs-items .brs-amount …). */
  .buy-receipt-sheet .brs-items.brs-items-edit td { display: block; width: auto; min-width: 0; padding: 0; border: 0; }
  .buy-receipt-sheet .brs-items-edit td.brs-num { grid-area: num; }
  .buy-receipt-sheet .brs-items-edit td.brs-desc { grid-area: desc; }
  .buy-receipt-sheet .brs-items-edit td.brs-type { grid-area: type; }
  .buy-receipt-sheet .brs-items-edit td.brs-metal { grid-area: metal; }
  .buy-receipt-sheet .brs-items-edit td.brs-karat { grid-area: karat; }
  .buy-receipt-sheet .brs-items-edit td.brs-grams { grid-area: grams; }
  .buy-receipt-sheet .brs-items-edit td.brs-amount { grid-area: amount; }
  .buy-receipt-sheet .brs-items-edit td.brs-tools { grid-area: tools; text-align: right; }
}

/* Touch screens: 16px inputs, or iOS zooms the page on every tap into a field. */
@media screen and (hover: none) and (pointer: coarse) {
  .buy-receipt-sheet .sheet-input { font-size: 16px; }
}
`;

/**
 * The print host is a direct child of <body> (a portal). On paper it is the
 * ONLY thing shown, so the admin page around the form never prints.
 *
 * ⛔ `@page { margin: 0 }` is deliberate: with any page margin Chrome prints its
 * own header and footer (date, page title, web address). The Print Station runs
 * Chrome with --kiosk-printing, where no dialog exists to untick them. The
 * paper's own 0.5in padding is the margin.
 */
export const BUY_RECEIPT_PRINT_HOST_CSS = `
.buy-receipt-print-host { display: none; }
@page { size: letter; margin: 0; }
@media print {
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    height: auto !important;
    min-height: 0 !important;
    background: #ffffff !important;
  }
  body > *:not(.buy-receipt-print-host) { display: none !important; }
  .buy-receipt-print-host { display: block !important; }
  .buy-receipt-print-host .buy-receipt-sheet {
    width: 100%;
    max-width: none;
    min-height: 0;
    margin: 0;
    /* The paper's own margin (there is no @page margin, see above). The owner's printer cut the
       edges at half an inch; they asked for bigger again after 0.7 in (2026-09-30). */
    /* Top 0.85in (owner: more room at the top), bottom 0.45in, sides 1in. Not more in total: every
       tenth of an inch here is paper the receipt cannot use. (The old reason — a file copy with the
       ID beside its signature lines had to fit one page — went with that layout on 2026-10-06: the
       pictures now sit under the signatures and move to a second sheet when they do not fit.) */
    padding: 0.85in 1in 0.45in;
    border: 0;
    box-shadow: none;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .buy-receipt-print-host .no-print { display: none !important; }
  /* Several copies in ONE print job: one sheet per page. (~ not +: each sheet brings its own <style> tag.) */
  .buy-receipt-print-host .buy-receipt-sheet ~ .buy-receipt-sheet { break-before: page; }
}
/* A print dialog whose margin setting overrides ours makes the page box narrower than Letter's 816px. The
   browser's margin (about 0.4in) is then most of the margin; the paper adds only what is missing. */
@media print and (max-width: 800px) {
  .buy-receipt-print-host .buy-receipt-sheet { padding: 0.45in 0.6in 0.05in; }
}
`;
