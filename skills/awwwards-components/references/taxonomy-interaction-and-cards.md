# Interaction & Surface Taxonomy (Family B — 28 interactions, Family C — 24 cards)

## Contents

- Ground rules
- 2A. Buttons & micro-interactions (Family B — 28)
  - Pointer, light & border
  - Tactile controls
  - State feedback & morphs
- 2B. Cards & containers (Family C — 24)
  - Pointer-lit surfaces
  - Layout, stacks & morphs
  - Content cards & row
- Pointer mechanics — the shared engine
- Spring & timing tokens (share across components)
- API design for interactive components
- Pitfalls (seen in the wild)

Interactive components are felt before they are seen: a 14px magnet pull, a spotlight that
lags the pointer by one frame, a spring that overshoots once. The pattern list is long but the
mechanics are shared — master the pointer/spring notes below and every row is a variation.

## Ground rules

- **Tier ladder:** `CSS` (hover/active transitions, pseudo-element borders, keyframes) →
  `Motion` (springs, layout, drag) → `GSAP` (Flip/timelines) → `Canvas 2D` (sparks, trails,
  confetti) → `WebGL` (only for refraction/fluid/liquid-glass that CSS cannot fake).
- **Additive only.** Pointer effects must never gate click, focus or keyboard; every card that
  is interactive is a real link/button (or contains one); hover-only polish is skipped on
  `(hover: none)` and `(prefers-reduced-motion: reduce)`.
- **Write CSS vars, not React state.** One `pointermove` listener per instance, coalesced in
  rAF, writes `--mx/--my/--rx/--ry/--p` (or transforms) directly; reset on `pointerleave` and
  `blur`; `pointer-events: none` on every light/glare layer.
- **Touch parity:** tap shows the pressed/active equivalent; no drag-only interactions without
  buttons/keys; no hover-to-reveal essential content.

---

## 2A. Buttons & micro-interactions (Family B — 28)

### Pointer, light & border

| ID | Pattern | Behaviour | Best for / avoid when | Tier | Technique notes |
|---|---|---|---|---|---|
| B1 | Magnet button | Element leans toward cursor inside a radius, springs back on leave | Primary CTAs, icon buttons, hero CTAs. Avoid long labels, forms/submit where precision matters, touch/keyboard | CSS vars + rAF (or Motion `useSpring`) | One `pointermove` on element/window; target = delta × strength (0.25–0.35) clamped ±12–18px; lerp 0.15–0.2/frame; `translate3d` only; skip pointer-fine/reduced-motion; reset on blur; ring stays static |
| B2 | Star-border / shimmer button | A conic light travels around a pill border endlessly or on hover | "Get started", pricing CTA, avatar rings. Avoid every button on the page glowing; high-emphasis only | CSS (`@property --angle`) | Wrapper `position: relative`; `::before` inset -1px, conic-gradient from `var(--angle)` to `var(--angle)`, animate angle 0→360 over 3–6s, mask with `content-box` xor trick to leave 1px ring; inner surface opaque |
| B3 | Glow / beam button | Soft glow or a light beam sweeps the border on hover/focus | Dark UIs, secondary CTA, feature cards as buttons. Avoid light surfaces where glow reads as blur; avoid on dense toolbars | CSS | Pseudo-element gradient border + blurred duplicate underneath (`filter: blur(12px); opacity: .6`); animate opacity on `:hover/:focus-visible`; keep the visible `:focus-visible` outline separate and high contrast |
| B4 | Spotlight button | Radial light follows the pointer across the surface | Large CTA pills, pricing cards/CTAs, nav CTA. Avoid tiny icon buttons (effect invisible) and touch-first | CSS vars + one pointer handler | Set `--mx/--my` on pointermove (rAF-coalesced); layer `radial-gradient(140px circle at var(--mx) var(--my), color-mix(in oklch, var(--accent) 30%, transparent), transparent 70%)`; disabled on hover:none |
| B28 | Hover underline / link arrow | Line draws under link, arrow nudges diagonally, text colour shifts | Inline links, "read more", footer links, list rows. Avoid on giant headings or buttons where other B effect is used | CSS | Background-size underline (`linear-gradient` 0%→100% in `background-size`) or `scaleX` pseudo; arrow `translate(3px,-3px)` on hover/focus-within; underline offset ≥ 4px; respect forced-colors |

