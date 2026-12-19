# Scroll Patterns

## Contents

- 1. Preloader handoff
- 2. Pinned story scrub
- 3. Sticky stacked cards
- 4. Pinned horizontal gallery
- 5. Parallax layers
- 6. Clip-path / mask media reveal
- 7. Image sequence on `<canvas>`
- 8. Scroll-driven video
- 9. Scroll velocity → skew / scale
- 10. Scroll-linked word highlight
- 11. Nav hide/reveal + reading progress
- 12. Footer reveal
- 13. Sticky scrollytelling steps
- 14. Scroll expand media
- 15. Pattern selection and budgets

Scroll patterns are where award-level sites earn their keep — and where naive sites fall apart.
Each pattern lists purpose/fit, trigger and range, choreography, a compact sketch, the mobile +
reduced-motion substitution, and the performance trap. Read `assets/recipes/tokens.ts` and
`references/00-principles-and-tokens.md` first; one pinned/scrubbed scene is the signature.
Starter files: `assets/recipes/pinned-scrub.tsx`, `sticky-stacked-cards.tsx`,
`horizontal-gallery.tsx`, `parallax-layers.tsx`, `clip-reveal-media.tsx`; styles in
`assets/recipes/css/patterns.css` (`r03`–`r08`).

---

## 1. Preloader handoff

**Purpose:** orient + emotion — cover a real load wait with a branded first beat. **Best:** brand
first loads where assets genuinely take > 0.4 s. **Avoid:** fake delays, repeat visits, overlays
over LCP text. Full choreography and focus rules live in `references/05-transitions-and-preloader.md`.
**Scroll side:** lock only while the overlay exists (`lenis.stop()` / `html { overflow: hidden }`,
restored in cleanup); release when the curtain starts lifting so the hero is interactive during
the reveal. **Reduced:** overlay hidden immediately, `onDone()` in the same effect. **Perf:**
transform/opacity only, two layers max, no `backdrop-filter` during the lift.

## 2. Pinned story scrub

**Purpose:** narrative — vertical scroll distance becomes a controlled chapter sequence.
**Best:** 1–3 chapters per page (process, manifesto, metrics), each 1.5–2.5 viewports. **Avoid:**
> 3 pins, long copy only, nested pins. **Recipe:** `assets/recipes/pinned-scrub.tsx` (`r03`).

```tsx
mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
  const panels = gsap.utils.toArray<HTMLElement>("[data-panel]", root.current);
  const state = { metric: 0 };
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: root.current, start: "top top", end: "+=160%",
      pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true },
  });
  tl.set(panels, { autoAlpha: 0, yPercent: 6 })
    .to(panels[0], { autoAlpha: 1, yPercent: 0, duration: 0.2 }, 0)
    .to("[data-rail]", { scaleY: 1, duration: 1 }, 0)
    .to(panels[0], { autoAlpha: 0, yPercent: -6, duration: 0.12, ease: "power2.in" }, 0.28)
    .to(panels[1], { autoAlpha: 1, yPercent: 0, duration: 0.16, ease: "power3.out" }, 0.32)
    .to(panels[1], { autoAlpha: 0, yPercent: -6, duration: 0.12, ease: "power2.in" }, 0.6)
    .to(panels[2], { autoAlpha: 1, yPercent: 0, duration: 0.16, ease: "power3.out" }, 0.64)
    .to(state, { metric: 84, duration: 0.35, ease: "power3.out",
      onUpdate: () => { metricEl.textContent = String(Math.round(state.metric)); } }, 0.5);
  return () => root.current?.classList.remove("is-enhanced");
});
```

**Choreography:** over scroll 0–1: panel 1 enters 0–0.20, swaps 0.28–0.32 and 0.60–0.64, counter
0.50–0.85; last 10–15 % is breathing room before unpin. `scrub: 0.8`; `ease: "none"` default,
short eases only on micro sub-tweens. **Mobile (<768 px) / reduced:** skip pin and tweens; CSS
keeps panels in a readable stack (`.is-enhanced` switches to absolute stacking). **Perf:**
animate descendants of the pinned section only; counter writes `textContent` in `onUpdate`; no
layout reads in callbacks.

