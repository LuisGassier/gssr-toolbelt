# Scroll Composition and Chapter Handoffs

## Contents

- 1. The vertical-only page failure
- 2. Scroll composition map
- 3. Chapter handoff contracts
- 4. Direction budget and sequencing
- 5. Implementation notes (GSAP ScrollTrigger + Lenis)
- 6. Verification: record the scroll, not just the sections
- 7. Page-level example blueprints

Individual recipes make sections move; **composition** makes a page feel directed. This file
governs the whole scroll script of a full page: which axes are used, where the page changes
space, and how one act hands off to the next. Template:
`assets/templates/scroll-composition.md`. Fill it alongside the motion score
(`references/08-motion-score-and-qa.md`) before writing scroll code.

## 1. The vertical-only page failure

A page where every chapter scrolls the same way — down, sticky, fade-up — reads as a brochure
with CSS, not a directed experience. Trailer signs: one sticky section with a fixed background;
the same fade-up entrance repeated on every block; no moment where the page changes direction or
space; pins that stop and restart with nothing carrying across; sections that feel edited
independently and stacked.

For a **signature or showcase page** (portfolio, launch, campaign, editorial feature):

- Vary mechanics only when a chapter needs it (one excellent mechanic is enough). Options: pinned horizontal pan/track,
  sticky stacked sheets or cards, sticky narrative steps with a media stage, scroll-scrubbed
  camera/3D journey, zoom-through or mask chapter reveal, sideways/diagonal/curved rail,
  scroll-driven typographic morph or scale, velocity-reactive moment.
- Include **at least one direction- or space-changing act** (pinned horizontal pan,
  zoom-through/mask transition into the next chapter, scrubbed 3D camera journey, sticky stacked
  sheets with overprint, sideways/curved/diagonal rail, scroll-scrubbed scale/typography morph
  that transforms the viewport into the next act).
- Keep **one authored moment per chapter**, not scattered effects. Each mechanic must change
  meaning or layout; "sideways because sideways" is a gimmick. The metaphor drives the direction
  (crossing an archive shelf travels sideways; entering a studio passes through a door).
- Never ship a vertically stacked sequence of fade reveals and call it scrollytelling. A long page
  benefits from at least one quiet vertical chapter between two kinesthetic ones — but quiet is a
  decision, not the default for every chapter.
- Mobile simplifies each mechanic rather than flattening the page: keep a sticky stage with
  step-through copy, keep horizontal galleries as native snap scrollers, keep masks as cuts.

## 2. Scroll composition map

Write one row per chapter in DOM order; a calm chapter is a valid row if you say why. Read the
map top to bottom before coding: if two adjacent chapters share axis, trigger and entrance,
differentiate them or merge them.

| Chapter | Scroll axis / direction | Trigger · pin · scrub | What changes in space or state | Handoff into next | Focal motion (one thing) | Reduced-motion substitute | Mobile behavior |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Hero | Vertical, short | Load + release, no pin | Image settles, title lifts | Hero frame scales into next frame | Headline mask reveal | Static hero | Static hero |
| Folio | Vertical drives horizontal | Pin `top top`, end = track − viewport, scrub 1 | Axis turns 90°; index counts | Last item expands past seam | Horizontal track + index | Native horizontal scroller with snap | Native overflow-x scroller |
| Treatise | Vertical | No pin; sticky title rail | Type scales down; mask opens | Viewport zooms through mask | Masked zoom-through | Plain section cut | Plain section |
| Sheets | Vertical, sticky stack | `position: sticky` + scrub | Sheets overprint, older dim | Last sheet lifts as card | Stacking + progress | Stacked static cards | Stacked static cards |

- **One focal motion per row**; supporting elements stay quieter (`references/08-motion-score-and-qa.md`).
- **Vary the grammar** chapter to chapter: different axis, trigger, direction, or a deliberate cut.
- **Name the state change in space**, not only opacity: position, scale, axis, camera, layer depth,
  mask aperture, typographic geometry. Fade-only chapters are support, never acts.
- **Name every seam** in the handoff column before building either side; handoffs are designed.

## 3. Chapter handoff contracts

A handoff is an authored transition at the seam between two chapters. Pick one contract per seam
and write it in the map.

| Contract | What happens | Use when | Notes |
| --- | --- | --- | --- |
| **Zoom-through / mask** | Chapter A scales/clips open an aperture; B is revealed inside it | Chapters are different worlds (index → article) | Animate `clip-path`/`scale` on a wrapper; B laid out beneath, never fetched late |
| **Wipe / clip** | A surface sweeps to reveal B along A's last motion vector | Direction already established (horizontal pan ends in wipe) | Direction must match preceding movement |
| **Overlap / stack** | Sheet A stays pinned while B arrives over it with overprint | Sequential pages of one document | Limit 3–4 sheets; fade/dim older sheets |
| **Shared-element carry** | A frame, counter, word, or media object from A continues into B | Continuity beats novelty | FLIP/`Flip.fit` or shared persistent layer; measure before/after |
| **Cut** | Clean, deliberate hard stop; no transition | After a dramatic act or before a quiet chapter | Valid choreography; not every seam needs motion |