### Tactile controls

| ID | Pattern | Behaviour | Best for / avoid when | Tier | Technique notes |
|---|---|---|---|---|---|
| B5 | Liquid-glass button | Translucent frosted pill with specular rim, inner light, refraction sheen | Hero/primary CTA on imagery or shader, premium/Apple-adjacent brands. Avoid on low-contrast or busy photo backgrounds (readability), and avoid overusing glass across page | CSS (`backdrop-filter`) or WebGL only for true refraction | Stack: `backdrop-filter: blur(14px) saturate(1.4)` surface + 1px gradient border + inner top highlight + soft shadow; add moving sheen gradient on hover. Fallback opaque surface via `@supports not (backdrop-filter: blur(1px))`; check contrast |
| B6 | Hold-and-release | Press-and-hold fills a ring/bar; releasing early cancels; completing fires destructive action | Delete account, remove project, confirm irreversible action. Never for normal submit; avoid if action is not actually destructive | CSS/rAF | `pointerdown` sets start time, rAF fills `--p` 0→1 over ~1.2–1.8s, `pointerup/leave/cancel` cancels; support Space/Enter key-hold (keydown repeat; keyup cancels); `aria-describedby` explains; completion announced; reduced motion shortens or uses two-step confirm |
| B9 | Jelly toggle | Knob squashes/stretches on spring when switched, track colour morphs | Settings/theme switches, AI feature toggles, playful products. Avoid in dense forms where dozens animate at once | CSS or Motion | Real `<button role="switch" aria-checked>` (or checkbox); knob transform with overshoot `cubic-bezier(.34,1.56,.64,1)` / spring; active press scales knob X 1.15 Y .88; reduced motion linear 120ms |
| B10 | Squish switch | Whole control compresses on press then rebounds | Playful consumer branding, hero demo widgets. Avoid enterprise/fintech trust surfaces | CSS | `:active { transform: scale(.94, .9) }`, release transition spring-ish; pairs with B9; keep hit area unchanged by wrapping fixed-size target |
| B11 | Draw-in checkbox | Box presses, check stroke draws itself with bounce | Task lists, onboarding checklists, AI todo blocks. Avoid if you need native OS look; use real checkbox under the hood | CSS/SVG | Real `<input type="checkbox">` visually hidden or `appearance:none`; SVG check path `stroke-dasharray: 1; pathLength=1` animate dashoffset on `:checked`; reduced motion instant |
| B12 | Jelly radio | Indicator springs between radio options | Pricing/feature option pickers, filters. Avoid long lists (>8) where animation is noise | CSS/Motion | Real radio group (or roving tabindex); indicator as shared element animated via Motion `layoutId` or measured transform; keyboard arrows per APG radiogroup |
| B13 | Sliding segmented control | Active pill glides between equal-weight options | Tabs, billing period toggles, view switchers, filters. Avoid >6 segments on mobile; use scrolling tabs instead | CSS/Motion `layoutId` or measured transform | Buttons in `role="tablist"`/`radiogroup`; indicator measured with `offsetLeft/offsetWidth` + ResizeObserver, `translateX` + width; 200–280ms ease-out; active text weight shouldn't shift layout (reserve width) |
| B14 | Elastic range slider | Thumb stretches while dragging, snaps on release, track fills | Pricing calculators, filters, media controls. Avoid replacing native input without full keyboard/ARIA parity | CSS + input range | Real `<input type="range">` styled with `::-webkit-slider-thumb` + `::-moz-range-thumb`; `--p` custom property for filled track; scale thumb X on `:active`; keyboard arrows/Home/End native |
| B15 | Press squash | Scale-y squash + rebound on click for tactile feel | Any button/icon button in playful brands; best as global press token | CSS | `:active { transform: scale(.97) }` with transition `transform 120ms var(--ease-out)`; or `scale(.96, 1.04)` squash; never on the wrapper that owns layout size; no motion on reduced motion (keep colour change) |
| B16 | 3D push button | Button face translates in Z, depth edge/shadow shifts like a physical key | Primary CTAs in bold/brutalist/consumer brands. Avoid dense form buttons and accessibility-critical flows if edge reduces legibility | CSS 3D | Outer wrapper with perspective; face + `::before` extruded depth layer (box-shadow stack or translateZ(-6px)); `:active` translates face down/forward 2–3px; keep focus ring on wrapper; static offset shadow if reduced motion |

