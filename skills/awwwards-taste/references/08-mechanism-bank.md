# Mechanism Bank: 57 reusable page and interaction mechanics from award-winning sites

## Contents

- A · Hero & entry
- B · Navigation & persistent chrome
- C · Scroll & storytelling
- D · Typography & motion
- E · WebGL & media
- F · Sections & pacing
- G · UX & micro-interaction
- H · Sound, cursor & loading
- Combining rules (how not to build a mechanic museum)
- Mechanics that aged badly or need strong reasons
- QA hooks for every chosen mechanic

> **v1.1 caution:** a mechanic is not a direction. Do **not** assemble a museum of these
> mechanisms into a dark-tech/editorial collage — that is exactly how AI-era templates are
> born. Use the bank only after a world is locked (`10-world-building-and-frontier-territories.md`),
> pick **one** signature mechanic + support, and check `09-craft-floor-and-bans.md`. Many
> mechanisms listed as "top" (HUD chrome, split reveals, sticky pins, marquees, counters) are
> now clichés unless the world makes them inevitable.

Use this file after the world is locked (from `10-world-building-and-frontier-territories.md`,
named with `01-style-atlas.md`) and while writing the scroll composition, beat sheet and
motion score. A **mechanism** is one concrete, reusable move — not a library
and not a style. Every entry below was observed in the 2026 teardown of 12 live Awwwards
sites; none is code to copy.

**How to use it**

- Mark the **signature mechanics** on the beat sheet with their `Mxx` ids, as many as the
  boldness level allows. Everything else is quiet support and should be `T1` or low-intensity `T2`.
- For each chosen mechanic, write the five states in the motion/UX spec: default, hover/focus,
  active/scrub, reduced-motion, mobile. A mechanic without those five states is not specified.
- Cross-check `02` (type), `03` (surface), `04` (layout), `06` (gates). Mechanics never
  override a gate; where a real site failed a gate, the failure is in *Pitfall*.

**Tiers (build cost):** `T1` HTML/CSS only · `T2` JS + one motion/scroll library (GSAP +
ScrollTrigger, Lenis, IntersectionObserver, CSS scroll-driven, canvas 2D) · `T3` WebGL/3D, video
pipeline or large frame-sequence asset pipeline. `PRM` = `prefers-reduced-motion: reduce`.
**Evidence:** *observed* = seen in DOM/network/source/screenshot; *inferred* = attribute or
token only.

---

## A · Hero & entry

**M01 · Panel-crossing headline colour** — One display headline spans split colour panels and flips ink per panel via clipped duplicates.
*Where:* Monument (hero across red / video / orange panels) · *Best for:* A, F, H heroes; short campaign statements.
*Build (T2):* render the line per panel, each clipped to its polygon, one real text node for SR; recompose to stacked bands on mobile · *Pitfall:* clip-path paint cost, broken line wraps · *Use only if:* the headline is ≤ 6 words and panels carry meaning.

**M02 · Two-part split-column statement headline** — The headline is split into two halves in separate columns, the second half animating or scrambling in ("Designed already" / "Now make it (move)").
*Where:* Premotio · *Best for:* H, B, product launches; before/after propositions.
*Build (T2):* CSS grid 2 columns, one display scale, per-char/word reveal on the second half, single semantic H1 · *Pitfall:* reading order breaks on mobile, mid-animation text captured as LCP · *Use only if:* the two halves form one sentence a visitor can finish.

**M03 · State-change intro that resolves into the title** — A year or state counter runs over a 3D scene, the scene transforms, then the real headline and ENTER appear.
*Where:* Monet 100 (073 → 089 → 100, shutters open, daisies grow, "100 Years WITHOUT MONET") · *Best for:* I, F, cultural launches, anniversaries.
*Build (T3):* WebGL scene + DOM counter + state machine; Skip visible from frame one; real H1 in DOM from load · *Pitfall:* intro >1.5 s, LCP blocked by scene, no PRM path · *Use only if:* the transformation is the concept, not a curtain.

**M04 · Entry gate with audio opt-in** — A designed first screen lets the visitor choose the mode ("Enter with audio / Enter without audio", "Enter THE ARENA", "PRESS SPACE TO START").
*Where:* Emotion, No Mercy Michel, Continuance · *Best for:* C, G, I when sound or 3D needs a user gesture.
*Build (T1/T2):* real buttons, silent path always present, focus on primary, content teaser behind the gate · *Pitfall:* gate hides value prop, traps keyboard, adds a click to a marketing page · *Use only if:* the experience genuinely needs a gesture (audio unlock, WebGL init) and there is a no-audio path.

**M05 · Empty-top / negative-space hero** — Deliberately leave 40–50 % of the viewport blank above the focal strip or card.
*Where:* Brandon Yasin (empty upper half, photo strip at the bottom), FORMAT (void with one small spec card), Walton (quiet chapter) · *Best for:* E, D, M, F; confident brands with one strong asset.
*Build (T1):* viewport-height grid, focal element anchored low or centred small, scroll cue mandatory · *Pitfall:* reads as unfinished, value prop missing above the fold · *Use only if:* the one object is exceptional and the H1 + CTA are still visible in the first viewport.

**M06 · Playable 3D lobby hero** — The hero is a real-time 3D scene with a gate, character or object, sound and a start action.
*Where:* No Mercy Michel (boxing-ring lobby, "NO MERCY Michel", nickname + Fight) · *Best for:* G, games, events, youth campaigns.
*Build (T3):* Three.js/R3F scene, GLB + DRACO/KTX2, gate rendered in HTML, semantic H1/nav outside canvas, key-art fallback · *Pitfall:* 11.2 MB before play, no keyboard path, no PRM state · *Use only if:* play is the product and the scene can load in ≤ 2–3 s after the gate appears.

