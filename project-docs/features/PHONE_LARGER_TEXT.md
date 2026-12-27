# Phone Larger Text setting

Built 2026-12-27. The site grows when the customer's phone asks for larger text.

| Piece | Where |
|---|---|
| Reads the phone (iPhone: `-apple-system-body`; Android: `env(preferred-text-scale)`) | `next-app/src/lib/phone-text-size.ts`, run in `<head>` by `[locale]/layout.tsx` |
| Re-reads after a language switch or coming back to the page; hides stray "·" at line ends | `components/layout/PhoneTextSize.tsx` |
| All sizes and layout | `app/phone-larger-text.css` (after `larger-text.css`) |
| Guard | `lib/__tests__/phone-larger-text.test.ts` |

- **Scale:** `--ts-phone` 1.1 to 1.8. The page uses `--ts`: at most 1.5 below 350px, 1.4 from 768px, 1.25 from 1024px.
- **iPhone steps:** normal 17px; one step up 19 (1.12); top of the regular slider 23 (1.35); the accessibility sizes start at 28 and reach 1.8 from 31px.
- **Left-aligned page:** put `data-keep-left=""` on its `<main>`.
- **Off:** admin, print, computers, Android pages opened inside other apps (those enlarge text themselves).
- **Test without a phone:** in Chrome's console run `document.documentElement.setAttribute('data-big-text','');document.documentElement.style.setProperty('--ts-phone',1.8)`.
- **Rule:** every size formula starts at the NORMAL size, so nothing gets smaller. Compare each text with normal at 1.12, 1.35 and 1.8.
- **New page checklist:** 1.12, 1.35 and 1.8 at 320, 390, 430 and 440px, EN + ES, and a phone held sideways (844 x 390).
