# Stack-Agnostic Specs and Vanilla Recipes

## Contents

- 1. When an agnostic spec is required
- 2. Spec anatomy (fill these six blocks)
- 3. Vanilla recipes (copy-paste starting points, zero dependencies)
  - 3.1 In-view reveal (IntersectionObserver, no JS = visible)
  - 3.2 Magnetic button (pointer-fine only, rAF, resets)
  - 3.3 Spotlight border card (CSS variables from one pointer listener)
  - 3.4 Seamless CSS marquee (pause on hover, static reduced-motion)
  - 3.5 Sticky stack cards (pure CSS, works everywhere)
  - 3.6 Text scramble / decode (accessible, stops, reduced-motion safe)
  - 3.7 3D tilt card (perspective + CSS vars, pointer-fine only)
  - 3.8 Horizontal gallery the native way (baseline every JS version falls back to)
- 4. Porting to other frameworks

A component is not the React file. It is a **mechanism**: structure, states, timings, and
rules that can be re-expressed in any stack. Deliver a portable spec so the interaction can
survive a framework change, a Webflow embed, an Astro island, a Vue/Svelte app, or plain
HTML.

## 1. When an agnostic spec is required

- Target stack is not React/Next (Vue, Svelte, Astro, Solid, Webflow, Framer, Shopify,
  plain HTML/CSS/JS, email-safe HTML for simple pieces).
- The user asks for "algo agnóstico", "sin dependencias", or a reusable prompt.
- The effect is a candidate for reuse across projects or marketing pages.
- Even on React, include a compact spec in the handoff — it doubles as a test checklist.

## 2. Spec anatomy (fill these six blocks)

1. **Structure** — semantic HTML skeleton, layer order, `data-*` hooks, ARIA attributes and
   accessible names. Anything animated is a visual layer; content stays real text.
2. **Tokens** — CSS custom properties consumed (colors/roles, type roles, spacing, radii,
   durations, easings, distances). Defaults in `:root`, overridable per instance via inline
   style or scoped tokens.
3. **State machine** — states and transitions in plain tables:
   `idle → pointer-enter → tracking → leave/idle`; `hidden → in-view → revealed`;
   `closed → opening → open → closing`; which events trigger each (`pointermove`, `focusin`,
   `IntersectionObserver`, `click`, `keydown`), what values are clamped/lerped, and what is
   announced to assistive tech.
4. **Motion & math** — durations, easings, stagger, distance, lerp factor, clamp bounds,
   thresholds; what property changes; the reduced-motion substitution.
5. **Fallback & cleanup** — behavior on touch, reduced motion, JS failure, offscreen; which
   listeners/observers/rAF/timers must be removed and when.
6. **Acceptance checks** — observable behaviours to verify (keyboard, SR output, reduced
   motion, mobile, error path, visual outcome).

Template example (magnetic button, compact):

```markdown
**Structure**: <button class="magnetic" data-magnetic>Label</button> (real button; icon aria-hidden)
**Tokens**: --mag-strength: 0.35; --mag-duration: 180ms; --ease-out: cubic-bezier(.22,1,.36,1)
**States**: idle → pointerenter(armed) → pointermove(target = delta * strength, clamped ±14px,
lerped 0.18/frame) → pointerleave(target 0, settle) ; focus-visible shows ring; press adds scale(.97)
**Fallback**: skip entirely for (hover: none), (pointer: coarse), prefers-reduced-motion, keyboard focus
**Cleanup**: cancelAnimationFrame on disconnect; remove listeners on unmount
**Accept**: no layout shift; click/Enter still fires; never moves while keyboard-focused; reset on blur
```

## 3. Vanilla recipes (copy-paste starting points, zero dependencies)

All snippets assume this CSS token base and honor reduced motion:

```css
:root {
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-ui: 240ms;
  --dur-reveal: 700ms;
  --dur-cinematic: 1100ms;
  --accent: oklch(0.62 0.21 32);
  --ink: oklch(0.18 0.012 70);
  --field: oklch(0.97 0.012 85);
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}
```