---

## B · Navigation & persistent chrome

**M07 · Rail as scroll progress + persistent menu** — A slim fixed side rail carries the brand, menu toggle, rotated tagline and a fill that tracks scroll.
*Where:* Monument (red rail with MENU, "SCROLL FOR MORE", progress fill) · *Best for:* A, D, F, editorial sites.
*Build (T1/T2):* fixed rail 48–72 px, progress via `scaleY` on a fill or CSS scroll-driven animation, label `writing-mode: vertical-rl` · *Pitfall:* covers content on narrow screens, rail eats 5 % of width forever · *Use only if:* the rail collapses to a top bar on mobile (Monument does) and carries real navigation.

**M08 · Browser-OS tab strip as section progress** — A top strip of tabs names the page's sections and underlines/fills the active one as the visitor scrolls.
*Where:* Ethiack (`Index.page`, `Issue.section`, `Hackian.section`, `SeeTestAct.section`, `Platform.section`, `UseCases.section`, `Console.log`) · *Best for:* B, D, H, multi-chapter pages.
*Build (T2):* tabs are real anchor links; active state from IntersectionObserver or ScrollTrigger; ≤ 7 tabs · *Pitfall:* fake tabs that don't navigate, truncated labels at 1024 px · *Use only if:* sections map one-to-one to tabs and anchors work with native scroll.

**M09 · Docked glass pill nav** — A floating rounded nav docked at the bottom of the viewport, theme-aware over dark/light sections, primary CTA as a filled pill.
*Where:* Ethiack (mint pill with brand block, links, Login, Try; turns dark on light sections) · *Best for:* B, H, product sites with a long scroll.
*Build (T1/T2):* fixed bottom centre, `backdrop-filter` on one element, solid fallback, theme via `data-theme`, bottom padding on main · *Pitfall:* covers content/CTA, blur cost on mobile, focus order jumps · *Use only if:* hero content leaves bottom clearance and mobile collapses it to brand + menu.

**M10 · Fixed side panel as code/copy** — A persistent side panel shows line-numbered code or logs that explain the product while the main column scrolls.
*Where:* Ethiack (`Console.log` panel 001–040, `hello(you) { this.is ethiack_website(); … }`) · *Best for:* B, dev tools, security, API products.
*Build (T1/T2):* `position: sticky` column, real `<pre>`/`<code>` text, collapse below 1100 px, duplicate key lines in main copy · *Pitfall:* 385 `aria-hidden` nodes, code panel hiding the value proposition · *Use only if:* the copy genuinely reads better as code/logs and one plain sentence states the offer.

**M11 · Telemetry tick bar as progress** — A row of 100+ hairlines across the top fills in the accent colour as the page scrolls.
*Where:* Zirka (top bar ticks filling orange `#fc4f00`) · *Best for:* B, I, data/HUD families.
*Build (T2):* repeating-linear-gradient mask or canvas 2D driven by scroll progress; `aria-hidden`; no per-frame layout · *Pitfall:* duplicate of other progress UI (dot rail + pill), meaningless if page is short · *Use only if:* it is the page's only progress indicator and the page is long.

**M12 · Live local-time + award-badge header** — Tiny uppercase meta shows the studio's real local time and the recognition it earned.
*Where:* Brandon Yasin ("LOCAL TIME 04:49", "SITE OF THE DAY 24 OCT '26", ring button) · *Best for:* E, M, portfolios, studios.
*Build (T2):* `Intl.DateTimeFormat` updated each minute, static SSR fallback, no hydration mismatch · *Pitfall:* fake badge, layout shift when minutes change, time as decoration on a corporate site · *Use only if:* the time is real and the badge is true; use `tabular-nums`.

**M13 · Script logo + condensed caps header** — A handwritten/script brand mark in the header contrasted with strict condensed uppercase headlines below.
*Where:* Spyker (script Spyker logo, hamburger, bag), Brandon Yasin ("By." signature), No Mercy Michel (MERCI-MICHEL block) · *Best for:* E, G, hospitality, fashion.
*Build (T1):* inline SVG logo with `<title>`/accessible name, paired condensed face for H1/H2 · *Pitfall:* script used for body or buttons, low-contrast script at 12 px · *Use only if:* the brand has a real script mark and the script stays a mark, never a text face.

---

## C · Scroll & storytelling

**M14 · Lenis + ScrollTrigger scrub (one smooth-scroll lib)** — One smooth-scroll layer feeds GSAP ScrollTrigger so pins, scrubs and reveals share a single clock.
*Where:* 9 of 12 sites — Monument, Ethiack, FORMAT, Emotion, Spyker, Walton, Brandon, Premotio (Lenis 1.3.23–1.3.27), Zirka (Lenis 1.0.23); only Continuance, Monet, No Mercy do without · *Best for:* every family except G/J.
*Build (T2):* single Lenis instance wired into `gsap.ticker`, `ScrollTrigger.update` on scroll, cleanup on unmount; disable Lenis under PRM and when touch scrolling feels worse · *Pitfall:* stacking two smooth-scroll libs, ScrollSmoother bundled but inactive, scroll-jacking · *Use only if:* there is real scroll choreography; otherwise native scroll + IntersectionObserver is enough.

