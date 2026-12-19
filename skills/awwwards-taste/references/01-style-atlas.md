# The Style Atlas: art-direction families for award-level sites

## Contents

- A · Poster-collage editorial / cinematic
- B · Terminal / dark-tech HUD
- C · Pastel 3D dreamscape / spatial stage
- D · Swiss spec-system / kinetic typography
- E · Cinematic product editorial / quiet luxury
- F · Paper-and-serif long-form journalism
- G · Toy-box 3D playground
- H · Apple-clean motion product
- I · Lo-fi sci-fi narrative OS
- J · Neo-brutalist / raw editorial *(extrapolated)*
- K · Retro-future / Y2K chrome *(extrapolated)*
- L · Organic / tactile earth *(extrapolated)*
- M · Minimal luxury atelier *(extrapolated)*
- How to blend without collage
- How to invent a new style family
- Quick selection matrix

> **v1.1 caution:** families below are vocabulary, not worlds. Do **not** pick a family by
> default or assemble a collage of them: run `10-world-building-and-frontier-territories.md`
> first, then use the atlas to name a host/guest trait. The visual habits in several observed
> families (dark HUD, mono labels, giant caps + serif italic) are now AI-era tells — check
> `09-craft-floor-and-bans.md` before applying them literally.

Use this file after world-building and before writing a direction card. Pick **one** world as the host; each family is a full system (concept → type → palette → composition → material → motion → interaction) that predicts every section of the page.

**How this file relates to the others**

- `02-typography.md` owns scale, pairing and expressive treatments; roles here are display / text / accent (mono, italic serif, pixel, script). Size ranges are the observed or intended band, not a replacement for 02 §3 tokens.
- `03-color-and-surface.md` owns palette archetypes, contrast and material stories. Starter tokens below are family-specific *extensions* (the accent idea + field/ink pairing that make the family recognisable); base roles (`field`, `ink`, `surface`, `accent`, `line`, states), radii and grain rules live in 03.
- `04-composition-and-layout.md` owns the stances (editorial grid, poster/stage, Swiss/systematic, broken/expressive, spatial/canvas, modular bento, narrative scroll). Each family names the stance it uses.
- `05-copy-and-content.md` §8 owns tone; each family names its matching tone label.
- `06-quality-gates.md` is the arbiter. A family never overrides a gate; pitfalls below are where real award sites failed those gates in the 2026 teardown of 12 live award-winning sites (accessibility/performance audit).
- `08-mechanism-bank.md` lists the 57 reusable mechanics (`M01`–`M57`) you pick from when filling the beat sheet; `awwwards-motion` and `awwwards-webgl` own implementation depth.

**Evidence key:** *Observed* = seen in the live teardown (screenshots, DOM, network, bundles). *Extrapolated* = no pure exemplar in the 12-site sample; built from adjacent observed cues and must be validated against real references before locking.

---

## A · Poster-collage editorial / cinematic
**Thesis:** The viewport is a printed poster that moves — one oversized statement crossing hard-edged colour panels, real photography and one warm accent. **Tone:** Editorial cinematic · **Stance:** poster/stage + editorial grid.
- **Type:** condensed display caps 120–200 px, line-height 0.85–0.9, tracking −0.02 em; literary serif 32–44 px for statements; neutral grotesque 12–14 px for UI; optional italic serif accent word.
- **Palette:** `field #760000` (oxblood) · `accent #f85e34` (flamingo) · `ink #eee3d1` (cream) · `ink-invert #020202` · `surface-cool #3b758b` (teal for media panels). Extends 03's *Warm editorial paper* by inverting it into a saturated red field.
- **Composition:** diagonal or stepped split panels; type crossing panel boundaries; persistent side rail; full-bleed media sections between typographic spreads; giant numbered statements.
- **Material / imagery / WebGL:** real production stills, location photography, looping muted video; optional grain; WebGL not required (Monument bundles Three.js but uses none).
- **Motion & scroll:** Lenis + ScrollTrigger; clip-mask ink switch on the hero; one pinned media section; scroll-progress fill on the rail; masked line reveals; video loops.
- **Interaction vocabulary:** rail menu toggle, circular play button over media, solid rectangular buttons with arrow glyph, timezone/local-time microcopy, client logo row in accent colour.
**Observed:** **Monument** — diagonal red / interview-video / orange-chevron hero with "READY FOR MONUMENTAL TV?" (Obviously Narrow 180 px) flipping colour per panel via clipped split text; Larken serif statement; left rail with menu + scroll fill; drumline video; Utah desert spread with rotated cream "IMAGINED IN UTAH"; black "GREAT STORIES REQUIRE GREAT TEAMS" on red. **Walton** — paper variant: 212 px SerrifCompressed over collaged reportage photos (long-form system in F).
**Pitfalls → fix:** heavy hero JPGs (374 KB+) → AVIF/WebP + `fetchpriority="high"` on the LCP still only; three `<h1>`s from duplicated responsive heroes → one real H1, duplicates `aria-hidden`; orange on oxblood borderline for small copy → body in cream, accent for display; 165 `clip-path` declarations → one mask layer per viewport; media hero without poster → poster + muted + `playsinline`, pause offscreen.
**Best for:** film/TV, studios, festivals, culture and launches with strong photography and a short, confident headline. **Avoid when:** there is no real imagery or the product is a utility app that must explain itself in bullets.