- **Persistent element per seam.** One canvas, frame, rule, index, or typographic motif carries
  the eye across; never let the page go fully empty between chapters.
- **Overlap exit and enter:** B's reveal starts before A's exit finishes; never full fade-out then
  full fade-in.
- **No dead scroll gaps:** after a pin ends, the next chapter's first visual movement starts within
  the same viewport of scroll. Fully static sections during scroll are only for the quiet chapter.
- **No double-pinning conflicts:** adjacent pins need a release between them — let the first unpin
  fully, use one master timeline across both, or insert ~½ viewport of normal scroll.
- **Reversible seams:** scrolling back up replays the handoff cleanly — no stuck layers, orphaned
  fixed elements, or scroll-lock residue.

## 4. Direction budget and sequencing

Pinning and sideways motion cost the user effort; spend them where they carry meaning.

- **Total scroll budget:** before the footer ≤ ~8–10 viewports including pins
  (`references/08-motion-score-and-qa.md`). Every extra 100 vh of scrub must add a new idea.
- **Kinesthetic acts:** 2–3 pinned/horizontal/zoom acts per page is the sweet spot. One strong
  horizontal or zoom-through act is already a signature. Never stack two pinned kinesthetic
  chapters directly; separate them with a vertical chapter, a sticky stack, or a deliberate cut.
- **Pacing curve:** alternate intensity — kinetic act → quiet vertical chapter → second act →
  resolution/CTA. Reading rhythm matters as much as the peak.
- **Horizontal tolerance:** cap pinned horizontal runs near 2–3.5 viewport heights of scroll; add
  a progress cue (numbered rail, current index, "scroll to move sideways") and keep copy short.
  Long panning with nothing new per card is scroll fatigue.
- **When quiet is right:** after a dense act, before a CTA, for long-form reading, or when the
  previous chapter's meaning needs to land. Give it one small persistent cue (title rail, progress
  hairline) and no pin or scrub.
- **Gimmick test:** for every axis change, write one sentence stating what the direction means
  ("moving sideways = crossing the archive shelf"). If the sentence is only "it looks cool", drop
  the pan and earn the change with a meaningful handoff instead.
- **Mobile fallbacks:** below 768 px drop pins/scrubs to native vertical flow; horizontal pans
  become native `overflow-x` snap scrollers; zoom-through becomes a simple settle or cut; keep
  chapter indicators and copy. Budget mobile scroll shorter, not longer.

## 5. Implementation notes (GSAP ScrollTrigger + Lenis)

Build on `references/02-scroll-architecture.md`; these notes cover composition-level wiring.
Keep one scroll owner and one `gsap.context`/`useGSAP` scope per page.

**Horizontal pin with real track measurement**

```ts
const mm = gsap.matchMedia();
mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
  const track = trackRef.current;
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
  const tween = gsap.to(track, {
    x: () => -distance(), ease: "none",
    scrollTrigger: { trigger: sectionRef.current, start: "top top",
      end: () => "+=" + distance(),   // function-based, recomputed on refresh
      pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true },
  });
  const ro = new ResizeObserver(() => ScrollTrigger.refresh());
  ro.observe(track);
  document.fonts?.ready.then(() => ScrollTrigger.refresh()).catch(() => {});
  return () => { ro.disconnect(); tween.scrollTrigger?.kill(); tween.kill(); };
});
// on unmount: mm.revert()
```

Measure the track (not cards) and translate it (not the pinned section). Use function-based `end`
plus `invalidateOnRefresh` and a track `ResizeObserver` so it survives resize, font load, and
late images. `anticipatePin: 1` avoids a one-frame gap on engage; avoid nested pins.

**Zoom-through / mask seam into the next chapter**

```ts
gsap.timeline({
  scrollTrigger: { trigger: seamRef.current, start: "top bottom", end: "top top",
    scrub: 0.8, invalidateOnRefresh: true },
})
  .fromTo(portalRef.current,
    { clipPath: "inset(12% 18% 12% 18% round 28px)", scale: 0.92 },
    { clipPath: "inset(0% 0% 0% 0% round 0px)", scale: 1, ease: "none" }, 0)
  .fromTo(nextRef.current, { scale: 1.08 }, { scale: 1, ease: "none" }, 0);
```

Keep the destination chapter in the DOM beneath the portal (visible normally under reduced
motion / no JS). Budget the seam at ~one viewport of scroll, no second pin inside it. Prefer
`clip-path`/`scale` on a wrapper; avoid `filter` or large box-shadows.

