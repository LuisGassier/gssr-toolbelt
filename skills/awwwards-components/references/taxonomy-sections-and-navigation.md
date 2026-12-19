# Sections, Navigation, Commerce, AI, Forms, Data, Loaders & Galleries (E–M)

## Contents

- 4.1 Navigation & wayfinding — Family E (17)
- 4.2 Landing sections & page blocks — Family G (26)
- 4.3 Ecommerce & pricing — Family H (12)
- 4.4 AI-native interface — Family I (18)
- 4.5 Inputs, forms & overlays — Family J (27)
- 4.6 Data display & dashboards — Family K (16)
- 4.7 Loaders, motion primitives & utilities — Family L (20)
- 4.8 Galleries & media — Family M (12)
- Cross-family rules (sections & complex widgets)

This file maps the remaining 148 patterns. Rows are **component-scope** unless flagged.
Handoff flags: `[TASTE]` direction/beat/typography ownership (`awwwards-taste`), `[UX]`
interaction model, states, microcopy, IA (`awwwards-ux`), `[MOTION]` scroll timelines &
choreography (`awwwards-motion`), `[WEBGL]` renderer/shader/3D (`awwwards-webgl`),
`[CONTENT]` copy/data sourcing. An unflagged row is still *layout + composition + states*:
build the block, but do not invent a competing direction or interaction model.

**Scope boundary.** A *component* is one self-contained, reusable mechanism with its own
API and states. A *section* (hero, pricing, footer, dashboard) is a **composition** that
places primitives from `01`–`03` and this file into the page beat. Deliver section blocks as
typed compositional components (data props + slots) and defer page-level sequencing to
`[TASTE]`/`[MOTION]`. Never bundle three section-level behaviours into one mega-component.

**Shared tiers:** `CSS` → `Motion` → `GSAP` → `Canvas` → `WebGL`; "Native" means real
`<dialog>`, `<details>`, `<input>`, `<select>` etc. first. Every interactive row: semantic
element/role, keyboard path, focus-visible, reduced-motion substitution, cleanup.

---

## 4.1 Navigation & wayfinding — Family E (17)

| ID | Pattern | Behaviour / signature | Tier | Notes & handoff |
|---|---|---|---|---|
| E1 | Sticky navbar | Translucent bar that gains blur/border/solid surface after scrolling past hero; optional hide-on-scroll-down | CSS (`position: sticky` + IntersectionObserver sentinel) | `<header>` + `<nav aria-label="Main">`; skip link; height token; no layout jump (`scroll-padding-top`); blur has solid fallback |
| E2 | Tubelight / spotlight nav | Active item lit from above like a tube light; indicator slides between items | CSS or Motion `layoutId` | Links are real anchors with `aria-current="page"`; active state not colour-only (glow + weight); indicator `aria-hidden`; reduced motion snaps |
| E3 | Pill floating nav | Detached rounded pill with active indicator, compact CTA, optional shrink | CSS/Motion | Keep semantic nav inside; mobile collapses to menu button + sheet (E16); leave safe-area padding; don't cover content/CTAs |
| E4 | Gooey / elastic nav | Active pill stretches between items with gooey SVG filter/spring | Motion/svg filter | Motion should be decorative only; ensure hit areas are stable; reduced motion instant; SVG filter can be expensive — small region only |
| E5 | Resizable navbar | Navbar narrows/contracts after scroll past hero | CSS scroll-driven or Motion `useScroll` | Reserve height; avoid jitter near threshold (hysteresis); accessible focus targets never move out of view; reduced motion static |
| E6 | Stacking/card nav | Menu panels restack/tilt on scroll, card-like depth | CSS 3D/Motion `[MOTION]` if scroll choreography spans sections | Navigation labels always readable; don't obscure focus ring; test mobile — use simple sheet instead |
| E7 | Expanding sidebar | Icon rail expands to labelled sidebar on hover/click, active marker, tooltips | CSS/React state + Motion | `<aside>`/`<nav>`; persistent labelled state for keyboard/touch; `aria-current`; collapse preference persisted; focus-within expands; skip tooltip-only labels when collapsed |
| E8 | Dock | MacOS-style magnifying icon dock with tooltip and bounce | CSS vars + pointer math (see `06` DockNav) | Real `<nav>`/list of links with text labels (visible or SR); magnification pointer-fine only; keyboard focus static; horizontal scroll on mobile |
| E9 | Command palette | ⌘K modal searching pages/actions with groups, shortcuts, recents | Dialog + listbox + filter (or cmdk if already installed) | `role="dialog"`+`aria-modal`, combobox/listbox APG, focus trap/restore, Escape, background scroll lock; announce result count; `[UX]` for action taxonomy |
| E10 | Animated tabs | Tabs with sliding pill/underline and shared-layout panel content | Motion `layoutId` or measured transform (see `06` SlidingTabs) | APG tabs: roving tabindex, arrows/Home/End, `aria-selected`/`aria-controls`; reduced motion instant; scrollable overflow on mobile |
| E11 | Breadcrumbs | Truncated path with separators; collapses middle on small screens | CSS + semantic HTML | `<nav aria-label="Breadcrumb"><ol>`; current page not a link + `aria-current="page"`; chevrons `aria-hidden` |
| E12 | Pagination | Numbered/page buttons with active morph, prev/next, ellipsis | CSS/Native links | Real links (`?page=`) so it works without JS; `aria-current="page"`; disabled prev/next semantics; mobile compact |
| E13 | Stepper | Horizontal/vertical step progress with check/active/upcoming states | CSS + semantic `<ol>` | Steps as links only when navigable; `aria-current="step"`; text status ("done/current/upcoming"), not colour-only; vertical on mobile |
| E14 | Menubar / dropdown | Desktop menu bar with animated dropdown panels, submenus, shortcuts | Native `<details>`/popover or Base UI/Radix menu | APG menubar or disclosure pattern; Escape/arrow keys; panels don't overflow viewport; hover-open only on pointer-fine with safe delay |
| E15 | Bubble / fluid menu | Expanding radial/bubble menu on click with staggered items | CSS/Motion | Must be real buttons with labels reachable by Tab; no hover-only; close on Escape/outside; reduced motion no fan-out |
| E16 | Mobile sheet nav | Hamburger opens bottom-sheet or fullscreen menu with staggered links | Native `<dialog>`/Base UI dialog + Motion | Focus trap, Esc, scroll lock with cleanup, trigger `aria-expanded`/`aria-controls`, body scroll restore; links work without animation |
| E17 | Chapter rail / TOC | Vertical labelled dots tracking the active section | IntersectionObserver + in-page anchors | `<nav aria-label="On this page">`; `aria-current="location"` on active link; long lists scroll independently; reduced motion scroll behaviour auto |