**M15 · Sticky/pinned stage with changing copy or media** — A viewport-height stage pins while text steps or media frames change inside it.
*Where:* Walton (sticky chapter stage), Emotion (sticky `100dvh` screens), Ethiack (sticky cards `top: calc(60px + var(--card-index) * …)`), Zirka (9 sticky sections), Premotio (`story__stage`) · *Best for:* C, F, H, B, product stories.
*Build (T2):* `position: sticky` wrapper + inner steps; scrub or step triggers; pin length proportional to content · *Pitfall:* pinning every paragraph with no visual change, release bugs, mobile jank · *Use only if:* the visual genuinely changes while pinned; release cleanly; simplify or disable on small screens.

**M16 · Virtual scroll container** — Native scroll is hidden (`html, body { overflow: hidden }`) and a wrapper is translated (or a canvas scene advanced) so every section is a full-screen "room".
*Where:* Emotion (`.smooth-scroll.lenis` wrapper), Monet 100 (`scrollY` stays 0; custom virtual walk) · *Best for:* C, I only, when every beat is a full-screen scene.
*Build (T2, high risk):* wrapper transform via Lenis `wrapper`/`content`, keyboard/PageUp/Down/Home/End, anchor map, `prefers-reduced-motion` + mobile fall back to native scroll · *Pitfall:* breaks find-in-page, back button, scrollbar expectations, URL-bar hiding, automated capture · *Use only if:* the direction is cinematic rooms and you ship a native fallback; default answer is NO.

**M17 · Wheel-driven horizontal film strip** — Vertical wheel input slides a horizontal strip of tall cards while labels stay pinned above each card and the backdrop shifts tone.
*Where:* Brandon Yasin (archive strip: MALL OF THE EMIRATES, BESTSELLER 50 FESTIVAL, COPENHAGEN FASHION WEEK, RAINS…) · *Best for:* E, M, portfolios, fashion, work archives.
*Build (T2):* GSAP ScrollTrigger horizontal translate or Lenis + transform; touch drag + arrow keys; background token per card · *Pitfall:* hijacking vertical scroll on mobile, no keyboard path, hover-only previews · *Use only if:* you have ≥ 4 strong same-ratio images and a real touch/keyboard alternative.

**M18 · Numbered chapters + persistent report pill + dot rail** — `02 / 08 FULL REPORT ↗` bottom-centre, a right-side dot rail with list icon, and a Menu button give long-form a sense of place.
*Where:* Walton · *Best for:* F, reports, case studies, long-form launches.
*Build (T2):* chapter sections with `data-chapter`, IntersectionObserver updates pill + dots, pill links to full report, dots are real anchors with labels · *Pitfall:* 39k px without jump nav, 12 empty links, numbers without chapter names · *Use only if:* content truly has chapters and each chapter has a distinct job.

**M19 · Painterly walk-through chapters with giant serif year** — Full-bleed painted scenes advance with a giant serif year, a roman chapter label and word-by-word captions.
*Where:* Monet 100 (1849 "I · Le Havre", 1857 "II · The shore", 1893 "III · Light"; 491 WebP frames) · *Best for:* I, F, cultural/museum microsites.
*Build (T3):* preload current + next chapter only, AVIF/WebP frame sets, text in DOM with word fade, Skip always visible · *Pitfall:* 497 image requests, 500-frame decode cost, cryptic chapters · *Use only if:* you own the artwork pipeline and budget frames per chapter.

**M20 · One-sentence quiet page** — A chapter that is 90 % whitespace and one centred serif sentence, with a single small coloured square as progress motif.
*Where:* Walton ("The conditions that shape opportunity change over time. So we asked the question:" + tan square) · *Best for:* F, E, M; breathing beat between dense chapters.
*Build (T1):* viewport-height section, one `<p>` at 28–40 px serif, one motif, scroll cue · *Pitfall:* two quiet pages in a row reads as empty; sentence must be genuinely good · *Use only if:* it sits between two dense beats and the sentence advances the argument.

**M21 · Specimen-card-on-void pacing** — After a dense moment, show a mostly empty dark screen with one small white spec card, dial or inverted triangle of text.
*Where:* FORMAT (`1.1 Usage` card, ghosted `1.3 Perception…`, inverted triangle "DIRECTIONAL UNSTABLE COMPLEX ANGLED (4)") · *Best for:* D, J, type-led sites.
*Build (T1):* centred small card ≤ 360 px, one anchor object, scroll cue; reveal via clip/translate · *Pitfall:* reads as broken or blank; late LCP when the card holds a big image · *Use only if:* the site has a strong numbering system and every void still shows one meaningful object.

**M22 · Scroll-driven frame sequence / scroll video** — Scroll progress scrubs an image sequence or video frame inside a sticky stage.
*Where:* Monet 100 (491 WebP), Zirka (`data-scrub-init` 27, scroll videos, 494 WebP), Walton (`cinematic-scroll` JPG sequence); Spyker inferred from `data-racing-heritage-*` · *Best for:* B, E, I, product reveals, heritage stories.
*Build (T3):* pre-decode frames on canvas or `<video>` currentTime scrub, poster + static frame under PRM/mobile, cap frames (≤ 120 desktop), lazy-load after hero · *Pitfall:* scrubbing video on mobile, CLS from late posters, 500-request bloat · *Use only if:* the sequence reveals something (a mechanism, a transformation) and a poster tells the story alone.

---

## D · Typography & motion

**M23 · Per-character headline with kerning settle** — Each character and kerning pair animates so the headline visibly "settles" into its final spacing.
*Where:* Premotio (`data-char` 320, `data-kerned` 43) · *Best for:* H, D, C heroes and 1–2 statements.
*Build (T2):* GSAP SplitText or manual spans, final state is the default DOM, animate `y`/`opacity`/`letter-spacing` only on load or first view · *Pitfall:* char-splitting body copy, text unselectable, PRM reflow · *Use only if:* it is the hero or one statement; everything else uses line reveals.

