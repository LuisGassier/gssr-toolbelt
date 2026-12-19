# Anti-Gimmick UX — Costume vs. Real Reinvention

## Contents

- 1. The gimmick vs. reinvention test
  - Concrete anti-examples (all fail)
- 2. World-derived interaction
- 3. Content-first rule
- 4. Accessibility is not a fig leaf
- 5. Frontier UX bar (score 0–2 each; pass ≥ 9/12 and no 0)
- 6. What genuinely content-derived interactions look like

A bold interaction fails when the *aesthetic* does the work and the *mechanism* does not. The
user sees a dark HUD "scope console" with chips, a range slider, and a live spec readout — but
it is still a four-field contact form underneath. That is a **costume**: the visual props of a
tool draped over the default flow. It reads as AI slop because the techiness is not derived from
the brand, the content, or the job. Run the gate below after diverging concepts and before
writing any spec.

> Default question: "How do we make this form look better?"
> Reinvention question: "If this weren't a form, what would it be — and what is lost?"
> Anti-gimmick question: "If I strip the styling, does a different interaction remain?"

## 1. The gimmick vs. reinvention test

Ask every question honestly for each concept. One "no" is a warning; two or more means the
concept is costume, not reinvention — discard it or rewrite the mechanism.

1. **Strip test.** Remove the dark theme, glow, monospace, scanlines, grids, and labels. Is the
   *interaction* itself still different from the default? If what remains is "form with
   checkboxes and a slider", it was styling.
2. **Non-tech brand test.** Would this interaction still be meaningful and appealing for a
   bakery, a law firm, a wedding photographer, or a dental clinic? If it only makes sense
   because the brand is "tech", you chose developer aesthetics, not the audience's world.
3. **Job test.** Does it reduce steps, effort, error, or ambiguity for the user's actual task?
   If the user works harder (more clicks, more reading, more ceremony) to look premium, it is a
   tax.
4. **Content test.** Does the content *demand* this mechanism — many options, real trade-offs,
   real data, a real ritual? If a 3-tier price table is being forced through a "configurator",
   the content does not support the interaction.
5. **Costume test.** Are you using "terminal", "console", "HUD", "command palette", "telemetry",
   "mission control", or "AI agent" only as word-swaps over ordinary inputs and links? Renamed
   controls with no renamed semantics are costume.
6. **Meaning test.** Does every element carry information or enable an action? HUD telemetry
   labels with no live data, fake coordinates, fake version numbers, fake logs, and decorative
   meters are noise that signals "AI-made".
7. **Memory test.** A week later, would a user describe *what it did* ("it built my brief as a
   real quote sheet") or only *how it looked* ("it was dark with cool chips")? Memorable beyond
   visual styling is the bar.
8. **Honesty test.** If your conventional fallback is clearer, faster, and more honest than the
   bold version, the bold version is not ready. Ship the honest one.

### Concrete anti-examples (all fail)

- **Scope console = form with chips.** Checkbox chips + range slider + "live spec" readout that
  just echoes the same four fields in a sidebar. The "spec" adds no meaning; the chips are
  radios; the slider is a budget input. Costume.
- **AI chat wrapper over a 4-field form.** Chat bubbles with a "typing…" delay asking for name,
  email, budget, message. No parsing, no smart defaults, no artifact; slower than the form.
- **Fake command palette for 5 links.** A ⌘K overlay listing five static routes that a normal
  nav already exposes. It adds a keyboard ritual without reducing navigation cost.
- **HUD telemetry labels with no data.** Corner readouts like `SYS.04 // LATENCY 12ms` or
  coordinates on a local-services site. Decoration that pretends to be information.
- **"Mission control" dashboard for a single metric.** Gauge dials and status lights over one
  number the user just needs to read.
- **Terminal-styled contact form** that requires typing commands or toggling "scopes" to submit
  a message, with no functional gain.

## 2. World-derived interaction

Derive the interaction metaphor from the **brand's real cultural world and the audience's real
ritual** — not from what feels futuristic to a developer.

- Start from the audience's artifacts, language, and rituals: a tailor's measurement sheet, a
  food truck's order ticket, a gallery's wall label, a studio's job docket, a farm's harvest
  calendar, a printer's ink swatch book, a station's departure board. Ask: what does this
  audience already use, carry, hand over, or wait for?
- **Where boldness belongs:** the signature moment, the hero's core job, the emotional peak of
  the flow (choosing, configuring, storytelling, expressing identity, brief-making).
- **Keep conventional:** navigation, auth, payments, legal/consent, confirmation, error recovery,
  and any high-stakes or repeat-use screen. Predictability there makes boldness elsewhere read
  as intentional.
- The interaction must **reduce friction or create meaning**. "Premium" is not a reason to add
  ceremony. If removing a step makes the flow better and still on-brand, remove it.
- If the brand's world truly is technical (an observability tool, a security firm, a robotics
  studio), a console *can* be world-derived — but then it must be functionally real: live data,
  real commands, real state, real operator value. A working instrument is not a costume.