## 4.2 Landing sections & page blocks — Family G (26)

| ID | Pattern | Behaviour / signature | Tier | Notes & handoff |
|---|---|---|---|---|
| G1 | Centered editorial hero | Oversized display type, short subcopy, dual CTA, ambient background | CSS + optional D30/D25 | `[TASTE]` type scale/copy; one H1; CTA hierarchy primary/secondary; single text effect (family A); above-fold proof optional |
| G2 | Split hero | Copy one side, product visual/device other; stacks on mobile | CSS Grid | `[TASTE]` composition; visual side real screenshot/component not stock gradient blob; `loading`/dimensions on media; reading order copy first in DOM |
| G3 | AI / SaaS product hero | Headline + live product UI/prompt/terminal demo above the fold | CSS + existing app primitives | `[TASTE]` + `[CONTENT]` real product proof; don't fake unreadable UI screenshots; demo should be interactive only if real (else motion-light autoplay paused/reduced) |
| G4 | Shader hero | Full-bleed animated shader as background or hero object | CSS fallback + WebGL `[WEBGL]` | Hand off shader to `awwwards-webgl`; component owns scrim, content layer, fallback, pause/reduced-motion; one atmosphere |
| G5 | Device-mockup hero | Browser/laptop/phone frame presenting product | CSS 3D/perspective + real media | Build frame as presentational (`aria-hidden` chrome) with accessible screen content or labelled image; responsive frame radii; no external mockup assets |
| G6 | Image fan / collage hero | Rotated screenshot/photo cards fanning out, slight pointer parallax | CSS transforms + optional pointer vars | Give real images alt text (or decorative if repeated beside heading); reduced motion static; avoid covering copy; lazy-load below fold |
| G7 | Trust hero | Headline + star rating + avatar stack + client logo marquee | CSS + avatar/logo primitives | Real logos/ratings only `[CONTENT]`; avatars have alt or are decorative with text count; logo marquee duplicates aria-hidden |
| G8 | Hero with nav + menu sheet (composite) | Nav, hero, logo row delivered as one top-of-page block | Composition of E1/E3/E16 + G1/G7 | Component composes children/slots (`<Hero nav={…} />`), not hard-wired site links; nav state handled by nav component |
| G9 | Bento feature grid | 3–6 tiles on a 12-col grid, each one fact + one visual | CSS Grid + C1/C2 optional | Build grid primitive + tile variants; `[TASTE]` content hierarchy; each tile needs unique visual anchor, not repeated icon card; mobile order curated |
| G10 | Tabbed features | Feature tabs switch illustration/copy | Tabs primitive + panels | Reuse E10/SlidingTabs; panels mount lazily if heavy; `[CONTENT]` feature copy; keyboard per tabs APG |
| G11 | Alternating feature rows | Text/visual rows alternating alignment along a narrative | CSS Grid + C15/mini visuals | `[TASTE]` beat/rhythm; DOM order reads logically on mobile (all copy then visual per row); no scroll-pin needed |
| G12 | Logo cloud / marquee | Client logos in tidy grid or infinite marquee with hover colour | CSS grid or L12 marquee | Logos inline SVG/local image with accessible name "Company"; marquee clones `aria-hidden`; pause on hover/focus; reduced motion grid |
| G13 | Testimonials wall / marquee | Dense quotes in columns or vertical/horizontal marquee | CSS columns/grid or L12 marquee | `<figure>/<blockquote>/<figcaption>`; real attestations `[CONTENT]`; if marquee, pause + focus-within + reduced-motion static; don't make users chase moving quotes for critical proof |
| G14 | Pricing section | 3 tiers + billing toggle + popular badge + comparison link | Composition of C13 + B13/H1 | Pricing semantics belong to pricing components; section owns layout/heading; billing toggle keyboard/aria; see 4.3 |
| G15 | FAQ accordion | Expandable questions with smooth height, optional search | Native `<details>` or J22 accordion | Questions as headings + buttons `aria-expanded`/`aria-controls`; animate `grid-template-rows`; content readable with JS off; `[CONTENT]` answers |
| G16 | CTA band | Closing statement, ambient background, primary button | CSS + D30/D29 optional | One clear action; contrast over glow; not a second hero; `[TASTE]` copy |
| G17 | Mega footer | Link columns, newsletter, socials, legal, giant watermark wordmark | CSS + semantic footer | `<footer>` with nav landmarks/labels; link groups as headings + lists; wordmark `aria-hidden`; current year deterministic/static; privacy/legal links real |
| G18 | Stats / KPI band | 3–4 big metrics with labels/sparklines | A7 count-up + CSS | Final numbers in accessible text; caption context (source/timeframe) `[CONTENT]`; tabular nums; count once in view |
| G19 | Comparison table | Feature matrix "with us vs without" / plan diff | Semantic `<table>` (responsive wrapper) | `<th scope>`, caption; check/dash icons with sr text; stack to cards on mobile while keeping headers; avoid fake or unsubstantiated claims `[CONTENT]` |
| G20 | Team section | Avatar grid/cards with roles and subtle hover | CSS + C12 | Real names/roles `[CONTENT]`; deterministic avatar fallback; alt text or decorative; hover is additive |
| G21 | Timeline / roadmap / changelog | Vertical/horizontal dated entries with markers | CSS + semantic `<ol>` | `<time datetime>`; ordered list reading order; horizontal scroll-snap on mobile; "coming soon" status labelled; `[CONTENT]` dates |
| G22 | Waitlist / early-access capture | Email input + queue position/success state | Form + J1/B22 states | Real `<form>` with label, validation, error/loading/success live region; privacy note; no fake queue numbers; `[UX]` flow |
| G23 | Newsletter capture | Inline email + subscribe, inline success/error | Form + input/button | Label not placeholder-only; validation + `aria-live`; double-opt-in note; works without JS (action/method fallback if server exists) |
| G24 | Integrations grid | Searchable/connected app icons or directory with categories | CSS grid + filter | Icons have accessible names or are decorative with visible label; connection lines SVG `aria-hidden`; many items → virtualise/paginate |
| G25 | Security / trust badges | Compliance cards, lock icons, uptime stat, certifications | CSS cards | Real certifications only `[CONTENT]`; icons `aria-hidden` with text; no fear-mongering copy; link to docs where relevant |
| G26 | Use-case / persona cards | Segmented cards per audience that expand/switch content | Tabs/accordion + cards | Reuse E10 or J22; avoid nested interactive cards (whole-card link + inner button pitfall); copy `[CONTENT]` |