## 3. Sticky stacked cards

**Purpose:** spatial — cards pile up for depth and progress without JS pinning. **Best:** 3–5
feature/testimonial/summary cards. **Avoid:** > 5 cards, variable-height cards that hide
headings, ancestors with `transform`/`overflow: hidden` (breaks sticky), links inside covered
cards (use `inert` on non-top cards). **Recipe:** `assets/recipes/sticky-stacked-cards.tsx` (`r04`).

```css
.r04-item { position: sticky; top: 0; height: 100svh; padding-top: calc(14px + var(--i, 0) * 16px); }
.r04-card { transform-origin: center top; }
@media (prefers-reduced-motion: reduce) { /* collapses to a normal list */ }
```

```tsx
const { scrollYProgress } = useScroll({ target: itemRef, offset: ["start start", "end start"] });
const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
const opacity = useTransform(scrollYProgress, [0, 1], [1, 0.72]);
// last card has nothing coming over it: style={{ scale: 1, opacity: 1 }}
<motion.article className="r04-card" style={reduce || isLast ? staticStyle : { scale, opacity }} />
```

**Choreography:** card `i` pins at top from its own top hitting the viewport top until the next
item arrives; scale 1→0.92, opacity 1→0.72, linear; natural scroll supplies 1 viewport per item.
Give each item its own `--i` top offset so edges peek. **Mobile:** sticky works; keep ≤ 4 cards.
**Reduced:** MotionValues ignored; CSS collapses items to static flow. **Perf:** transform +
opacity only; no pin spacers or JS layout reads; no mobile blur. **A11y:** DOM order is reading
order; ≥ 4.5:1 contrast at 0.72.

## 4. Pinned horizontal gallery

**Purpose:** narrative + spatial — a wide row becomes a sideways journey driven by vertical
scroll, without scroll-jacking. **Best:** 4–8 portfolio cards/chapters on desktop. **Avoid:**
> 8 cards, very long cards, when native horizontal swipe suffices, nesting in another pin, root
scroll-snap on the same page. **Recipe:** `assets/recipes/horizontal-gallery.tsx` (`r05`).

```tsx
mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
  const trackEl = track.current!, viewportEl = viewport.current!;
  const distance = () => Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth);
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: section.current, start: "top top",
      end: () => `+=${distance()}`,         // function value + invalidateOnRefresh
      pin: true, scrub: 0.9, anticipatePin: 1, invalidateOnRefresh: true },
  });
  tl.to(trackEl, { x: () => -distance() }, 0);
  tl.fromTo(trackEl.querySelector("[data-card-image]"),
    { scale: 1.08 }, { scale: 1, duration: 0.2, ease: "power3.out" }, 0);
  const ro = new ResizeObserver(() => ScrollTrigger.refresh()); // track width changes
  ro.observe(trackEl);
  document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
  return () => { ro.disconnect(); tl.kill(); };
});
```

**Choreography:** distance = `track.scrollWidth − viewport.clientWidth` (never hard-coded px);
`x: 0 → −distance` over the pin, `scrub: 0.9`; optional first image settle 0–0.20 and end-cap
fade 0.9–1.0. Pin the **section**, translate the **track**, `overflow: hidden` on the pinned
viewport. **Mobile / reduced:** no JS pin — same DOM is a native horizontal scroller
(`overflow-x: auto; scroll-snap-type: x proximity`, cards `scroll-snap-align: center`).
**A11y:** "Skip gallery" link before it; cards are links in a list; never `tabindex` on track.
**Perf:** one compositor transform; explicit image dimensions, `loading="lazy"` after first two.

## 5. Parallax layers

**Purpose:** spatial depth between 2–4 decorative layers in a hero or editorial break.
**Best:** background shapes, product cutouts, oversized numerals behind copy. **Avoid:**
parallax on copy, CTAs or full-bleed photos; every section; anything inside a pinned timeline.
**Recipe:** `assets/recipes/parallax-layers.tsx` (`r07`).

