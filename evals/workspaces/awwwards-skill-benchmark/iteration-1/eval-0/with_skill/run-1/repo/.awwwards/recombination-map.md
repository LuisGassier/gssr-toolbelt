# Recombination map — Norte Luz (DRAFT, before comps; no production code)

Brief: landing · audience PENDING · action PENDING · boldness PENDING (reads `expressive`) · stack: Next.js declared by the user, NOT detectable here (this repo is the Nimbus HTML fixture, no package.json)
References: site-frostgate-dive (draft from published prompt, not measured), site-vasari-archive (draft from published prompt, not measured), site-content-architecture (teardown.mjs --deep, 2026-12-19) · viewed from library cards 2026-12-20, no live capture yet
Host: editorial split-document (content-architecture treatment). Guests: frostgate on the **motion** axis (one act), vasari on the **layout/navigation** axis (index + detail).

## Sources and what is taken

| Source | Keep (mechanism / feel) | Translate | Replace | Do not take |
| --- | --- | --- | --- | --- |
| site-content-architecture | hard vertical seam, nav straddling it; mono labels + numbered points (001 /); one object that changes role as you scroll; proof shown as the real thing | register: plain-copy half vs. image half; palette logic -> photo-derived accent over neutral chrome; seam also reused as the layout of the project sheet | rings vortex -> the real photograph; all copy; product | ASCII/dither wipes, vortex, cream/black palette, Lottie, email pop-up, empty-body-without-JS, seam-only-on-desktop |
| site-frostgate-dive | ONE monotone cubic spline (keys 0 -> .42 -> 1) drives every layer; an opening in an object becomes the mask that reveals the next scene; soft bottom fade hides cut edges; sticky stage in a tall track; reverse is exact | 13 cutouts -> 2 photos + a traced aperture (+ optional 2-3 depth bands); aperture = a real arch/portal/window in the photo | illustration, monastery, lilac, copy | paper-cut style, no-headline hero, 19 masked layers, one-frozen-frame reduced motion |
| site-vasari-archive | year ruler as index; centred item steps with spring `s += (T-s)(1-e^(-k dt))`; centre cover grows a full-screen sheet from its measured rect (clip-path, ~1050ms); captions move by mask-slide only | spines -> vertical slices cropped from the real photo (CSS crop, no generated sheets); tapes/years -> projects/years | films, kanji backdrop, worn paper, VHS | ink-blot SVG displacement reveal, `cursor:none`, wheel interception, CJK payload |

## Section and effect plan

| Act | Visitor job | Mechanism | Carrier | Trigger | Effect / parameters | Fallback | Source |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 Hero + dive | understand what Norte Luz photographs; act | seam hero; the photo half is an aperture that grows until it fills the screen and shows the next photo | 2 real photos + traced aperture path | scroll progress p over ~300vh sticky track | one spline, aperture scale 1 -> ~1.75, ease in/out from rest; text half static | PRM / no-JS: stacked photo A + photo B, H1 and CTA in HTML | frostgate + CA |
| 2 Archive | find a building by year/project | curved index of projects, year ruler | project photos (cover + slice) | scroll-linked track + drag + keys + ruler click | spring k=5.2 (18 dragging), captions mask-slide 650ms | `<ol>` of projects, 2-col grid under PRM/touch-small | vasari |
| 3 Project sheet | see one project | sheet grows from the cover's rect; layout = seam (facts left, photos right) | project photos | click/Enter on centred cover | clip-path inset 1050ms cubic-bezier(.76,0,.18,1); Esc/Close reverses | full page `/obras/[slug]` | vasari + CA |
| 4 Studio + contact | hire | plain editorial block, real contact | text | none | none (quiet) | n/a | CA |

## Compatibility checks

- [x] One host named; two guests on one axis each (motion, layout).
- [x] One focal motion per view; two loud moments (dive, sheet growth).
- [x] One scroll driver (Lenis, one rAF), one heavy carrier (photographs; no video/WebGL), one chrome (mono labels + hairlines), one radius story (0), one easing family (two curves).
- [x] Each effect has a visitor job and a fallback (table above).
- [ ] Text real DOM/AA/LCP numbers: verify after build.
- [x] No duplicate jobs: vasari's wheel-step dropped in favour of the shared scroll driver; CA's dither wipe dropped (dive is the only transition).
- [ ] Assets and licences: PENDING user (photo count, apertures, rights).
- [ ] Swap-brand test: pending comps.

## Refusals (guest traits not taken, and what they would destroy)

- Vasari wheel-stepping/fixed no-scroll screen: would give the page two wheel owners and break native scroll with the frostgate track.
- CA dither wipes + ASCII: a second transition language competing with the aperture.
- Frostgate's "no headline": the H1/CTA must exist for SEO/LCP and for CA's seam.
- Ink-blot reveal: a second reveal for the same job as the clip-grown sheet.

## Implementation notes

- Detect stack first (package.json: next version, tailwind v3/v4, framer-motion/motion/gsap/lenis present?). Reuse what exists; add only `lenis` if no scroll lib exists.
- Next App Router plan: `app/page.tsx` server; `content/projects.ts` typed real data; client islands `Dive`, `ArchiveStage`; `app/obras/[slug]/page.tsx` full page; `app/@sheet/(.)obras/[slug]` intercepted route for the sheet; `<ol>` server fallback.
- Recipe: `recipes.py new --id norte-luz --from vasari` (after deal and direction), assets declared with `gate.py asset`.
- Open questions: see response.md.