## 4.3 Ecommerce & pricing — Family H (12)

| ID | Pattern | Behaviour / signature | Tier | Notes & handoff |
|---|---|---|---|---|
| H1 | Pricing table + billing toggle | Monthly/yearly switch animates prices and savings | B13/SlidingTabs + C13 | Real `<button>`/radiogroup toggle labelled; announce new prices (`aria-live` polite); prices tabular/reserved width; show billed-total math; default annual only if honest |
| H2 | Pricing calculator | Sliders/inputs for seats/usage compute live bill | Range inputs + derived state | Native inputs with labels; derived total in `aria-live="polite"` (debounced) and tabular; "estimated" wording, currency/locale via `Intl`; `[UX]` pricing model |
| H3 | Plan comparison matrix | Check/feature grid across tiers, sticky header on scroll | Semantic `<table>` | Same as G19; mobile strategy; highlight column with text label; link rows to docs |
| H4 | Product card grid | Filterable cards with quick-add and badges | C16 + filter chips | Filters are toggle buttons with counts; empty state; instant DOM filter with `aria-live` count; `[UX]` commerce flow |
| H5 | Product detail | Gallery + options + sticky add-to-cart bar | Composition of M-gallery + H6 + button | Mobile sticky bar respects safe-area; gallery images with proper alt; price/stock state labels; `[UX]` |
| H6 | Variant swatches | Colour/size selector updates media, price, availability | Radio group + state | Real radios (visually hidden) or buttons with `aria-pressed`; swatch has accessible colour/size name; unavailable clearly marked (not just faded); focus ring |
| H7 | Cart drawer | Slide-over line items, quantity steppers, subtotal | Dialog/drawer (J15) + list | Focus trap/return, scroll lock, `aria-live` on quantity/subtotal changes; empty cart state; `[UX]` cart rules |
| H8 | Checkout stepper | Address → shipping → payment progress with validation | E13 + form steps | Semantic step state, back navigation, per-step validation messaging; never disable submit without reason; `[UX]` |
| H9 | Order tracking | Status timeline with animated milestones | G21 timeline + status data | Milestones real statuses with dates; active step `aria-current`; animation once/in-view; reduced motion static |
| H10 | Payment method form | Card input with brand detection, formatting, validation | Native inputs + inputmode/autocomplete | Never store/log card data; `autocomplete="cc-number"`; error text tied via `aria-describedby`; Luhn check client-side if demo; `[UX]` |
| H11 | Review / rating widget | Star histogram + review cards + sort | Stars + list | Rating summary text ("4.6 out of 5, 122 reviews"); bars have text values; reviews semantic articles; `[CONTENT]` provenance |
| H12 | Subscription / billing card | Plan usage, next invoice, managed payment method, upgrade CTA | C15 + lists + dialogs | Usage meters with text values; destructive actions confirm (B6/dialog); `aria-live` on plan change; `[UX]` |

