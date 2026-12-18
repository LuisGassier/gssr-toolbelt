# pda.archi — a full-bleed building film opens into a cream-and-black editorial project index

> **Draft.** Measured facts from `teardown.mjs --deep` (2026-12-18). Mechanism, journey and take / do-not-take are a first reading by OpenCode (DeepSeek V4.1 Flash) from the teardown and the filmstrip; the owner should review. Awwwards Site of the Day, 2026-12-05 (seen on awwwards.com).

- **id:** `site-pda-archi` · **kind:** site · **url:** https://pda.archi/en · **captured:** 2026-12-18
- **surface:** landing (architecture firm) · **axes:** Editorial print · realism 3 · Editorial grid · Choreographed reveal + Scroll-linked formation
- **tech seen:** Lenis (dom, bundle), GSAP (bundle), ScrollTrigger (bundle) · no WebGL/canvas measured

## Mechanism (draft)
A full-bleed project film carries the firm's name across the first screen; the wheel then moves through stacked editorial chapters — firm statement, project photographs with metadata, expertise list, testimonial, news — on alternating cream and near-black fields while a paused film scrubs with the scroll.

## First viewport
H1 begins "PDA, Partners & Dalous Architecture, an architecture and interior architecture firm in Paris…" (cut to 80 characters in the teardown). CTAs: "Contact us", "Discover". Measured nav: Home, Projects, Expertise, Studio, Team, Digital Lab, News, Contact us, agence@pda.archi, job@pda.archi, +33 1 59 04 10 98. `hero-1440.png`: full-bleed warm rooftop-terrace render/film with people and the Eiffel Tower left; P·DA logo top-left, nav along the top, cream "Contact us" pill top-right; "Partners & Dalous Architecture" spaced across the middle in white; bottom-right "Transform uses, keep the identity." and "Discover"; bottom-left three round project thumbnails; bottom progress line. `hero-390.png`: same building film with stacked type and a round menu button. Measured page: 1 viewport tall, 8 sections (virtual scroll); scroll line reads "no page scroll (single screen or virtual scroll)".

## Journey (from the strip)
Hero terrace film → cream editorial page with the big black PDA firm statement across columns, tiny metadata and a small project strip → project sequence on cream with large building photos alternating left/right and address/year labels → dark expertise list ("Refurbishment", "Architecture", "Interior Architecture & Design", "Works Supervision", "CSR Commitments") with a small green image block and "Discover our expertise" → cream testimonial quote with "Discover more" → "Our news" with a photo of runners and news entries (Run Club, Elevator Race, 115 Cardinet, 187 Valmy) → dark footer with P·DA logo, "An idea a project? Let's talk about it!", link columns, newsletter field and legal line.

## Layout and navigation
- Max container ~—px · breakpoints 640, 768, 1024, 1025, 1280, 1920px · section padding 20px / 0px; 0px / 20px; 20px / 32px · gaps 4px, 8px, 16px, 20px, 52px
- Fixed/sticky: two fixed full-viewport divs and a fixed header; two sticky top stages (1440×900) and a sticky bottom element (461×56)
- At 390px: menu button `button.bg-light-grey.relative`; horizontal overflow no; `menu-390.png` captured
- Scroll evidence measured with `--deep`: virtual scroll (high; `scrollY` stayed 0, 80.75% of pixels changed per wheel step), scrubbed video (high; a paused video changed time between scroll steps), sticky stage (medium; 2 sticky elements ≥ 90% of the viewport). Files fetched while scrolling: 11 requests, 27,608 KB (Script 2, Media 1, Image 8).
- Navigation: fixed header with text links and a cream "Contact us" pill; bottom sticky progress/CTA; skip link first in tab order; a project-logic editorial index replaces cards in a grid for much of the page.