### State feedback & morphs

| ID | Pattern | Behaviour | Best for / avoid when | Tier | Technique notes |
|---|---|---|---|---|---|
| B7 | Copy morph | Copy icon morphs to check, label swaps "Copy → Copied", optional ripple | Code blocks, API keys, share links, chat messages, contact rows. Avoid for destructive/irreversible actions | CSS + React state | `navigator.clipboard.writeText`; state `idle/copied/error` with 1.6s timeout cleanup; live region announces result; icon crossfade/scale; reset on blur; keep button size fixed |
| B8 | Like / heart burst | Heart fills, pops with particle burst, count increments | Social/consumer/gallery reactions. Avoid professional toolbars; don't fake metrics | CSS or Canvas/Motion | Animate SVG path fill + scale keyframes; burst = 6–10 `aria-hidden` dots/Canvas confetti emitted from centre; `aria-pressed` toggles with count in label; reduced motion = instant fill/colour only |
| B17 | Icon swap on hover | Arrow/label slides out, new icon slides in; arrow rotates toward destination | Link-buttons, "Book a call", cards with "View case", next/prev. Pair with B28 | CSS | Two stacked spans in overflow-clip mask; hover/focus-visible translateY(-100%) both; or arrow `translate(4px,-4px)`; 180–240ms ease-out; preserve hit area and accessible name |
| B18 | Click ripple | Concentric ripple/pulse emits from click point | Touch/click feedback on cards, canvas-like buttons, mobile-first UIs. Avoid overuse in dense toolbars | CSS/rAF | On click create span at click coordinates (or centre for keyboard), set `--x/--y`, animate scale 0→3 + opacity 1→0 450ms; remove on `animationend`; keyboard activation emits from centre; reduced motion skip |
| B19 | Click spark | Dashed sparks/comets/dots burst from every click within a region | Playful CTAs, "add to cart", magic/AI actions, kids/game brands. Avoid enterprise dashboards and anywhere clicks are frequent | Canvas 2D overlay | Transparent canvas over section (`pointer-events:none`), pool particles, rAF loop runs only while particles alive, DPR ≤ 2; emit on pointerdown; `aria-hidden`; skip reduced motion; cap particles ≤ 80 |
| B20 | Cursor trail | Custom blob/dot/ribbon/sprite trail follows pointer inside a region. Use global only if brand allows | Hero showcases, portfolio/gallery hover, creative landing pages. Avoid on forms, long reading, touch and when OS cursor accessibility is needed | CSS vars + rAF or Canvas | Element-level follower (not global) so native cursor stays for controls; lerp 0.12–0.22, scale on hover targets via `data-cursor`; hide on `pointerleave`, blur, touch; reduced motion = native cursor only |
| B21 | Theme toggle | Sun/moon morph plus circular clip-path view transition | Site headers, docs. Avoid if theme isn't actually token-driven; don't animate entire page layout | CSS + View Transitions API (progressive) | `document.startViewTransition(() => setTheme(next))` with `::view-transition-new(root)` circle clip from button centre; fallback instant class swap; persist in localStorage; `aria-label`/`aria-pressed`; reduced motion instant |
| B22 | Sling / send morph | Send arrow stretches/launches, morphs to spinner then check/reset | AI prompt composers, chat inputs, newsletter/contact submit. Avoid for ordinary form submits (use clear loading button) | CSS/SVG path or Motion | Button states `idle → loading → done → idle`; icon container animates translate/skew on press, spinner ring draws, check path draws; disable while loading; live status text; cleanup timers |
| B23 | Tear / shred / crumple | Destructive/commit button or ticket physically tears, shreds or crumples on action | Delete/discard/dismiss playful flows, event ticket confirmations. Avoid high-stakes irreversible delete unless undo exists; avoid enterprise | Canvas 2D or CSS clip-path/mask | Ticket: two halves separate along perforation via `clip-path` steps/mask + rotate/translate. Shred: Canvas strips falling. Crumple: SVG turbulence filter/scale-down; must be skippable with reduced motion and always enforce confirm/undo semantics |
| B24 | Prompt bar send | Composer with send/stop states, keyboard hint, optional voice/attach slots | AI products, copilots, search-as-ask. Avoid plain newsletter forms (use standard input + button) | CSS + form semantics | `<form>` + auto-growing `<textarea>` (max-height then scroll), Enter submits, Shift+Enter newline, IME composing guard; send ↔ stop button swaps; disabled/loading clear; `aria-keyshortcuts`; status announced |
| B25 | Voice pill | Push-to-talk pill with live level bars/waveform | Voice agents, dictation, AI chat. Always provide typed alternative; never the only input path | CSS bars (level meter) or Canvas waveform | Button `aria-pressed`; level bars via CSS transforms from audio analyser or simulated while recording; show listening/recording timer + cancel/send buttons; stop tracks on unmount; reduced motion static bars |
| B26 | Rating chips | Stars/emoji/peek-rating with spring fill and micro caption | Feedback widgets, review prompts, satisfaction dialogs. Avoid if rating drives irreversible action | CSS/Motion | Radio group of buttons (or stars with `role="radiogroup"`), hover preview, keyboard arrows, clear selected state; scale pop on select; caption updates; reduced motion none |
| B27 | Button group / toolbar | Adjacent buttons share a track, active state, tooltips, overflow menu | Text editors, view switches, chart toolbars, segmented icons. Avoid grouping unrelated actions | CSS (`role="toolbar"`) | `role="toolbar"` with roving tabindex (arrows), grouped separators, tooltips also on focus; active item `aria-pressed`; collapse to overflow menu on small widths |