**M24 · Word-by-word caption fade with ghosted previous words** — A caption's words brighten as you read while earlier words stay dimmed behind, like a teleprompter.
*Where:* Monet 100 (Manrope captions, `data-text` 9) · *Best for:* I, F, cinematic chapters.
*Build (T2):* wrap words in spans at build time, ScrollTrigger scrub updates opacity per word; full sentence readable for SR · *Pitfall:* low contrast on ghosted words, 30-word captions · *Use only if:* captions are 1–3 short sentences and the final state shows all words at full contrast.

**M25 · Split-line clip-mask reveal** — Each display line sits in an `overflow: hidden` mask and rises into place with stagger.
*Where:* Monument (`.split-text.splitext-clip`), Emotion, Walton (SplitText wrapper) · *Best for:* all families; the default display reveal.
*Build (T1/T2):* mask per line, `translateY(100%) → 0`, stagger 60–90 ms, final state in DOM · *Pitfall:* re-animating every heading equally, layout shift when fonts load · *Use only if:* lines are display-scale; body copy uses simple fade.

**M26 · Block-built geometric logotype** — The brand name is drawn as custom chamfered/block glyphs, separate from the text face.
*Where:* FORMAT (chamfered-block "FORMAT" + white credit bar) · *Best for:* D, J, type foundries, design weeks.
*Build (T1):* inline SVG with accessible name + visually hidden H1, responsive viewBox, fallback text · *Pitfall:* zero H1, unreadable at small sizes, no copyable name · *Use only if:* the name is ≤ 7 letters and a real text H1 exists for SR/SEO.

**M27 · Copy-variant toggle in chrome** — A switch in the credit bar changes the site's voice or mode ("Notes Mode", "My (v.o. Daughter's Version)").
*Where:* FORMAT · *Best for:* D, J, studios with a sense of humour and a complete second copy deck.
*Build (T2):* two complete content variants, persisted in state/URL, real `role="switch"` · *Pitfall:* half-finished variant, hiding the CTA in one mode · *Use only if:* both variants are finished and the toggle never gates essential info.

**M28 · Italic serif accent word inside caps headline** — One word in a contrasting italic serif inside an uppercase display line.
*Where:* Emotion ("Where", "With"), Walton ("OPPORTUNITY", "TAKES") · *Best for:* A, C, F, E; editorial contrast.
*Build (T1):* one `<em>` styled with the accent face, never more than one per headline · *Pitfall:* mixing several accent styles, italic low contrast at small sizes · *Use only if:* the headline is one line or two and the italic word carries the emphasis.

**M29 · Tabular count-up / big-number stat with context** — A giant tabular number counts up while a label, index or portrait gives it a baseline and source.
*Where:* Zirka ("2 000 — Launches / Middle East", `01 / 02`, bracket rule), Walton ("50% of adults say their community is moving in a positive direction" + portrait) · *Best for:* B, F, reports, impact pages.
*Build (T2):* `font-variant-numeric: tabular-nums`, count on first view, final value immediately under PRM, source line beside it · *Pitfall:* floating numbers with vague labels, fake precision · *Use only if:* the number has baseline, period and source (04 §4).

**M30 · HUD/code microcopy strings** — Secondary copy is written as pseudo-code, coordinates, barcodes or timestamps.
*Where:* Ethiack (code-as-copy), Zirka (`// TARGET ACQUIRED — 48.4647°N…`, `X: 720 / Y: 450`), Continuance ("KAIKU / V2030 1125", `26 05`, barcode), Monument (timezone bar) · *Best for:* B, I, A, data-heavy products.
*Build (T1):* real text nodes ≥ 11 px, contrast ≥ 4.5:1, `aria-hidden` on duplicated decoration only · *Pitfall:* mono under 11 px, dim grey on black, telemetry replacing the value proposition · *Use only if:* every HUD block sits beside one plain-language sentence.

**M31 · Index list driving ring carousel** — A giant vertical list of preset/category names (active row black, rest grey) drives a circular carousel of cards.
*Where:* Premotio ("Carousels → Rings / Grids / Rolls / Fields / Reveals / Trails") · *Best for:* H, D, libraries, feature tours.
*Build (T2):* list items are buttons/links, transform ring by index, keyboard arrows + focus, pause auto-rotation · *Pitfall:* auto-rotating carousel, non-interactive list, 12 items that don't fit the ring · *Use only if:* the list is real navigation (click/keyboard changes the ring) and each item has distinct artwork.

---

## E · WebGL & media

**M32 · Particle object that morphs per chapter** — One WebGL particle cloud re-forms into a new shape (6 → cube → cloud → heart) as sections change.
*Where:* Emotion Agency · *Best for:* C, launches, agencies, abstract concepts.
*Build (T3):* single `BufferGeometry` with per-shape target positions, lerp by section progress, ShaderMaterial, static poster + 2D fallback, pause offscreen, DPR ≤ 1.5–2 · *Pitfall:* morph unrelated to story, no fallback, no PRM state · *Use only if:* each shape encodes a chapter meaning and a poster still looks designed.

**M33 · Low-poly landscape as persistent stage** — The whole page lives over one procedural scene (rocks, grass, reflective water, clouds) with HTML text floating above.
*Where:* Emotion Agency (lilac lake world, GLB props, KTX2 textures) · *Best for:* C, I, experiential brand sites.
*Build (T3):* R3F/Three scene, KTX2 textures, low-poly meshes, fog/vignette, load after HTML hero, static image fallback · *Pitfall:* 2.96 MB `office.glb` + 1.7 MB audio before interaction, 1,225 `aria-hidden` nodes · *Use only if:* one scene can carry every chapter and the HTML text layer is complete on its own.