## 4.4 AI-native interface — Family I (18)

| ID | Pattern | Behaviour / signature | Tier | Notes & handoff |
|---|---|---|---|---|
| I1 | Chat thread | Message list with avatars, bubbles, markdown/code, scroll anchoring | CSS + virtualised list if long | Log roles (`role="log"`/`aria-live="polite"` throttled), messages as articles with author labels; auto-scroll only when pinned to bottom + "jump to latest"; copy buttons; code blocks scrollable; `[UX]` |
| I2 | Prompt composer | Auto-growing textarea, model/effort pickers, @mentions, /commands, file chips, send/stop | Form + popover/listbox + B24 | Enter sends / Shift+Enter newline / IME composing guard; labels on icon buttons; mention listbox keyboard nav; file chips removable; disabled state explained; `[UX]` |
| I3 | Streaming / thinking text | Shimmering thinking label or token-streaming reply with caret | CSS animation + text updates | Throttle DOM updates (~30–60ms) to limit layout; `aria-live="polite"` on a status node ("Assistant is responding") not every token; reduced motion static shimmer/dots |
| I4 | Reasoning / plan / todo | Collapsible chain of thought, plan rail or task checklist with live step | Disclosure/timeline + status | Steps with states (`pending/active/done/error`) as text + icon; `aria-current="step"`; disclosure button labelled; timings `[CONTENT]` real or omitted; `[UX]` |
| I5 | Tool-call card | Tool name, args, status, expandable result | Card + disclosure + code block | Announced status changes; args/results in `<pre>`/code with overflow; sanitise rendered markup; error state visible; `[UX]` |
| I6 | Tool approval | Approve/reject gate before an action runs; shows diff/args | Dialog or inline card + buttons | Explicit action names ("Approve sending email"), keyboard reachable, timeout/cancel semantics; never auto-approve; `[UX]` |
| I7 | AI loading states | Step log with elapsed timer and summary when done | Status list + `aria-live` | Elapsed timer `aria-hidden` (avoid continuous announcements); announce status transitions only; reduced motion no pulsing; `[UX]` |
| I8 | Voice input / voice mode | Waveform capture, live level, playback/discard/send | MediaRecorder/AudioContext + Canvas/CSS bars | Always typed alternative; permission denied/error states; stop tracks on unmount; timer visible; never autoplay audio; `[UX]` |
| I9 | Token / context meter | Circular/linear gauge of context or usage left | SVG circle/CSS conic + text | Accessible `role="progressbar"`/`meter` with valuetext ("65% of context used"); warning thresholds with text, not only colour; `[UX]` |
| I10 | Agent roster / relay | Multiple agents as status pills with handoffs and activity | List + status badges | Status text + dot; roving focus if selectable; announce handoff events; `[UX]` |
| I11 | Rewrite / diff view | Inline add/remove or side-by-side version diff | Semantic `<del>/<ins>` + code diff | Never colour-only (strike/underline + +/- labels); accept/reject buttons labelled with scope; scrollable code; `[UX]` |
| I12 | Suggestion chips | Follow-up prompt chips after a response | Buttons | Real buttons, keyboard reachable, wrap not overflow; selecting fills/sends via composer; max 4–6 visible; `[CONTENT]` |
| I13 | Agentic checkout / order | In-chat purchase confirmation / order tracking card | Card + dialog + status | High-stakes: explicit price/items, confirm step, real status; accessible names; `[UX]` strict |
| I14 | Chat sidebar / history | Thread list with recents, folders, rename/delete, search | Nav list + menus | Active thread `aria-current`; delete confirms/undo toast; search filter; mobile drawer; `[UX]` |
| I15 | Code block / diff review | Syntax-highlighted block with copy, language label, tabs, line numbers | `<pre><code>` + copy primitive | Copy has live feedback; no remote highlighter required (local token styling or plain mono); horizontal scroll; line numbers `aria-hidden`; `[UX]` |
| I16 | Source / citation cards | Numbered source chips opening previews/popovers | Popover/popover-card + list | Link to real sources; chip accessible name includes title; popover focus/hover both work; `[CONTENT]` |
| I17 | AI avatar orb | Reactive orb/waveform representing assistant state/idle/listening/speaking | Canvas/CSS/WebGL `[WEBGL]` if shader | Decorative `aria-hidden` + adjacent text status; pauses offscreen; reduced motion static; hand off full orb shader to `awwwards-webgl` |
| I18 | Empty state / starter prompts | Welcome message + grouped starter prompt cards | CSS grid + buttons | Role="group" with heading; prompts are real buttons; responsive grid; `[CONTENT]` |

## 4.5 Inputs, forms & overlays — Family J (27)