---

## B · Terminal / dark-tech HUD
**Thesis:** The site is a live console — near-black field, one signal colour, telemetry chrome everywhere, and copy written like machine output beside one plain sentence. **Tone:** Dark-tech luminous / HUD data-dense · **Stance:** Swiss/systematic + spatial stage.
- **Type:** tight grotesque 56–72 px, tracking −0.04 em, for statements; mono 11–13 px uppercase for labels, coordinates, code; optional pixel/raster display face for 1–2 words at 120–200 px; no serif or script.
- **Palette:** `field #061217` · `surface #0e1f22` · `ink #ffffff` · `accent #5eff88` (mint) or `#fc4f00` (signal orange) · `dim #547165`; duotone imagery in accent + black. Extends 03's *Night studio* + *Duotone*.
- **Composition:** persistent chrome (top tab strip, tick bar, docked pill nav, side panel); centre stage for render or stat; corner coordinates; hairline frames with `+` marks; sticky stacked cards; long scroll (18k–36k px) is acceptable here.
- **Material / imagery / WebGL:** 3D product renders or accent-duotone documentary photos; film grain/noise; glass only on pills/modals; WebGL shader background or video allowed behind DOM text, never instead of it.
- **Motion & scroll:** Lenis + ScrollTrigger; scrub-linked tick counters, pinned dials, count-ups, stacked cards, cursor-tracking coordinates, custom cursor.
- **Interaction vocabulary:** docked pill nav, spec chips/tabs, modal "instant check" with example output, mute toggle, custom cursor, copy rendered as code.
**Observed:** **Ethiack** — browser-OS framing: tab strip (`Index.page … Console.log`), fixed line-numbered console panel with code-as-copy, bottom-docked mint pill nav, FK Grotesk Light headline on `#061217` over a sticky shader cityscape, FK Raster pixel display ("ATTACKERS MOVE FASTER", "EXPOSURE KEEPS GROWING"), "Free exposure check" modal with EXAMPLE OUTPUT checklist. **Zirka** — ZRK top bar with barcode tick meter filling orange (`#fc4f00` on `#050505`), telemetry block `// TARGET ACQUIRED — 48.4647°N…`, `X: 720 / Y: 450` corners, pinned tick dial "340 km/h · SPEC. 01 | MAX SPEED", reticles and `+` marks over an orange-duotone photo, Inter Display + Geist Mono.
**Pitfalls → fix:** missing `<html lang>` (Zirka) → set it, no exceptions; CLS 0.21–0.29 from a late 842 KB video poster and 500+ images → poster with explicit dimensions + `fetchpriority`, frame budget, progressive loading; 250+ requests → self-host/merge JS, drop unused chunks; 35k px with no reduced-motion path → under PRM dials become static figures and nothing scrubs; 385 `aria-hidden` nodes (Ethiack) → keep one real readable text layer + one H1; mono under 11 px or dim grey below 4.5:1 → raise size/contrast; code panel hiding the value proposition → every HUD block pairs with one plain sentence.
**Best for:** security, AI infrastructure, defence/robotics, dev tools, hardware, data-heavy products. **Avoid when:** warmth or approachability is the brand, or there are no real metrics or product renders to instrument.

---

## C · Pastel 3D dreamscape / spatial stage
**Thesis:** One continuous 3D place the visitor moves through; HTML text floats over a soft, luminous world and a single object re-forms as the story advances. **Tone:** Collage/expressive × Dark-tech calm · **Stance:** spatial/canvas + poster/stage.
- **Type:** high-contrast variable serif in caps 80–110 px, line-height 0.8, width axis ~75, italic accent words; mono caps 11–12 px for section tags; neutral sans 14–16 px for buttons; white type directly on the world, no boxes.
- **Palette:** `field-1 #c9b6f0` (lilac sky) · `field-2 #5a1a8a` (violet grass) · `accent #9047ff` · `ink #ffffff` · `surface #f5efff` / `#2a1647` (gate + UI) · particle pink `#ff7ae0`. Extends 03's *Night studio* into pastel light.
- **Composition:** full-viewport canvas as stage; text blocks alternate left / right / bottom; pill section tags ("APPROACH", "VIBES", "DESIGN"); minimal top nav; no card grid; sections are rooms, not rows.
- **Material / imagery / WebGL:** procedural low-poly landscape (rocks, grass, reflective water, clouds), GLB props, KTX2 textures, particle-shader blob; no stock photography; audio is part of the material.
- **Motion & scroll:** Lenis virtual scroller with sticky `100dvh` screens; object morphs per chapter; ambient idle motion; audio opt-in gate; under PRM the world becomes a poster and chapters become stacked text.
- **Interaction vocabulary:** "Enter with audio / Enter without audio" gate, pill buttons, sound toggle, section tags, optional assistant orb.
**Observed:** **Emotion Agency** — lilac lake world with a purple/white particle blob reading as "6" → cube → cloud → heart across four chapters; Emotion Serif Light 96 px (wdth 75, HGHT 100), IBM Plex Mono 12 px caps, PP Neue Montreal; Howler audio behind the gate; `office.glb` 2.96 MB + KTX2; virtual scroll (`.smooth-scroll.lenis`, html/body `overflow:hidden`). **Continuance** — colder silver variant of the stance: single-viewport 3D KAIKU device over ripples, ghosted objectSans 188 px title, Roboto Mono telemetry (full OS treatment in I).
**Pitfalls → fix:** 10.4 MB before interaction (2.96 MB GLB + 1.7 MB audio) → compress GLB (Draco/meshopt), load the world after the HTML headline, defer audio until the gate is clicked; 1,225 `aria-hidden` nodes from split text → real headings/paragraphs outside the split layer; no PRM CSS rule → gate render loop and scroll mapping on `prefers-reduced-motion`; virtual scroll breaks find-in-page, anchors and back button → native-scroll fallback or non-hijacked mobile path; assistant bubble + cookie bar over hero copy → place outside the content column; titles split into spans → keep one semantic heading.
**Best for:** agencies, creative tech, launches with budget for 3D, sound design and performance tuning. **Avoid when:** content-heavy or SEO-critical pages, low-power mobile audiences, or no 3D/art-direction resource.

