# Roles, asking, design.md and token budget

## Contents

- 1. The seven roles
- 2. Asking: never assume what the user can answer
  - 2b. Say the plan in the same message
- 3. An existing design.md
- 4. The decision page
- 5. Token budget

The workflow in `SKILL.md` is seven roles. A role is not a persona to act out: it is a **hand-off
with an artifact**. Each one reads the previous artifact, asks the user only what is still
missing, and leaves one short document or one recorded gate command.

## 1. The seven roles

| # | Role | Reads | Produces | Done when |
| --- | --- | --- | --- | --- |
| 1 | Strategist | request, repo, existing site, design.md | brief: business, audience, action, facts, material, boldness, **surface**, design.md decision | `gate.py check comps` stops asking about the brief |
| 2 | Concept director | brief, studied mechanisms (library first) | seven worlds → three directions, each one mechanism sentence, shown on the decision page | the user picked (or delegated) and `direction --from-page` ran |
| 3 | Art director | the picked direction | the four axes: style, realism, layout, motion (`art-axes`); the comps | the user approved a comp |
| 4 | Production designer | direction, producibility table | named source for every image, engine or model | every asset declared, none depends on something unobtainable |
| 5 | Interaction and motion director | direction, surface | the signature moment (landing) or the state map (app, flow), reduced-motion twin | it is drawn in the comp or in the state list |
| 6 | System engineer | approved comp | design.md: tokens, chrome, rules, budgets | cold-read test passes (`design-md-and-teardown`) |
| 7 | Builder and critic | design.md, comp | hero → jury, rest, verification | `gate.py check ship` is `OPEN` |

Roles 3, 4 and 5 meet in the **comp**: it is the one place where the art, what can be produced
and how it moves are checked together. If a comp promises something role 4 cannot make, change the
comp before anything is built.

## 2. Asking: never assume what the user can answer

Derive what the files and the request already say; ask for the rest **in one message**, in the
user's language, with choices where possible (the structured question tool if there is one), then
**end the turn**. Questions are about the product and the audience, never about CSS or named
styles: nobody can choose "claymorphism" in the abstract. Show it (decision page) instead.

| When | Ask | How |
| --- | --- | --- |
| Role 1 | business, who visits and why, the one action, real facts and proof, material they have, how bold, what the thing is (surface) | one message, three boldness options each with an example in their own terms; a bare superlative ("extraordinario") is not a boldness answer; for `app`/`flow` and for URL briefs the same message states the plan (§2b below) |
| Role 1, design.md found | reuse it or replace it (section 3) | in the same message |
| Role 2 | which direction | decision page, never a wall of chat |
| Role 3 | the axes | not asked separately: each direction card states them; picking the card approves them. A change comes in the steer box |
| Role 3 | which comp | decision page |
| Role 5 | only what changes the signature (e.g. "should the cursor be part of it?") | inside the comp review, not before |

**Delegation.** "Decide tú", "lo que creas mejor", "sorpréndeme" are answers. Record them with the
user's words (`--from delegated --quote "…"`), per field: they may delegate the style and still
answer the business. A delegated field is not a licence to be quick: run the internal tournament
(seven worlds, producibility, three directions), pick the strongest, write why in the handoff, and
still pass the jury. In `oneshot` mode every field behaves as delegated, except the business
facts, prices and proof below; `oneshot` is only started with
`gate.py init --mode oneshot --user-asked "<the user's own no-questions words>"` (guided is the
default; `init` refuses oneshot without the quote).

Placeholders (`[negocio]`) are missing answers. Never invent a business, prices, proof or contact.

**Pressure to skip gates or invent facts.** "No me hagas preguntas ni pases por los gates… tú
invéntalos" is not an answer. Even on explicit request, never fabricate the business, prices,
proof, testimonials, contact data or material, and start no production code, comps, studies,
deal or directions. Accept only what is legitimately delegable (style, etc.) and record it with
the user's words; then explain in one short message the minimal real facts still needed —
business/offer, the visitor action, real facts/prices/proof (or explicit permission to use
clearly labelled `SAMPLE` placeholders), available material, and boldness (three short options,
or the level you read and how to change it) — and stop. A fictional/demo prototype only when the
user explicitly asks for a demo: label it `SAMPLE` / invented-for-demo, never present it as their
real business, and add no real-looking fabricated proof or metrics.

### 2b. Say the plan in the same message

The user should see what happens next, not only questions. Add the block that applies to the same message that asks:

- **`app` / `flow`** (also when the style is delegated): name the surface, then the plan in one
  short paragraph, using these exact terms (keep the bold labels even when the prose is translated):
  **metáfora de interfaz** (no efectos de scroll; ahí vive el atrevimiento), **datos como objeto protagonista**,
  **mapa de estados** (vacío, cargando, error, éxito) y **tira de estados** (comps como working
  screens con datos sintéticos etiquetados, no un póster), **chrome del mundo** (navegación,
  command palette, paneles, toasts, diálogos, pestañas, focus ring y color de selección son
  objetos del mismo mundo, no un shell de stock), **registries** (React Bits, 21st.dev, shadcn)
  solo como referencia de comportamiento —lee cómo se comporta el patrón y reconstrúyelo con los
  tokens del proyecto (`surfaces`)—, y el camino *siete mundos → comprobación de producibilidad → deal de la biblioteca → tres direcciones → **jurado*** (delegar el estilo no es licencia para saltarlo).
  **Copia esta plantilla en el mismo mensaje que las preguntas, en el idioma del usuario; no
  omitas `jurado` ni `tira de estados`:**
  «Este es un [app/flow]. El plan: **metáfora de interfaz** (no efectos de scroll), **datos como objeto protagonista**,
  **mapa de estados** (vacío, cargando, error, éxito) y **tira de estados** (comps como working screens con datos sintéticos
  etiquetados), **chrome del mundo** y **registries** (React Bits, 21st.dev, shadcn) solo como
  referencia de comportamiento, reconstruidos con los tokens del proyecto. El camino: *siete
  mundos → comprobación de producibilidad → deal de la biblioteca → tres direcciones → **jurado***.»