**M34 · 3D artefact hero with HTML title above/behind** — A single 3D object (device, pendant) hovers over ripples or a plain field while a ghosted display title and HTML copy sit above/behind it.
*Where:* Continuance (KAIKU pendant, ghosted "CONTINUANCE" 188 px), Premotio (`iphone.glb` + fixed story scene) · *Best for:* I, H, C, hardware and book/game launches.
*Build (T3):* GLB ≤ 1.5 MB compressed, baked HDRI, load after LCP text, `aria-hidden` canvas, poster, error boundary, pause offscreen · *Pitfall:* 6.9 MB GLB fetch, LCP tied to canvas, single-screen with no fallback · *Use only if:* a real model exists and the page still reads with the canvas hidden.

**M35 · Shader background behind sticky copy** — A full-bleed WebGL shader (cityscape, liquid, gradient) sits behind pinned or sticky HTML copy and reacts subtly to scroll/pointer.
*Where:* Ethiack (sticky `.shader-container`, WebGL2, `data-shader` 14) · *Best for:* B, C, I, tech and AI products.
*Build (T3):* fragment shader on a fixed/sticky canvas, DPR clamp, static WebP poster, pause when hidden, PRM static · *Pitfall:* text contrast over busy shader, 7 WebGL contexts, long main-thread init · *Use only if:* the copy stays ≥ 4.5:1 over the shader and a poster version is designed first.

**M36 · Screenshot bursting out of its frame** — A dark rounded app-screenshot panel sits in a split layout with 3–4 large artwork cards overflowing its edge in 3D perspective.
*Where:* Premotio (editor UI with "R" and "NOR" cards spilling out) · *Best for:* H, SaaS, creative tools, app launches.
*Build (T2/T3 CSS 3D):* real product screenshot as `<img>`, cards as DOM images with `rotate3d`/translate, overflow visible, one burst per page · *Pitfall:* illegible fake UI, cards clipped on mobile, heavy PNGs · *Use only if:* the product UI is real and readable and the cards are the actual output.

**M37 · Playable distortion presets** — A segmented pill (Off / Flare / Prism / Bend) plus an amount readout live-warps the hero artwork, teaching the product by play.
*Where:* Premotio ("Distort anything" — Bend 175 %) · *Best for:* H, creative tools, editors, filters.
*Build (T2/T3):* CSS/SVG/WebGL displacement per preset, keyboard-operable radios, visible numeric value, default Off, reset · *Pitfall:* cookie bar covering controls, no keyboard, no "Off" default, motion sickness · *Use only if:* the control teaches what the product does; never decorative.

**M38 · Hover video previews on index cards** — Project/work cards play a short muted clip on hover/focus instead of a static image.
*Where:* Brandon Yasin (archive MP4 previews), Spyker (product video with play button) · *Best for:* E, M, A, portfolios and archives.
*Build (T2):* poster `<img>` first, preload metadata only, play on pointerenter/focusin, pause on leave/blur, tap-visible clip on touch · *Pitfall:* 52 preloads / 12.9 MB video, hover-only content, battery drain · *Use only if:* a tap/focus alternative exists and clips are lazy-loaded on intent.

**M39 · Scene-setting video hero with poster** — A full-bleed muted film loop (car, drumline, city) carries the hero while HTML type and CTA sit above it.
*Where:* Spyker (blob-URL hero film), Zirka (hero MP4), Monument (sizzle loop) · *Best for:* A, E, G, automotive, film, events.
*Build (T2/T3):* poster as LCP with explicit dimensions + `fetchpriority`, `muted playsinline preload="metadata"`, pause offscreen, static poster under PRM/save-data · *Pitfall:* preloading video, 16:10 crop on mobile, 404s from aborted media requests · *Use only if:* the poster alone looks like a finished hero and the H1 is real DOM text.

---

## F · Sections & pacing

**M40 · Editorial product spread with captions as story** — Treat the product like a magazine feature: asymmetric photo grid, small caps captions, material close-ups, then a film still.
*Where:* Spyker Cars ("THE MAKING OF XXV / PURE PASSION", mesh and tail-light close-ups with captions) · *Best for:* E, M, automotive, hardware, craft.
*Build (T1):* 12-col grid with 2–3 column spans, 1–2 aspect ratios, captions 14–16 px, generous vertical rhythm · *Pitfall:* captions that repeat the headline, long white stretches with no detail · *Use only if:* real product photography and specific captions exist.

**M41 · Giant serif headline + floating photo collage that stacks** — A 160–220 px serif title with small archival photos scattered over and between words, which later stack into chapters.
*Where:* Walton (212 px SerrifCompressed "WHERE OPPORTUNITY TAKES ROOT" over seven photos) · *Best for:* F, A, reports, festivals, cultural institutions.
*Build (T2):* absolute-positioned photos with explicit width/height and `alt`, DOM order = reading order, reveal via transform only · *Pitfall:* CLS from late images, 95/96 empty alts, photos covering the words at 390 px · *Use only if:* photos are curated (≤ 8) and the headline still reads without them.

**M42 · Press/news cards row as closing proof** — Three columns of image + date/category eyebrow + headline + excerpt close a product story with third-party validation.
*Where:* Spyker ("15.12.26 PRESS RELEASE — Spyker C8 Preliator XXV Coupé to make European public debut…") · *Best for:* E, H, product and corporate sites.
*Build (T1):* equal-ratio images, date + category in mono/caps, real links to the release, hover underline only · *Pitfall:* fake press, excerpt walls, unlabelled "Read more" links · *Use only if:* press items are real and link to the source.

