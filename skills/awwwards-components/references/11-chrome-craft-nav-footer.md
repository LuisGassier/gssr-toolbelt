# Chrome Craft — Mastheads, Menus, Footers, Buttons, Tabs and Forms (v1.2)

## Contents

- 1. Why chrome defaults read as AI/template
- 2. World-object patterns by chrome
- 3. Implementation contracts
  - Masthead
  - Mobile menu overlay
  - Footer
  - Tabs and carousels synced to scroll
  - Buttons, links, forms
- 4. Tests (run before delivery)
- 5. Microcopy for chrome

Chrome is the recurring furniture of the site: masthead, section navigation, mobile menu,
footer, primary/secondary actions, tabs, cards and form stationery. It is on screen for the
whole visit and is the fastest generic tell. These components must be **designed as objects
from the world** like any hero, not assembled from UI-kit defaults after the hero is done.

> Every chrome component needs a row in `design.md`'s chrome table before code:
> `Chrome | default we refuse | world object / behaviour | why it works | mobile + keyboard`.

## 1. Why chrome defaults read as AI/template

- Logo left · 4–6 text links · rounded pill CTA right, inside a translucent blurred bar → the
  default 2023–2026 SaaS/award skin; it erases the world in the first 48 px of the viewport.
- Full-screen mobile menu = plain stacked links + close X → functional but no authorship.
- Footer = 4 columns of links + newsletter + socials + legal row → feels left over from a
  template, even if the hero was custom.
- Rounded white cards, pill tags, generic underline tabs, grey filled inputs → any library look.
- "Animated" chrome that only adds a magic underline/magnetic pill/marquee → trend library, not
  world.

Countable rhythm defaults (use as review triggers, not laws; an intentional documented
decision beats a cap): eyebrows ≤ 1 in 3 sections (this suite bans eyebrow/kicker labels
outright unless the world truly necessitates one), marquee ≤ 1 per page, no third consecutive
section with the same split/alignment, at least 4 distinct layout families across 8 sections,
one filled primary action per view, no wrapped desktop button copy, one radius system.

## 2. World-object patterns by chrome

| Chrome | Generic default | World-object patterns (derive your own from the brand) |
| --- | --- | --- |
| **Masthead** | logo · links · CTA in blurred bar | **Playbill/tab rail:** tabs hanging from a rule with roman numerals, active tab drops/turns into an ink ticket with offset tint; scroll-progress hairline under the rail; current-act readout. **Instrument bar:** chapter counter + dial + world-native action (ticket booth, bell, switch). **Book spine / film strip:** wordmark set as spine type, nav as index tabs. Keep it 1–2 rows, not a cockpit of fake telemetry. |
| **Section nav** | blue underline per link | Physical tab state (fold, notch, ticket, stamp), or a moving needle on a scale tied to scroll progress. Active state must be obvious by shape/position/contrast, not colour alone. |
| **CTA** | rounded pill, arrow ↗ | **Ticket stub** with notch/cut polygon (`clip-path`), offset ink shadow, condensed type; **pull-tab / crank / stamp** action; **door/curtain** button. Keep semantics a real `<a>`/`<button>`, ≥44px tall. |
| **Mobile menu** | plain full-screen list | **Programa de mano / playbill:** numbered acts in large condensed type with short italic descriptors, rule lines, a ticket CTA at the foot and a "Cerrar ✕" ticket button. Or cabinet drawers / map index / receipt roll; keep focus trap, Escape and return-focus behaviour. |
| **Footer** | 4 columns + newsletter + legal | **Stage-door playbill:** riveted paper/brass plate with brand block, types, demo/sample notes, expandable engraving credits, working crank that scrolls home, index strip and colophon rule. Or **final chapter fused with the world**: last act of the 3D scene continues behind a short CTA/email + "begin again ↑". Or **technical nameplate / ledger** with one disclosure. Avoid link farms and fake office maps. |
| **Forms** | grey boxes with floating labels | **Ticket / order stationery:** paper stock with dot grain/offset shadow, underlined inputs, checkboxes as ink stamps, perforated receipt stub on success. Inputs remain native, labelled, 16px+ on mobile, with accessible errors; visual metaphor never costs semantics. |
| **Tabs / drawers** | default segmented control | **Card-file drawers / cabinet tabs:** tabs sit flush on the panel border like folder tabs, active tab lifts out, panel opens with a short 3D slide/fade; keyboard arrow/Home/End; `role=tablist/tab/tabpanel` on `<div>`/`<button>` (never on `<article>`). |
| **Panels / cards** | white rounded cards on grey | Paper sheets with printed rules, offset coloured plates, die-cut corners, ticket/ledger structure; solid backgrounds solve contrast and kill the glass costume. |
| **Disclosures / accordions** | chevron rows | Programme fold-outs, pull cords, index tabs, lid opening; still native `<button aria-expanded aria-controls>` and visible content when JS fails. |