---

## 2B. Cards & containers (Family C — 24)

### Pointer-lit surfaces

| ID | Pattern | Behaviour | Best for / avoid when | Tier | Technique notes |
|---|---|---|---|---|---|
| C1 | 3D tilt card | Pointer drives rotateX/rotateY with perspective; inner layers lift | Feature/product/hero cards, gallery tiles, game/collectible cards. Avoid forms, text-heavy cards, touch-first layouts and large cards (>600px) | CSS 3D + pointer vars | Wrapper `perspective: 900–1200px`; inner `rotateX(var(--rx)) rotateY(var(--ry))`, `transform-style: preserve-3d`; max tilt 4–10°, lerp or CSS ease; translateZ inner image/badge 20–40px; reset on leave/blur; pointer-fine only; glare overlay follows `--mx/--my` |
| C2 | Spotlight / glare card | Pointer-tracked radial highlight on surface and/or border | Feature cards, pricing cards, bento tiles, dashboards. Avoid every card glowing (use on 1–3 focal cards) and touch-only expectation | CSS vars + pointer handler (see recipe SpotlightCard) | `--mx/--my` set in rAF; `::before` soft radial surface glow; `::after` 1px masked gradient border (mask composite exclude); fade in on hover/focus-within; hide on touch; respect reduced motion (opacity only is fine) |
| C3 | Border-glow card | Animated gradient/beam runs along a hairline border (on hover or always) | Pricing "popular" card, active/selected states, CTA panels, AI feature cards. Avoid on every card; reserve for state or hierarchy | CSS (`@property --angle` or background-position) | Masked conic gradient ring (1px padding + mask xor) rotating on hover or continuously (slow 4–8s); inner surface solid at ≥ 88% opacity; selected state can reuse ring statically |
| C23 | Specular / edge highlight | Star-like dots/edge glints trace the border near the pointer | Premium dark cards, hardware/product showcases, award-style portfolios. Avoid light/low-contrast UIs and low-power mobile | CSS vars or Canvas | Two layers: a masked 1px border gradient + a tiny radial white dot at closest perimeter point (clamp pointer to rounded-rect perimeter) or CSS `border-image` shimmer following `--mx/--my`; keep subtle (opacity ≤ .8) |
| C4 | Glass / frosted card | Blurred translucent fill, inner highlight, hairline border, optional refraction | Over imagery/shader/video, premium editorial blocks, mobile nav sheets. Avoid on flat plain backgrounds (invisible benefit) and reading-heavy cards needing contrast | CSS (`backdrop-filter`) | `background: color-mix(in oklch, var(--surface) 55%, transparent); backdrop-filter: blur(16px) saturate(1.3); border: 1px solid color-mix(in oklch, white 18%, transparent); box-shadow: inset 0 1px 0 ...`; fallback opaque `@supports`; text contrast check on busiest backdrop |
| C18 | Reflective / metal card | Anisotropic sheen or brushed-metal/chrome surface that shifts with tilt | Collectible/credit/product hero cards, music/event drops. Avoid behind dense text; avoid light themes without enough contrast | CSS gradients + tilt, or WebGL for true reflection | Layered linear/radial gradients + `mix-blend-mode` sheen translating with `--mx`; optional SVG noise texture for brushed feel; light band highlight (`conic-gradient`) clipped to card; keep body copy on matte inset |
| C6 | Holographic / foil card | Rainbow iridescent gradient shifts with tilt like a foil trading card | Game/collectible cards, NFT/drop cards, playful hero visuals. Avoid B2B/fintech; guard against cheap rainbow-on-white | CSS gradients + tilt, or WebGL | Overlay `background: linear-gradient(115deg, oklch rainbow stops)` with `background-position` driven by `--mx/--my`, `mix-blend-mode: color-dodge/overlay`, opacity ≤ .55; sparkle noise optional; keep content layer readable (foil under text, not over) |