**M43 · "Skip" + "Scroll to explore" affordances on cinematic sequences** — A visible Skip, a pulsing ring hint and chapter markers let visitors leave or understand a linear intro.
*Where:* Monet 100 (Skip centre-bottom, "Scroll to explore" ring, chapter labels) · *Best for:* I, C, G, any long intro or virtual-scroll walk.
*Build (T1):* real buttons/links, focus-visible, Skip always available from frame one, hint disappears after first input · *Pitfall:* hints that never hide, Skip hidden until intro ends · *Use only if:* the sequence is linear and longer than one viewport.

**M44 · Circular spec dial with count-up + spec chip** — A pinned section draws a tick-ring dial around a giant counting value with a mono unit and a `SPEC. 01` chip.
*Where:* Zirka ("340 km/h", `SPEC. 01 | MAX SPEED`, label "Max speed", index `001`), FORMAT (tick dial) · *Best for:* B, D, hardware, performance specs.
*Build (T2 canvas/SVG):* SVG ticks or 2D canvas, count from 0 to value on first view, final value immediate under PRM, one per page · *Pitfall:* spec without context, two dials competing, no static state · *Use only if:* the number is a real, sourced spec and it is the page's only dial.

**M45 · Reticle / registration-mark overlay on imagery** — Crosshairs, corner brackets, `+` registration marks and target IDs are overlaid on photos/renders.
*Where:* Zirka (orange brackets + crosshair + `TGT-01/02/03` on render; white `+` marks on orange-duotone photo) · *Best for:* B, I, defence/tech, tracking/analytics products.
*Build (T1/T2):* SVG overlay `aria-hidden`, thin 1 px strokes, one accent colour, labels 11 px mono · *Pitfall:* overlay over faces/text, low contrast, decoration without meaning · *Use only if:* the imagery is genuinely about tracking/targeting/inspection and the overlay never reduces legibility.

**M46 · Edge tabs for award badge / download project** — Vertical tabs pinned to the viewport edge (award ribbon, download-project link).
*Where:* Monet 100 ("W. Site of the Day", "Download project") · *Best for:* award microsites, downloadable projects, cultural launches.
*Build (T1):* fixed right-edge tabs, real links, hide below `lg`, keep clear of scrollbar · *Pitfall:* self-congratulation occupying content; overlapping text on 1440 px · *Use only if:* the download is real and the tab hides on small screens.

---

## G · UX & micro-interaction

**M47 · Modal "instant audit" with example output** — A promo pill opens a dialog that offers a free check and shows a concrete example of the output.
*Where:* Ethiack ("NEW · FREE EXPOSURE CHECK — What vulnerabilities is your domain exposed to?", "Check your exposure →", EXAMPLE OUTPUT checklist `done`, `api.yourdomain.com nginx·200`) · *Best for:* B, H, security/AI/dev tools.
*Build (T2):* focus trap, Escape, restore focus, `<dialog>` or equivalent, real or clearly-labelled demo output · *Pitfall:* fake check, modal auto-opening, 4 unlabelled iframes · *Use only if:* the check is real or labelled demo and the modal never auto-opens on load.

**M48 · Bottom-sheet modal on mobile** — The same secondary task becomes a bottom sheet with a close button instead of a centred dialog.
*Where:* Ethiack mobile (exposure-check sheet over the dark page) · *Best for:* B, H, forms and audits on small screens.
*Build (T1/T2):* `role="dialog"`, drag handle, close button ≥ 44 px, body scroll lock, focus trap · *Pitfall:* critical flows in a sheet, swipe-only close · *Use only if:* it is a secondary task and a visible close button exists.

**M49 · Nickname input + round CTA + leaderboard widget** — A pill text field, a round primary button and a small "top 10" card form the entry to a game.
*Where:* No Mercy Michel ("YOUR NICKNAME" + round orange "Fight", "TOP 10 WinStreak") · *Best for:* G, games, contests, playful launches.
*Build (T2/T3):* labelled input (16 px+), visible error/disabled states, round button ≥ 56 px, real backend or clearly-labelled local score · *Pitfall:* fake leaderboard, input without label, keyboard unreachable in canvas · *Use only if:* a real backend or honest local mode exists.

**M50 · Spec tabs / chips labelling the active chapter** — Small two-part chips (`PRODUCT | ZIRKA`, `SPEC. 01 | MAX SPEED`, `INTERCEPTOR | ZIRKA`) name the current chapter beside the headline.
*Where:* Zirka · *Best for:* B, D, F, chapter-driven pages.
*Build (T1):* chips update from the active section, real text, one accent fill for the active half · *Pitfall:* chips on every block become noise; chip state out of sync with scroll · *Use only if:* chapters are real and one chip system is used site-wide.

**M51 · AI assistant bubble + orb** — A chat bubble with a short intro and a glowing orb invites visitors to ask an assistant.
*Where:* Emotion Agency ("HI! I'M YOUR PERSONAL AI ASSISTANT…", bottom-right orb) · *Best for:* C, H only when a working assistant exists.
*Build (T2):* collapsed by default, real dialog with focus management, lazy-loaded script after consent, never overlapping CTAs · *Pitfall:* third-party weight, overlap with cookie bar/CTA, false promise · *Use only if:* the assistant works, is keyboard accessible and adds something the page doesn't already say.

**M52 · Compact consent pill bar** — Cookie consent as a small pill (message + Manage / Reject / Accept) instead of a full-width wall.
*Where:* Premotio (bottom-left), Emotion Agency (bottom-centre) · *Best for:* all families, as a utility.
*Build (T2):* Reject as prominent as Accept, reserve space so it never covers controls, dismiss persists, no dark patterns · *Pitfall:* both observed sites let it overlap hero copy or interactive controls · *Use only if:* it never covers content or controls — otherwise use a corner banner that pushes layout.