## 3. Implementation contracts

### Masthead
- `<header>` + `<nav aria-label>`; brand link goes to top; current section marked with
  `aria-current="location"`. Do not put `aria-label` on the brand link if it drops visible text
  from the accessible name (axe `label-content-name-mismatch`).
- Fixed headers: give each anchored section enough top padding so its heading is never hidden
  under the bar when jumping; hide-on-scroll-down only when focus is not inside the header, and
  always show on scroll-up/top/focus. Keep a skip link first in DOM.
- If the bar has a progress rail, make it `aria-hidden` and update `transform: scaleX(...)` only.

### Mobile menu overlay
- Button with `aria-expanded`, `aria-controls`; overlay uses `role="dialog" aria-modal="true"`
  labelled by its title; show/hide with `hidden`; focus close button on open; trap Tab within
  focusables; Escape and close button restore focus to the trigger; link click closes without
  stealing focus before scrolling; lock body scroll and pause Lenis while open.
- Do not make the overlay itself `aria-hidden`; hide decorative background art only.
- Design the sheet like a printed object (see examples) with zero background blur if the world
  is paper/ink; avoid default glass.

### Footer
- `<footer>` landmark; disclosure button with `aria-expanded`/`aria-controls`; hidden panel
  `hidden`; update cue text ("Ver programa" ↔ "Ocultar programa").
- "Back to top" crank/lever: real `<button>` with accessible name; uses smooth scroll (Lenis if
  loaded) and works with reduced motion (auto).
- If the footer continues a 3D scene, keep the playbill/CTA on a solid readable plate or scrim;
  don't put body copy directly over the busiest frame. Include sample/real content note and
  credits.

### Tabs and carousels synced to scroll
- Use `role="tablist"` on a wrapper of `<button role="tab" aria-selected aria-controls>` and
  `role="tabpanel" aria-labelledby tabindex="0"` on **`<div>`** panels. Roving `tabindex`;
  Arrow/Home/End change tabs.
- If scroll drives the active item, clicking a tab/arrow must move the page to that progress
  (e.g. `lenis.scrollTo` the pinned section position) so 3D/DOM stay synchronized; scroll then
  updates `aria-selected`/active card. Announce only deliberate changes via a polite live
  region, not every scroll tick.
- Off-screen panels in a horizontal track should have opaque backgrounds (paper card) so axe
  contrast checks don't sample the underlying canvas; hide inactive panels on desktop only via
  JS-enhanced classes (`.js .station`), keeping all panels visible without JS / reduced motion
  fallback / mobile stack.

### Buttons, links, forms
- One filled primary action per view; secondary is a text/link or ghost. Use `<button
  type="button">` for actions, `<a href="#...">` for anchors; submit is `<button type="submit">`.
- Forms: `novalidate` + custom inline errors with `aria-describedby`, `aria-invalid`, focus
  first invalid field, error copy explains recovery; success `role="status"`; editing clears
  stale receipt; demo disclaimer visible and in voice.
- Inputs ≥16px on mobile to avoid zoom; targets ≥44px for primary chrome; hover styles inside
  `@media (hover: hover) and (pointer: fine)`; visible `:focus-visible` everywhere.

## 4. Tests (run before delivery)

1. **Swap test:** replace wordmark and hero copy with a competitor's; does chrome still feel
   made for this world? If yes, it's a skin.
2. **Crop test:** screenshot the top 72–100px and the footer separately; each should read as a
   composed poster crop, not "website part".
3. **First-5-seconds test:** does nav compete with hero focal point? Is the primary action
   obvious but not the loudest object? Is active section legible?
4. **Keyboard/touch test:** tab through every chrome item; open/close menu; cycle tabs with
   arrows; submit error/success; operate footer crank/disclosure; check 390×844 one-thumb use.
5. **Motion/reduced/no-JS test:** pause loops for reduced motion; chrome still functional with
   no JS (mobile menu may become native details/list; tabs fallback visible; footer disclosure
   visible/open or uses native `<details>` if no JS required).
6. **Axe state sweep:** closed/open menu, active tabs, form error, receipt, credits open, dark
   footer; fix any contrast or ARIA violations (including `<article role="tabpanel">` and
   brand-link label mismatches). Contrast of vermilion text on paper often needs a darker red;
   borders alone don't make text pass.

## 5. Microcopy for chrome

- Labels name the value/action in the world's voice without becoming a riddle: "Abrir orden de
  encargo", "Sellar el encargo", "Pasar a la cinta", "Volver al frontispicio", "Ver programa".
- Microcopy inside the world stays**useful**: state, error and recovery first; flavour second.
  Never fake urgency ("Q1 2027", "2 slots left") or fake status readouts.
- Demo/placeholder disclaimers stay explicit and readable, never hidden for aesthetics.
