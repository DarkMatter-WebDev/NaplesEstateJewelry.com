# Larger customer text: Versions 2, 3 and 4

Started 2026-12-27. A customer said the phone buttons were hard to read. Four
versions were mocked up side by side. **Owner chose Version 4 (2026-12-27).**
Versions 2 and 3 are kept here so the owner can switch back to either.

**Status: Version 4 with banner option B is LIVE (2026-12-27); banner size A LIVE 2026-12-31.**
It lives in one file, `next-app/src/app/larger-text.css`. ⛔ That file wins over
the sizes written in the components: change customer text sizes there. The code
blocks further down are the mockup values, kept as the reference.

**2026-12-29:** button lettering changed to normal letters, weight 600 (owner
picked P3 + C3), so section 2 no longer matches the Version 3 and 4 values
below. Before and after: `CHANGELOG.md` 2026-12-29 (1).

## How to switch

| To get | Do this |
|---|---|
| Today's sizes (before this work) | Delete `import './larger-text.css';` in `next-app/src/app/layout.tsx` |
| Version 3 | Delete sections 1 and 4 of `larger-text.css` |
| Version 2 | As Version 3, then use the Version 2 text sizes below in section 2 |

These switches have not been tried on the built site; check phone and computer,
EN + ES, afterwards. The short-screen limits in `HomeHeroOverlay.tsx` can stay.

| Version | What it is |
|---|---|
| Today | The live site before this work |
| 2 | Larger button text, some buttons taller |
| 3 | Button boxes exactly as in Version 2, larger text inside them |
| 4 (chosen) | Version 3, plus larger small text everywhere else |

To go from 4 to 3: remove the "other text" sizes, keep the buttons.
To go from 3 to 2: use the Version 2 button text sizes, boxes unchanged.

## Homepage banner

Copy tested: EN "Holiday special / Schedule a free evaluation today" (48
characters), ES "Especial! / Programe su evaluación gratuita hoy mismo." (51).
Room left on each side, Version 4 as mocked up:

| Phone width | English | Spanish |
|---|---|---|
| 280 | 8.8px | 3.7px |
| 320 | 10.9px | 5.0px |
| 360 | 13.0px | 6.4px |
| 390 | 14.5px | 7.4px |
| 430 | 16.6px | 8.8px |

A test English text at the admin limit (53 characters) runs about 4px off each side at 280-430.
Options shown to the owner: A = as mocked up; B = one line, phone size
`min(3.2vw, 151 / characters vw)`, capped at 1rem (recommended; the 53-character
test text keeps at least 9px a side); C = two lines on phones, strip about 12-24px taller.
**Owner chose B (2026-12-27); built** (`bannerPhoneFit` in `lib/home-banner.ts`).
Measured on the built page: English 8.8px a side at 280, 14.5 at 390; Spanish 7.5
at 280, 12.8 at 390. Always one line. Text gets small on very thin phones
(Spanish 9.5px at 320); shorter wording in the admin makes it larger.
**2026-12-30: 8% smaller (size A, owner):** 11.5px at 390, 14.7px tablets, 14px computers.
Room beside the words at 390: English 29px, Spanish 27px.

## Version 2 styles

