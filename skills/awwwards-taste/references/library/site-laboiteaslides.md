# laboiteaslides.fr — scrolling turns the agency site into a deck of full-screen slides

> **Draft.** Measured facts from `teardown.mjs --deep` (2026-12-18, re-run after the teardown scroll-reset fix; the journey was checked against `strip.png`). Mechanism, journey and take / do-not-take are a first reading by OpenCode (DeepSeek V4.1 Flash) from the teardown and the filmstrip; the owner should review. Awwwards Site of the Day, 2026-11-23 (seen on awwwards.com).

- **id:** `site-laboiteaslides` · **kind:** site · **url:** https://laboiteaslides.fr/ · **captured:** 2026-12-18
- **surface:** landing (a PowerPoint agency) · **axes:** Flat graphic / poster · realism 1–2 · Deck · Scroll-linked formation + Ambient life
- **tech seen:** Lenis (runtime, dom, bundle), GSAP (bundle), ScrollTrigger (bundle), SplitText (bundle), three.js (bundle), Draco / KTX2 / GLTF (bundle) · canvas contexts: webgl2 · WebGL/canvas 1440×900 fixed

## Mechanism (draft)
The visitor scrolls through a deck of full-screen slides: each section replaces the previous one in the whole viewport with one message, its own field colour and a 3D shard, while fixed slide controls and a permanent quote button stay in reach.

## First viewport
H1 in the DOM reads empty; CTAs measured: "Demander un devis", "Découvrir", "Menu Fermer", "Afficher en pleine écran", "Diapositive précédente", "Diapositive suivante". `hero-1440.png`: a vivid purple field with scattered translucent glass shards, giant uppercase display type "LES MEILLEURES IDÉES FONT L'AVENIR" (white on the first two lines, near-black on the third), the "la boite à slides" logo top-left, a "Menu" pill top-centre, a white "Demander un devis" pill top-right, a small floating speaker video card bottom-left with a "+" circle, and rotating circular "Scrolly Scrolly" text bottom-right. Measured page: 40.2 viewports tall, 26 sections; scroll: native position, smoothed (Lenis).

## Journey (from the strip)
Purple hero slide → white slide "QUAND ELLES SONT BIEN PRÉSENTÉES." → white statement "La boite à slides® : seule agence au monde certifiée ISO 9001…" → green slide "Notre agence PowerPoint amplifie le retentissement des présentations stratégiques des leaders…" with an abstract glass structure → green client grid (Safran Electronics & Defense, Adidas, Marriott, Lipton, Brasseries Kronenbourg, Nissan, Viridien, Upciti) → white statistical marquee "DEPUIS 2002 ● ISO 9001 ● 5/5 NOTE GOOGLE AVIS ● +8 000 PROJETS ● 85% DE RÉACHAT" with blue text → cyan "0 retard sur +8 000 projets. Nous utilisons la rigueur de l'ISO 9001 pour sécuriser vos calendriers." → cyan "La preuve ultime d'un rendu maîtrisé ? Un taux de réachat de 85%…" → white slide with pale type → black slide with a small 3D ribbon/object → black slide with scattered project cards and "Une expérience…" → cream "TOUJOURS CARRÉS. JAMAIS FORMATÉS." with a purple "labas" card → dark navy "ENGAGÉS POUR LA QUALITÉ" with a Microsoft Office Specialist card overlay → cream FAQ "DES QUESTIONS? ON VOUS RÉPOND" accordion. Measured h2 includes "UN SEUL OUTIL, DES POSSIBILITÉS INFINIES" and client h3s.

## Layout and navigation
- Max container ~1195px · breakpoints 768px · section padding 28.0977px / 28.0977px; 0px / 0px; 68.4882px / 35.1222px; 17.5611px / 17.5611px; 540px / 0px · gaps 7.02444px, 14.0489px, 7.02444px 14.0489px, 49.171px, 0px 10.5367px, 28.0977px
- Fixed/sticky: `header#HEADER` (fixed, 1440×105); `app-loader` (fixed, 1440×900); `canvas#SYNTHRA` (fixed, 1440×900); `h1._header__subtitle` (fixed, 571×294); `app-widgets` (fixed, 1440×900); `app-container.[STICKER-A1]` (sticky, 1139×900)
- At 390px: menu button `button._button_1ifs8_61.@hover`; horizontal overflow no; `menu-390.png` captured
- Scroll evidence measured with `--deep` from the top of the page (2% → ~36% in 18 steps of a 40-viewport page; an earlier pass started at 66.5% and is superseded): a scrubbed video (high; a paused video changed time between scroll steps), a full-viewport canvas/WebGL scene on screen while the page scrolls (low; 43.03% of pixels change per step, whether the scene responds is not proven) and a sticky stage (medium; 4 sticky elements ≥ 90% of the viewport). Files fetched while scrolling: 0 requests.
- Navigation: fixed header with logo, menu pill and quote pill; DOM also exposes slide-presentation controls (previous/next slide, fullscreen, "Diapositive") so the page behaves as a deck inside the browser. The five-page menu includes Accueil, Réalisations, Nous connaître, Notre méthode, Ressources, Contact and Offres d'emploi.

