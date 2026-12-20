# Chroma-key deck — wheel steps full-screen sections and each arrival plays a green-screen clip keyed over the page

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its media, copy or name.

- **id:** `site-ostara-chroma-deck` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** dark luxury food film · 3–4 · Deck · Chroma-key clip-on-entry wheel deck
- **recognition:** none claimed · **tech seen (prompt):** single HTML, CSS, vanilla JS + one GLSL chroma-key shader; no libraries

## Mechanism (one sentence, no style words)
One wheel, swipe, key or nav gesture slides the fixed deck by exactly one viewport; the arriving section plays its own clip from entry while two green-screen clips are keyed transparent over the page background and giant headline, and the third dark-stage clip delays its action until after arrival.

## First viewport
Near-black cave with an aged wheel floating above a rough slab, gold leaf flakes drifting on a seamless loop and a giant muted headline behind it; thin nav, small CTA and chat button.

## Journey or states
Three full-screen sections: ageing (seamless loop), separation (clip starts .45s into the 900ms slide so the wheel splits as the section lands, headline lines reveal in sync), plating (clip starts at 1.35× so plating happens ~.4s after arrival and holds last frame; gold tagline). Going back replays arrivals.

## Layout and navigation
Fixed design frames per section (1440×885 / 848 / 813) with contain scaling and edge-pinned UI offsets; only logo + burger on phone; no native scroll.

## Type, colour, material
Noto Serif Display, Montserrat, Inter; per-section measured stage colour (near-black, warm ivory, honey board); gold gradient text on the last section; muted oversized headlines behind media.

## How it is made
Three generated 1920×1080, 25fps, 130-frame clips (two on flat green `#00B140`, one dark stage) + five stills. Shader keys green: `d = g − max(r,b)`, `alpha = 1 − smoothstep(.07,.25,d)`, un-mix key colour `(.012,.675,.26)`, despill `g = min(g, max(r,b))`; two texture slots crossfaded for a seamless loop; DPR cap 2.

## Motion and interaction
Shared wheel-step controller (180ms history reset, impulse `> avg(last4)*1.35+2`, sustained ≥2 events/≥.98 avg/≥8/1100ms since last, 40px swipe, queue one deep, 900ms slide `cubic-bezier(.65,0,.35,1)`). Headline chars blur 8px/.55s with 30ms stagger. Two-player crossfade at 4.68s for loop. Reduced motion shows keyed stills, no clips, instant section swap.

## Take / do not take
- **Take:** chroma-key + despill shader; clip-on-entry timing tied to slide progress (mid-slide start, delayed end); two-player seamless clip loop; wheel-step deck controller; per-section contain frames; char blur reveal.
- **Do not take:** cheese/affineur subject, clips, gold-on-dark skin, copy.

## Known weaknesses
No no-JS/WebGL fallback; depends on perfectly flat green and exact loop; three timer/keyer sets are fragile; reduced-motion reloads the page; no acceptance or QA hook; white labels over bright sections risk contrast.