```css
/* shared buttons: 13px computers, 14.4px phone/tablet */
.gold-button,.outline-button,.dark-button{font-size:.8125rem!important;letter-spacing:.1em!important}
.gold-button,.mobile-contact-bar a.mobile-contact-bar-call{color:#1a1c1c!important}
.home-hero-actions .hero-cta,.home-subscriber-join{font-size:.875rem!important;letter-spacing:.1em!important}
.home-announcement-item,.home-announcement-arrow{font-size:.75rem!important;letter-spacing:.14em!important}
main[data-no-cookie-notice] :is(.gold-button,.outline-button,.dark-button){font-size:1rem!important;letter-spacing:.05em!important;min-height:3.1rem!important;padding-inline:.75rem!important}
main[data-no-cookie-notice] .outline-button.mt-3,main[data-no-cookie-notice] .outline-button.mt-2\.5{font-size:.9375rem!important;min-height:2.9rem!important}
main[data-no-cookie-notice] .lift-tile{font-size:.875rem!important;letter-spacing:.02em!important;min-height:3rem}
main[data-no-cookie-notice] nav a{font-size:.875rem!important;letter-spacing:.1em!important}
main[data-no-cookie-notice] p.text-\[0\.8125rem\]:not(.uppercase),main[data-no-cookie-notice] p.text-\[0\.78rem\],main[data-no-cookie-notice] a.text-\[0\.78rem\]{font-size:.9375rem!important}
main[data-no-cookie-notice] p.text-\[0\.84rem\]{font-size:.9rem!important;padding-inline:0!important}
@media(max-width:1279.98px){
.gold-button,.outline-button,.dark-button{font-size:.9rem!important;letter-spacing:.06em!important;min-height:2.75rem}
.home-hero-actions .hero-cta,.home-subscriber-join{font-size:1rem!important;letter-spacing:.08em!important;min-height:2.75rem}
.home-announcement-item,.home-announcement-arrow{font-size:clamp(.55rem,2.95vw,.8rem)!important;letter-spacing:.03em!important}
.home-announcement-separator{margin-right:.4em!important}.home-announcement{gap:0 .35rem!important;padding-inline:.4rem!important}
.mobile-contact-bar a{font-size:.8125rem!important;letter-spacing:.03em!important}
.shop-card-cart-button{font-size:.75rem!important;letter-spacing:.06em!important;min-height:1.9rem!important}
header [data-mock-menu]{font-size:1rem!important;letter-spacing:.06em!important}
}
main[data-no-cookie-notice] .lift-tile{letter-spacing:0!important;gap:.4rem!important;padding-inline:.35rem!important}
.mobile-nav-link,.mobile-accordion-btn{font-size:1rem!important;letter-spacing:.06em!important}.mobile-sub-link{font-size:.9375rem!important}
@media(max-width:767.98px){.gold-button,.outline-button,.dark-button{letter-spacing:.04em!important;padding-inline:1.15rem!important}
.mobile-contact-bar a{font-size:clamp(.68rem,3.4vw,.8125rem)!important}}
@media(max-width:374.98px){main[data-no-cookie-notice] :is(.gold-button,.outline-button,.dark-button){font-size:.9rem!important;letter-spacing:.02em!important}main[data-no-cookie-notice] .lift-tile{font-size:.8rem!important}
.gold-button,.outline-button,.dark-button{font-size:.84rem!important;letter-spacing:.02em!important}}
main[data-no-cookie-notice] .lift-tile span:not([aria-hidden]):not([class*="icon"]){font-size:inherit}
.mobile-row button,.mobile-row button span:not([aria-hidden]){font-size:1rem!important;letter-spacing:.06em!important}
header .nav-cta{color:#1a1c1c!important;font-size:.8125rem!important;letter-spacing:.08em!important}
.shop-clear-button{font-size:.8125rem!important;letter-spacing:.06em!important}
@media(max-width:1279.98px){.shop-clear-button{font-size:.9rem!important;letter-spacing:.04em!important;min-height:2.75rem}header .site-header-menu-pill,header button[aria-expanded]:not(.mobile-row *){font-size:.875rem!important}}
```

## Version 3 styles (on top of Version 2)

Each button is first pinned to its Version 2 width and height, then:

```css
.v3 :is(.gold-button,.outline-button,.dark-button),.v3 .lift-tile{line-height:1.1!important}
.v3 :is(.gold-button,.outline-button,.dark-button){font-size:.9375rem!important;letter-spacing:.04em!important}
.v3 :is(.home-hero-actions .hero-cta,.home-subscriber-join){font-size:1.125rem!important;letter-spacing:.06em!important}
.v3 :is(.home-announcement-item,.home-announcement-arrow){font-size:.9375rem!important;letter-spacing:.1em!important}
.v3 header .nav-cta{font-size:1rem!important;letter-spacing:.04em!important}
.v3 .shop-clear-button{font-size:.9375rem!important}
.v3 main[data-no-cookie-notice] :is(.gold-button,.outline-button,.dark-button){font-size:min(5.1vw,1.25rem)!important;letter-spacing:0!important}
.v3 main[data-no-cookie-notice] [data-v3-review]{font-size:min(4.65vw,1.125rem)!important}
.v3 main[data-no-cookie-notice] :is(.outline-button.mt-3,.outline-button.mt-2\.5){font-size:min(4.7vw,1.1875rem)!important;letter-spacing:.01em!important}
.v3 main[data-no-cookie-notice] .lift-tile{font-size:min(4.4vw,1.0625rem)!important}
.v3:lang(es) main[data-no-cookie-notice] .lift-tile{font-size:min(4vw,1.0625rem)!important}
.v3 main[data-no-cookie-notice] nav a{font-size:1.0625rem!important;letter-spacing:.06em!important;line-height:1.1!important}
@media(max-width:1279.98px){
.v3 :is(.gold-button,.outline-button,.dark-button){font-size:1.03rem!important;letter-spacing:.01em!important}
.v3 :is(.home-hero-actions .hero-cta,.home-subscriber-join){font-size:min(5.1vw,1.25rem)!important;letter-spacing:.04em!important}
.v3 :is(.home-announcement-item,.home-announcement-arrow){font-size:min(3.2vw,1rem)!important;letter-spacing:0!important}
.v3:lang(es) :is(.home-announcement-item,.home-announcement-arrow){font-size:min(3.05vw,1rem)!important}
.v3 .mobile-contact-bar a{font-size:min(4.1vw,1rem)!important;letter-spacing:0!important}
.v3:not(:lang(es)) .mobile-contact-bar a:last-child{font-size:min(3.6vw,.875rem)!important;gap:.25rem!important}
.v3 .shop-card-cart-button{font-size:1rem!important;letter-spacing:.03em!important}
.v3 .shop-clear-button{font-size:1.0625rem!important;letter-spacing:.02em!important}
.v3 :is(.mobile-nav-link,.mobile-accordion-btn,.mobile-row button,.mobile-row button span:not([aria-hidden])){font-size:1.1875rem!important;letter-spacing:.03em!important;line-height:1.2!important}
.v3 .mobile-sub-link{font-size:1.0625rem!important}
.v3 header button[aria-expanded]:not(.mobile-row *){font-size:1rem!important}
}
.v3 main[data-no-cookie-notice] .lift-tile[data-v3-long]{font-size:min(4.4vw,.93rem)!important}
@media(max-width:414.98px){.v3:not(:lang(es)) main[data-no-cookie-notice] .lift-tile[data-v3-long]{font-size:4.4vw!important}}
.v3:lang(es) main[data-no-cookie-notice] .lift-tile:not([data-v3-long],[data-v3-join]){font-size:min(4.4vw,1.0625rem)!important}
.v3:lang(es) main[data-no-cookie-notice] .lift-tile[data-v3-long]{font-size:min(3.72vw,.9rem)!important}
@media(max-width:374.98px){.v3 main[data-no-cookie-notice] :is(.gold-button,.outline-button,.dark-button):not(.mt-3,.mt-2\.5,[data-v3-review]){font-size:4.8vw!important}
.v3:not(:lang(es)) main[data-no-cookie-notice] .lift-tile{font-size:4.05vw!important}
.v3 :is(.gold-button,.outline-button,.dark-button):not(main[data-no-cookie-notice] *,.hero-cta,.home-subscriber-join){font-size:.9rem!important;letter-spacing:0!important}
.v3:not(:lang(es)) .mobile-contact-bar a:last-child{font-size:3.45vw!important}}
.v3 :is(.hero-cta,.home-subscriber-join,.nav-cta,main[data-no-cookie-notice] nav a){display:inline-flex!important;align-items:center!important;justify-content:center!important;text-align:center!important;line-height:1.1!important}
.v3 main[data-no-cookie-notice] :is(.gold-button,.outline-button,.dark-button):not(.mt-3,.mt-2\.5,[data-v3-review]){font-size:min(4.85vw,1.1875rem)!important}
.v3 main[data-no-cookie-notice] [data-v3-review][data-v3-review]:is(.gold-button,.outline-button,.dark-button){font-size:min(4.5vw,1.125rem)!important}
.v3 .lift-tile:not(main[data-no-cookie-notice] *){font-size:.97rem!important}
@media(max-width:767.98px){.v3 .lift-tile:not(main[data-no-cookie-notice] *){font-size:1.0625rem!important}}
@media(max-width:374.98px){.v3:lang(es) main[data-no-cookie-notice] .lift-tile[data-v3-long][data-v3-long]{font-size:.8rem!important}}
```

