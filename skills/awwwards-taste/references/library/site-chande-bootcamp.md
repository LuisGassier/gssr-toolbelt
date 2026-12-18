# chandebootcamp.com — three days of a design retreat unfold as scrolling spreads of portraits, tickets, pixel grids and a timetable

> **Draft.** Measured facts from `teardown.mjs --deep` (2026-12-18). Mechanism, journey and take / do-not-take are a first reading by OpenCode (DeepSeek V4.1 Flash) from the teardown and the filmstrip; the owner should review. Awwwards Site of the Day, 2026-11-30 (seen on awwwards.com).

- **id:** `site-chande-bootcamp` · **kind:** site · **url:** https://www.chandebootcamp.com/ · **captured:** 2026-12-18
- **surface:** landing (a design community retreat) · **axes:** Collage / handmade · realism 1–2 · Editorial grid · Choreographed reveal + Scroll-linked formation
- **tech seen:** GSAP (runtime, script url, bundle), Lenis (runtime, dom, script url, bundle), Barba (runtime), Barba.js (dom, script url, bundle), three.js (script url, bundle), ScrollTrigger (bundle), Draco / KTX2 / GLTF (bundle) · canvas contexts: 2d, webgl2, webgl · WebGL/canvas 1440×988 absolute, 176×225 ×4, 177×226 absolute, 760×112 absolute

## Mechanism (draft)
The page walks through the retreat's three days as a sequence of full-screen spreads — people, tickets, workshops and a 12-event timetable — while two ticket buttons and a progress strip stay fixed.

## First viewport
H1: "CHANDE BOOTCAMP BY. MINGG". CTAs measured: "BECOME A PARTNER", "REGISTER FOR THE NEXT EVENT", "Menu", "Ảnh trước", "Ảnh sau", "Cảm nhận trước"; nav: "EXPLORE GALLERY", "ABOUT US". `hero-1440.png`: asymmetric split — left a dark/green/cream pixel-grid collage with speaker portraits and labels (01 KENNY HO, 02 HUY PHAN, 03 TAM DO), small event block ("2-4 OCTOBER / KE RETREAT - HANOI, VN / A COMMUNITY CONNECTING EVENT FOR VIETNAMESE DESIGNERS IN THE MOST PEACEFUL WAY") and a "VIDEO RECAP" thumbnail; right a cream field with a black pixel "M" mark, the huge black title "CHANDE BOOTCAMP BY. MINGG" and "(©26)", partly overlapped by two portraits; top bar "CHANDE BOOTCAMP", "HANOI 05:53 GMT+7", tabs GALLERY and ABOUT, green square icon; bottom "SCROLL MORE" pill. Measured page: 22.1 viewports tall, 13 sections; scroll: native position, smoothed (Lenis).