## Type, colour, material
- SequelSans only (500/600): 60px/600 for the firm statement, 48px/600 (leading 57.6px) for the hero line, 36px/600 for the testimonial, 24px and 20px for titles, 15px, 13px and 11px uppercase labels. Sizes in use: 60px, 48px, 36px, 24px, 20px, 15px, 13px, 11px.
- Text colours: `#161616`, `#eceae5`, `#c2bcad`. Backgrounds: `#eceae5` (body), `#161616`, `#272726`. Borders: `#e3e0d9`, `#161616`, `#eceae5`.
- Radii: 100px ×7, 3.35544e+07px ×4, 20px ×1 · shadows: none visible · blend/filters: — · font-display: swap.
- Captured CSS custom properties are cookie-consent `--cc-*` tokens; no bespoke design tokens were captured.
- Reading: cream paper and near-black fields, one neutral grotesk, large architectural photography/video and pill buttons; type weights stay at 500–600 rather than display black.

## How it is made
Lenis, GSAP and ScrollTrigger (all seen in DOM/bundle); no WebGL/canvas. Videos: 27,347 KB, 27,347 KB, 0 KB, 0 KB. Weight: 62 requests, 55,956 KB (Document 1/57 KB, Script 35/348 KB, Font 2/34 KB, Image 14/812 KB, Media 4/54,694 KB); third parties: pub-4eb76b4c2c124155a2007833883a25f3.r2.dev, cdn.sanity.io, static.cloudflareinsights.com. Reading: real architectural photography/video from a Sanity CDN in a type-led grid; no 3D models, no Blender needed.

## Motion and interaction
- CSS transitions: `opacity 0.35s cubic-bezier(0.23, 1, 0.32, 1)` ×29; `opacity 0.45s cubic-bezier(0.23, 1, 0.32, 1)` ×16; `transform, translate, scale 0.7s cubic-bezier(0.23, 1, 0.32, 1)` ×14; `transform, translate, scale 1s cubic-bezier(0.23, 1, 0.32, 1)` ×6; `scale, background-color, border-width 0.7s cubic-bezier(0.23, 1, 0.32, 1)` ×5.
- CSS animations: — · @keyframes 0 · durations: .15s×10, .25s×6, .35s×3, 0s×1, .3s×1, 1s×1, .5s×1, .7s×1 · easings: ease-out×25, cubic-bezier(.23,1,.32,1)×4, ease-in-out×4, cubic-bezier(.4,0,.2,1)×2.
- Ambient life: 93.47% of pixels change in 1.2 s with nobody touching it; rAF 94/s at idle; WAAPI calls 0; audio contexts 0. Listeners include scroll×35, resize×34, mouseenter×39, mouseleave×39, visibilitychange×7, keydown×6.
- Features: @property, backdrop-filter, clip-path, mask, prefers-reduced-motion, hover/pointer media queries, modern colour, will-change.
- **Cursor:** native · values: auto×366, pointer×266, grab×6, text×1.
- **Hover:** Contact us scales to 1.04 (3.96% of pixels); Discover children changed (2), 0.21%; Home / Projects no visible change.
- **Keyboard:** 10 stops, focus lost 0×, 0 without visible focus change (1px auto rgb(0, 95, 204); 10 checked by pixels); first stop "Skip to content".

## Take / do not take
- **Take:** a full-bleed project film as hero with the firm's own name typeset across it; cream and near-black alternating chapters with large 500/600 grotesk statements; project rows as asymmetric image/text pairs with tiny metadata; a sticky stage for virtual scroll; persistent pill contact CTA and visible skip link.
- **Do not take:** the architecture photos, render or films, the PDA name and projects, the French contact content, the 56 MB media load.

## Known weaknesses (measured)
- LCP 696ms (p) · CLS 0.001 · long tasks 0 (longest 0ms).
- No-JS: 4,502 characters of text and an h1 (`nojs.png`) · reduced motion: 0 animations running, rAF 94/s, 91.94% of pixels change in 1.2 s → **still visibly animating** (the films keep playing).
- Overlays over the page: none seen.
- Accessibility basics: h1×1 · images without alt 0 · buttons without a name 0 · links without a name 5 · skip link yes · landmarks header, nav, main, footer.
- Weight: 62 requests / 55,956 KB (Media 4 / 54,694 KB); 11 requests / 27,608 KB load during scroll.