## Type, colour, material
- vInter for body and UI: 13.1708px/400 text (leading 18.4391px), 15.805px/400 quotes, 13.1708px/500 Menu, 12px/500 titles. FKScreamer for display: 144.001px/700 uppercase hero (leading 108.001px), 56.1955px/700 h3, 35.1222px/700 slide titles; Arial 15.805px/500 also measured on one FAQ row.
- Sizes in use: 221.27px, 144.001px, 98.3421px, 56.1955px, 45.6588px, 35.1222px, 28.0977px, 21.0733px, 15.805px, 13.1708px, 12px, 11px.
- Text colours: `#120042`, `#ffffff`, `#6630ff`. Backgrounds: `#6630ff`, `#ffffff`, `#120042`, `#080808` (body transparent `#00000000`). Borders: `#ffffff33`, `#12004212`.
- Radii: 28.0977px ×26, 14.0489px ×17, 21.0733px ×15, 17.5611px ×7, 48px ×3, 2.13% ×2 · shadows: none · blend/filters: backdrop blur(24px), backdrop blur(90px), drop-shadow(rgba(0, 0, 0, 0.12) 10.346px, blur(100px).
- Fonts loaded: vInter 100 900, FKScreamer 400 · font-display: swap. CSS variables include `--prm1: #6630ff`, `--scd1: #01daf6`, `--scd2: #ff61f8`, `--scd3: #62f740`, `--drk1: #120042`, `--lgh1: #fff`, `--gry1: #cecece`.
- Reading: flat poster fields of purple, white, lime green, cyan and near-black; compressed uppercase display type; one glassy 3D shard model floating over the typography.

## How it is made
Lenis, GSAP, ScrollTrigger, SplitText, three.js and Draco / KTX2 / GLTF (all in runtime/bundle); fixed WebGL canvas `#SYNTHRA` 1440×900 (webgl2). Heavy assets: `/assets/models/DECIMATE%20v2_compressed-compressed.glb`, `/assets/hdr/studio_small_08_1k.hdr`; video 0 KB. Weight: 209 requests, 5,207 KB (Document 1/53 KB, Stylesheet 1/23 KB, Script 63/388 KB, Font 2/111 KB, Image 98/2,407 KB, Media 1/0 KB, Fetch 31/2,029 KB); third party: stats.sparkk.fr. Reading: the glass object is one compressed GLB plus an HDR with a fixed WebGL canvas; a Blender-free route is simple faceted glass geometry or layered SVG/canvas blur shapes over CSS fields.

## Motion and interaction
- CSS transitions: `transform, color 1.5s cubic-bezier(0.13, 0.93, 0.13, 0.93)` ×29; `color 0.25s ease-out` ×18; `opacity 0.2s ease-out` ×3; `clip-path 0.4s ease-out` ×2; `all 0.37s ease-out` ×1.
- CSS animations: `_aRotate_o7a5v_1 2s cubic-bezier(0.36, 0.84, 0.72, 0.28) ∞` ×1; @keyframes 20; durations: .27s×11, .2s×10, .5s×6, .7s×5, 1.5s×5, 2s×5, .3s×4, .25s×3; easings: ease-out×42, cubic-bezier(.13,.93,.13,.93)×8, ease-in×6, cubic-bezier(.87,.07,.87,.07)×6.
- Ambient life: 4.88% of pixels change in 1.2 s with nobody touching it; rAF 124/s at idle; WAAPI calls 0; audio contexts 0. Listeners include resize×47, mouseenter×41, mouseleave×42, pointerdown×22, scroll×15, mousemove×11, wheel×7.
- Features: @property, backdrop-filter, mix-blend-mode, clip-path, mask, perspective / 3D, prefers-reduced-motion, :focus-visible, will-change.
- **Cursor:** native in CSS, but a pointer listener and a full-viewport canvas exist — teardown warns the pointer may be drawn inside the canvas · values: auto×467, pointer×242, grab×43.
- **Hover:** "Demander un devis" changes colour/background/border, 27.5% of pixels; footer logo link 93.26% (outside computed style); nav reload link 5.12%; Découvrir and image card 0%.
- **Keyboard:** 10 stops, focus lost 0×, 0 without visible focus change (1px auto rgb(0, 95, 204); 4 checked by pixels); first stop is a link with no label.

## Take / do not take
- **Take:** a site that behaves as a real deck — each scroll chapter is one full-viewport slide with one sentence, one field colour and one object; fixed quote CTA and menu; slide controls (prev/next/fullscreen) exposed as real buttons; compressed uppercase statements that fit three or four lines.
- **Do not take:** the French agency copy, the client names, the purple/green/cyan palette, the glass shard, the PowerPoint subject.

## Known weaknesses (measured)
- LCP 2,688ms (app-title) · CLS 0.15 · long tasks 2 (longest 1,815ms).
- No-JS: 8,154 characters of text and an h1 (`nojs.png`) · reduced motion: 2 animations running, rAF 124/s, 4.46% of pixels change in 1.2 s → **still visibly animating**.
- Overlays over the page: none seen.
- Accessibility basics: h1×1 · images without alt 0 · buttons without a name 3 · links without a name 20 · skip link no · landmarks header, nav, main, footer.
- Weight: 209 requests / 5,207 KB.
