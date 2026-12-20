# Carton and giant wheels — a code-built product rig rides two 640vw CSS ring carousels

> **Draft from the published build prompt, not a live teardown.** Numbers are the prompt's. Fictional subject; do not reuse its illustrations, copy or name.

- **id:** `site-moomoo-carton-ring` · **kind:** site · **url:** https://motionsites.ai (free prompt) · **captured:** 2026-12-19 · **by:** Claude, from a user-provided prompt
- **surface:** landing
- **axes:** playful rainbow dairy · 2–3 · Timeline / journey · Code-built product rig + two CSS wheel carousels
- **recognition:** none claimed · **tech seen (prompt):** single HTML; GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.13 manual ticker, three.js 0.160 via import map + RoomEnvironment

## Mechanism (one sentence, no style words)
A timed rainbow intro floods into a hero where a code-built 3D carton floats inside a giant CSS wheel of paired illustration panels; switching flavour swings the wheel and re-skins the carton label, then a pinned ring rotates a headline, four cards and a finale past the top while the carton spins, opens its cap and releases a straw and bubbles.

## First viewport
19 letters bounce in cycling rainbow colours, sparkles fall, then eleven expanding circles flood the page into the hero; the carton drops from above with an elastic settle; header, arrows and pill appear; the paired art halves sit either side of the carton.

## Journey or states
4.3s intro overlay → hero (scroll tumbles the carton, active art halves fly off) → arrows/autoplay every 3.6s switch flavour (wheel ±45° overshoot, 1s lock, label texture swap at .3s, pill morph, colour tokens fade) → pinned story: 640vw ring rotates 0→−130° over `1.8*W` px so headline → four benefit cards → rainbow finale pass the top; on entering, carton opens cap/straw and bubbles; ≤600px mode removes pinning and stacks cards with scrub-ins.

## Layout and navigation
Fixed square canvas (650–900px) on desktop with fixed 640vw wheels centred far below the viewport; sticky 100vh story inside a pinned ScrollTrigger; header wordmark hides on scroll down; mobile separate in-flow layout.

## Type, colour, material
Inter Tight variable + Baloo 2 800; per-flavour CSS tokens `[hero, deep, pill, shadow, band]` (yellow/blue, peach/orange, tan/brown, sky/navy) animate via CSS variables and dataset.

## How it is made
One 3840×2160 label sheet with four panels (UV repeat/offset crop on the carton) plus four 2048×1365 transparent illustration sheets split in CSS halves (never sliced). Carton is code: `BoxGeometry` body, custom roof BufferGeometry, fin, cap cylinder pivot, striped straw cylinder; PMREM RoomEnvironment + ambient/directional lights; no GLB.

## Motion and interaction
GSAP elastic outs for letter/art/carton entrances; flood wipe 11 circles power3.out .55s; wheel change `elastic.out(.34,.26)` 1.2s; hero ScrollTrigger scrub over 400vh; ring rotation power1.inOut; carton open elastic .7s; bubbles projected; reduced motion turns off intro/sway/autoplay/Lenis but the prompt leaves scroll-scrubbed tumble/pin running (skill must add).

## Take / do not take
- **Take:** code-built product rig with a label sheet UV crop; giant CSS wheel carousel with paired art halves; pinned ring rotation carrying DOM narrative cards; per-flavour CSS variable morph; multi-stage intro with flood-wipe handoff; unpinned mobile alternate.
- **Do not take:** oat-milk brand, illustrations, copy, rainbow-flood palette; drop the prompt's "ported 1:1 from a premium brand" framing.

## Known weaknesses
Derivative/brand-trade-dress risk as written; inconsistent letter count; two independent layouts in one page with width-change reload hack; reduced motion incomplete; no a11y/no-JS/fallback; giant textures and fixed 640vw layers cost memory/paint; CDN assets.