### Layout, stacks & morphs

| ID | Pattern | Behaviour | Best for / avoid when | Tier | Technique notes |
|---|---|---|---|---|---|
| C5 | Bento grid | 12-col mosaic of tiles with varied spans; each tile = one fact + one visual | Feature showcases, product overviews, "why us" sections. Avoid if every tile is a generic icon+title+text or if mobile stacking destroys the hierarchy | CSS Grid + Motion/CSS hover | `grid-template-columns: repeat(12, 1fr)` with per-item `col-span/row-span` (mobile collapse to 1–2 cols); each tile owns a small visual (live widget, stat, mini demo); shared spotlight vars; size sets emphasis; gap equal, radii concentric |
| C8 | Card stack | Cards stack with depth; drag or swipe top card away, next rises | Testimonials, "how it works", feature reveals, onboarding tips. Avoid when users must compare cards side-by-side; always add Next/Prev buttons | Pointer events + CSS transforms or Motion drag | Offset/scale/opacity by stack index (`translateY(i*14px) scale(1-i*.04)`); pointer capture on top card, clamp dx, rotate `dx*0.04deg`; dismiss when `Math.abs(dx) > 90`; keyboard arrows + buttons; `aria-live` count; reduced motion instant swap (see recipe CardStack) |
| C10 | Card swap | Cards rotate through slots with spring and parallax | Hero side visuals, testimonial/feature carousels, "recent work" showcases. Avoid if user needs to read all items at once | Motion layout/spring or CSS grid stacking | 3–5 slots absolute in a perspective container; each tick moves order array (`[a,b,c,d] → [d,a,b,c]`) with spring transform; pause on hover/focus, reduced motion stops auto-advance (manual buttons) |
| C9 | Flip card | Front/back 3D flip on hover, focus or click | Team cards, pricing plan details, flashcard-style features. Avoid hiding essential info on back, hover-only flip on touch, and long text (fixed heights break) | CSS 3D | `<button>`/toggle with `aria-pressed` or `aria-expanded`; inner `rotateY(180deg)`, faces `backface-visibility: hidden`; back content not focusable when hidden (`inert`/tabindex -1 when front); reduced motion crossfade |
| C7 | Expandable card | Click to morph/expand card into a detail view | Case studies, feature grid → detail, dashboard widgets, "see more". Avoid if content is already visible or expand leads to long scroll jump | Motion layout / CSS grid-rows or dialog | Shared-layout expansion into inline panel; focus moves into panel heading/close; Escape collapses; animate `grid-template-rows` or transform, not height auto; keep closed content out of tab order |
| C19 | Draggable / folder card | Cards behave like physical folders/files you can open/slide | Playful portfolios, resource/asset libraries, event schedules. Avoid on touch lists where vertical scroll conflicts; always keep click-to-open | Pointer/Motion drag | Drag with pointer capture + threshold before drag starts (preserve click); bounds/clamp; keyboard alternative opens detail; inertia optional; reduced motion no drag transform |
| C20 | Sticky note / polaroid | Tilted paper note with tape/pin; drag to move, drop to reorder | Moodboards, testimonial walls, "notes from users", creative studios. Avoid if notes cover CTAs or are essential nav on mobile | CSS + pointer drag | Random-looking but deterministic rotations from index seed; paper texture/grain; drag via pointer capture on fine pointers, on touch rely on horizontal/vertical scroll or tap-to-raise; reduced motion no wobble |

