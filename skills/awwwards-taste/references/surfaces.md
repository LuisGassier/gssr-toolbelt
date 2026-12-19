# Surfaces: landing, experience, app, flow, component

The `surface` brief field decides the spine. The roles stay the same; what changes is what role 5
produces, what the jury sees, and what "bold" means.

| Surface | Role 5 produces | Comps show | Jury rounds | Captures at ship |
| --- | --- | --- | --- | --- |
| `landing` | signature moment + scroll story (`boldness-and-scrollytelling`) | first viewport | hero + journey (unless `sober`/`--static`) | no-JS, reduced-motion strip |
| `experience` (portfolio, showcase, campaign) | the whole journey as one cast re-forming | first viewport + two later states | hero + journey | no-JS, reduced-motion strip |
| `app` (product UI, dashboard, tool) | **state map**: idle, hover, focus, select, open, error, empty, loading, success | the working screen with data + two states | hero + **states** | reduced-motion (no-JS is blank by design) |
| `flow` (form, checkout, onboarding, booking) | step map + recovery paths (`awwwards-ux`) | first step + the hardest step | hero + states | reduced-motion |
| `component` (a piece inside a system) | its states and pointer behaviour | the component in context, not on white | hero | no-JS, reduced-motion |

A `component` request that is only one thing goes straight to `awwwards-components`; use this skill
when the component must be designed together with the system around it.

## Audacity in apps, dashboards and flows

Award-level boldness in a tool does **not** come from scroll effects. It comes from five things,
in this order of leverage:

1. **The interface metaphor changes what the controls are.** Not a skin on cards and a sidebar: a
   mixing desk, a ledger, a chart table, a cockpit, a workshop bench, a map. The test: remove the
   style and the layout, controls and data display must still be different from the category
   default (idea-survival test, `craft-floor`).
2. **The data is the hero object.** The chart, queue, timeline or inventory is built as a
   physical or spatial thing with material and light, not a rounded rectangle with a sparkline.
3. **States are the story.** Empty, loading, overflow, error, success, offline and the first-run
   moment are designed with the same care as the main screen. Most award-level tools are won here.
4. **Chrome belongs to the world.** Navigation, command palette, panels, toasts, dialogs, tabs,
   focus ring and selection colour are objects of the same world (`design-md-and-teardown` chrome table).
5. **Material and density.** Real materials (CSS layers, SVG filters, canvas, shader, procedural
   3D) at the density the task needs. Dense and beautiful beats airy and empty.

Usability does not move: contrast, keyboard path and visible focus, target sizes, reduced motion,
data you can scan in seconds. There is one focal motion at a time, and refreshing data never
blocks input. `sober` in a tool means *rigorous*, not *plain*: it can still own a world.

## Comps for apps, made in code

A comp is a **working screen**, never a poster of the idea.

- One static HTML file at 1440×900, real (synthetic and labelled) data, the real nav, one dense
  area and the primary object. Two more frames for the states that carry the idea (e.g. empty and
  error), same tokens. Capture with `node <awwwards-3d>/scripts/shoot.mjs --dir comps --page a.html
  --out .awwwards/comps/a.png`.
- Build them from tokens and a few real components, not from a template page: if it could be a
  stock dashboard with the logo removed, it is the category default.
- Three comps are three different **interface structures and metaphors**, not three palettes.

### Looking for reference behaviour (React Bits, 21st.dev, shadcn registries)

Use registries to *see how a pattern really behaves*, not to assemble the product:

- Browse or fetch the candidate (`npx shadcn@latest add <url>` into a scratch folder, or the item's
  JSON at its `/r/<name>.json` URL; the 21st.dev MCP when the user has signed in). Read the code for
  its states, keyboard handling and motion timings.
- Reproduce the *mechanism* in the project's tokens and world. A registry component that ships
  unchanged is a stock component inside a committed world: a lapse. If one is installed on purpose
  (a proven primitive), record its source and licence in design.md.
- Full commands and caveats: `awwwards-components` `references/08-registry-guide.md`.

## The state strip (the journey of an app)

An app has no scroll story; its journey is the sequence of states a person passes through. Record
it, look at it, and put it in front of the jury:

```bash
cat > .awwwards/states.json <<'J'
[{"shot":true},{"hover":".row:nth-child(2)"},{"click":".row:nth-child(2)"},{"key":"Escape"},
 {"click_text":"Nuevo"},{"type":"input[name=q]","text":"…"},{"wait":600},{"shot":true}]
J
node <awwwards-3d>/scripts/shoot.mjs --url http://localhost:5173 --steps .awwwards/states.json \
  --out .awwwards/captures/states --sheet .awwwards/captures/states.png
```

Include at least: idle, hover, focus, selection, one open overlay, a filled state, an error, empty
and loading, and the 390px layout. Two consecutive frames that look the same are a missing state.
For references, capture public products' marketing demos or sandboxes the same way (`--sheet`
writes the origin the gate needs). Round name: `states`.

## Flows and forms

Hand the interaction model to `awwwards-ux` (reinvention framework, forms, selectors, commerce).
This skill keeps the world, the system and the gates; the flow must still be completable without a
pointer and with a screen reader, and the plain path stays reachable at high-stakes steps.

## Reusing an existing system

With a design.md the user chose to **reuse**, a new app screen or flow inherits it: derive three
structures (information layout, state model, navigation) and let the user choose among those. Do
not roll a new world, and do not add a decorative layer the system does not own.