---

## D · Swiss spec-system / kinetic typography
**Thesis:** The page is a design-spec sheet come alive — systematic indexes, specimen cards and geometric callouts, mostly empty charcoal with a few perfect objects. **Tone:** Swiss kinetic · **Stance:** Swiss/systematic + poster/stage.
- **Type:** one custom grotesque at 11–16 px for annotation; display as custom geometric / chamfered block letterforms (a drawn logotype, not a font); labels like `(Format)`, `1.1`, `2.1`; rotated captions; no serif.
- **Palette:** `field #222222` · `surface #ffffff` · `ink #000000` · `muted #bfbfbf` · `accent #e0ddbf` (note beige) + grayscale macro photo as texture. Extends 03's *Monochrome gallery* with *brutal/raw* material.
- **Composition:** huge negative space; small white spec cards centred or offset; giant circles/dials; pill cards for variants; 90°-rotated labels; one object per fold; strict numbering (1.1 → 4.x).
- **Material / imagery / WebGL:** grayscale macro flower/grain photos inside cards; grain tile; `mix-blend-mode: hard-light`; backdrop blur on one orb; no WebGL.
- **Motion & scroll:** Lenis + GSAP; letter-level splitting (`data-letter`), scrub-linked rotation of dials and cards, long voids between reveals, physics (Matter.js bundled) for one playful object.
- **Interaction vocabulary:** credit bar as OS chrome, "Notes Mode" toggle, copy-variant toggle, variant pills, circle/dial as chapter marker.
**Observed:** **FORMAT** — chamfered-block "FORMAT" wordmark + white credit bar ("Notes Mode | My (v.o. Daughter's Version)"); spec cards `1.1 Usage / 1.2 Geometry / 1.3 Perception / 1.4 Balance`; "HRZNTL" card over grayscale macro floral background; giant white circle with "(Format)" around the rim; black "SIDE A — CIRCLE FORMAT IS CENTERED…" badge; inverted triangle "DIRECTIONAL UNSTABLE COMPLEX ANGLED (4)"; Obys Sans single WOFF2, 24/24 WebP, 19 requests.
**Pitfalls → fix:** desktop-only notice on mobile → ship a static mobile spec page or summary; zero `<h1>` → one real H1 (visually hidden if the logotype is the hero); 87/87 images with empty alt → alt on content photos, `aria-hidden` only on decorative glyphs; late 1.1 MB WebP as LCP (13.9 s) → preload/compress the hero background or use a CSS gradient; no reduced-motion rules → cards and dials render in final position; void screens read as broken → always keep one anchor object and a scroll cue; lettering as SVG/divs → real text for SR and copy.
**Best for:** type foundries, design agencies, design weeks, cultural programmes, design tools. **Avoid when:** users need dense information or a direct purchase path.

---

