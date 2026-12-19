# Stack Detection and Scaffold

## Contents

- 1. Detect before you choose
- 2. Greenfield defaults
- 3. Project skeleton (Next App Router)
  - `app/layout.tsx` essentials
  - Token layer (`app/globals.css`)
- 4. Fonts with `next/font`
- 5. Client boundaries that avoid rework
- 6. Content and media scaffolding
- 7. Non-React and platform stacks
- 8. Default budgets to declare in the direction card
- 9. Setup verification

The direction card names a stack; this file explains how to detect one and how to scaffold a
greenfield project that is ready for award-level type, motion, UX and WebGL without
over-engineering. Versions verified December 2026; always re-check the project's own
`package.json` and the registry before pinning.

## 1. Detect before you choose

Inspect in this order and write the result into the direction card:

1. `package.json` → framework & versions (`next`, `react`, `vue`, `svelte`, `astro`, `vite`),
   motion libs (`motion`, `framer-motion`, `gsap`, `@gsap/react`, `lenis`,
   `@studio-freight/lenis`, `@react-three/fiber`, `three`, `ogl`, `@react-three/drei`,
   `@react-three/postprocessing`), styling (`tailwindcss` version, CSS Modules, styled-
   components, vanilla-extract), UI kit (`shadcn`, Radix/Base UI, MUI, Chakra), icons.
2. Config files: `next.config.*`, `tailwind.config.*` (v3) vs CSS `@import "tailwindcss"` +
   `@theme` (v4), `postcss.config.*`, `tsconfig.json`, `components.json`.
3. Existing design system: tokens CSS, theme files, primitives, fonts and how they load, image
   component usage.
4. Existing motion/scroll setup: is Lenis or ScrollSmoother already running? Is there a GSAP
   context/cleanup convention? Are there duplicate smooth-scroll libs? Is a fixed canvas
   already mounted?
5. Framework-specific deployment constraints (Webflow/Framer/Shopify themes, static export,
   basePath).

**Rules:** reuse what exists; never add a second animation engine, smooth-scroll library,
CSS framework, or icon family without a strong reason; if the project uses Tailwind v3, do not
emit v4-only syntax; if it uses `framer-motion`, keep using it (don't migrate mid-task); if it
uses CSS Modules / vanilla CSS, deliver tokens as CSS custom properties and recipes without
React assumptions.

## 2. Greenfield defaults

| Layer | Default | Why / notes |
| --- | --- | --- |
| Framework | **Next.js 16 App Router** + React 19.3 + TypeScript strict | Server Components for content/SEO; client islands for motion/3D |
| Styling | **Tailwind CSS v4** CSS-first (`@import "tailwindcss"`, `@theme`) + CSS variables | Tokens in CSS, no JS config needed; arbitrary values for one-off geometry |
| Fonts | `next/font` (Google or `localFont`), WOFF2, variable | Self-hosted at build, automatic `font-display` + fallback metrics |
| Images | `next/image` with explicit dimensions / `sizes`; AVIF/WebP | Priority for the LCP image only; Next 16 prefers `preload`/`fetchPriority` over deprecated `priority` — check version |
| UI/state motion | **Motion 15** (`motion/react`) | Layout/state/stagger/drag/presence; `useReducedMotion`; `MotionConfig reducedMotion="user"` |
| Scroll choreography | **GSAP 3.15** + `@gsap/react` (`useGSAP`) + ScrollTrigger/SplitText/Flip | All plugins free since 3.13 (incl. commercial use); use only if the concept has scroll storytelling |
| Smooth scroll | **Lenis 1.3** (optional) | Only when the direction benefits; one scroll owner; never with ScrollSmoother; respect reduced motion |
| WebGL | **three 0.187.x + @react-three/fiber 9.8 + @react-three/drei 10.7** (+ `@react-three/postprocessing 3.2.2` / `postprocessing 6.39.6` only if needed) | Protagonist scenes only; lazy-load; pin `three` to 0.187.x while postprocessing peer is `<0.188`; R3F v9 pairs with React 19. WebGPU/R3F v10 beta: watch only |
| Lightweight shaders / non-React | **OGL 1.0.11** or raw WebGL2/three | One fullscreen shader or custom effect; small bundle; no built-in colour management in OGL |
| Icons | One coherent set (Lucide/Phosphor/custom SVG) | Avoid mixing libraries; emoji never as UI icons |
| Content | Typed `content.ts` / `content.md` with real copy + labeled placeholders | One source of truth for copy, links, alt text, metadata |

**Do not install everything by reflex.** If the page has no scroll narrative, skip GSAP +
Lenis. If WebGL is an accent, prefer CSS/Canvas or a single OGL shader over R3F + drei +
postprocessing (~hundreds of KB gzip). Fewer moving systems = faster, cleaner, more authored.

Install example (only the packages the direction uses):

```bash
# base
npm i next@16 react@19 react-dom@19 motion gsap @gsap/react lenis
npm i -D typescript @types/react @types/react-dom tailwindcss @tailwindcss/postcss
# WebGL protagonist only — pin three to the postprocessing peer range
npm i three@0.187 @react-three/fiber@9 @react-three/drei@10
# optional, only with postprocessing
npm i @react-three/postprocessing@3 postprocessing@6.39.6
```

## 3. Project skeleton (Next App Router)

```text
app/
  layout.tsx           # <html lang>, fonts, metadata, skip link, Providers, <body> shell
  page.tsx             # Server Component: composes sections, imports content
  globals.css          # @import "tailwindcss"; @theme tokens; base layer; reduced-motion rules
  work/[slug]/page.tsx # inner templates if multi-page
components/
  layout/              # Header, Nav, Footer, NoiseOverlay, ScrollProgress
  sections/            # Hero, Manifesto, Story, Proof, Offer, CTA (one file per beat)
  motion/              # SmoothScrollProvider, Reveal, SplitLines, MotionConfig wrapper
  webgl/               # Scene (client), SceneHost (client, dynamic ssr:false), Poster
  ui/                  # primitives + bespoke components (tokens-driven)
content/
  content.ts           # typed copy, links, media metadata, nav, metadata
lib/
  utils.ts             # cn helper if needed, formatting helpers
public/
  images/ fonts/ media/ (if not using next/font)
```

### `app/layout.tsx` essentials

```tsx
import type { Metadata } from 'next';
import { DisplayFace, TextFace, MonoFace } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: '[Brand] — [specific value, ≤60 chars]',
  description: '[Specific 140–160 char description]',
  openGraph: { title: '…', description: '…', images: ['/og.jpg'] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${DisplayFace.variable} ${TextFace.variable} ${MonoFace.variable}`}>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        {/* Providers: MotionConfig reducedMotion="user", SmoothScroll (only if used) */}
        {children}
      </body>
    </html>
  );
}
```

- One `<h1>` per page, real landmarks (`header`, `nav`, `main`, `footer`), skip link, visible
  `:focus-visible` ring, selection color, text contrast on final surfaces.
- Put a fixed grain/noise overlay (2–5% opacity, `pointer-events:none`) in the shell if the
  direction uses it; keep it static under reduced motion.
- Do not hide content behind client-side animation: server-render headings, copy, links,
  images; motion enhances visible content.

### Token layer (`app/globals.css`)

```css
@import "tailwindcss";

