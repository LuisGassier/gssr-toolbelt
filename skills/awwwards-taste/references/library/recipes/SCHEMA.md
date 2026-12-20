# Recipe schema v2.1

Derived from 22 prompts and checked blind on 6 more (the fit test is in `docs/recipe-pilot/fit-test.md`). Validated by `scripts/recipes.py check` against `schema.json`. Same keys as v1 where unchanged. Changes are marked **new** or **moved**; v2.1 additions are marked **2.1**.

```yaml   # shown as YAML for readability; the files are JSON, and schema-v2.json holds the allowed values
id: ""
source: { prompt: "", card: "" }
tier: static | interactive | composed     # new. static: no state variable. composed: >1 act, or secondary state
premise: "one sentence, no style words"

genes:                                     # page-level dice faces
  subject: ""
  stage_colour: { mode: flat-dark | flat-light | saturated | paper | per-item-theme | video-plate, value: "", origin: measured | chosen }
  finale: none | handoff-to-still | detail-sheet | add-to-cart | closing-cta

acts:                                      # new: >= 1. A one-carrier page has exactly one act.
  - id: ""
    family: timeline | set | field | static          # moved; static and field are new
    carrier: decoded-film | video-seek | stacked-cutouts | layered-cutouts | sprite-arc-3d |
             pinned-model | shader-composite | dom-panels | plates-with-entrance-clips | looping-video
    render: dom | canvas2d | webgl                       # 2.1: where the carrier is drawn (Frostgate dom, Viva webgl)
    placement: fullscreen-fixed | panel | inline         # 2.1: Kumo fixed canvas, Rime inside a card
    driver: [scroll | wheel-step | drag-spring | mouse-scrub | walk | pointer-paint | autoplay | hover | none]
    state:                                           # changed: primary + secondaries
      primary:   { variable: "", kind: continuous | discrete | continuous-snapping | field, extent: "", inputs: [], smoothing: "" }   # 2.1: null for static acts
      secondary: [ { variable: "", kind: "", driver: "", effect: "" } ]
    time_map:                                        # timeline family. kind is new
      kind: segments | keyframes | anchors
      segments:  [ { s: [a, b], film: "", ease: "", why: "" } ]
      keyframes: { keys: [0, .42, 1], curve: monotone-cubic-hermite, layers: [ { id: "", y: [A, B, C], extra: "" } ] }
      anchors:   { source: screen-fraction | film-fraction | dom-rect, target: object | camera, poses: [ { at: "section|id", x: 0, y: 0, h: 0, roll: 0, pitch: 0 } ], window: "lerp over u in [.04,.72], ease-in-out-cubic" }
    items:       { count: 0, fields: [], transition: {} }           # set family
    field:       { source: "pointer history", decay: "", effect: "" }   # field family (n=1: unproven)
    ui_beats:    { anchor: screen | film | dom, items: [] }

media:
  - id: ""
    kind: clip | clip-on-entry | still | cutout | sprite-sheet | model       # model: glb | code-built (2.1)
    format: ""
    measure: []                    # numbers probe_media can compute
    variants: [ { when: "viewport <= 820 or portrait", use: "" } ]   # new
    brief_inferred: ""

frame: { design: [w, h] | null, unit: "", phones: { max_width: 0, unit: "", layout: separate | same-with-variables } }
tokens: {}
type: []
chrome: []
intro: {}
ambient: []
signature: [ { module: "", params: "" } ]
motion_rules: []
reduced_motion: ""
acceptance: present | absent
numbers: { measurable: [], chosen_on_feature: [], design: [] }
lessons: []
quirks: []
qa_hook: ""                    # 2.1: e.g. ?rec=1 + window.__recTime, ?still; empty if the prompt has none
```

**Tier rule of thumb** (words in the source prompt, a proxy only): ≤ 1.7 k static or single trick; 2–4 k one mechanism; ≥ 4 k composed.

**What each tier is good for.** `static` prompts teach polish recipes (entrance stagger tables, liquid-glass classes, clip-path cut buttons,
hover dropdown nav, design-unit sizing): they feed `awwwards-components` and the craft floor, not the dice. `interactive` and
`composed` prompts feed carrier × driver combinations.

**Not covered yet:** the migration of the three v1 recipes to v2, a validator, and the compiler from recipe to the 12-part build spec.