| ID | Pattern | Behaviour / signature | Tier | Notes & handoff |
|---|---|---|---|---|
| J1 | Input with floating label | Label animates into field; clear/icon slots; invalid/disabled states | CSS (`:placeholder-shown`/`peer`) | Label is real `<label>` (floating via CSS, never placeholder-only); clear button labelled; error `aria-describedby` + `aria-invalid` |
| J2 | Curved / shaped input | Morphing outline or physical 3D face around the field | CSS/Motion | Keep focus ring visible and label associated; don't distort typed text; reduced motion = static shape; test autofill styles |
| J3 | OTP input | Auto-advance cells, paste, autofill, shake on error | Inputs + state | `autocomplete="one-time-code"` on first, `inputmode="numeric"`, paste handling, group label + error live; single hidden input pattern is acceptable if keyboard/SR correct; `[UX]` |
| J4 | Password field | Strength meter + visibility toggle | Input + meter + button | Toggle `aria-label` changes Show/Hide + `aria-pressed`; strength text not colour-only; `autocomplete="new-password"`; `[UX]` |
| J5 | Combobox / autocomplete | Filter-as-you-type list with keyboard nav, loading/empty states | Base UI/Radix combobox or APG combobox | `role="combobox"`, `aria-expanded`, `aria-activedescendant`, listbox; Escape/Enter/arrows; announce count; no custom-only div soup; `[UX]` |
| J6 | Multi-select | Chips in field with search, remove, keyboard delete | Combobox + chip list | Chips are buttons/labels; backspace removes last; announce additions/removals; max-count messaging; `[UX]` |
| J7 | Custom select | Animated popover list with check indicator and typeahead | Base UI/Radix Select or native `<select>` styled | Prefer native on mobile if options > ~15; listbox APG with typeahead; selected state `aria-selected`; popover collision-aware |
| J8 | Date picker / calendar | Month grid, range selection, presets, keyboard grid | Base UI/react-aria calendar or native date input | Grid APG (arrows/PageUp/PageDown/Home/End), `aria-selected`/`aria-disabled`, month heading live; native input fallback on mobile; `[UX]` |
| J9 | Time wheel / picker | Scroll-snap columns for hour/minute/AM-PM | Scroll-snap listbox columns | Native `<select>` fallback or inputs; keyboard arrows; announce selection; reduced motion no snap animation; `[UX]` |
| J10 | Dropzone / upload | Drag-over highlight, progress, file cards, retry/remove | Native file input + drag events | Hidden `<input type=file>` triggered by real button; also drop anywhere on labelled zone; per-file status live; validate type/size with text errors; `[UX]` |
| J11 | Form validation | Inline errors, invalid styling, submit pending/success | Native constraint validation + React state | Errors tied to fields, focus first invalid on submit, `aria-live` summary; never rely on red only; messages explain how to fix; `[UX]` |
| J12 | Rating input | Stars/emoji with hover preview and keyboard | Radio group or slider | Radios with labels ("3 stars"); hover preview resets; readonly display variant has text "4 out of 5" |
| J13 | Tag / chip input | Tokenised tags with backspace, suggestions, limits | Input + list + combobox | Each chip has remove button with accessible name; duplicates/sanitisation; `aria-live` count; form value hidden; `[UX]` |
| J14 | Dialog / modal | Backdrop blur/dim, spring scale-in, focus trap, title/description | Native `<dialog>` or Base UI/Radix Dialog + Motion | `aria-labelledby`/`aria-describedby`; focus trap+restore, Esc, backdrop click optional, scroll lock with cleanup; exit animation via `AnimatePresence`/allow-discrete; reduced motion instant |
| J15 | Drawer / sheet | Edge slide-over or mobile bottom sheet with drag-to-dismiss | Dialog primitive + Motion drag | Same a11y as J14; drag handle is not the only close button; snap points with keyboard/buttons; safe-area padding; `touch-action` disciplined |
| J16 | Popover with origin morph | Popover grows from trigger with shared layout/shape | Base UI/Radix Popover + Motion | `aria-expanded`/`aria-controls`, Esc + outside click + focus management; transform-origin from trigger; collision flip; reduced motion fade only |
| J17 | Tooltip | Delay, arrow, optional rich content; hover + focus | Native popover/Base UI Tooltip | Show on focus too; Escape dismiss (WCAG 1.4.13 if hoverable); not a substitute for labels on icon buttons; touch long-press fallback or omit |
| J18 | Dropdown / context menu | Anchored menu with submenus, shortcuts, separators | Base UI/Radix Menu/ContextMenu | Menu APG: arrow keys, typeahead, Esc, focus return; right-click context menu also on Shift+F10; don't hide primary nav only here |
| J19 | Command palette | ⌘K searchable action list (same as E9) | Dialog + combobox/listbox | Reuse E9 component; shortcut hint; platform-aware ⌘/Ctrl label; no browser shortcut hijack when typing in inputs |
| J20 | Toast stack | Stacked, swipe-dismissable notifications with actions and timers | Portal + live region (or Sonner if present) | `role="status"`/`aria-live="polite"` (assertive for errors), pause timer on hover/focus, persistent for errors with actions, max stack + cleanup timers |
| J21 | Announcement / cookie bar | Dismissible top/bottom banner with action and persistence | CSS + localStorage state | Real button, focusable; don't trap or block content; consent choice must be usable without motion; respect reduced motion for reveal |
| J22 | Accordion | Height-animated disclosure, single/multi open, icon morph | Native `<details>` or button + region | Button `aria-expanded`/`aria-controls`; region labelled; animate `grid-template-rows: 0fr→1fr`; allow reverse mid-way; reduced motion instant |
| J23 | Lightbox | Full-screen image with zoom/pan, captions, prev/next, thumbnails | Dialog + pointer/wheel zoom | Dialog semantics + label, focus trap, Esc, arrow keys, focus return; zoom controls buttons; no pinch hijack; `[UX]` |
| J24 | Share / QR card | Copy link, social buttons, QR code, embed snippet | CSS + clipboard + QR generator | Copy feedback live; QR generated locally (no remote API ideally) with label and fallback link; `[UX]` |
| J25 | Sign-in / sign-up form | Social buttons, divider, input groups, loading/error, passkey/OTP branches | Form + inputs + buttons | Correct `autocomplete` (`username`, `current-password`, `new-password`, `one-time-code`), field-level errors, caps-lock hint, no disabling paste; `[UX]` auth flows |
| J26 | Feedback dialog | Emoji/star rating + optional textarea, submit success | Dialog + rating input | Emoji buttons have text labels/accessible names; optional textarea labelled; thank-you state announced; `[UX]` |
| J27 | Resizable panels | Drag handles between panes with min/max and keyboard | Pointer events + ARIA separator/window splitter | Handle `role="separator"` `aria-valuenow/min/max` + arrow keys; double-click reset; `touch-action:none` on handle only; persist optional |