The mockup's pinning code:

```js
const L=require('./lib.cjs'),fs=require('fs');
const SEL='.gold-button,.outline-button,.dark-button,.hero-cta,.home-subscriber-join,.lift-tile,.mobile-contact-bar a,.home-announcement,.shop-card-cart-button,.shop-clear-button,.nav-cta,main[data-no-cookie-notice] nav a,.mobile-nav-link,.mobile-accordion-btn,.mobile-sub-link,.mobile-row,header button[aria-expanded]';
exports.SEL=SEL;
const undo=()=>{document.documentElement.classList.remove('v3');for(const e of document.querySelectorAll('[data-v3]')){e.setAttribute('style',e.dataset.v3);delete e.dataset.v3}};
exports.today=async pg=>{await pg.evaluate(undo);await L.off(pg)};
exports.v2=async pg=>{await pg.evaluate(undo);await L.on(pg)};
// version 3 = version 2 with every button box pinned to its version 2 size, then larger text inside
exports.v3=async pg=>{await exports.v2(pg);await pg.waitForTimeout(350);await pg.evaluate(([c,S])=>{let s=document.getElementById('mk3');if(!s){s=document.createElement('style');s.id='mk3';s.textContent=c;document.head.append(s)}
const a=[...document.querySelectorAll(S)].map(e=>[e,e.offsetWidth,e.offsetHeight,getComputedStyle(e)]).filter(x=>x[1]).map(([e,w,h,c])=>[e,w,h,c.display,parseFloat(c.paddingLeft),parseFloat(c.paddingTop)]);
for(const [e,w,h,d,pl,pt] of a){e.dataset.v3=e.getAttribute('style')||'';if(/^(Leave a Review|Dejar una reseña)/i.test(e.innerText.trim()))e.dataset.v3Review='';const p=(k,v)=>e.style.setProperty(k,v,'important');
const T=e.innerText.replace(/\s+/g,' ').trim();if(/gold price|precio del oro|nuestras rese|qué compramos/i.test(T))e.dataset.v3Long='';if(/^(join the|unirse)/i.test(T))e.dataset.v3Join='';p('box-sizing','border-box');for(const k of ['width','min-width','max-width'])p(k,w+'px');for(const k of ['height','min-height','max-height'])p(k,h+'px');
if(!e.matches('.home-announcement,.mobile-row,.mobile-nav-link,.mobile-accordion-btn,.mobile-sub-link')){p('padding-inline',Math.min(pl,5)+'px');p('padding-block',Math.min(pt,3)+'px')}else p('padding-block',Math.min(pt,4)+'px')}
document.documentElement.classList.add('v3')},[fs.readFileSync(__dirname+'/v3.css','utf8'),SEL]);await pg.waitForTimeout(250)};
```

## Version 4 rules (on top of Version 3)