## Journey (from the strip)
Portrait/pixel-grid hero → black spread "AN EVENT FOR ALL DESIGNERS TO CONNECT. LISTEN & SHARE SHOW (THE LOVE)" with green highlights → cream ticket/pass on a log with "06 YEARS / CHANDE." → photo spread of attendees making crafts → "03 DAYS" sticker over a table photo with "WORKSHOP CHILL & FUN" ticket and "I'M IN" stamp → "IMMERSED IN NATURE" sticker over a forest photo → statement "AMID THE RELENTLESS RISE OF AI. WE LONG FOR A SPACE ROOTED IN NATURE. A PLACE OF DEEP STILLNESS. HERE WE SLOW DOWN TOGETHER…" in black/green/ghost type → cream spread with two green/dark circles and a list of roles ("ART DIRECTOR, STUDIO FOUNDER, BRAND DESIGNER, AWARDS WINNER, PRODUCT DESIGNER, PLAYER, MOTION DESIGNER, 3D DESIGNER, PHOTOGRAPHER") → black/green striped spread "(12) EVENTS AT BOOTCAMP" with circles → cream spreads staging event tickets and posters (Designers' Assemble, Khet, Birthday, Chande) → "KICK-OFF SETTLE IN GET TO KNOW EACH OTHER WORKSHOP-001: DAS BY LUMEN STU. CHAN-PARTY" with 02 OCT / 12:20 → "WAKE UP JOIN ME IN NATURE WORKSHOP-002: AI ERA BY EVERFIT CHANDE-NIGHT" with photo and 03 OCT → black/green dot strip with sticker collage ("CHILL", "DRINK", "FOOD", "PHOTO BOOTH", "CINEMA") → attendee quote "SPENDING DAYS WITH 40+ STRANGERS WAS TOUGH FOR SOMEONE LIKE ME…" over cream/green portraits → black spread with white ribbons/pixel fragments and "EXCHANGE MEMORY GIFTS FAREWELL GET BACK - SAY GOODBYE TO CHANDE" + BECOME A PARTNER / REGISTER FOR THE NEXT EVENT.

## Layout and navigation
- Max container ~—px · breakpoints 359, 599, 704, 899, 900, 1023, 1728, 1920px · section padding 0px / 0px; 30px / 30px · gaps 12px, 18px, 2px, 3px, 24px, 8px
- Fixed/sticky: a fixed 1440×900 layer; `div.hero__scroll` (sticky, 110×8); four `figure.hero-card` (sticky, 176×267/268)
- At 390px: menu button `button.cl__menu`; horizontal overflow no; `menu-390.png` captured
- Scroll evidence measured with `--deep`: a full-viewport canvas/WebGL scene on screen while the page scrolls (low; 54.6% of pixels change per step, whether the scene responds is not proven), DOM motion driven by transforms (medium; ~6 elements change transform per step), sticky stage (medium; 3 sticky elements ≥ 90% of the viewport). Files fetched while scrolling: 9 requests, 95 KB (Image 9).
- Navigation: fixed top bar with wordmark, Hanoi time, GALLERY/ABOUT tabs and menu; a persistent bottom ticket bar with two CTAs; a slim sticky scroll-progress mark at the hero; event tickets and posters act as the section markers.

## Type, colour, material
- Phudu (display) at 80.0242px/700 uppercase (leading 64.0194px) and 79.5px/700 h2, 60px/700 blockquote, 36px/700 h3, 14.3647px/600 labels, 12px/500 labels; Geist Mono at 12px/500 uppercase labels (leading 11.52px) and 10.5px/500 captions. Sizes in use: 80.0244px, 80.0242px, 79.5px, 60px, 36px, 15px, 14.3647px, 12px, 10.5px.
- Text colours: `#ffffff4d`, `#838b89`, `#000000`, `#0e1813`, `#fffef8`, `#112020`, `#ffffff`, `#e1e0d8`. Backgrounds: `#fffef8`, `#000000`, `#f4f3eb` (body), `#4a3520`, `#e0e0d8`, `#0f1513`, `#182220`, `#68f12b`. Borders: `#00000000`, `#f4f3eb33`.
- Radii: 99px ×58, 999px ×3, 50% ×3 · shadows: rgb(35, 108, 60) 0px -1px 0px 0px; rgb(24, 34, 32) 0px -1px 0px 0px; rgb(104, 241, 43) 0px -1px 0px 0px · blend/filters: lighten.
- Fonts loaded: Phudu 500/600/700, Geist Mono 500, Google Sans Flex 700 · font-display: swap/block. CSS variables: `--cream: #f4f3eb`, `--panel: #1b2625`, `--green: #245535`, `--lime: #68f12b`, `--ink: #0f1513`, `--bar: 64px`.
- Reading: cream paper, black ink and a lime green accent (#68f12b) with dark green panels; pixelated dither grids, cut-out portraits, photo strips, paper tickets and stickers create a zine/scrapbook surface; heavy condensed uppercase display type with mono captions.

## How it is made
GSAP, Lenis, Barba.js and ScrollTrigger (runtime/bundle), three.js (script url/bundle), Draco / KTX2 / GLTF; canvases 2d/webgl2/webgl at 1440×988 and small 176×225 cards. Heavy assets: no 3D/model files; video 2,263 KB. Weight: 243 requests, 20,243 KB (Document 1/22 KB, Stylesheet 5/63 KB, Script 43/640 KB, Font 6/53 KB, Image 167/14,545 KB, Media 1/2,263 KB, Fetch 14/2,619 KB, XHR 5/37 KB); third parties: cdnjs.cloudflare.com, cdn.jsdelivr.net, static.cloudflareinsights.com. Reading: the weight is 167 image assets and one video; a Blender-free route is cutout photo assets, dither/pixel-grid shaders or CSS masks, paper ticket graphics and GSAP/ScrollTrigger reveals.

## Motion and interaction
- CSS transitions: `color, background-size 0.15s ease` ×50; `scale, filter 0.2s cubic-bezier(0.2, 0.7, 0.2, 1)` ×16; `background-size, color, opacity 0.45s cubic-bezier(0.65, 0, 0.35, 1)` ×15; `color 0.6s ease` ×4; `opacity, background-size 0.2s ease` ×4.
- CSS animations: `hs-pills 2.92s linear ∞` ×3; `hero-dot 1.6s ease-in-out ∞` ×3; `hs-dots 3.32s linear ∞` ×2; `hs-pills-sm 2.92s linear ∞` ×1; @keyframes 12 (hero-dot, cmenu-ln, hs-pills, hs-pills-m, hs-pills-sm, hs-pills-ag, hs-dots, hs-line-grow); durations .2s×16, .35s×15, .3s×11, .25s×10, .45s×9, .6s×7, .4s×5, .9s×4.
- Ambient life: 27.8% of pixels change in 1.2 s with nobody touching it; GSAP 0 tweens alive; rAF 180/s at idle; WAAPI calls 36; audio contexts 0. Listeners include pointermove×28, resize×23, scroll×17, pointerdown×5, keydown×4.
- Features: @property, backdrop-filter, mix-blend-mode, clip-path, mask, perspective / 3D, prefers-reduced-motion, hover/pointer media queries, :focus-visible, will-change.
- **Cursor:** teardown reports native; values: a custom SVG arrow cursor data URL 4 4 and auto×649; no follower to time.
- **Hover:** EXPLORE GALLERY color/border/backgroundSize, 26.69% of pixels; ABOUT US 24.35%; BECOME A PARTNER box-shadow inset, 1.98%; REGISTER 0%; body link "[ MINGG PATREON ]" 3.44%.
- **Keyboard:** 10 stops, focus lost 0×, 0 without visible focus change (1px auto rgb(0, 95, 204); 10 checked by pixels); first stop "VIDEO RECAP".

## Take / do not take
- **Take:** plan an event page as day-spreads with one ticket/prop per spread; keep two persistent CTAs and a tiny progress bar; use the event's own artefacts (tickets, passes, stickers, photos) as layout components; mix a single display face with mono captions; stamp/sticker labels over full-bleed photos for orientation.
- **Do not take:** the Chande name, speaker photos, illustrations, Vietnamese copy, the cream/lime palette, the pixel-grid logo mark, the 20 MB image set.

## Known weaknesses (measured)
- LCP 1,040ms (div) · CLS 0 · long tasks 4 (longest 473ms).
- No-JS: 3,227 characters of text, h1 "CHANDE BOOTCAMP BY. MINGG" (`nojs.png`) · reduced motion: 34 animations running, rAF 120/s, 1.56% of pixels change in 1.2 s → **still visibly animating**.
- Overlays over the page: none seen.
- Accessibility basics: h1×1 · images without alt 0 · buttons without a name 0 · links without a name 0 · skip link no · landmarks nav, main, footer.
- Weight: 243 requests / 20,243 KB; 9 requests / 95 KB load during scroll.