## E · Cinematic product editorial / quiet luxury
**Thesis:** Sell the object like a magazine cover story — material close-ups, restrained caps or tight grotesque, generous emptiness, almost no UI. **Tone:** Luxury minimal / Cinematic luxury · **Stance:** editorial grid + poster/stage.
- **Type:** condensed caps 52–64 px, letter-spacing +0.04 em (Spyker) or tight neo-grotesque 80–96 px, tracking −0.04 em (Brandon); 12 px uppercase labels; serif or signature script only as brand accent.
- **Palette:** Spyker — `field #ffffff` · `ink #101010` · `metal #c98a6b` (rose gold) · `petrol #1c5a66` · `night #0a1220`. Brandon — `field #565044` (olive) · `ink #c3beb1` (bone) · `deep #060804` · `sage #848f7a` · `paper #f2f0e6`. Extends 03's *Luxury neutral* and *Earth/organic*.
- **Composition:** full-bleed hero film or empty-top horizontal strip; asymmetric 2–3 column photo grid with captions; huge margins; one object per fold; header = script logo + hamburger + bag / local time.
- **Material / imagery / WebGL:** product film, studio and editorial photography, B&W archive images as rhythm change; WebGL not required; hover video previews.
- **Motion & scroll:** Lenis + ScrollTrigger; parallax media, scrub-linked heritage sequences (Spyker, inferred from `data-racing-heritage-*`), hover video; Brandon uses a wheel-driven horizontal strip and CSS `animation-timeline: scroll()`. Slow, low-bounce easing.
- **Interaction vocabulary:** white square play button on film stills, boutique / product cards, press cards, live local time, custom dot cursor, ring button.
**Observed:** **Spyker Cars** — teal and rose-gold C8 Preliator hero film, "THE MAKING OF XXV / PURE PASSION" spread, mesh and tail-light close-ups with captions, boutique card "Spyker · Made in Holland 45 €", three-column press cards; Futura PT Condensed + swiss721 + PT Serif; Tailwind v4 `oklch` tokens. **Brandon Yasin** — olive canvas, empty upper half, wheel-driven film strip of four tall editorial photos ("MALL OF THE EMIRATES", "BESTSELLER 50 FESTIVAL", "COPENHAGEN FASHION WEEK", "RAINS"), "LOCAL TIME 04:49", "SITE OF THE DAY 24 OCT '26", script "By." signature.
**Pitfalls → fix:** 16.3 MB, 52 preloads, LCP 8.8 s (Brandon) → never preload video; poster-first, lazy hover clips, AVIF/WebP archive stills; four `<h1>`s → one H1, card titles as h2/h3; six third-party scripts + 404 + pixel warning (Spyker) → justify each tag, fix console noise; icon-only buttons without names (Spyker 2, Brandon 4) → `aria-label`; hover video previews → tap-visible media or autoplay-on-scroll alternative; long white/olive stretches with weak captions → one specific detail line per fold; custom cursor without touch equivalent → native cursor on coarse pointers.
**Best for:** automotive, fashion, jewellery, architecture, hospitality, creative directors. **Avoid when:** there is no professional photography/film, or the user's job is fast comparison or checkout.

---

## F · Paper-and-serif long-form journalism
**Thesis:** A digital report that reads like a printed magazine feature — warm paper, grain, monumental serif, collaged reportage photos and numbered chapters. **Tone:** Editorial cinematic / Archival · **Stance:** narrative scroll + editorial grid.
- **Type:** ultra-condensed serif display 160–220 px uppercase, line-height 0.9, tracking −0.02 em; readable serif 20–40 px for statements and body; one neutral sans for stats/UI; italic serif for emphasis words ("OPPORTUNITY", "TAKES").
- **Palette:** `field #fffcf8` (warm paper) · `ink #12110e` · `accent #e7e72b` (marker yellow) · `accent-2 #c9a06a` (tan) · `muted #dad8ce`; photos full colour. Extends 03's *Warm editorial paper*.
- **Composition:** centred giant headline collaged with floating photos; framed photos inside margins with rounded corners; one-sentence chapters; two-column text pages; right dot rail; bottom-centre pill `02 / 08 FULL REPORT ↗`.
- **Material / imagery / WebGL:** reportage/documentary photography with one grade; paper grain overlay 3–6 %; Lottie for small data-viz canvases; no WebGL.
- **Motion & scroll:** Lenis + ScrollTrigger + SplitText wrapper; sticky chapter stage; scatter → stack collage; image-sequence scroll; calm pacing with long dwell.
- **Interaction vocabulary:** chapter dots/rail, report pill, Share link on media, menu overlay, stat + portrait pairing, quiet chapter jumps.
**Observed:** **Walton — Where Opportunity Takes Root** — 212 px SerrifCompressed "WHERE OPPORTUNITY TAKES ROOT" over seven scattered photos; "W" mark with green/yellow/blue squares; one-sentence page "The conditions that shape opportunity change over time…" with a tan square; framed meadow photo; "50% of adults" stat + portrait of a person measuring a ceiling; two serif paragraphs on education; 8 chapters, 36 sections, 96 lazy images, 15 2D canvases, dotLottie WASM.
**Pitfalls → fix:** late 606 KB LCP image (12.9 s) and CLS 0.30 after scroll → preload chapter-1 image with explicit dimensions, never let reveals shift layout; 95/96 images with empty alt → reportage photos are content, write real alt; 12 empty links → accessible names; no reduced-motion CSS → reveals resolve to final state, no SplitText stagger; 39k px without jump navigation → chapter index, back-to-top, shareable chapter anchors; condensed serif below ~56 px falls apart → display only.
**Best for:** foundations, research, sustainability reports, museums, brand journalism with real data and photos. **Avoid when:** the page is a short conversion landing or there is no reportage-grade imagery.

---