```tsx
const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "end start"] });
const yBack = useTransform(scrollYProgress, [0, 1], [48, -48]);   // total 96px
const yMid = useTransform(scrollYProgress, [0, 1], [84, -84]);    // total 168px
const yFront = useTransform(scrollYProgress, [0, 1], [24, -24]);
const scaleMedia = useTransform(scrollYProgress, [0, 0.45], [1.06, 1]); // settles by p=0.45
// clamp: true (default) — keep; reduced: style={{ y: reduce ? 0 : y, scale: reduce ? 1 : scaleMedia }}
```

**Choreography:** `p = 0` when the section top touches the viewport bottom, `p = 1` when its
bottom leaves the top; back ±48 px, mid ±84 px, front ±24 px, all clamped; media 1.06→1 over
0–0.45. One `useScroll` per section, many `useTransform`s. Keep travel < 100 px per layer
(< 10 % viewport) — if you notice it while reading, it's too much. **Reduced:** `y = 0`, `scale = 1`.
**A11y:** decorative layers `aria-hidden`, `pointer-events: none`; text in a non-parallaxed
layer. **Perf:** one hook per section; absolute layers in an `overflow: clip` frame; no per-layer
springs.

## 6. Clip-path / mask media reveal

**Purpose:** continuity — media is “opened” by scroll while settling from a slight zoom, never
faded from `opacity: 0`. **Best:** 1 hero image or 2–3 large editorial images per page. **Avoid:**
every grid card (paint cost), text, unsized images. **Recipe:** `assets/recipes/clip-reveal-media.tsx` (`r08`).

```tsx
const { scrollYProgress } = useScroll({ target: figure, offset: ["start 88%", "end 38%"] });
const clipPath = useTransform(scrollYProgress, [0, 1],
  ["inset(14% 10% 14% 10% round 28px)", "inset(0% 0% 0% 0% round 0px)"]);
const scale = useTransform(scrollYProgress, [0, 0.7], [1.16, 1]);
<motion.div className="r08-media" style={{ aspectRatio, clipPath: reduce ? "inset(0% 0% 0% 0% round 0px)" : clipPath }}>
  <motion.img src={src} alt={alt} width={1600} height={1200} loading="lazy" decoding="async"
    style={{ scale: reduce ? 1 : scale }} />
</motion.div>
```

**Choreography:** `p = 0` when figure top reaches 88 % viewport height; `p = 1` when its end
passes 38 %; clip closes by p = 1, zoom finishes at p = 0.7 so the last 30 % is calm; no opacity
tween. **Mask variant:** `overflow: clip` wrapper + inner `inset(0 0 100% 0) → inset(0)`.
**Reduced:** full-frame clip, scale 1 from first paint. **Perf:** one clip-path in view at a
time; node near rendered size; no stacked blur/filter; matching background colour hides seams.

## 7. Image sequence on `<canvas>`

**Purpose:** narrative — a frame-accurate turntable/exploded view scrubbed by scroll. **Best:**
one hero product moment on desktop, 24–60 frames. **Avoid:** mobile default, > ~80 frames at
> 1600 px, fine text, iOS Low Power Mode storytelling, anything a poster + reveal says as well.
**Choreography:** preload 24–60 AVIF/WebP frames with concurrency 6 + `img.decode()`, paint
frame 0 first; pin `start "top top"`, `end "+=220%"`, `scrub: 0.35`, `anticipatePin: 1`,
`invalidateOnRefresh: true`; section ≈ 3.2 viewports.

```tsx
const draw = (img: HTMLImageElement) => {
  const cw = canvas.width, ch = canvas.height, s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
  const w = img.naturalWidth * s, h = img.naturalHeight * s;
  ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
};
const st = ScrollTrigger.create({
  trigger: stage, start: "top top", end: "+=220%", pin: true, scrub: 0.35,
  anticipatePin: 1, invalidateOnRefresh: true,
  onUpdate(self) {
    const i = Math.round(self.progress * (frameCount - 1));
    if (i !== lastDrawn && frames[i]?.complete) { draw(frames[i]!); lastDrawn = i; }
  },
});
// ResizeObserver: canvas.width = min(1600, rect.width * min(dpr, 1.5)); redraw current frame.
// Workers: while (cursor < n) { const img = new Image(); img.src = src(i++); await img.decode(); }
// Cleanup: cancelled = true; ro.disconnect(); st.kill(); frames.forEach(f => f && (f.src = ""));
```