## 4.6 Data display & dashboards — Family K (16)

| ID | Pattern | Behaviour / signature | Tier | Notes & handoff |
|---|---|---|---|---|
| K1 | KPI stat card | Big value, delta chip, caption, mini sparkline | CSS + SVG sparkline + A7 | Delta arrow `aria-hidden` + text + sr sign; caption states timeframe; `[CONTENT]` data; skeleton/empty/error states |
| K2 | Area / line chart | Gradient fill, draw-in, hover crosshair/tooltip | SVG/Canvas (or Recharts if installed) | Provide data table or summary for SR; keyboard/tooltip parity; axis labels/units; no chart library unless already in stack; `[UX]` data-viz spec |
| K3 | Bar / column chart | Grouped/stacked bars with animated heights and value labels | SVG/CSS/Canvas | Animate transform/height within fixed viewBox; don't rely on colour alone for series (pattern/labels); table fallback; `[UX]` |
| K4 | Donut / radial progress | Arc fills with spring, center value/label | SVG stroke-dasharray or CSS conic | `role="img"`+label or `progressbar`; center value readable; reduced motion final arc; `[UX]` |
| K5 | Funnel / heatmap / radar | Specialised chart cards with legend and hover detail | SVG/Canvas | Legend always visible; value labels or table; colour scale accessible; `[UX]` chart choice |
| K6 | Data table | Sortable headers, filters, row actions, selection, pagination | Semantic `<table>` + state | `aria-sort`, caption, row header `<th scope="row">`, select-all indeterminate, bulk action bar announced; virtualise only if thousands; `[UX]` |
| K7 | Kanban board | Draggable columns/cards with counts and WIP states | Pointer drag + keyboard move menu | Drag is enhancement: move via keyboard (grab/space + arrows or menu), announce position in live region; column headings; `[UX]` |
| K8 | Activity feed / timeline | Avatar + event rows with grouping and timestamps | `<ol>` + `<time>` | Relative time with full datetime title/`dateTime`; live prepend announced carefully; group labels; `[CONTENT]` |
| K9 | File tree | Collapsible folders, selection, indentation, icons | `role="tree"`/`treeitem` or nested lists + buttons | Full tree keyboard (arrows, Home/End, expand/collapse), `aria-expanded`/`aria-selected`; rename/delete via menu; `[UX]` |
| K10 | Inbox / mail list | Split list + reading pane, unread state, keyboard j/k optional | Composition list + detail | Semantic list with links/buttons; unread conveyed by weight + chip not colour only; mobile navigates list→detail; `[UX]` |
| K11 | Usage / quota meter | Linear/circular bars with limit, warning, overage states | SVG/CSS + text | `role="progressbar"` or `meter` with valuenow/text; warning text; upgrade CTA context; `[UX]` |
| K12 | Contribution / heatmap grid | Calendar cell grid shaded by intensity with tooltip | CSS grid + `<table>` semantics or list | Accessible alternative (list/table or per-cell labels); not colour-only (legend + numeric tooltips); reduced motion none |
| K13 | Admin shell | Collapsible sidebar + topbar + content grid | Composition of E7 + slots | Skip link, landmarks (`nav`, `main`, `header`), responsive drawer, focus management on route change; `[TASTE]`/`[UX]` |
| K14 | Billing & settings blocks | Sections, plan card, payment methods, danger zone | Composition of cards/forms/dialogs | Destructive actions use hold/confirm + undo where possible; headings structure; `[UX]` |
| K15 | Skeleton-to-data dashboard | Skeleton placeholders swap to charts/cards with reserved layout | CSS shimmer + Suspense/loading state | `aria-busy` on region, sr "Loading"; skeleton mirrors final layout (no CLS); reduced motion static pulse/none; `[UX]` |
| K16 | Bench / comparison bars | Side-by-side score bars with labels and values | CSS/SVG bars | Table or definition list semantics; value text; winner highlighted with label not just colour; `[CONTENT]` |