@theme {
  --font-display: var(--font-display-face), Georgia, serif;
  --font-sans: var(--font-text-face), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-mono-face), ui-monospace, monospace;

  --color-field: oklch(0.97 0.012 85);
  --color-surface: oklch(0.93 0.018 85);
  --color-field-deep: oklch(0.19 0.015 70);
  --color-ink: oklch(0.18 0.012 70);
  --color-ink-soft: oklch(0.42 0.015 70);
  --color-line: oklch(0.18 0.012 70 / 0.14);
  --color-accent: oklch(0.62 0.21 32);
  --color-accent-ink: oklch(0.98 0.01 85);
  --color-focus: oklch(0.6 0.19 250);

  --radius-sm: 2px;
  --radius-md: 8px;
  --radius-lg: 20px;
  --radius-pill: 999px;

  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);

  --text-display-xl: clamp(3.5rem, 11vw, 10rem);
  --text-display-lg: clamp(2.75rem, 7vw, 6rem);
}

@layer base {
  html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
  body { background: var(--color-field); color: var(--color-ink); font-family: var(--font-sans); }
  :focus-visible { outline: 2px solid var(--color-focus); outline-offset: 3px; }
  ::selection { background: var(--color-accent); color: var(--color-accent-ink); }
  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; }
  }
}
```

Replace the example tokens with the direction card palette — never ship the placeholder
palette. Tailwind v4 maps `--color-field` → `bg-field`, `text-ink`, `border-line`, etc.;
`--font-display` → `font-display`. For Tailwind v3 projects, define the same variables in
`:root` and extend `theme.colors/fontFamily` in `tailwind.config.ts`.

## 4. Fonts with `next/font`

```ts
import { Instrument_Serif, Schibsted_Grotesk, IBM_Plex_Mono } from 'next/font/google';