## G · Toy-box 3D playground
**Thesis:** The homepage is a toy — a gate button drops the visitor into a playable 3D lobby with characters, sound and a scoreboard. **Tone:** Playful / toy · **Stance:** poster/stage (single screen, no scroll).
- **Type:** 3D extruded / hand-painted logo lettering + neon script accent + heavy condensed sans caps 40–70 px for UI; rounded pill input and round CTA.
- **Palette:** `field #3ea0f1` (sky) · `field-deep #0d2a47` · `accent #ff8a3d` (orange) · `ink #ffffff` · `warm #7a412e`. Extends 03's *Acid/experimental* with saturated toy gloss.
- **Composition:** single screen; centred logo stack; corner widgets (ticker, mute, top-10 card); input + round button bottom-centre; thick 3D depth, squash-and-stretch shadows.
- **Material / imagery / WebGL:** real-time WebGL (GLB models, hand-painted textures, env map, DRACO), glossy highlights, ~180 texture images, audio sprites.
- **Motion & scroll:** gate → lobby transition; idle loops, hover squash, SFX; no scroll at all; time-to-play is the metric.
- **Interaction vocabulary:** "Enter THE ARENA", nickname field + "Fight", mute, leaderboard card, ticker.
**Observed:** **No Mercy Michel** — dark navy gate with a 3D orange pill "Enter (script) THE ARENA ★★"; after click a cyan boxing-ring lobby with "NO MERCY Michel" logo on a stone slab, two tattooed cartoon arms, "CLICK HERE! — FREE STICKERS" ticker, "YOUR NICKNAME" + round "Fight", "TOP 10 WinStreak" card; Cetary + United Sans; Three.js + DRACO; 11.2 MB / 209 requests before play.
**Pitfalls → fix:** no H1/H2, only `main` + `aside` → real title and nav outside the canvas; 11.2 MB before play → KTX2/WebP textures, progressive lobby loading, show the gate immediately; no reduced-motion or keyboard path → static key-art + HTML CTA under PRM, gate is a real `<button>`, document keys; ticker >5 s → pause control (WCAG 2.2.2); sound on by default → mute by default or explicit toggle; leaderboard without backend → don't fake it.
**Best for:** games, music, youth brands, events, playful product launches. **Avoid when:** enterprise, regulated or low-bandwidth contexts, or the job is quick information lookup.

---

## H · Apple-clean motion product
**Thesis:** Take the cleanest light product page on the web and break it with one thing — motion: preset cards float, warp and burst out of frames. **Tone:** Dark-tech luminous (light key) / product-launch · **Stance:** split panels + poster/stage.
- **Type:** one variable grotesque 88–104 px, weight 500, line-height 0.9, tracking −0.02 em; 15–17 px grey body; tiny labels; no serif, no mono; optional digit face for counters.
- **Palette:** `field #f5f5f7` · `ink #1d1d1f` · `muted #6e6e73` · `surface #ffffff` · `line #e5e5ea`; artwork supplies red `#c8342a`, cobalt `#2f7fd4`, orange `#ff7a45`, black. Extends 03's *Monochrome gallery* + *glass* surfaces.
- **Composition:** 50/50 splits, glass pill nav, floating card field, giant list with active black row, dark rounded app panel, full-bleed warped artwork; 50k px scroll is fine if beats change.
- **Material / imagery / WebGL:** artwork as poster cards (WebP), real app screenshots, one 3D device GLB, fixed shader story scene; glass blur only on nav and pills.
- **Motion & scroll:** Lenis + GSAP; per-character + kerning settle; sticky story stage; marquee; 2D canvas rulers; ring carousel; interactive distortion presets.
- **Interaction vocabulary:** glass nav with black pill CTA, "Explore presets →", segmented pill (Off / Flare / Prism / Bend) + amount, list-driven ring carousel.
**Observed:** **Premotio** — "Designed already / Now make it (e mov)" with floating preset cards; "Start with the good part" split with blurred card wall; "Carousels → Rings / Grids / Rolls / Fields / Reveals / Trails" list driving a ring carousel; dark editor screenshot with "R" and "NOR" cards bursting over the edge; "Distort anything" at 175 % Bend; Inter Tight single WOFF2, 35 WebP + 4 SVG, LCP 576 ms.
**Pitfalls → fix:** cookie pill overlapping the distortion control and hero copy → reserve space, consent never covers interactive UI; six empty buttons + four empty links → names via `aria-label`/text; 50k px scroll → in-page jump nav and footer index; distortion control needs keyboard support, a visible value and "Off" default; marquee → pause on hover/focus, disable under PRM; Three.js scene must not delay LCP — hero text is plain DOM.
**Best for:** dev tools, AI/SaaS, creative tools, app launches with strong product visuals. **Avoid when:** the brand is warm/artisanal or product screenshots are weak.

---