---

## H · Sound, cursor & loading

**M53 · Custom cursor with contextual tooltip** — A dot/ring replaces the pointer and expands into a small label ("drag", "play", "view") over interactive objects.
*Where:* Continuance (icon + tooltip 112×40), Monet 100 (`mui-cur`, `cursor:none`), Zirka (`.custom-cursor`), Ethiack (`body.hide-cursor`), Brandon Yasin (`.follower` 9×9) · *Best for:* C, I, B, E, immersive experiences.
*Build (T2):* `pointer: fine` + hover media query only, transform-driven follow, native cursor on touch/coarse, never hide focus ring, PRM → native cursor · *Pitfall:* cursor lags, disappears over text inputs, no touch equivalent · *Use only if:* it carries information and touch/coarse pointers keep the native cursor.

**M54 · Sound toggle with level bars / mute** — Ambient audio is opt-in with a visible toggle and animated bars or mute icon.
*Where:* Monet 100 ("Sound on" + bars), Zirka (mute button), No Mercy Michel (mute), Emotion (audio gate + Howler bed) · *Best for:* C, G, I, A with designed sound.
*Build (T1/T2):* off or gated by default, visible state, pause when tab hidden, no audio on route change without consent · *Pitfall:* autoplay, 1.7 MB audio before opt-in, no visible mute · *Use only if:* the sound is composed for the site and the toggle is always reachable.

**M55 · Preloader as title sequence** — A short branded loader (wordmark, counter, line) covers asset loading and hands off to the hero.
*Where:* No Mercy Michel (preloader words), Emotion (loader + "Enter with audio"), Monet (intro), Monument (`preloader.js`) · *Best for:* A, C, G, I, launches.
*Build (T1/T2):* ≤ 1.5 s intentional or skippable, content and LCP never blocked, no fake progress, hand-off animation matches hero reveal · *Pitfall:* multi-second gates, loader as LCP element (Emotion, No Mercy), no skip · *Use only if:* it is under ~1.5 s or skippable, and the page renders underneath.

**M56 · "Press SPACE to start" keyboard prompt** — The experience waits on a documented key to begin its main state.
*Where:* Continuance ("PRESS SPACE TO START") · *Best for:* I, interactive narratives, keyboard-first toys.
*Build (T2):* keydown listener on window + Enter/click on a real button, visible focus, on-screen key hint, never trap focus · *Pitfall:* key not documented, mobile has no Space key, no visible button · *Use only if:* a visible button does the same thing and the hint stays until first input.

**M57 · Scramble / decode text for prompts and labels** — Glyphs scramble and resolve into words for prompts, labels and 1–3 headline words.
*Where:* Continuance (`data-scramble-word` 80, prompt), Emotion (`data-decode` 28), Premotio (mid-word "(e mov)") · *Best for:* I, B, H, tech and narrative sites.
*Build (T2):* reserve width with a hidden final string, resolve in 400–700 ms, final text is the default DOM, instant under PRM · *Pitfall:* scrambling body copy or the only H1 state, layout jump, screen-reader noise (`aria-label` with final text) · *Use only if:* it is limited to short strings and the final text is instantly available to AT and PRM users.

---

## Combining rules (how not to build a mechanic museum)

1. **One concept, one or two signature mechanics, quiet support.** The equation is `thesis + Mxx + Mxx + (T1 sections)`. If the beat sheet has three "signature" rows, cut one. `06` Gate 1 already enforces ≤ 2 ambitious moments.
2. **Signature budget is per page, not per section.** A second loud mechanic in the same viewport as the first is noise; the eye needs one focal motion per view.
3. **Pick one chrome system.** Rail (`M07`), tab strip (`M08`), docked pill nav (`M09`), tick bar (`M11`) or edge tabs (`M46`): one, not two. Nav (`M09` or `M13`) + one progress device is the maximum.
4. **Pick one hero idea.** Panel headline (`M01`), split statement (`M02`), state-change intro (`M03`), gate (`M04`), empty-top (`M05`) or 3D lobby (`M06`) — never a gate *and* an intro *and* a panel headline.
5. **One scroll driver.** `M14` once; never stack smooth-scroll libraries. Pinning (`M15`) on at most every other chapter; virtual scroll (`M16`) only with a written justification and a native fallback.
6. **One kinetic type mechanism at display scale** (`M23`, `M24`, `M25`, `M27`) plus one micro reveal for labels/buttons. Split body copy never.
7. **One 3D protagonist** (`M32`–`M35`): a particle object *or* a landscape *or* an artefact *or* a shader background. Two WebGL ideas on one page is a demo reel.
8. **Utilities are not signature.** Cursor (`M53`), sound (`M54`), consent (`M52`), assistant (`M51`) never count toward the signature budget — and they must never cover content or controls.
9. **Alternate loud and quiet.** After a dense signature beat, place a quiet beat (`M20`, `M21`) or a plain editorial section (`M40`). One quiet page per 3–4 beats.
10. **Removal test.** Remove each mechanic in turn: if the concept still reads, it was decoration. If two mechanics do the same job (tick bar + dot rail + report pill), keep the one that carries the most information.

