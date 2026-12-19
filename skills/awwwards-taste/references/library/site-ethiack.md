# ethiack.com — a security dossier plays inside a persistent developer console

> **Draft.** Measured facts from `teardown.mjs --deep` with `--remove "#exc-overlay"` (2026-12-18; the removal cleared the later "Free Exposure Check" modal that covered the strip). Mechanism, journey and take / do-not-take are a first reading by OpenCode (DeepSeek V4.1 Flash) from the teardown and the filmstrip; the owner should review. Awwwards Site of the Day, 2026-12-12 (seen on awwwards.com).

- **id:** `site-ethiack` · **kind:** site · **url:** https://ethiack.com/ · **captured:** 2026-12-18
- **surface:** landing (a cybersecurity platform) · **axes:** Instrument / HUD · realism 2–3 · Workbench · Scroll-linked formation (scrubbed video) + Ambient life
- **tech seen:** Lenis (runtime, dom), Nuxt (runtime), ScrollTrigger (bundle), three.js (bundle), Framer Motion / motion (bundle), Rive (bundle) · canvas contexts: webgl2, 2d · WebGL/canvas 1440×1260 absolute, 563×678 static, 452×334 static

## Mechanism (draft)
A cybersecurity landing framed as a developer console: a persistent terminal log on the right and a tab strip across the top track a scrollable dossier where a night city scene, typographic threat statements, product claims and data cards replace each other.

## First viewport
H1: "AI Offensive Security. Proven, Continuous." Measured CTAs: "BLUE PHARMA", "UNIVERSIDADE DO PORTO", "ANA AEROPORTOS", "Use Cases", "Platform", "Info Hub"; nav: "Try Ethiack". `hero-1440.png`: dark scanlined night city panorama with red exploit tags over buildings, large green headline top-left, a paragraph and outlined "Try Ethiack" button top-centre-right, a fixed right-hand "Console.log" code sidebar with line numbers, a thin top tab strip ("Index.page / Issue.section / Hackian.section / SeeTestAct.section / Platform.section / UseCases.section"), and a floating mint-green bottom nav (Ethiack logo, Platform, Hackian, Use Cases, Pricing, About, Info Hub, Login, + Try). Measured page: 20.4 viewports tall, 3 sections; scroll: native position, smoothed (Lenis).

## Journey (from the strip, with the modal removed)
Hero city + code console → dark stage with a short statement ("Ethiack is leading the future of proactive cybersecurity. Hackian continuously maps your attack surface…") and an email field with a button (it reads as a newsletter sign-up) → typographic sequence in a framed rectangle: "ATTACKERS MOVE FASTER" → "EXPOSURE KEEPS GROWING" (red duplicated ghost) → "EXPLOITABILITY IS UNCLEAR" → green "THE SOLUTION" + "AI PENTESTING AGENT COMBINES FREQUENCY AND DEPTH TO BRING EXPLOITABILITY…" → pale green "MEET" typographic spread with a cropped figure and "PENTESTING WITHOUT SCHEDULES, SNAPSHOTS, OR MANUAL TRIAGE." → stats/illustration screen (big numerals including 98.4 / 99.3%, "Saves by Preventing Cyber damage", "Explainable Findings Reported", "+150M€", "150K") → dark red/black product panels with "SEE / TEST / ACT" tabs and text blocks → black "THE PLATFORM FOR AUTONOMOUS OFFENSIVE SECURITY" → laptop image "HOW ORGANIZATIONS…" → six-card platform grid (Attack Surface Management, Adversarial Exposure Validation, Pentest as a Service, Risk-Based Vulnerability Management, Risk Exposure Management, Compliance & Reporting) with "Meet the Platform" → dark "VALIDATE YOUR EXPOSURE BEFORE ATTACKERS DO." + "Try Ethiack 30-day free trial. No commitment." → bright green "ACTIVATE AI PENTESTING" with big wireframe perspective type and two buttons.

## Layout and navigation
- Max container ~1260px · breakpoints 400, 410, 601, 640, 743, 900, 1023, 1280, 1290, 1440, 1510, 1700, 2000px · section padding 0px / 0px · gaps 12px, 6px, 5px, 4px, 24px, 56.55px
- Fixed/sticky: `div.shader-container` (sticky, 1260×900); `div.item` (sticky, 1260×900); `span.gradient` (sticky, 1440×1080); three `div.top-container` (sticky, 1040×97)
- At 390px: menu button not found; horizontal overflow no
- Scroll evidence measured with `--deep`: scrubbed video (high; a paused video changed time between scroll steps), a full-viewport canvas/WebGL scene on screen while the page scrolls (low; 29.23% of pixels change per step, whether the scene responds is not proven), sticky stage (medium; 4 sticky elements ≥ 90% of the viewport). Files fetched while scrolling: 4 requests, 7,522 KB (Media 4).
- Navigation: top tab strip labels page sections as code files; fixed right console panel logs lines that change; floating bottom pill nav keeps Platform, Hackian, Use Cases, Pricing, About, Info Hub, Login and Try available throughout; "Try Ethiack" is repeated in hero and closing screen.