## I · Lo-fi sci-fi narrative OS
**Thesis:** The visitor operates a fictional machine or archive — a device, a boot prompt, a telemetry footer and one slow reveal; the site is an experience, not a page. **Tone:** HUD / Cinematic · **Stance:** spatial/canvas + narrative scroll.
- **Type:** Continuance — wide geometric display caps 160–200 px, letter-spaced, ghosted behind the object + Roboto Mono 14–16 px for everything else. Monet (museum register) — Didone-style serif numerals 120–200 px + Manrope 13–32 px.
- **Palette:** Continuance — `field #c8c8ca` · `surface #f4f4f4` · `ink #343849` · `metal #b9bcc4` · `glow #ffffff`. Monet — `field #050506` · `ink #efe2bf` · `gold #d8d29c` · `dusk #a9c9ea` · `sand #d6c496`. Extends *Monochrome gallery* / *Night studio*.
- **Composition:** single viewport (Continuance) or intro → chapters (Monet); centred artefact; corner telemetry (barcode, `26 05`, `KAIKU / V2030 1125`); footer disclaimer; edge tabs ("W. Site of the Day", "Download project").
- **Material / imagery / WebGL:** metallic 3D device + ripples + glitch overlay; or 3D facade + painterly frame sequence; no stock photography.
- **Motion & scroll:** intro state machine → "PRESS SPACE TO START"; scramble text; custom cursor with tooltip; Monet: year counter, shutters opening, foliage growth, virtual-scroll walk with word fade, "Skip".
- **Interaction vocabulary:** circular ENTER, "Sound on" toggle, Skip, "Scroll to explore" ring, edge tabs, keyboard prompt.
**Observed:** **Continuance** — wireframe "SECTION A/1" boot screen → KAIKU pendant over ripples, ghosted "CONTINUANCE" 188 px, barcode footer, "34-YEAR-OLD RESEARCHER FIGHTING TO SAVE HUMA…", scramble prompt; Three.js GLB models (6.9 MB fetch) + dotLottie, 10.4 MB. **Monet 100** — 073 → 089 → 100 counter over the Giverny facade, shutters opening and daisies growing, "100 Years WITHOUT MONET" + circular ENTER, then chapters I Le Havre (1849), II The shore (1857), III Light (1893) with 491 WebP painterly frames.
**Pitfalls → fix:** single-screen hides content → real DOM copy and a scroll fallback for no-JS/crawlers; 10.4 MB → compress GLB, defer Lottie WASM until after the gate; PRM → static poster + plain stacked text, no autoplay, no scramble; edge tabs cover content on small screens → hide below `md`, make "Download" a real link; cryptic prompts → plain hint ("Scroll to explore") and visible focus; intro longer than ~1.5 s → Skip from frame one (Monet does).
**Best for:** book/album/game launches, museum microsites, experimental portfolios, ARG-style campaigns. **Avoid when:** users must transact, compare or find facts quickly.

---

## J · Neo-brutalist / raw editorial *(extrapolated)*
**Thesis:** Strip the veneer — expose the grid, raw metadata, hard 1–2 px borders, flat colour and blunt copy; the design is the system, not the decoration. **Tone:** Neo-brutalist · **Stance:** Swiss/systematic + broken/expressive. **Evidence:** no pure exemplar in the 12-site sample; nearest observed cues are FORMAT's credit bar, `1.1/2.1` spec cards and hairline rules, Ethiack's console panel, Zirka's mono telemetry. Validate against real references before locking.
- **Type:** heavy grotesque 64–140 px, tight tracking; same family 400 for body, or system/mono for labels; visible indexes, brackets, underlines; no soft serif.
- **Palette:** `field #f2f1ea` or flat saturated `#ff5c00` / `#2f5bff` · `ink #0a0a0a` · `surface #ffffff` · `accent #0a0a0a` (black as accent) · `signal #e7e72b`. Extends 03's *Acid/experimental* + *brutal/raw* material.
- **Composition:** visible column rules, boxed cells, raw tables and lists, oversized numerals, hard offset shadows (no blur), zero gradients/glass, asymmetric density.
- **Material / imagery / WebGL:** few images, high-contrast duotone or raw screenshots; no WebGL; texture comes from type and rules.
- **Motion & scroll:** fast and snappy — instant hover states, hard cuts, small stagger, optional ticker; skip cinematic smooth-scroll (it contradicts the rawness).
- **Interaction vocabulary:** underlined links, chunky arrow buttons, tabular index, `<details>` disclosure, visible focus, copy as UI.
**Pitfalls → fix:** brutal ≠ inaccessible — 4.5:1 contrast, 44 px targets, obvious focus rings; enforce one focal element per fold; mono only for labels/meta (never body); keep the edge in the copy specific and useful, not random.
**Best for:** indie agencies, dev tools, events, portfolios, cultural programmes wanting candour. **Avoid when:** luxury, wellness, finance or older audiences.

---

## K · Retro-future / Y2K chrome *(extrapolated)*
**Thesis:** Knowingly nostalgic futurism — glossy chrome and liquid metal, pixel and mono accents, icy blues and silver, one wink to the dot-com/PS1 era. **Tone:** Retro-future / Y2K · **Stance:** poster/stage + broken/expressive. **Evidence:** observed fragments — Ethiack's FK Raster pixel display ("ATTACKERS MOVE FASTER"), Zirka's mono HUD, Continuance's silver device, barcode and glitch overlay; no full Y2K site in the sample.
- **Type:** wide/expanded techno display 72–140 px or chrome-filled display; mono 12–14 px for UI/data; pixel/raster face for one word; early-web underline/italic links.
- **Palette:** `chrome-1 #dfe6ee` · `chrome-2 #8f9bb0` · `field #0b1020` or icy `#dbe9ff` · `ink #f4f8ff` · `accent #7df9ff` + `#ff8ad8` sparingly · `signal #c6ff3a`. Extends 03's *Y2K chrome* + *Night studio*.
- **Composition:** beveled panels, capsule buttons, pixel icons, scanlines/dither, floating chrome blobs, ticker bars, retro window chrome.
- **Material / imagery / WebGL:** chrome/iridescent shader objects, low-res textures with nearest-neighbour scaling, pixel art, 3D bevels; keep chrome to hero object + buttons.
- **Motion & scroll:** marquee, glitch/scanline, Y2K spin, elastic hover — cap at 1–2; the rest quick and functional.
- **Interaction vocabulary:** window-style buttons, LED toggles, ticker, pixel cursor, opt-in sound blips.
**Pitfalls → fix:** pixel body copy is illegible → pixel only for 1–2 display words; chrome needs contrast → dark outline/scrim; cap animated elements; every retro element must carry state or information, not just vibe.
**Best for:** music, gaming, fashion drops, tech-culture events, Gen-Z consumer apps. **Avoid when:** trust and legibility are paramount (health, finance, enterprise).