## 4.7 Loaders, motion primitives & utilities — Family L (20)

| ID | Pattern | Behaviour / signature | Tier | Notes & handoff |
|---|---|---|---|---|
| L1 | Spinner suite | Orbit, dots, pulse, pixel, gradient ring, star loader | CSS or SVG | `role="status"` + visually hidden "Loading"; decorative svg `aria-hidden`; size via `--size`; reduced motion still conveys loading (static mark + text); avoid infinite distraction next to reading |
| L2 | Skeleton shimmer | Placeholder blocks with travelling highlight, fixed layout | CSS | `aria-hidden` on blocks; parent `aria-busy`; mirror real dimensions; reduced motion static surface; no shimmer on whole page |
| L3 | Progress bar / liquid fill | Determinate/indeterminate bar, wave fill or circular ring | CSS/SVG | `role="progressbar"` with valuemin/max/now/text; indeterminate variant has accessible label; announce milestones not every % |
| L4 | Preloader with counter | Full-screen brand preloader with counter/logo that exits | CSS/Motion/GSAP | Only for real loading (assets/app boot), never artificial delay; `aria-busy`, reduced motion instant; failsafe timeout; worth handing big choreography to `[MOTION]` |
| L5 | Signal orb loader | Glowing orb pulsing as AI "thinking" indicator | CSS or Canvas | Paired with text status; `role="status"`; reduced motion gentle/no pulse; `[WEBGL]` if shader orb |
| L6 | Lattice / matrix loader | Grid of dots/cells lighting in sequence | CSS grid + `--i` delays (small grids) or Canvas | Cap cells; pause offscreen; reduced motion static pattern with text |
| L7 | Text loading wave | Shimmer/letter-swap loading label | CSS/A10 | Status text real; don't animate layout width; reduced motion static text |
| L8 | SVG path draw | Logo/underline/icon draws itself | SVG + CSS/Motion pathLength | Decorative path `aria-hidden`; final state visible; reduced motion complete path immediately; keep stroke widths token |
| L9 | Page transition | Wipe, curtain, perspective or blur transition between routes | CSS View Transitions / Motion / GSAP `[MOTION]` | Must not block navigation/back button; `prefers-reduced-motion` instant; View Transitions progressive; a11y focus reset on route change |
| L10 | Animated list | Items stagger in/out on add/remove/reorder | Motion `AnimatePresence`/layout or CSS | Real list semantics; `aria-live` polite for additions; stable keys; reduced motion instant/reorder none; cap stagger |
| L11 | Animated group | Staggered children container primitive | CSS `--i` or Motion variants | Reduced motion none; don't hide without JS (only arm after mount); keep as layout primitive |
| L12 | Marquee / infinite slider | Seamless CSS/JS loop, pause on hover/focus, velocity optional | CSS keyframes duplicating content (see `06`) | Clones `aria-hidden`; pause control for auto-moving content; reduced motion static scrollable/wrapped; speed px/s not fixed seconds |
| L13 | Carousel | Embla-style drag/snap, dots/arrows, loop optional | Native scroll-snap baseline (see `07` §3.8) + enhancement | Region labelled "Carousel", slides list; prev/next buttons with labels, dots buttons `aria-current`; keyboard; announce slide; don't autoplay without pause; `[UX]` |
| L14 | Before/after comparison | Draggable divider between two images/states | Pointer events + range input fallback | Real `<input type="range">` or slider role with `aria-valuetext`; keyboard arrows; labels on both sides; reduced motion no auto-sweep |
| L15 | Custom cursor | Follower ring/dot scaling on interactive hover | CSS vars + rAF / Canvas | Inside a scoped region only (never global over forms/text unless brand explicitly wants); native cursor preserved for accessibility; skip touch/reduced-motion |
| L16 | Tilt wrapper | Generic pointer-tilt container for children | CSS vars + rAF | See `06` TiltCard; pointer-fine only; static reduced motion; don't wrap interactive controls that need stable hit areas |
| L17 | Magnetic wrapper | Generic magnet behaviour for buttons/links | CSS vars + rAF | See `06` MagneticButton; keyboard focus resets; touch skip |
| L18 | In-view wrapper | Reveal-once enter animation primitive | IntersectionObserver + CSS/Motion | Content visible without JS/reduced motion; `once`, `threshold`, `rootMargin` props; no layout shift (transform/opacity only) |
| L19 | Counter / odometer primitive | Reusable number animation component | rAF/Motion | Accessible final value; `Intl.NumberFormat`; tabular; reduced motion final; see A7/A34 |
| L20 | Copy button primitive | Clipboard write with success/error state and live feedback | Clipboard API + state | Try/catch fallback (`execCommand` only as last resort or prompt), `aria-live` status, icon+label state, reset timer cleanup; used inside code blocks/share cards |

## 4.8 Galleries & media — Family M (12)

