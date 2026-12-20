# Surfaces: landing, experience, app, flow, component, read

The `surface` brief field decides the spine. The roles stay the same; what changes is what role 5
produces, what the jury sees, and what "bold" means.

| Surface | Role 5 produces | Comps show | Jury rounds | Captures at ship |
| --- | --- | --- | --- | --- |
| `landing` | signature moment + scroll story (`boldness-and-scrollytelling`) | first viewport | hero + journey (unless `sober`/`--static`) | no-JS, reduced-motion strip |
| `experience` (portfolio, showcase, campaign) | the whole journey as one cast re-forming | first viewport + two later states | hero + journey | no-JS, reduced-motion strip |
| `app` (product UI, dashboard, tool) | **state map**: idle, hover, focus, select, open, error, empty, loading, success | the working screen with data + two states | hero + **states** | reduced-motion (no-JS is blank by design) |
| `flow` (form, checkout, onboarding, booking) | step map + recovery paths (`awwwards-ux`) | first step + the hardest step | hero + states | reduced-motion |
| `component` (a piece inside a system) | its states and pointer behaviour | the component in context, not on white | hero | no-JS, reduced-motion |
| `read` (essays, docs, guides, changelogs) | reading structure: measure, hierarchy, TOC/archive, progress and reading states | the archive/index and a real article view | hero + journey (unless `sober`/`--static`) | no-JS, reduced-motion |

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
- Full commands and caveats: `awwwards-components` `references/registry-guide.md`.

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

## Reading surfaces (`read`: essays, docs, guides, changelogs)

A `read` surface is judged by how well a person can read, find and finish a text, not by a
first-viewport trick. The archive, the article and the way between them are the product.

Criteria:

- **Measure and rhythm:** body text 45–75ch, comfortable line-height, clear typographic
  hierarchy (title → standfirst → headings → body → captions/code) and a consistent vertical
  rhythm. Typography carries the world; it is not a neutral wrapper around a hero.
- **Finding the text:** TOC, archive/index, series or tag navigation, and search when the
  archive is large; prev/next and related links that follow the real structure. Docs and
  changelogs get a stable sidebar, version switcher or date index instead of a marketing menu.
- **Reading states:** progress (how far in, read/unread), the current section marked in the
  TOC, deep-linkable anchors, copy-link and back-to-top. Reading time only if computed from
  the real text; no fake counters or progress.
- **Code, media and references:** readable code blocks (horizontal overflow, language label,
  copy button), figures with captions and credit, footnotes and links with visible focus and a
  return path, alt text on editorial images.
- **Contrast, zoom, motion, no-JS:** AA contrast on the real paper/surface, 200% zoom and
  reflow without horizontal scroll, keyboard-navigable TOC and menus, reduced-motion and a
  complete reading path with JavaScript disabled.
- **Refused on `read`:** a forced landing hero, a CTA that interrupts the article, a
  scroll-jacket or reveal-on-scroll that hides text, auto-advancing carousels, and fake proof
  (invented metrics, quotes or logos). A `read` surface can still own a world and a signature
  moment — in its type, index, diagrams or chapter transitions — but it serves reading.

**Comps and jury for `read`:** a comp shows a real article view (plus the archive/TOC when the
site is an archive) at 1440×900 with real copy, never a poster. The jury judges typography,
hierarchy, measure, reading flow, navigation and reading states; a generic landing hero, a
scroll gimmick or a grid of cards is a tell. Boldness lives in editorial voice, type, diagrams
and navigation structure, not in covering the text.

## Reusing an existing system

With a design.md the user chose to **reuse**, a new app screen or flow inherits it: derive three
structures (information layout, state model, navigation) and let the user choose among those. Do
not roll a new world, and do not add a decorative layer the system does not own.