**Mobile / reduced:** single poster `<img>` (chosen frame) + copy; enable canvas only under
`(min-width: 768px) and (prefers-reduced-motion: no-preference)` plus a capability check.
**Perf:** decoded memory ≈ `w × h × 4` bytes/frame — 1600×900 ≈ 5.8 MB; 60 frames ≈ 350 MB if
retained. Cap backing at 1600 px, DPR ≤ 1.5, bytes ≤ ~1.5 MB; never set `canvas.width`
mid-scroll; `img.src = ""` on cleanup. **A11y:** stage `role="img"` + label; copy in DOM outside.

## 8. Scroll-driven video

**Purpose:** narrative — a short silent clip advances with the scrollbar. **Best:** one 6–12 s
silent loopable product/atmosphere clip per page. **Avoid:** iOS Low Power Mode as the only
path, long clips, dialogue, footage that is the content (canvas sequence is frame-accurate on
iOS). **Choreography:** pin `start "top top"`, `end "+=180%"`, `scrub: 0.4`, `anticipatePin: 1`,
`invalidateOnRefresh: true`; tween `video.currentTime` 0 → `duration − 0.05`, `ease: "none"`.

```tsx
const init = () => {
  if (initialized || !Number.isFinite(video.duration)) return;
  initialized = true;
  video.play().then(() => video.pause()).catch(() => {}); // unlock iOS decoders once
  gsap.to(video, {
    currentTime: Math.max(0, video.duration - 0.05), ease: "none",
    scrollTrigger: { trigger: root, start: "top top", end: "+=180%", pin: true, scrub: 0.4,
      anticipatePin: 1, invalidateOnRefresh: true },
  });
};
video.addEventListener("loadedmetadata", init, { once: true });
if (video.readyState >= 1) init();
// cleanup: removeEventListener, gsap.killTweensOf(video), video.pause()
<video muted playsInline preload="auto" poster={poster} aria-hidden="true" tabIndex={-1}>
```

**Mobile / reduced:** paused poster `<img>` + copy; no pin, no scrub; iOS Low Power Mode may
throttle seeks — poster and copy carry the message. **Perf:** 720p H.264 ~1–2 Mbps ≤ ~5 MB
(+ optional WebM), dense keyframes (every 1–2 s or all-intra) for seeking; no `loop`/`autoPlay`;
never `play()` per scroll event. **A11y:** decorative → wrapper `role="img"` + label, video
`aria-hidden`; informative → visible description.

## 9. Scroll velocity → skew / scale

**Purpose:** emotion + causal feedback — fast scrolling briefly “pulls” one big object, then it
settles when scrolling stops. **Best:** 1–3 large image cards or a wordmark band. **Avoid:**
copy, forms, nav, low-end mobile, long card lists, focusable elements. **Choreography:**
`v = clamp(-1, 1, getVelocity() / 2500)`; `quickTo` skewY → `v * -5` deg, scaleY →
`1 + |v| * 0.035`, scaleX → `1 − |v| * 0.015` (`duration: 0.45, ease: "power3"`); global
`ScrollTrigger "scrollEnd"` returns skew→0, scale→1.

```tsx
const skewTo = gsap.quickTo(el, "skewY", { duration: 0.45, ease: "power3" });
const syTo = gsap.quickTo(el, "scaleY", { duration: 0.45, ease: "power3" });
const sxTo = gsap.quickTo(el, "scaleX", { duration: 0.45, ease: "power3" });
const clamp = gsap.utils.clamp(-1, 1);
const st = ScrollTrigger.create({
  trigger: root.current, start: "top bottom", end: "bottom top",
  onUpdate(self) {
    const v = clamp(self.getVelocity() / 2500);
    skewTo(v * -5); syTo(1 + Math.abs(v) * 0.035); sxTo(1 - Math.abs(v) * 0.015);
  },
});
const rest = () => { skewTo(0); syTo(1); sxTo(1); };
ScrollTrigger.addEventListener("scrollEnd", rest);
// cleanup: removeEventListener, st.kill(), gsap.set(el, { clearProps: "transform" })
```