export const DisplayFace = Instrument_Serif({ subsets: ['latin'], weight: '400', variable: '--font-display-face', display: 'swap' });
export const TextFace = Schibsted_Grotesk({ subsets: ['latin'], variable: '--font-text-face', display: 'swap' });
export const MonoFace = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono-face', display: 'swap' });
```

Local/licensed fonts: `next/font/local` with WOFF2 files in the project; preload only the
display face; subset; never ship more than 2–4 files. Verify the real font license for the
client's use.

## 5. Client boundaries that avoid rework

| Piece | Where | Notes |
| --- | --- | --- |
| Page sections, copy, imagery, links | Server Components by default | Keeps LCP/SEO content in HTML |
| Motion wrapper (`Reveal`, `SplitLines`) | `'use client'` leaf | Only the animated element becomes client; children can be passed as `children` from server |
| `MotionConfig reducedMotion="user"` + Lenis provider | `'use client'` provider in layout | Keep provider thin; no state per frame |
| ScrollTrigger timelines | `'use client'` + `useGSAP` inside the component owning the section | Cleanup automatic; `gsap.matchMedia` for breakpoints |
| WebGL scene | `'use client'` Scene + host with `next/dynamic(() => import('./Scene'), { ssr: false })` + IntersectionObserver lazy mount | Server page keeps poster `<img>` + real text; canvas `aria-hidden`; fallback on error/context loss |
| Site-wide interactive overlays (menu, modal) | `'use client'` | Focus trap, Escape, restore focus, scroll lock with cleanup |

`next/dynamic` with `ssr: false` must be called inside a Client Component (Next 16). Do not
put `'use client'` on the whole page just to animate one heading.

## 6. Content and media scaffolding

- `content/content.ts`: typed objects per section (`hero`, `manifesto`, `story`, `proof`,
  `offer`, `cta`, `nav`, `footer`) with final copy, links, alt text and image metadata. This
  keeps the page component about composition.
- Placeholder discipline: plausible sample content tied to the brief, marked clearly in the
  handoff; never fake proof or lorem ipsum as final. For real missing assets, use styled
  placeholders (gradient/pattern/solid with correct aspect ratio) instead of external random
  URLs that break offline.
- Images: real assets in `public/images`, explicit width/height or aspect ratio, `sizes`
  matching the layout (e.g. `(max-width: 768px) 100vw, 50vw`), AVIF/WebP, `preload` /
  `fetchPriority="high"` only for the LCP image (check Next version), below-fold lazy default.
- Videos: compressed MP4/WebM, `muted playsInline loop preload="metadata"` + poster, gated by
  reduced motion; never autoplay sound.
- OG image: 1200×630 in `public/og.jpg` consistent with the direction; favicon set.

## 7. Non-React and platform stacks

| Target | Approach |
| --- | --- |
| **Vanilla / Astro** | Semantic HTML sections; CSS custom property tokens in `:root`; GSAP vanilla + ScrollTrigger with `gsap.context`; Lenis vanilla with `autoRaf`; effects as `<script>` or Astro islands with `client:visible`; view transitions via Astro's transition directives or native View Transitions; `prefers-reduced-motion` in CSS; clean up on `astro:before-swap` / `pagehide` |
| **Vue / Nuxt** | `<script setup>` + `onMounted`/`onBeforeUnmount` (or VueUse `useEventListener`, `useRafFn`); Motion via `motion-v` only if already present, otherwise GSAP/CSS; tokens in CSS; `<ClientOnly>` for canvas; Nuxt `app.vue` layout; cleanup in `onBeforeUnmount` |
| **Svelte / SvelteKit** | Svelte transitions/motion or GSAP inside `$effect` with cleanup; `+layout.svelte`; tokens in CSS; canvas/WebGL in `onMount` with `onDestroy` cleanup |
| **Webflow / Framer / Shopify** | Respect platform limits: custom code embeds, theme sections/snippets, no npm assumptions; use CSS/vanilla JS snippets and platform interactions; keep reduced-motion and focus styles; don't promise React libraries inside Webflow |
| **Static handoff** | If no build tooling is available, deliver self-contained HTML/CSS/JS with tokens, semantic structure, inline reduced-motion rules and fallback content; it must open and work from disk |

## 8. Default budgets to declare in the direction card

- **Core Web Vitals:** LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 (mobile p75); lab proxy: Lighthouse
  mobile ≥ 90 performance where realistic.
- **JavaScript:** keep framework + motion lean; lazy-load GSAP/Three/R3F via route-level or
  dynamic imports when not needed for first paint; shader-only WebGL should stay well below the
  weight of full R3F + Drei + postprocessing; measure before adding libraries.
- **Media:** hero image ideally ≤ ~150–250 KB AVIF/WebP at served size; no 52 preload links;
  video compressed + poster; image sequences budgeted by frame count/size and loaded around
  the viewport.
- **Motion/WebGL:** one heavy animated system alive at a time (the same one may carry the whole
  journey); pause offscreen/hidden; DPR clamp; reduced-motion and no-JS paths verified.

## 9. Setup verification

Before writing sections, run the smallest possible check that the scaffold works: install,
dev server/build (if tooling available), page renders at 390px and 1440px, fonts load, tokens
apply, focus ring visible, no console errors. If tooling or network is unavailable, say so in
the handoff and still deliver code with clear run instructions and explicit assumptions.