| Host family | Signature pair (pick both or one) | Quiet support | Explicitly refused |
|---|---|---|---|
| A Poster editorial | `M01` + `M25` | `M07` rail, `M39` video hero, `M40` spread | glass cards, bento, 3D blob |
| B Terminal HUD | `M08`/`M09` + `M44` | `M11`, `M30`, `M45`, `M47` | serif, rounded cards, soft pastel |
| C Pastel dreamscape | `M32` + `M15` | `M04` gate, `M28` italic accent, `M53` cursor | card grids, hard borders, stock photos |
| D Swiss spec-system | `M26` + `M21` | `M27`, `M44`, `M50` | serif, glass, full-bleed video |
| E Product editorial | `M17`/`M38` + `M40` | `M12`, `M13`, `M42`, `M53` dot cursor | 3D blob, neon, card grids |
| F Paper long-form | `M41` + `M18` | `M20`, `M29`, `M44` charts, `M25` | dark HUD, distortion toys, glass |
| G Toy-box 3D | `M06` + `M49` | `M04` gate, `M54` mute, ticker with pause | scroll choreography, editorial grids |
| H Apple-clean motion | `M31` + `M37` | `M02`, `M09`, `M36`, `M23` | paper grain, HUD telemetry, serif |
| I Sci-fi narrative OS | `M03`/`M04` + `M34` | `M43`, `M57`, `M53`, `M56` | stock photos, bento, gradients |
| J Neo-brutalist raw | `M26`-style type + `M21`-style exposure | `M30`, raw tables, `<details>` | glass, blur, cinematic smooth scroll |
| K Y2K chrome | chrome object + pixel word (`M26`) | `M30`, `M54` blips, ticker with pause | pixel body, three+ animated widgets |
| L Organic earth | `M40`-style slow editorial + `M28` | `M25` slow, soft hover lift | chrome, HUD, fast bounce |
| M Luxury atelier | `M05` + one slow reveal (`M25`/`M38`) | `M12`, hairline rules, index rows | loaders, marquees, badges, 3D |

---

## Mechanics that aged badly or need strong reasons

| Mechanic | Why it costs | Evidence (2026 teardown) | Verdict / condition |
|---|---|---|---|
| Virtual scroll hijack (`M16`) | Breaks native scroll, find-in-page, back button, mobile URL bar; needs a custom test pass | Emotion, Monet (`scrollY` stayed 0; required wheel passes to capture) | Only for full-screen cinematic rooms; native fallback mandatory |
| Desktop-only notice | Locks out mobile visitors; reads as unfinished | FORMAT (6.2k px mobile page, two identical screens) | Only for genuinely desktop tools, with a real mobile summary |
| Long preloader / gate > 1.5 s | Delays content and interaction; loader becomes LCP | No Mercy, Emotion (loader text was LCP), Monet intro | Must be skippable from frame one and never block rendering |
| Heavy preloads / eager video | Destroys LCP and INP on mid-tier devices | Brandon 52 preloads / 12.9 MB / LCP 8.8 s; Continuance 10.4 MB; No Mercy 11.2 MB before play | Poster-first, `fetchpriority` on one asset, lazy video on intent |
| 500-frame image sequences | Request count, decode cost, memory | Monet 491 WebP, Zirka 494 WebP | Budget frames (≤ 120/chapter desktop), AVIF/WebP, preload next chapter only |
| Scroll-scrubbed video on mobile | Battery, jank, decoder limits | Zirka scroll videos, Walton image sequence | Poster/static frame on mobile and under PRM |
| Hover-only previews & custom cursor on touch | No equivalent action for touch users | Brandon hover videos, cursors on 6 sites | Tap-visible media; native cursor on coarse pointers |
| Cookie bar over content | Blocks controls, fails Gate 3 | Premotio (over distortion control + hero copy), Emotion (over headline) | Reserve space; Reject as prominent as Accept |
| Decorative AI chat bubble | Third-party weight, overlap, false promise | Emotion assistant bubble + orb | Only if it works, is lazy-loaded and never covers CTAs |
| Award-badge edge tabs | Self-congratulation occupying content | Monet "W. Site of the Day" tab | Optional; hide on small screens; download only if real |
| Ticker/marquee running > 5 s | WCAG 2.2.2 pause requirement; motion fatigue | No Mercy ticker, Premotio marquee | Pause on hover/focus + PRM static |
| Fake telemetry / code panel | Style over clarity; hides the value prop | Ethiack console (385 `aria-hidden`), Zirka HUD | Pair every HUD block with one plain sentence; keep real text |
| Triple progress UI | Redundant chrome competes with content | Zirka tick bar + indices; Walton pill + dots + rail | One progress device per page |
| 3D hero with no poster / canvas LCP | Gate 5 failure; blank or slow first paint | Continuance 6.9 MB GLB fetch; Monet house.glb 1.04 MB | Poster + text LCP + lazy scene, always |
| Scramble on body copy / headings only readable mid-animation | AT and PRM users lose the text; layout jump | Continuance `data-scramble-word` 80, Premotio mid-word | Short strings only; final text in DOM; instant under PRM |

---

## QA hooks for every chosen mechanic

- [ ] Listed on the beat sheet with `Mxx`, tier and one of "signature" / "support".
- [ ] Five states specified: default, hover/focus, active/scrub, PRM, mobile.
- [ ] Reduced-motion state shows the final content immediately (no scrub, no scramble, no autoplay).
- [ ] Keyboard path exists; focus visible; no focus trap outside real dialogs.
- [ ] LCP is text or a poster image — never canvas, never a loader word.
- [ ] Consent, cursor, assistant and toasts never overlap controls or headlines at 390 and 1440.
- [ ] One H1, `lang`, alt on content images, accessible names on icon buttons.
- [ ] No horizontal overflow 360–1920; pinned sections release; anchors and back button work.
- [ ] Performance budget declared for any `T3` mechanic (asset KB, frame count, DPR clamp, pause offscreen).
