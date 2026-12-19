# Auditing Chrome, Dynamic Life, Scroll Cinema and Craft Evidence (v1.2)

## Contents

- 1. design.md / ratified-spec check
- 2. Chrome audit (record as evidence)
- 3. Dynamic-life test (is the world alive beyond the hero?)
- 4. Scroll-cinema / "video-like" mechanics — verify, don't guess
- 5. Evidence loop and capture discipline (adapted from viewport-audit practice)
- 6. Tiered implementation check ("use what exists")
- 7. Frontier gap line additions for chrome + dynamic world
- 8. Anti-generic chrome report checklist

Use this alongside `06-frontier-calibration.md`. It closes the gaps that let an audit call a
page "8/10" while a human jury says "the nav and footer look generic, the 3D is only a
background, and it doesn't feel alive past the hero."

## 1. design.md / ratified-spec check

- Look for `design.md` (or equivalent spec) in the project. If it exists, read it and treat
  documented, intentional decisions as **ratified** — do not flag them as slop unless they fail
  an accessibility, performance or usability contract. Note: a declared decision that is still
  derivative does not escape the frontier tests; it just gets evaluated as owned, not accidental.
- If no spec exists, infer the world + chrome system from the render. Judge whether **the
  chrome (masthead, menu, footer, CTA, tabs, forms) is clearly derived from the same world as
  the hero**, or whether it defaults back to stock UI. Missing spec is not itself a defect; a
  missing world across chrome is.
- Check the write-before-code evidence when reviewing process (deliverable includes design.md
  before code; if only code is available, state "not verified").

## 2. Chrome audit (record as evidence)

For desktop 1440×900 + mobile 390×844 capture: closed nav, open menu, active tab, form error,
receipt, footer, credits/disclosure open. Then apply:

| Test | What to record | Fails when |
| --- | --- | --- |
| **Swap test** | Replace logo + hero copy mentally; does chrome survive? | Navbar/footer could belong to any SaaS/agency → borrowed. |
| **Crop test** | Screenshot masthead and footer separately at 16:9 | Either reads as "generic logo+links+pill" or "4 columns + legal strip" → chrome default, Art/Interaction ≤ 2. |
| **Inventory** | List object type: tab rail? dial? ticket? programme? | "sticky navbar", "mega footer", "pill CTA" with no world-specific device. |
| **State legibility** | Active section, focus-visible, hover vs touch, disabled | Active state only colour, hover-only affordance, focus obscured by sticky bar. |
| **Mobile menu** | Focus trap, Escape, return focus, design authorship | Plain link list, no trap/escape, or generic glass overlay. |
| **Footer** | World fusion/colophon vs generic link farm; CTA path present | Four link columns + newsletter + legal strip with no brand authorship; or no contact path. |
| **Form stationery** | World metaphor (ticket/order/slip) + native labels/errors/focus | Styled metaphor breaks labels, errors, keyboard, 16px mobile inputs, or receipt persistence. |

Countable rhythm triggers to check across sections (report, then judge intent): eyebrow/kicker
labels >1 in 3 sections; >1 marquee; ≥3 consecutive sections with the same split/anchor;
fewer than 4 layout families across 8 sections; more than one filled primary CTA in the same
view; button text wrapping on desktop; multiple radius/shadow/accent systems. **Documented,
motivated exceptions are not defects** — say why in the report.

## 3. Dynamic-life test (is the world alive beyond the hero?)

Inspect/record what moves and reacts in **each act**:

| Act | Idle / ambient | Scroll-linked | Pointer / drag | Click / keyboard | Observed? |
| --- | --- | --- | --- | --- | --- |
| Hero | | | | | |
| Act 1 | | | | | |
| Act 2 | | | | | |
| Act 3 | | | | | |
| Form / CTA | | | | | |
| Footer | | | | | |

Scoring guidance:
- **A static hero-adjacent page with a decorative fixed canvas** fails "3D protagonist": WebGL ≤ 2,
  Scroll ≤ 2, Motion ≤ 2 unless other mechanics carry it.
- **Hero-only 3D, static remainder** caps WebGL/Media and Interaction at 2–3; do not halo it to
  Motion/Scroll.
- **Living world:** multiple acts with authored 3D/visual state changes + ambient life + at least
  one content-derived interaction (rotary/turntable, film scrub, shadowbox drawers, ticket
  form) can justify 3+.
- **Motion noise:** constant spinning/camera orbits, identical reveals, or autoplaying tours are
  not "dynamic life" — they are noise; penalise choreography/restraint rather than rewarding
  quantity.

## 4. Scroll-cinema / "video-like" mechanics — verify, don't guess

Use the browser network/DOM log and frames to identify how a video-like scroll is built:

| Evidence in network/DOM | Mechanism | Checks |
| --- | --- | --- |
| Many numbered images/frames loaded near a section + 2D `<canvas>` on a sticky stage | **Pre-rendered frame sequence scrubbed by scroll** | Frame count/resolution/total bytes; lazy-loaded? poster before decode? mobile skips or smaller frames? cards semantic/stacked in reduced/no-JS? |
| WebGL canvas + GLB/GLTF/HDRI/textures + camera moves through scroll | **Real-time camera rail / scene** | DPR cap, pause offscreen, poster/fallback, tone mapping, draw calls, mobile skip/degrade, failure state. |
| `<video>` with paused `currentTime` seeks / canvas cache | **Scrubbed video** | No autoplay, seek queue, poster fallback, all-intra/sparse keyframes, honest scroll. |
| Rotary/space carousel: same canvas + active station DOM panels + tabs | **Rotary scroll choreography** | 3D wheel & DOM/tabs/ruler stay in sync; direction/space change counts as real spatial mechanic; mobile native rail; focus/ARIA. |
| Layered DOM/CSS 3D dioramas/depth planes | **Depth-parallax pop-up** | Readable/scalable; pointer tilt optional; no content hidden in CSS-only 3D. |

Count mechanics explicitly in the report (e.g. "pinned camera flight + rotary carousel + scroll
frame-sequence + CSS 3D drawer cabinet = 4 mechanics; direction/space change in carousel, film
and hero"). Frames/contact sheet/video remain mandatory for Motion/Scroll/WebGL > 2.

## 5. Evidence loop and capture discipline (adapted from viewport-audit practice)

- **Seen at a width, not predicted.** For responsive/layout findings, open a fresh page per
  width; do not assume CSS will behave. Test each declared breakpoint at `bp` and `bp − 1px`, plus
  320, 360, 390, 768, 1024, 1440, 1920 and landscape phone 844×390 (optional 40px grid for
  high-stakes landing pages). Freeze clock/random inputs if the page animates so comparisons are
  fair.
- **Statuses:** in an `awwwards-fix` report each item is `Fixed`, `Left for you` (needs
  human/asset/decision) or `Fixed, not verified` (couldn't render/test). Audit stays read-only
  and re-verifies a `Fixed` claim with evidence before accepting it; never claim a fix you
  didn't re-render.
- **Certain vs lead:** without a browser, only call a finding certain when it is unambiguous
  from source/math (e.g. text width exceeds its container by >30%, broken ARIA relationship,
  missing label, 404 asset, literal placeholder); mark the rest as **leads to verify**, not
  confirmed defects.
- **Motion QA:** in addition to a normal-speed frame sequence, inspect key transitions at 0.1×
  speed (or step frames) for easing/pop, check the **frequency gate** (high-frequency UI like
  hover/menu toggles must not play long entrance animations), and verify no `transitionend` is
  required for correctness. Report `[inferred]` where video/sequence evidence is missing.
- **Evidence tiers:** Measured (lab/axe/payload/Playwright), Derived (computed from source),
  Inferred (best judgment without rendering). Keep these labels distinct in the report.

## 6. Tiered implementation check ("use what exists")

When a finding recommends a control/pattern, prefer the ladder **native → accessible
primitive → hand-rolled with full contract**. For visual renovation, compose/style a native or
accessible primitive rather than hand-rolling behaviour; a hand-rolled interactive element
without keyboard/ARIA semantics is both a craft regression and an accessibility finding. For
audits: call out reinvented controls that lack semantics, token literals that bypass a design
system, and one-off duplicated patterns — but do not ask the team to rip out a working
component for a library swap.

## 7. Frontier gap line additions for chrome + dynamic world

Include one line for chrome and one for dynamic life, e.g.:

> **Chrome gap:** the masthead is a standard logo + four links + pill CTA and the footer is four
> link columns; a 9+ site in this territory designs both as world objects (chapter rail/tab
> playbill, fused final chapter or brass playbill with a functional action).
>
> **Dynamic-world gap:** 3D is a hero background and the remaining acts are static; 9+ work keeps
> the same world alive with 2–3 additional authored mechanics (rotary scene, scroll film,
> dioramas, interactive form) and ambient/police-pointer life in every act within a measured
> payload budget.

## 8. Anti-generic chrome report checklist

- [ ] Captured masthead, open menu, footer, active tab, form error/receipt.
- [ ] Applied swap/crop tests; recorded world object types (or defaults).
- [ ] Checked countable rhythm triggers and noted motivated exceptions.
- [ ] Filled dynamic-life table per act; checked ambient hierarchy and noise.
- [ ] Identified scroll-cinema mechanism from network/DOM evidence, with frame budget/lazy policy.
- [ ] Tested fresh loads at each breakpoint & bp−1 + landscape phone; statuses labelled.
- [ ] Motion reviewed as frames/video, slow-motion for key beats, frequency gate checked.
- [ ] No false positives from intentional/ratified decisions or off-screen transformed elements.