### 3.1 In-view reveal (IntersectionObserver, no JS = visible)

```html
<p class="reveal" data-reveal>Copy that rises into place once.</p>
```
```css
.js .reveal { opacity: 0; transform: translateY(24px); transition: opacity var(--dur-reveal) var(--ease-out), transform var(--dur-reveal) var(--ease-out); }
.js .reveal.is-in { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) { .js .reveal { opacity: 1; transform: none; transition: none; } }
```
```js
document.documentElement.classList.add('js'); // add before paint ideally (inline head script)
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}, { rootMargin: '0px 0px -12% 0px', threshold: 0.15 });
document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
```

Rule: never leave content at `opacity: 0` without JS; only hide after `.js` is set.

### 3.2 Magnetic button (pointer-fine only, rAF, resets)

```js
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (fine && !reduce) {
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    let raf = 0, tx = 0, ty = 0, x = 0, y = 0, active = false;
    const strength = 0.32, radius = 80, max = 16;
    const render = () => {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05) raf = requestAnimationFrame(render);
      else raf = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(render); };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const inside = Math.hypot(dx, dy) < Math.max(r.width, r.height) / 2 + radius;
      tx = inside ? Math.max(-max, Math.min(max, dx * strength)) : 0;
      ty = inside ? Math.max(-max, Math.min(max, dy * strength)) : 0;
      kick();
    };
    const reset = () => { tx = 0; ty = 0; kick(); };
    addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', reset);
    el.addEventListener('blur', reset);
    // cleanup() when removed/unmounted: removeEventListener, cancelAnimationFrame(raf)
  });
}
```

Keep `:focus-visible` styles static; never move keyboard-focused elements. Press state via CSS
`scale(0.97)`.

### 3.3 Spotlight border card (CSS variables from one pointer listener)

```html
<article class="spot" data-spot><h3>…</h3><p>…</p></article>
```
```css
.spot { position: relative; border: 1px solid rgba(0,0,0,.12); border-radius: 20px; padding: 2rem; overflow: clip; isolation: isolate; }
.spot::before { content: ""; position: absolute; inset: 0; z-index: -1; opacity: 0; transition: opacity var(--dur-ui);
  background: radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklch, var(--accent) 26%, transparent), transparent 60%); }
.spot::after { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px; pointer-events: none;
  background: radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), var(--accent), transparent 70%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  opacity: 0; transition: opacity var(--dur-ui); }
.spot:hover::before, .spot:hover::after { opacity: 1; }
@media (hover: none) { .spot::before, .spot::after { display: none; } }
```
```js
document.querySelectorAll('[data-spot]').forEach((el) => {
  let raf = 0, px = 0, py = 0;
  el.addEventListener('pointermove', (e) => {
    px = e.clientX; py = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${px - r.left}px`);
      el.style.setProperty('--my', `${py - r.top}px`);
    });
  }, { passive: true });
});
```

### 3.4 Seamless CSS marquee (pause on hover, static reduced-motion)

```html
<div class="marquee" aria-label="Selected clients">
  <div class="marquee__track"><span>…items…</span><span aria-hidden="true">…items…</span></div>