### Content cards & row

| ID | Pattern | Behaviour | Best for / avoid when | Tier | Technique notes |
|---|---|---|---|---|---|
| C11 | Feature card | Icon + title + copy; hover reveals border/spotlight/diagram | Landing feature grids/bento tiles, product capability sections. Avoid generic 3-identical-card rows with Lucide icon + gradient tint; vary or make one tile live/demo | CSS (+ C2/C1 optional) | Hierarchy in type (kicker/label, title, 2-line body); visual anchor (mini diagram, live stat, abstract mark) unique per card; hover only adds light/translate 2–4px; focus-within parity if it contains links |
| C12 | Profile card | Avatar, handle, status, social links, occasional follower stack | Team pages, testimonials, community/author badges, speaker grids. Avoid leaking personal data or fake status | CSS (+ C1) | Avatar with fallback initials (deterministic colour token), status dot with text label (not colour-only), real link list with accessible names; hover reveals secondary links but keep focus-accessible; roles/labels in tokens |
| C13 | Pricing card | Plan name, price, feature list, highlighted popular tier, CTA | Pricing sections, plan comparison entry. Avoid hiding fees and yearly/monthly math, disabled buttons without explanation | CSS + toggle (H1) | `<article>`/`<li>` inside `<ul>`; highlighted tier gets ring/glow (C3) + "Most popular" text; feature list uses check/ dash icons `aria-hidden` with sr-only "included/not included"; price uses tabular nums and reserved width; CTA real link/button with plan in accessible name |
| C14 | Testimonial card | Quote, avatar, name/role, rating; often marquee or masonry driven | Social proof sections, logo walls, landing grids. Avoid fabricated logos/names; avoid auto-moving marquee where users must read long quotes (pause + reduced-motion static) | CSS (+ L12 marquee) | `<figure>` + `<blockquote>` + `<figcaption>`; star rating with sr-only "5 out of 5"; equal-height grid or CSS columns; quote text ≤ 4 lines for grid, longer for single feature |
| C15 | Stats/KPI card | Big number + trend sparkline + caption | Dashboards, SaaS landing stats bands, analytics blocks. Avoid animating every number forever; label denominators/timeframes | CSS/SVG (+ A7 count-up) | Big number `tabular-nums`, delta chip with arrow + text (▲/▼ `aria-hidden`, sr "up 12%"), sparkline inline SVG with title/desc or sr table; caption explains timeframe; fixed min-width to avoid count jitter |
| C16 | Product card | Image, price, badges, quick-add, optional hover gallery | Store grids, collections, related items. Avoid image-only links without names; preserve aspect ratio to prevent CLS | CSS | `<article>` with heading link (stretched-link pseudo covers card; quick-add button sits above with z-index and own accessible name); image `aspect-ratio` + `object-fit: cover`; sale badge text + sr; hover image swap optional (reduced motion none) |
| C17 | Decay / pixelate card | Card dissolves, pixelates or shreds as it leaves, scrolls out or is dismissed | Dismissible promo/event cards, scroll-out galleries, playful delete flows. Avoid on reading cards and anything that must remain stable while hovered | Canvas 2D or CSS mask/clip-path (`[MOTION]` if scroll-scrubbed) | Sample card to pixels/cells on exit or mask with dithered noise; trigger only on dismiss/scroll-out, never idle; keep real DOM text fallback; reduced motion = instant remove; `[MOTION]` if scroll-driven |
| C21 | Comparison card | Side-by-side "before/after" or plan diff | "Old way vs new way", us-vs-them comparisons, migration stories. Avoid skewed/fake comparisons; cite or keep qualitative | CSS Grid | Two `<section>`/list columns inside article; semantic lists; data-driven rows with check/× icons + sr text; highlight column via border/tone, not only colour; collapse to stacked with headers on mobile |
| C22 | Video-preview card | Muted loop autoplays on hover/focus inside card | Portfolio/case study cards, template galleries, product demos. Avoid autoplaying on mobile/data saver, never rely on video alone for info | `<video>` + IntersectionObserver | `muted playsInline loop preload="none"`, start only on hover/focus (and pointer fine) or when in view if opted-in; show poster frame; pause+reset on leave; respect save-data/reduced motion; captions/track where speech; decorative video `aria-hidden` with title text outside |
| C24 | Marquee card row | Card row scrolls infinitely, pauses on hover/focus-within | Testimonials, logo/case row, "wall of love" between sections. Avoid for primary navigation/actions that must be reachable reliably | CSS animation or Motion | Seamless duplicated track (aria-hidden clones), `--speed` CSS var, pause on hover/focus-within, reduced motion static wrapped grid with horizontal scroll; cards remain focusable in order (avoid focus hidden behind clone) |