## Type, colour, material
- fk-grotesk-regular / fk-grotesk-light / fk-grotesk-mono / fk-display: 16px/400 body (leading 17.6px), 18px/400 list text, 33.45px/400 light h3 (leading 36.795px), 14px/400 labels, 23.25px/400 h2, 10px/400 mono code, 16px/400 uppercase strong/buttons, 12px/400 mono "Try Ethiack".
- Sizes in use: 158.2px, 155.85px, 109.15px, 86.05px, 58.05px, 51.85px, 44.7px, 42.9px, 39.45px, 33.45px, 32.6px, 23.25px, 18px, 16px.
- Text colours: `#ffffff`, `#112529`, `#ffffff66`, `#c8ffd9`, `#5eff88`, `#3a6063`, `#547165`, `#6b8176`. Backgrounds: `#061217`, `#0e1f22`, `#5eff88`, `#e7ffed`, `#112529` (body `#0b191b`). Borders: `#dcffe5`, `#5eff88`, `#0b191b`, `#6b8176`, `#112529`.
- Radii: 12.4px ×58, 16px ×39, 13px ×20, 26.3px ×12, 27.25px ×3, 100% ×2 · shadows: none · blend/filters: difference, invert(1), backdrop blur(20px), backdrop blur(32px), backdrop blur(10px).
- Fonts loaded include fk-grotesk-light/medium/mono-medium/regular, fk-grotesk-mono, fk-raster-blended, fk-raster-rounded, fk-display (all measured) · font-display: swap/auto. CSS variables include semantic greens, `--color-geral-yellow: #ffdea6`, `--color-geral-red: #7c2329`, `--color-infection-detected: #ff0015`, `--color-muted-green-50…900`.
- Reading: near-black green fields with mint `#5eff88` as the only bright accent; monospace labels and green-on-black terminal chrome; photographic night-city footage treated with scanlines, grain and red exploit tags; the palette stays dark until the final huge green activation panel.

## How it is made
Lenis, Nuxt, ScrollTrigger, three.js, Framer Motion / motion and Rive (runtime/bundle); canvases 1440×1260 absolute, 563×678 static, 452×334 static (webgl2, 2d). Heavy assets: two `.riv` Rive files; video 7,522 KB, 327 KB, 20 KB, 17 KB. Weight: 224 requests, 11,735 KB (Document 2/52 KB, Stylesheet 31/71 KB, Script 79/1,566 KB, Font 10/456 KB, Image 16/172 KB, Media 18/7,905 KB, Fetch 59/1,457 KB, XHR 4/7 KB); third parties include media.ethiack.com, HubSpot forms, Google Tag Manager, Cookiebot, Sanity CDN, Twitter ads, Cloudflare insights, Umami, Plausible, Google Fonts, t.co. Reading: the footage and Rive animations carry the show; a Blender-free version would use a graded video/canvas scene, a terminal-style sidebar built from real DOM, and CSS/SVG text frames rather than 3D.

## Motion and interaction
- CSS transitions: `color 0.5s cubic-bezier(0.23, 1, 0.32, 1)` ×14; `all 0.3s cubic-bezier(0.23, 1, 0.32, 1)` ×10; `transform 0.3s cubic-bezier(0.23, 1, 0.32, 1)` ×7; `transform, background-color 0.3s …` ×7; `background-color 0.5s …` ×7.
- CSS animations: `fadeIn-e1ddc3ec 0.2s ease-out` ×18; `loop-7d08c8be 111.575s linear ∞` ×1; @keyframes 21 (loop, back-btn-in, fadeIn, rotate-3d, fade-out, fade-in, fadeOutOverlay, rotate-3d); durations .5s×71, .3s×64, 1s×10, .1s×9, 9999s×8, .25s×5, .4s×4.
- Ambient life: 9.23% of pixels change in 1.2 s with nobody touching it; rAF 184/s at idle; WAAPI calls 0; audio contexts 0. Listeners include resize×88, pointerenter×41, mouseenter×29, mouseleave×23, scroll×16, visibilitychange×15, wheel×10, keydown×8.
- Features: backdrop-filter, mix-blend-mode, clip-path, mask, perspective / 3D, prefers-reduced-motion, hover/pointer media queries, :focus-visible, modern colour, text-wrap balance/pretty, custom cursor (cursor:none), will-change.
- **Cursor:** native · values: auto×1338, pointer×379, text×1.
- **Hover:** Try Ethiack children changed (3), 60.37% of pixels; BLUE PHARMA 1.15%; UNIVERSIDADE DO PORTO 1.98%; Attack Surface Management card background fades 19.31%; "Know more about Hackian" children changed (3), 9.55%.
- **Keyboard:** 10 stops, focus lost 0×, 8 without visible focus change (10 checked by pixels); first stop "Try Ethiack".

## Take / do not take
- **Take:** a persistent console panel that logs the story as you scroll; tabs labelled like source files that mark where you are; one code/terminal frame around an otherwise ordinary scrolling landing; a single mint accent on near-black; a closing full-bleed green panel to flip the tone.
- **Do not take:** the Ethiack product names, the city footage, the Rive assets, the terminal copy, the dark-green palette, the 224-request third-party stack.

## Known weaknesses (measured)
- LCP 380ms (span) · CLS 0 · long tasks 3 (longest 470ms).
- No-JS: 5,691 characters of text, h1 present (`nojs.png`) · reduced motion: 21 animations running, rAF 184/s, 3.27% of pixels change in 1.2 s → **still visibly animating**.
- Overlays over the page: none seen after removing `#exc-overlay`; without `--remove` a "FREE EXPOSURE CHECK" modal covered the second half of the strip.
- Accessibility basics: h1×1 · images without alt 2 · buttons without a name 0 · links without a name 15 · skip link no · landmarks header, main, footer; 8 of 10 Tab stops show no visible focus.
- Weight: 224 requests / 11,735 KB; 4 requests / 7,522 KB load during scroll.