**Mobile / reduced:** gate on `(prefers-reduced-motion: no-preference) and (pointer: fine)`; skip
the ScrollTrigger entirely. **Motion alternative:** `useVelocity(scrollY)` →
`useTransform(v, [-2500, 2500], [5, -5], { clamp: true })` → `useSpring`. **Perf:** `quickTo`
retargets one tween per property; never create a new `gsap.to` per scroll event; apply to an
inner wrapper, never the focusable `<a>` itself.

## 10. Scroll-linked word highlight

**Purpose:** narrative — a 25–60 word statement brightens word-by-word as it is read. **Best:**
one manifesto statement per page; full code and A11y notes in
`references/04-text-and-microinteractions.md`. **Choreography:** `useScroll({ target, offset:
["start 82%", "end 58%"] })`; word `i` maps `p ∈ [i/N, (i+1)/N]` → opacity `[0.62, 1]`; dim
state must already pass AA contrast. **Reduced:** every word opacity 1. **Avoid:** body copy,
linked paragraphs, opacity below contrast minimum.

## 11. Nav hide/reveal + reading progress

**Purpose:** orient + utility — full viewport for content while scrolling down, instant header
return on upward scroll, thin progress bar. **Best:** long-form editorial, case studies, docs.
**Avoid:** hiding near the top, on horizontal sections, while focus is in the nav, on
checkout/critical flows. **Choreography:** hide after **24 px** accumulated downward travel;
show after **12 px** upward (asymmetric — reveal more eagerly); ignore deltas < 6 px; always show
at `scrollY ≤ 140`; header `y: 0% ⇄ −110%` spring `320/34/0.9` (no bounce) or 0.32 s ease-out;
progress `scaleX = scrollYProgress`, spring `180/30`, `restDelta 0.001`, 2–3 px tall.

```tsx
useMotionValueEvent(scrollY, "change", (latest) => {
  if (reduce) return setHidden(false);
  const diff = latest - lastY.current; lastY.current = latest;
  if (latest <= 140) { travel.current = 0; return setHidden(false); }
  if (Math.abs(diff) < 6) return;
  travel.current = Math.sign(diff) === Math.sign(travel.current) ? travel.current + diff : diff;
  if (!hidden && travel.current > 24) setHidden(true);
  else if (hidden && travel.current < -12) setHidden(false);
});
<motion.header initial={false} animate={{ y: hidden ? "-110%" : "0%" }}
  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 34, mass: 0.9 }}
  onFocusCapture={() => setHidden(false)}>
```

**Mobile / reduced:** header always visible; progress bar may stay (thin scaleX is low-risk) or
hide. **A11y:** skip link first and always focusable; `onFocusCapture` reveals the header; never
`aria-hidden` on nav; don't dim link contrast. **Perf:** state changes only on threshold
crossings; a vanilla scroll handler must use `{ passive: true }`.

## 12. Footer reveal

**Purpose:** spatial — page content slides up like a sheet to uncover a full-height footer.
**Best:** portfolios/studio sites with a big final CTA; zero JavaScript. **Avoid:** short pages,
mobile pages where the footer is the only link hub, fixed bottom bars overlapping it.
**Choreography (CSS only):** opaque `main` (`z-index: 1`, `margin-bottom: var(--footer-h)`);
footer `position: sticky; bottom: 0; z-index: 0; height: var(--footer-h); margin-top:
calc(var(--footer-h) * -1)` with `--footer-h: clamp(440px, 72svh, 760px)`. The negative margin
cancels `main`'s bottom margin so the document is `main + footer` tall and the footer pins to
the viewport bottom from first paint, uncovered as `main` scrolls away. **Optional accent:**
footer heading `translate: 0 28px → 0` over `animation-range: entry 0% entry 60%`,
`animation-timeline: view()` inside `@supports (animation-timeline: view())` +
`@media (prefers-reduced-motion: no-preference)`. **Mobile (≤ 639 px):** drop the reveal —
`main { margin-bottom: 0 }`, footer static. **A11y:** footer follows `main` in DOM order; clear
heading; opaque `main` background.

## 13. Sticky scrollytelling steps