---

## L · Organic / tactile earth *(extrapolated)*
**Thesis:** Slow, handmade and grounded — clay, oat, olive and terracotta, soft radii, grain, humanist type, textured photography, motion like breathing. **Tone:** Organic / fluid · **Stance:** editorial grid + poster/stage. **Evidence:** observed fragments — Brandon's olive/bone/sage palette and warm editorial photos, Walton's paper grain and tan squares, Monet's Giverny foliage warmth; no pure organic site in the sample.
- **Type:** humanist or soft flared serif 48–96 px (not a Didone), humanist sans 17–19 px body, handwritten/italic accent sparingly, letter-spaced small-caps labels.
- **Palette:** `field #efe6d6` (oat) · `surface #e3d4bd` (clay) · `ink #3b2a20` (umber) · `accent #b5562f` (terracotta) · `moss #6b7a4f` · `olive #8a8a5c`. Extends 03's *Earth/organic*.
- **Composition:** generous margins, asymmetric editorial columns, soft blob/clay masks, rounded image cards, stitched/dashed rules, slow rhythm.
- **Material / imagery / WebGL:** grainy film photography of hands, place and material; pressed soft shadows; grain overlay; optional clay-like 3D or soft mesh gradient; no chrome.
- **Motion & scroll:** slow ease-out reveals (600–900 ms), low-amplitude parallax, gentle image scale, soft fades; no pinning marathons.
- **Interaction vocabulary:** rounded buttons, soft toggles, hover lift with pressed shadow, handwritten annotations, ingredient/story hotspots.
**Pitfalls → fix:** earth tones fail contrast → darken ink to ≥4.5:1; soft everything goes mushy → keep one sharp grid anchor and a strong display contrast; grain ≤6 % static overlay; slow motion stays under ~900 ms and is disabled under PRM.
**Best for:** food, wellness, ceramics/craft, farm-to-table, boutique hospitality, slow fashion. **Avoid when:** high-tech performance or urgent utility is the context.

---

## M · Minimal luxury atelier *(extrapolated)*
**Thesis:** Restraint is the product — bone or charcoal field, hairline rules, a fine serif or restrained grotesque, vast whitespace, and exactly one subtle motion per screen. **Tone:** Luxury minimal · **Stance:** editorial grid + poster/stage. **Evidence:** observed fragments — Spyker's white spreads with tiny captions and material close-ups, Brandon's empty upper half + 12 px meta, Continuance's silver restraint; no pure atelier site in the sample.
- **Type:** fine serif or restrained grotesque 36–72 px, light-to-regular; wide-tracked 11–12 px uppercase labels; optional italic serif accent; generous body leading; no display effects.
- **Palette:** `field #f2efe9` (bone) or `#111111` (charcoal) · `ink #1a1a1a` · `muted #8a857c` (taupe) · `accent #8c1d18` (oxblood) or `#b89b6a` (champagne) as a 1 % dot/line · `line rgba(26,26,26,0.14)`. Extends 03's *Luxury neutral*.
- **Composition:** 12-column grid with wide gutters; one object per fold; hairline rules; numbered index lists; small-caps captions; no cards or shadows; footer as quiet set piece.
- **Material / imagery / WebGL:** one or two immaculate product/location photographs per screen, macro material details, consistent warm grade; WebGL only as a single slow turntable.
- **Motion & scroll:** native-feeling smooth scroll, one slow image scale (1.04 → 1.0) or clip reveal per section, hairline draw, cursor dot; 700–1200 ms, no bounce, no marquee.
- **Interaction vocabulary:** thin-underline text links, index rows with slow hover image reveal, one outlined button, menu + one meta line (local time), nothing else.
**Pitfalls → fix:** minimal that hides the value proposition → one plain sentence stating what/for whom; taupe text on bone below 4.5:1 → darken; hover-only reveals → tap/accordion fallback; slow loader to "feel luxury" → never; empty pages with weak imagery → only ship with exceptional assets.
**Best for:** jewellery, couture, architecture, private clinics/clubs, high-end real estate, bespoke services. **Avoid when:** imagery is average or the product needs explanation.

---

## How to blend without collage

Blending is one host family plus **at most two guest traits** that arrive on one axis (type, chrome, colour, or one section). If a second family brings its layout *and* palette *and* motion, you have a collage.

1. **Write the fusion as "X in the key of Y".** The thesis must still be one sentence. If you cannot say it without "and", it is two directions.
2. **Blend on one axis at a time.** Guest traits allowed: a type role (B's mono labels inside A), a chrome device (D's credit bar on H), a palette swap for one chapter, or one interaction. Never import the guest's grid and its motion together.
3. **Host wins conflicts.** One radius scale, one material story (03 §5), one easing family, one accent hue. If the guest wants blur and the host is *paper*, no blur.
4. **Zone the guest.** Guest traits live in defined zones — chrome, captions, footer, one act-break chapter — not sprinkled through every fold.
5. **Run the screenshot smell test.** Remove the logo: can you name the host family in one word? If two accents, two type moods or two motion speeds fight in the same viewport, cut the guest back to one trait.
6. **Record refusals.** The direction card's refusal list names the guest's signature move you are *not* taking (e.g. "A × B: no console panel, no code-as-copy").