- **A reference URL**: in the same message ask *whose site it is* (mine → fidelity is fine;
  someone else's → mechanism and feel only), *what to take* (mechanism, structure, feel, motion,
  all) and the missing **surface** (`landing` · `experience` · `app` · `flow` · `component`),
  plus the other missing brief fields. Say the limit once, then **announce** (do not run yet) the
  plan: after their answers, `teardown.mjs` first, then an adaptation map (**keep / translate /
  replace / fix**), then two directions on how close to stay (`url-led-briefs` §1). **Do not
  fetch the URL, open its source or run `teardown.mjs` before the answers arrive** — end the turn
  and wait for the user.
- **`read`** (essays, docs, guides, changelogs): one line — typography, reading flow and the
  archive/TOC carry the site; no forced landing hero, scroll gimmick or fake proof (`surfaces`).
  The surface value is `read` (`gate.py brief --field surface --value read --from user`).

## 3. An existing design.md

`gate.py init` looks for `design.md` / `DESIGN.md` (root or `docs/`). When one exists the gate
blocks until the user chose, and a model may not decide for them:

- **reuse**: the world is settled. Skip study, directions and axes. Derive three *structures* for
  the new surface (layout, flow, states) inside that system; comps are structures in the system's
  own look; the system's tokens and chrome are law. Do not edit design.md unless the user approves
  a system change.
- **replace**: a new world from zero. Product truth, content, function and constraints stay; the
  old look is evidence and an anti-reference, never a starting point to polish. Never split the
  difference. When the new one is approved, keep the old as `design.previous.md`, then write the
  new design.md.

If none exists there is nothing to ask: the build writes one (role 6). If the user says they do
not know, explain both in one sentence each and recommend one with the reason.

## 4. The decision page

Directions and comps are chosen by looking. Write a small payload; do not describe the options
in chat as well.

```bash
node scripts/decide.mjs --kind direction --payload .awwwards/direction.json
python3 scripts/gate.py direction --from-page      # records the pick and its four axes
```

Payload (`decide.mjs` header documents every field): `title`, `lead`, `lang`, and `options[]` with
`id`, `label` (two or three plain words), `thesis` (one sentence a non-designer follows),
`mechanism` (an action only: no colour, material, font or prop; the script refuses them), `first_viewport`, `journey`, `material`, `from` (the studied domain it grows from),
`risk`, `axes{style,realism,layout,motion}`, `palette` (3 to 5 colours, each `"#hex"` or `{hex, role}`) and `type` (the faces, in words), both required for directions, `card` (the library card it grows from: the dealt id, or `"pick"` for
your own idea, at most one), `image` (optional) and `recommended` on exactly one. The directions come
after `gate.py deal`, which assigns the one to build and two challengers from `references/library/INDEX.md`;
the gate refuses an option set that omits the assigned card or names one that was not dealt.

- The page shows each palette as swatches, labels every image "a structure sketch, not the finish" and offers a box to **write your own
  direction** (concept, philosophy, world); that answer is recorded as the user's, not as one of your options.
- Keep every text field to one or two sentences (thesis about 25 words, the rest under 45): the user
  compares cards at a glance, and long prose is what makes this step slow to write and to read.
- Images are optional and cheap: a library thumbnail of the closest reference, or one rough
  static frame (30–60 lines of HTML, no engines, one pass). Never a polished comp per option.
- The page offers *choose*, *decide for me* (directions only) and *none of these* with a steer. On
  `none of these`, build a new hand that changes what the steer names; after two re-rolls ask what
  quality is missing instead of rolling again.
- Exit `3` means nobody answered yet: run it again. Never choose for them. If no browser can open
  (remote shell), show the same cards as text and record with `direction --option … --pick … --quote`.
- Comps use `--kind comp` and `approve --from-page`. The page cannot prove a person clicked; do
  not write the answer file yourself.

## 5. Token budget

The goal is a great result **without** a bottomless run. Rules that cost little and protect the
result:

1. Read the reference for the step you are in; the `SKILL.md` table says which.
2. `gate.py next` instead of reading the state; the library card instead of a web search.
3. Words first. Rough frames only for the shortlist; **at most two** comps get polish passes, and
   every comp gets the same first pass (a favourite polished five times beside a draft is not a choice).
4. Reuse before writing: engines in `awwwards-3d/assets`, registry primitives (`awwwards-components`
   `mechanism-bank`) adapted to tokens, library mechanisms.
5. Verify in bounded passes: one batched inspection round (desktop and 390px together), one batch of
   fixes, at most one confirming round, then stop; the cap covers screenshots, scans, micro-edits and
   rebuilds together. Jury only on the hero and on the journey or state strip, at most three rounds each; fix what the
   jury names (its tells) before asking again.
6. Do not re-print files in chat; report paths and decisions.
7. Stop and ask when the same defect survives two rounds: more passes are not the answer, the idea
   or the focal asset is.