---

## Pointer mechanics — the shared engine

```ts
// One listener per instance, rAF-coalesced, writes CSS vars only.
const rect = el.getBoundingClientRect();
const x = (e.clientX - rect.left) / rect.width;   // 0..1
const y = (e.clientY - rect.top) / rect.height;   // 0..1
el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
el.style.setProperty('--nx', (x - 0.5).toFixed(3)); // -0.5..0.5 for tilt
```

- **Per-instance vs per-card:** attach the listener to the element itself for spotlight/tilt; attach a parent/section listener only for a shared light layer (then write vars on the section and let children read them).
- **Full-frame opacity/light:** use `:hover`/`:focus-visible` on a custom-state class or rely on pointer vars + `data-armed`.
- **Magnet/tilt math:** `lerp(current, target, 0.16)` inside rAF; stop the loop when `|target-current| < 0.05`; cancel on unmount; `translate3d`/`rotateX/Y` only.
- **Tilt bounds:** clamp normalized delta `[-0.5, 0.5]`; `rx = -ny * 2 * maxTilt`, `ry = nx * 2 * maxTilt`; cap `maxTilt ≤ 10deg`; `perspective` on wrapper, transform on inner; avoid `filter` on tilted subtree (breaks preserve-3d in some browsers) — put glare as sibling overlay with same border-radius.
- **Spotlight on touch:** no pointer vars → layers stay hidden; tap uses `:active`/focus ring.
- **Reduced motion:** pointer-fine hover effects that only change static lighting may stay (no oscillation), but magnet/tilt/drag/sway become static; never disable focus styles.
- **Accessibility guardrails:** never trap pointer capture longer than the gesture; release on `pointercancel`; `touch-action: none` only on the draggable surface, and keep vertical page scroll usable elsewhere.