| Fusion | Host does | Guest contributes (one axis) | Refuse |
|---|---|---|---|
| A × B "editorial HUD" | Monument spreads, serif + condensed | mono coordinates + reticle marks on photos only | console panel, mint-on-black field |
| C × M "quiet dreamscape" | Emotion stage + morphing object | hairline labels, huge margins, 12 px caps | audio gate if sound is not designed |
| D × L "warm spec system" | FORMAT cards, dials, indexes | clay/oat palette + humanist serif | grayscale macro, hard `#222` field |
| E × K "chrome luxury" | Spyker spread + captions | chrome object only in hero + CTA | pixel body, tickers everywhere |
| F × H "report with motion" | Walton chapters + serif | sticky stage + per-char reveal on stats | dark app panel, distortion toys |
| H × A "poster product" | Premotio splits + glass nav | one poster-scale statement headline | paper grain, full-bleed video |
| I × F "museum journal" | Continuance device + prompts | serif chapter cards + numerals | ghosted caps, Roboto Mono body |
| J × K "raw Y2K" | J's exposed grid + blunt copy | pixel display for one word, chrome button | chrome gradients on body text |

---

## How to invent a new style family

Use this when the brief fits none of A–M or the client rejects all three directions. The output is a named family with the same fields as above, not a mood board.

1. **Concept sentence.** Finish: "This site behaves like a ___ for ___." Use an object, place or ritual (a flight recorder, a seed catalogue, a hotel key), never an adjective. Test: does the sentence predict layout, type and motion? If not, sharpen it.
2. **Cast the type roles.** Decide what each voice does in the metaphor — stamp, ledger, caption, narrator, instrument. Choose display / text / accent accordingly, set scale ranges and the single signature type move (02 §1). Max three families.
3. **Derive the palette from the metaphor's material.** Pick 3–5 tokens (`field`, `ink`, `accent`, `surface`, `signal`) plus one imagery treatment. Check against 03's archetypes — if it duplicates one, you are renaming, not inventing; change the accent idea or imagery.
4. **Decide what the site is made of.** Paper, glass, metal, clay, pixels, footage, data. State WebGL's role explicitly: protagonist, accent, or absent. If "accent", name the one object it renders.
5. **Set the motion character.** Tempo (slow / snappy), one easing family, one signature transition, and what scroll does (native, smooth, pinned, horizontal). Map it to one or two mechanics in `08-mechanism-bank.md`.
6. **Design one signature interaction** no competitor would ship — and make it the only loud thing. Everything else is quiet support (see 08 "Combining rules").
7. **Write the refusals.** Five things this family never does (e.g. "no glass, no gradient text, no rounded cards, no centered paragraphs, no stock photography"). Refusals keep it from drifting back to generic.
8. **Name it, prove it, test it.** Give it a two-word name; build a 6-image reference board; fill the direction card; screenshot the hero at 1440×900 and 390×844; check it is not A–M with a new coat of paint.

---

## Quick selection matrix

| Brief signals | Pick | One unexpected pairing (guest trait) | Don't pick if |
|---|---|---|---|
| Film/TV studio, festival, launch with strong stills | **A** Poster editorial | B's mono coordinates as photo captions | no real photography |
| Security, AI infra, defence, dev tool, hardware, real metrics | **B** Terminal HUD | D's exposed spec cards for pricing/specs | brand is warm or no data/render |
| Agency, creative tech, 3D + sound budget | **C** Pastel 3D dreamscape | M's hairline labels + margins for case studies | mobile/low-power audience dominates |
| Type foundry, design week, design system, cultural programme | **D** Swiss spec-system | J's raw tables for the index | conversion-led e-commerce |
| Automotive, fashion, jewellery, architecture, creative director | **E** Product editorial | M's hairline rules + slow index rows | no professional photo/film |
| Foundation, research, sustainability report, museum | **F** Paper long-form | B's tick bars for charts | no real data or reportage photos |
| Game, music, youth brand, event promo | **G** Toy-box 3D | K's pixel/chrome widgets in the corners | enterprise, regulated, low bandwidth |
| SaaS, AI product, creative tool, app launch | **H** Apple-clean motion | A's poster headline for one statement | weak product visuals |
| Book/album/game launch, museum microsite, experimental folio | **I** Sci-fi narrative OS | F's serif chapter cards + numerals | users must transact or scan facts |
| Indie agency, event, portfolio with blunt voice | **J** Neo-brutalist raw | K's pixel display for one word | luxury, wellness, finance |
| Music, fashion drop, Gen-Z app, tech-culture event | **K** Y2K chrome | H's clean product layout to keep it usable | trust/legibility is the product |
| Food, wellness, craft, farm-to-table, boutique hotel | **L** Organic earth | M's typographic restraint so it stays adult | high-tech or urgent utility |
| Jewellery, couture, private club, prime real estate | **M** Luxury atelier | C's single 3D turntable as the one loud moment | imagery is average |

**Final check before locking a family:** the direction card names one family, its tone label (05 §8), its stance (04 §1), its material story (03 §5), its one signature mechanic from 08, and five refusals. If any is missing or two families claim "host", the direction is not locked yet.