**Sticky stack + progress.** Use `.sheets { display: grid; gap: 12vh }` and
`.sheet { position: sticky; top: 12vh }`. Drive one scrub per sheet that scales/dims it as the
next arrives, and one container-level `ScrollTrigger` for the progress bar. Cap at 3–4 sheets;
older covered sheets become `inert` if they hold controls.

**`gsap.matchMedia` branches.** Split desktop-full, tablet-short, mobile-native, and
reduced-motion (`prefers-reduced-motion: reduce` renders every sheet/track item in normal flow
with a native snap scroller). Each branch owns its cleanup and reverts its DOM. In React wrap
setup in `useGSAP(() => {...}, { scope })` so pins/timelines/observers revert on unmount.

**Native scroll accessibility.** Keep real scroll position as source of truth (Lenis drives it;
never intercept wheel/touch to fake movement). Pinned horizontal tracks need a visible cue and a
keyboard path; anchors land on the unpinned start with header offset. Pins must release; fast
flings never strand progress mid-state. Use `overflow-x: clip` on the page wrapper (not
`overflow: hidden` on `body` if it breaks `position: sticky`).

## 6. Verification: record the scroll, not just the sections

Section stills cannot catch weak scrollytelling; verify the sequence as motion.

1. **Contact sheet / video:** record a full pass (Playwright video, screen capture, or scripted
   frame capture at fixed scroll intervals) and review 12–24 frames for visible axis changes, no
   empty/duplicate frames, readable seams, clean final states.
2. **Review transitions, not sections:** inspect every seam at mid-scroll; confirm the handoff
   contract in the map is what you actually see.
3. **Reverse scroll:** run bottom → top; tracks rewind, masks close, stacks unstack, nothing stuck.
4. **Resize + rotate:** inside each pin/seam, resize 1440 → 1024 → 768 → 390; refresh after
   fonts/images; no gap, overlap, or stale track distance.
5. **Mobile 390×844:** each desktop mechanic has its fallback and the page did not collapse into
   a vertical-only fade stack.
6. **Reduced motion + JS off:** page reads as a designed static composition; no `clip-path` hides
   content. **Gimmick pass:** re-read each axis change's one-sentence meaning; simplify weak ones.

- [ ] Map filled: every mechanic justified; extra variety without meaning removed.
- [ ] Every seam has a contract, persistent element, and overlapping exit/enter; no dead gaps or
      double pins.
- [ ] Direction budget respected: 2–3 kinesthetic acts separated by quieter chapters.
- [ ] Reverse, resize mid-pin, mobile fallback, reduced motion, no-JS verified in browser and the
      full sequence reviewed as frames/video.

## 7. Page-level example blueprints

Generic patterns — adapt content and tokens; never copy a layout verbatim into a client project.

**A. Print archive / editorial folio.** Hero (vertical, title mask over cover image) → Folio
(pinned horizontal pan across oversized spreads, persisting numbered index, last spread's rule
crosses the seam) → Treatise (quiet vertical reading with sticky chapter rail; mask opens at end)
→ Sheets (sticky stack of 3 editions with overprint, margin progress hairline) → Order form
(vertical, quiet; footer reveal last). Mechanics: pinned horizontal, sticky stack,
mask/zoom-through seam, sticky title.

**B. Studio / production house.** Hero (full-bleed video/3D frame, one line settles) → Manifesto
(quiet vertical; copy steps through a sticky media stage with image swaps) → Works reel
(scrubbed camera journey through a projected room, or mask zoom-through between posters with a
readable plaque per stop) → Process (diagonal/curved rail on desktop, native snap scroller on
mobile) → Contact (hard cut to a stark vertical CTA, no fade). Mechanics: sticky steps with media
stage, camera journey/zoom-through, diagonal rail, deliberate cut.

**C. Product launch / device story.** Hero (still image, short parallax) → Spec zoom (scrubbed
scale/zoom-through from whole device into a component; next chapter opens inside the aperture) →
Feature chapters (alternating quiet vertical; one uses sticky steps over a media stage) →
Comparison (sticky stack of 3 model/use-case cards with overprint) → Buy/download (vertical,
quiet, single CTA motion). Mechanics: zoom-through, sticky stack with progress, sticky media
stage — two kinesthetic acts separated by quieter chapters.

**D. Cultural / museum exhibition.** Invitation (vertical hero; oversized date/type scales down
into the nav mark) → Hall (pinned sideways pan through rooms with index counter and wall labels;
a doorway mask at the track's end opens the next hall) → Catalogue (quiet vertical essay, small
sticky marker) → Room (4 curatorial copy steps beside a sticky artwork stage, no global pin) →
Visit (vertical practical info, subtle footer reveal or cut). Mechanics: pinned horizontal + mask
doorway, sticky steps with media stage, typographic scale handoff — one direction-changing act
with a real doorway metaphor.