</div>
```
```css
.marquee { overflow: clip; mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); }
.marquee__track { display: flex; width: max-content; animation: marquee 28s linear infinite; }
.marquee:hover .marquee__track { animation-play-state: paused; }
@keyframes marquee { to { transform: translate3d(-50%, 0, 0); } }
@media (prefers-reduced-motion: reduce) { .marquee__track { animation: none; } }
```

Duplicate content `aria-hidden`; speed scales with content width (set duration via JS as
`width / desiredPxPerSecond`). For velocity-reactive drag, use Motion/GSAP instead.

### 3.5 Sticky stack cards (pure CSS, works everywhere)

```css
.stack { display: grid; gap: 1.5rem; }
.stack__item { position: sticky; top: 12vh; }
.stack__item:nth-child(1) { --i: 0; } .stack__item:nth-child(2) { --i: 1; } .stack__item:nth-child(3) { --i: 2; }
.stack__item { transform: translateY(calc(var(--i) * 1.25rem)) scale(calc(1 - var(--i) * 0.03)); }
```
```html
<!-- Parent must not have overflow: hidden (use overflow-x: clip on a wrapper instead). -->
<section class="stack"><article class="stack__item">…</article>…</section>
```
For scroll-linked depth, add a Motion/GSAP scrub or CSS `animation-timeline: view()` with a
static fallback. On reduced motion, remove transforms. Keep sticky blocks taller than viewport
safe.

### 3.6 Text scramble / decode (accessible, stops, reduced-motion safe)

```html
<h2 class="decode" data-decode data-text="Signal, not noise.">Signal, not noise.</h2>
```
```js
const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/#$%&*+';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('[data-decode]').forEach((el) => {
  if (reduce) return; // keep original text
  const final = el.dataset.text;
  const io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return; io.disconnect();
    const start = performance.now(), dur = 900;
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const reveal = Math.floor(t * final.length);
      el.textContent = [...final].map((c, i) => (i < reveal || c === ' ' ? c : chars[(Math.random() * chars.length) | 0])).join('');
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }, { threshold: 0.6 });
  io.observe(el);
});
```
Wrap in `aria-label={final}`/visually hidden final text if the scrambling could be read
mid-animation by screen readers; keep DOM text final when JS fails.

### 3.7 3D tilt card (perspective + CSS vars, pointer-fine only)

```css
.tilt { perspective: 900px; }
.tilt__inner { transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); transform-style: preserve-3d; transition: transform 180ms var(--ease-out); will-change: transform; }
@media (hover: none), (prefers-reduced-motion: reduce) { .tilt__inner { transform: none; } }
```
```js
document.querySelectorAll('.tilt').forEach((el) => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const inner = el.querySelector('.tilt__inner'); let raf = 0;
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      inner.style.setProperty('--ry', `${nx * 10}deg`);
      inner.style.setProperty('--rx', `${-ny * 10}deg`);
    });
  }, { passive: true });
  el.addEventListener('pointerleave', () => { inner.style.removeProperty('--rx'); inner.style.removeProperty('--ry'); });
});
```

### 3.8 Horizontal gallery the native way (baseline every JS version falls back to)

```css
.rail { display: grid; grid-auto-flow: column; grid-auto-columns: min(78vw, 420px); gap: 1rem;
  overflow-x: auto; scroll-snap-type: x mandatory; padding-inline: clamp(1.25rem, 4vw, 4rem); scrollbar-width: none; }
.rail > * { scroll-snap-align: start; }
```
Add arrow buttons with `scrollBy({ left: dir * cardWidth, behavior: 'smooth' })` and keyboard
access. Pinned horizontal scroll (GSAP ScrollTrigger) is an enhancement; this baseline also
serves touch and reduced-motion users.

## 4. Porting to other frameworks

| React pattern | Vanilla / Vue / Svelte / Astro equivalent |
| --- | --- |
| `useEffect` setup + cleanup | `onMounted` + `onBeforeUnmount` (Vue), `$effect`/`onDestroy` (Svelte 5), `<script>` + `astro:page-load` cleanup (Astro view transitions) |
| `useRef` DOM handle | querySelector inside component root or template ref |
| `useReducedMotion` | `matchMedia('(prefers-reduced-motion: reduce)')` with change listener |
| Motion values / GSAP | CSS variables + rAF; GSAP vanilla timeline/ScrollTrigger with `ctx()` cleanup |
| `'use client'` boundary | island directive (`client:visible`, `client:load`) / hydrated component |

Never assume React can be dropped into a vanilla page; choose CSS/GSAP/vanilla DOM APIs that
work anywhere for the portable recipe.