```js
// version 4 = version 3 (buttons untouched) + larger small text everywhere else
const V=require('./lib3.cjs');
const undo4=pg=>pg.evaluate(()=>{for(const e of document.querySelectorAll('[data-v4]')){e.setAttribute('style',e.dataset.v4);if(!e.dataset.v4)e.removeAttribute('style');delete e.dataset.v4}});
exports.SEL=V.SEL;
for(const k of ['today','v2','v3'])exports[k]=async pg=>{await undo4(pg);await V[k](pg)};
exports.v4=async pg=>{await undo4(pg);await V.v3(pg);return pg.evaluate(S=>{
const els=new Map(),w=document.createTreeWalker(document.body,4);let n;
while(n=w.nextNode()){const e=n.parentElement;if(!n.data.trim()||!e||els.has(e)||e.closest('script,style,.sr-only,[inert],nextjs-portal,[data-cookie-notice],svg,select,option')||e.closest(S)||e.closest('.site-header-brand-mobile,.shop-card-image-arrow,.nav-link'))continue;const c=getComputedStyle(e),f=parseFloat(c.fontSize);if(!e.offsetWidth&&!e.getClientRects().length||f>=15.9)continue;
const up=c.textTransform==='uppercase',ls=parseFloat(c.letterSpacing)/f||0,card=e.closest('.modern-product-card');let to,l=null;
if(e.closest('.shop-card-brand-tag'))to=10;else if(card)to=f<10?11:12.5;
else if(up){to=/\/ (oz|onza)/i.test(e.textContent)?11.5:f<9.2?12.5:f<11.9?13.5:f<12.6?(e.closest('header')?13:14.5):f<14.5?15.5:f;l=Math.min(ls,.16)}
else if(f<10&&/©|naplesestatejewelry\.com|Surette/.test(e.textContent))to=12;
else to=f<10?13:f<13?14.5:f<14.6?16:f<15.9?16.5:f;
if(e.closest('main[data-no-cookie-notice]')&&up)l=Math.min(ls,.08);
if(to>f)els.set(e,{f,to,l,up})}
const lines=e=>{const g=document.createRange();g.selectNodeContents(e);const y=[...g.getClientRects()].filter(r=>r.width>1).map(r=>(r.top+r.bottom)/2).sort((a,b)=>a-b);let k=y.length?1:0;for(let i=1;i<y.length;i++)if(y[i]-y[i-1]>7)k++;return k};
const rowOut=e=>{let p=e;for(let i=0;i<3&&p&&p!==document.body;i++,p=p.parentElement)if(p.scrollWidth>p.clientWidth+1&&p.clientWidth>0&&getComputedStyle(p).display!=='inline')return true;return e.getBoundingClientRect().right>innerWidth+1&&!e.closest('[class*=testimonial]')};
for(const [e,o] of els){let p=e.parentElement;while(p&&p!==document.body){const q=els.get(p);if(q&&Math.abs(q.f-o.f)<.1&&!o.up){o.tie=q;break}p=p.parentElement}o.k=lines(e);o.out=rowOut(e);if(/©/.test(e.textContent)&&e.tagName==='P')o.k=2}
const set=(e,o)=>{e.style.setProperty('font-size',o.to+'px','important');if(o.l!==null)e.style.setProperty('letter-spacing',o.l+'em','important')};
for(const [e,o] of els){e.dataset.v4=e.getAttribute('style')||'';set(e,o)}
for(let i=0;i<12;i++){const bad=[...els].filter(([e,o])=>!o.tie&&o.to>o.f&&((o.k===1&&lines(e)>1)||(!o.out&&rowOut(e))));if(!bad.length)break;for(const [e,o] of bad){o.to=Math.max(o.f,o.to-.5);if(o.l!==null)o.l=Math.max(.02,o.l-.02)}for(const [e,o] of bad)set(e,o);for(const [e,o] of els)if(o.tie&&o.to!==o.tie.to){o.to=o.tie.to;set(e,o)}}
return [...els].map(([e,o])=>({t:e.textContent.trim().replace(/\s+/g,' ').slice(0,30),f:o.f,to:o.to,k:o.tie?9:o.k,k2:lines(e),out:!o.out&&rowOut(e),up:o.up}))},V.SEL)};
```