## Spring & timing tokens (share across components)

| Token | Typical value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | enter/reveal, press release |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | toggle, checkbox, small pop |
| Motion spring (UI) | `stiffness 260–320, damping 24–30, mass 0.8–1` | pill indicators, cards |
| Motion spring (playful) | `stiffness 180–240, damping 14–18` | card stack, jelly toggles |
| `--dur-fast / ui / slow` | `140–180ms / 220–280ms / 480–700ms` | hover / controls / cards entering |
| Pointer lerp | `0.14–0.2` per frame | magnet, cursor follower, tilt smoothing |

## API design for interactive components

- Prefer **composition**: `<SpotlightCard as="article" className>{children}</SpotlightCard>`, `<MagneticButton asChild><a …/></MagneticButton>` (Slot via Radix if the project has it, otherwise `href` → `<a>` else `<button>`).
- Keep the **interactive element semantic**: if the whole card navigates, use an anchor with `::after` stretched link (keeps `Ctrl/Cmd+click` and right-click) and raise nested buttons/lines above it (`position: relative; z-index: 1`). Never nest `<button>` inside `<a>`.
- **Props worth having:** `variant` (`primary|ghost` etc. where visuals truly differ), `size`, `disabled`, `loading`, `className`, `style`, `children`, plus effect-specific knobs (`strength`, `maxTilt`, `radius`, `glare`, `intensity`, `paused`, `as`). Avoid `isMagnetic`, `enableGlow`… boolean piles — bake the effect as the component identity.
- **State props:** controlled/uncontrolled where the component owns state (`value/defaultValue/onValueChange`, `open/onOpenChange`); callbacks named for events (`onDismiss`, `onCopy`, `onComplete`); forwarded `ref` (React 19 ref-as-prop) to inner DOM node.
- **Motion source:** define `motion/react` variants at module scope; pass `reducedMotion` branch via `useReducedMotion`; never allocate variants/spans arrays in render for long lists (memoize).

## Pitfalls (seen in the wild)

- `transform` on inline elements does nothing — make buttons/spans `inline-flex` or `block`.
- `overflow: clip` + `border-radius` + `backdrop-filter` can clip badge glows; use inner wrapper.
- `backdrop-filter` creates a containing block/stacking context; fixed children inside fly out of place in Safari.
- Spotlight/tilt layers capturing pointer events break clicks → `pointer-events: none` and `z-index` discipline.
- Hover-only reveal hides essential actions on touch; duplicated focusable clones in marquee create duplicate tab stops.
- Magnetic on keyboard focus (moving the focused element away from the ring) breaks accessibility — reset on `focus`.
- Reading `getBoundingClientRect()` inside pointermove without rAF throttling causes layout thrash; cache rect on enter/resize or throttle.
- `will-change: transform` left on dozens of cards exhausts GPU memory — apply on hover/armed only or omit.
- `active` press transitions applied to layout properties (padding, margin, width) cause CLS; use transform.
- Dialog/popover built from a card usually needs portal + focus trap + scroll lock — hand to family J instead of hacking a card.
