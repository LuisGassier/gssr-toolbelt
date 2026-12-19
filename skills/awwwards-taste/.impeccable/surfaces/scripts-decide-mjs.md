---
version: 1
slug: "scripts-decide-mjs"
primary_target: "scripts/decide.mjs"
related_targets: []
---

## Scope and mode

Surface: the decision page served by `scripts/decide.mjs` for `direction` and `comp`. Mode: Operate.
Visitor: a person commissioning a site with an agent and making a visual decision in Spanish or English, locally on 127.0.0.1.
Task: compare directions or approve a comp, or give the agent new instructions. One standalone Node script, offline operation, existing payload contract and response behaviors.

## Direction contract

THESIS: Compare proposals in a contemporary design gallery. Wide aligned studies in a single horizontal row let their compositions, palettes and type give the interface character.

OWN-WORLD: Mineral-white ground, clean pale surfaces, precise cool-gray rules, charcoal text, indigo focus and choice states. Avenir Next headings and compact Helvetica Neue controls. An optional slate dark theme with pale indigo interactions.

STORY: The visitor can scan the proposals directly, scroll sideways to reveal the remaining options, zoom a preview, then choose confidently or give their own direction.

FIRST VIEWPORT: Thin header with progress and light/dark selector. Large editorial title and concise lead. Gallery toolbar with position range and arrows. Two large proposal sheets on desktop, with the next visible at the edge whenever present. On mobile, one broad sheet and a glimpse of its neighbor. A fixed confirmation bar provides selection status and actions.

SIGNATURE MOVE: The selected sheet receives a crisp indigo outline and a filled check control. The footer echoes its palette and name while awaiting confirmation.

HONEST RISK: The page runs without remote fonts or images beyond those supplied in the project. Typeface specimens use local approximations and are labeled. Previews of directions remain explicitly identified as sketches pending finished comps.