Overlaps with scroll & WebGL (`05`); here they are listed as components. Native scroll/snap
baseline first; pinned/scrub behaviour belongs to `[MOTION]`; true 3D/WebGL layouts to
`[WEBGL]`.

| ID | Pattern | Behaviour / signature | Tier | Notes & handoff |
|---|---|---|---|---|
| M1 | Circular / ring gallery | Images arranged on a scrollable 3D ring; drag/rotate to browse | CSS 3D transforms / GSAP / three `[MOTION]`/`[WEBGL]` | Provide prev/next buttons + keyboard; active image labelled; drag optional; touch uses native scroll or buttons; reduced motion static grid |
| M2 | Coverflow carousel | Perspective stack with side previews around active slide | CSS 3D / Motion / Swiper-like | Active slide in DOM flow order; slides as list; buttons/keys; inactive slides `inert`/`aria-hidden`; reduced motion plain carousel |
| M3 | Accordion gallery | Horizontal panels that expand on hover/click/focus to reveal image | CSS flex-grow + JS state | Buttons with `aria-expanded`; hover only as enhancement, click/focus works; mobile becomes vertical stack or snap scroller; images proper sizes/alt; `[MOTION]` if pinned |
| M4 | Masonry / chroma grid | Dense variable-size tiles in columns, hover colour/lift, optional filter | CSS columns/grid + aspect ratios | DOM order top-to-bottom columns can hurt reading order; use CSS grid `grid-auto-rows` masonry-like spans for logical order if content matters; links with names; filter state |
| M5 | Dome / spiral / wall gallery | Perspective-curved wall/ring of images scroll/drag | CSS 3D or WebGL `[WEBGL]` | Heavy scenes hand to `awwwards-webgl`; always a semantic list fallback + keyboard; pause offscreen; reduced-motion static |
| M6 | Morph slider | Images morph shapes/sizes between slides with shared layout | Motion layout / FLIP `[MOTION]` | Buttons + keys; captions announced; reduced motion crossfade; image dimensions reserved |
| M7 | Draggable infinite menu | List items flow with drag inertia, hover preview image | Pointer drag + rAF/Motion | Keyboard list alternative (tabs/links); drag pointer only; pause on hover; reduced motion static list; `[MOTION]` for inertia polish |
| M8 | Image trail | Pointer leaves floating image satellites inside a region | Canvas/image DOM pool + rAF | Decorative-only inside a showcase section; provide the same projects as real links/list beside or below; skip touch/reduced motion; cap pool |
| M9 | Lightbox detail view | Zoom/pan overlay with captions, thumbnails, prev/next | Dialog + transform/fullscreen | Same a11y as J23; double-tap zoom, keyboard +/-/arrows, focus return; no scroll bleed; `[UX]` |
| M10 | Custom video player | Scrubber, volume, captions, speed, hover preview thumbnails | Native `<video controls>` first; custom controls progressive | Prefer native controls unless design demands custom — then full keyboard + ARIA slider semantics, captions track, no autoplay with sound; `[UX]`/`[MOTION]` |
| M11 | Filmstrip / polaroid row | Tilted photo frames in draggable/scrollable row | Native scroll-snap + CSS transforms | Accessible names on images/links; horizontal scroll keyboard/buttons; deterministic tilt; reduced motion static |
| M12 | Scroll image expand | Thumbnail expands to full-bleed as user scrolls through pinned section | CSS scroll-driven / Motion `useScroll` / GSAP `[MOTION]` | Component provides frame/fallback (static full image below reduced-motion/mobile); scroll timeline choreography owned by `[MOTION]`; no scroll hijack; LCP-safe (don't lazy-hide hero image) |

---

## Cross-family rules (sections & complex widgets)

1. **Compose, don't re-implement.** Sections should import primitives (SlidingTabs, Accordion,
   Dialog, Marquee, Counter) rather than duplicating their logic; keep section files as data +
   layout + tokens.
2. **Landmarks & headings.** One `<h1>` per page; sections own a labelled `<section aria-labelledby>`;
   nav/footer/sidebar/main are real landmarks; skip link when a sticky nav exists.
3. **State ownership.** Sections receive data + callbacks; overlays/tabs/accordions own their
   open/active state (uncontrolled default + optional controlled props). No global store.
4. **Overlay primitives are a shared base.** Build Dialog/Drawer/Popover/Toast once (portal,
   focus trap/restore, Esc, scroll lock, `AnimatePresence`/allow-discrete exit, reduced-motion
   instant) and reuse in command palette, cart, sign-in, feedback, lightbox.
5. **Forms and auth flows** follow `[UX]` specs for validation timing, autosave, error copy;
   components provide accessible primitives and clear states.
6. **Charts/tables** always ship a text alternative (table/summary) and loading/empty/error
   states; animation is a one-time draw-in, never continuous.
7. **Motion budget per section:** one focal motion + micro-states. Auto-playing/looping
   elements (marquee, carousel, typing, preloader) need pause/focus behavior and reduced-motion
   static.
8. **Handoff lines for the deliverable:** state what belongs to siblings, e.g.
   "Section shell + accordion built here; pinned scroll sequence → `awwwards-motion`; shader
   visual → `awwwards-webgl`; beat order/type scale → `awwwards-taste`."