## 3. Content-first rule

Let the content's shape decide whether an interaction is warranted.

- A 2-field contact (name + email) stays a 2-field contact; do not stretch it to five steps or a
  "brief builder" to look bold.
- Three pricing tiers do not need a calculator or configurator unless pricing is usage-based,
  volume-based, or multi-dimensional. Otherwise compare cleanly.
- If the strongest move is typography, editorial layout, or scroll choreography, do **not** add
  a control. Bold visual/editorial craft is a valid UX move; a needless control is noise.
- Add interaction only when it maps to real variables, real choice complexity, or a real
  artifact the user receives. Count the real inputs and options first; choose the mechanism that
  fits that count.
- When in doubt, put the risk into the **visual and scroll world** (composition, type scale,
  transitions, narrative pacing) rather than into the form mechanism.

## 4. Accessibility is not a fig leaf

An accessible fallback is not a license for an inaccessible or pointless showpiece.

- If the fallback form is more honest, faster, or clearer than the bold interaction, **ship the
  honest one** and invest craft in its states and presentation.
- Danger pattern (seen in real runs): native fields are hidden and a HUD/additive "skin" is
  layered on top, so screen-reader and keyboard users get the plain form while pointer users get
  a confusing console — or worse, neither has a coherent model. That is costume plus an a11y
  fig leaf.
- A legitimate bold control has one real semantic model (labeled inputs, correct roles, real
  values/state), with custom visuals as an enhancement on top — not two disconnected UIs.
- If the custom layer can't pass keyboard, SR, mobile, reduced-motion, and no-JS parity at the
  same time, the metaphor is too fragile for this job. Simplify the mechanism.

## 5. Frontier UX bar (score 0–2 each; pass ≥ 9/12 and no 0)

If a concept scores below threshold, **ship a calmer L1 interaction and move the boldness into the
visual/scroll world** (or pick another concept).

| Axis | 0 | 2 |
| --- | --- | --- |
| World-fit | Could belong to any tech site; costume | Unmistakably derived from this brand/audience world |
| Meaningful mechanism | Renamed default; adds ceremony | Changes how the job is done; reduces effort or creates real value |
| Learnability & affordance | Must be discovered by trial | First-timer sees what to do and how far they are |
| Craft of states | Happy path only; janky states | Full state set (idle/focus/active/error/empty/loading/success) with authored microcopy |
| A11y parity | Fallback is a fig leaf or hidden fields | One coherent semantic model; SR, keyboard, mobile, reduced motion, no-JS |
| Performance | Blocks input; heavy per-frame re-render | Smooth, input never blocked, respects reduced motion/low power |

## 6. What genuinely content-derived interactions look like

Brief sketches, not templates — the point is the *derivation*, never the specific widget.

- **Commission sheet (service intake):** the brief is laid out like the studio's printed
  commission form — client fills fields in the document itself; the running summary is a real
  receipt/quote sheet they can download. Content (a quote document) justifies the metaphor.
- **Archive index (portfolio/case studies):** cases sit as an editorial index of covers and
  years; selecting one opens it as a physical folder or specimen sheet with tabs, not a hover
  card grid. The artifact is the brand's own archives.
- **Time river (booking/reservation):** the day stretches as a horizontal river of real slots;
  dragging a party marker snaps to available windows and shows the actual schedule. Real
  availability data drives the mechanism.
- **Ingredient / build board (configurator with real variables):** choosing materials or
  components visibly assembles the product and updates price/specs. Only when the product truly
  has combinable parts.
- **Tasting flight / lookbook rail (menu or product line with few items):** items are presented
  as a curated sequence the visitor moves through; no calculator, no filters — just a strong
  paced browse with an order/reserve action.

Every one of these fails if its underlying data isn't real or its semantic fallback isn't solid.
Derivation first; novelty second; costume never.