**Purpose:** narrative — a visual pinned beside narrative steps; each step crossing the reading
line swaps the visual. **Best:** 3–5 step explainers, case studies, data stories. **Avoid:** long
article steps, side-by-side comparisons, hiding text until its step is active. **Choreography:**
grid 5/12 text + 7/12 visual; visual `position: sticky; top: 12vh; height: 76vh`; steps
`min-height ~80vh`. One ScrollTrigger per step: `start: "top 55%"`, `end: "bottom 55%"`,
`onToggle(self) { if (self.isActive) setActive(i) }`. Visual swap via `AnimatePresence`: enter
`opacity 0→1, scale 1.04→1` 0.45 s `[0.16, 1, 0.3, 1]`; exit `opacity →0, scale →0.98` 0.3 s
ease-in. Step text stays static and full contrast; only the step number/rule marks active.

```tsx
<AnimatePresence initial={false}>
  <motion.figure key={current.id} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.98 }}
    transition={reduce ? { duration: 0 } : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }} />
</AnimatePresence>
// CSS: .r16-figure { position: absolute; inset: 0; }
```

**Mobile:** visual sticks at top at `38svh` with steps below, or drop the sticky visual and
render each step's image inline. **Reduced:** crossfade becomes instant `duration: 0`; sticky
layout may remain. **Perf:** one figure in DOM at rest; preload the next step's image when
active changes; explicit dimensions; `loading="lazy"` on steps 2+. **A11y:** steps are `<ol>` with
real headings; exiting figures are `inert` in Motion 15; never depend on the visual alone.

## 14. Scroll expand media

**Purpose:** continuity + narrative — a framed media block expands to full-bleed as you scroll
into it (inverse bookend to clip reveal). **Best:** one hero or chapter-opening media per page.
**Avoid:** many blocks, text inside the scaling node, media without a preloaded poster.

```tsx
// section: min-height: 180svh; .stick { position: sticky; top: 0; height: 100svh; display: grid; place-items: center }
const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
const clip = useTransform(scrollYProgress, [0, 0.55],
  ["inset(16% 20% 16% 20% round 28px)", "inset(0% 0% 0% 0% round 0px)"]);
const scale = useTransform(scrollYProgress, [0, 0.6], [0.86, 1]);
```

**Choreography:** proxy progress 0→1 over ~1.8 viewports; clip inset 16/20 % → 0 and scale
0.86→1 finish by p ≈ 0.55–0.6, leaving the last ~40 % as a held full-bleed frame; optional
caption rises `y 16→0` over 0.55–0.75. **Mobile / reduced:** media full-bleed and static (no
sticky stage, no clip/scale). **Perf:** clip-path + transform only; one `useScroll`; sticky stage
avoids pin spacers and ScrollTrigger. **A11y:** static content outside the transformed frame;
captions are real text.

## 15. Pattern selection and budgets

| Pattern | Desktop + motion | Mobile / reduced | Scroll cost | Main risk |
| --- | --- | --- | --- | --- |
| Pinned scrub | Pin 160–250 % | Static stacked panels | 1.6–2.5 vp | Overlong pins, eased scrubs |
| Sticky stack | CSS sticky + Motion depth | Static list / flat cards | 1 vp per card | Broken by transformed ancestors |
| Horizontal gallery | Pin + translate track | Native `scroll-snap x proximity` | track − viewport | Hard-coded distance, stale widths |
| Parallax | `useScroll` ±48–84 px | Static | free | Over-travel, copy on layers |
| Clip reveal / expand | clip-path + scale | Full frame | free / 1.8 vp | Many paths in a grid |
| Canvas sequence | Pin 220 %, 24–60 frames | Poster only | 3.2 vp | Memory, mobile preload |
| Scroll video | Pin 180 %, 6–12 s clip | Poster only | 2.8 vp | iOS seeking, file size |
| Velocity skew | quickTo ±5° | Static | free | No return-to-rest |
| Nav hide + progress | Springs, 24/12 px | Always visible | free | Hiding hotspot / focus |
| Footer reveal | CSS sticky | Static footer | free | Missing margin math |
| Scrollytelling | Sticky visual + step toggles | Sticky 38svh or inline images | step height | Text hidden until active |

Keep total pinned/scrubbed scroll under ~8–10 viewports before the footer, one focal scrubbed
element per viewport.
