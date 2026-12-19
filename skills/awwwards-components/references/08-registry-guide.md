# Registry Guide — shadcn CLI, React Bits, 21st.dev & Adjacent Ecosystems

## Contents

- 1. The distribution layer: shadcn CLI & registry items
- 2. React Bits (reactbits.dev)
- 3. 21st.dev
- 4. Adjacent ecosystems — install cheat sheet
- 5. Decision matrix — build vs. install vs. compose
- 6. Adaptation workflow — from registry item to brand-owned component
- 7. Attribution examples (short, honest)

Verified against live sources on **2026-12-17**. Default remains: **generate an original
component** that fits the direction. Use this guide only when installing or adapting an
existing registry item is genuinely the better call (proven a11y, budget, team familiarity, a
specific primitive you should not rebuild), and always adapt it to the project's tokens.

---

## 1. The distribution layer: shadcn CLI & registry items

```bash
npx shadcn@latest init          # writes components.json, cn helper, CSS tokens (Tailwind v4)
npx shadcn@latest add <name|url>  # resolves item, copies files into the repo, installs deps
```

- **Namespaces** resolve built-in or configured registries: `@magicui/<name>`,
  `@aceternity/<name>`, `@cult-ui/<name>`, `@kokonutui/<name>`, `@react-bits/<Name>-<LANG>-<STYLE>`,
  `@reui/<name>`, `@diceui/<name>`, `@8bitcn/<name>`, `@reactbits-starter/<slug>-<tw|css>`
  (React Bits Pro, licence-gated). Custom registries go in `components.json`:
  ```json
  { "registries": { "@cult-ui": "https://www.cult-ui.com/r/{name}.json" } }
  ```
  URL form always works without config: `npx shadcn@latest add https://<host>/r/<name>.json`.
- **Registry item JSON** (`https://ui.shadcn.com/schema/registry-item.json`) — the common contract:

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry-item.json",
  "name": "aurora-mesh",
  "title": "Aurora Mesh",
  "description": "One-line purpose.",
  "type": "registry:component",
  "dependencies": ["motion@^12.23.12"],
  "registryDependencies": ["button"],
  "files": [
    { "path": "aurora-mesh/AuroraMesh.tsx", "type": "registry:component", "content": "'use client'; ..." }
  ],
  "cssVars": { "theme": { "--accent": "oklch(0.62 0.21 32)" }, "light": {}, "dark": {} },
  "css": "@keyframes ...",
  "meta": {}
}
```

  - `files[]` entries carry `path` (destination-relative), `type` and either inline `content`
    or a fetchable source; optional `target` overrides destination. Types seen in the wild:
    `registry:component`, `registry:ui`, `registry:file` (extra CSS/shaders), `registry:hook`,
    `registry:lib`, `registry:block`, `registry:page`, `registry:icon`.
  - Optional keys: `cssVars` (`theme`/`light`/`dark` custom properties merged into the app's
    theme), `css` (raw CSS such as keyframes), `envVars`, `meta`. Many visual-effect libraries
    ship **none** of these and put everything in the component file.
  - `dependencies` are npm packages (`name@range` or `name`); `registryDependencies` pull
    other registry items first. Keep both explicit when authoring an item.
- Other channels: **jsrepo** (`npx jsrepo@latest add https://host/r/<Name>.json`) and MCP
  servers that wrap the same registry/API for agents.

---

## 2. React Bits (reactbits.dev)

| Fact | Verified value |
|---|---|
| Free catalog | **237 components**: Text Animations 33 · Animations 39 · Components 48 · Micro 50 · Backgrounds 67 |
| Variants | **4 per component**, kept in sync: `JS-CSS`, `JS-TW`, `TS-CSS`, `TS-TW` (948 registry files + `registry.json`) |
| Identifiers | PascalCase CLI id (`SplitText`, `ASCIIText`, `ClickSpark`) vs kebab-case URL (`/text-animations/split-text`) |
| Stack | React 19, Tailwind v4 (TW variants), Vite; zero internal registry dependencies; median 615 LOC |
| Licence | **MIT + Commons Clause License Condition v1.0**, © 2026 David Haz — free in commercial apps, **no selling/sublicensing/redistributing components alone, bundled, or ported**; keep notice |
| Pro | Separate licence-gated registry (pro.reactbits.dev): 260 components, 400 blocks / 31 categories, 400 App UI / 47 categories, 20 templates, 35 Agent Kit items; never suggest Pro commands without a licence |
| Discovery | `https://reactbits.dev/llms.txt`, `https://reactbits.dev/pro-manifest.json`, per-component pages, MCP docs at `/get-started/mcp` |
| Contributions | New community components are **not currently accepted**; PRs = fixes/enhancements across all 4 variants |

**Install commands**

```bash
npx shadcn@latest add @react-bits/SplitText-TS-TW
npx shadcn@latest add https://reactbits.dev/r/SplitText-TS-TW
npx jsrepo@latest add https://reactbits.dev/r/SplitText-TS-TW
# pnpm/yarn/bun: replace `npx` with `pnpm dlx` / `yarn` / `bun x --bun`
```

- `<LANG>` = `JS|TS`, `<STYLE>` = `CSS|TW`. URL endpoint returns a shadcn `registry-item` JSON:
  keys `name`, `title`, `description`, `type` (`registry:component`), `files[]` with **inline
  content**, `dependencies` (pinned, e.g. `gsap@^3.13.0`, `motion@^12.23.12`, `three@^0.180.0`),
  `registryDependencies: []`; **no `cssVars`/`tailwind` keys**. CSS variants may add a second
  `registry:file` `.css`; TW variants are a single `.tsx`.
- Pro (only after purchase): `npx react-bits-pro init` configures the licence-keyed registry/MCP,
  then `npx shadcn@latest add @reactbits-starter/<slug>-tw` (or `-css`). The free `/r/` endpoint
  never serves Pro items.
- **Adaptation notes:** remove demo-only icons (`@hugeicons/*` appears in ~37 components for
  preview controls), install only runtime deps, rename tokens to project CSS vars, add `cn`
  only if the project already has it (React Bits uses none), keep the licence header, and
  check that the chosen `intro`/`paused`/`dpr`/`lightMode` props match the brief.

---

## 3. 21st.dev

| Fact | Verified value |
|---|---|
| Positioning | "The inspiration layer for AI agents" — Find (registry) + Generate (21st AI), across web, MCP and CLI; formerly Magic MCP / Magic Chat (`@21st-dev/magic` aliases to current server) |
| Scale (site) | 12K components, 542 templates, 1.1K themes, 138 apps, 748 shaders; sitemap ~18,128 URLs |
| Model | Community authors (548 in our sample); editorial `review_status: featured`; many re-hosted libraries (`source_registry_host`, `library_brand`: Aceternity UI, ShadcnSpace, Kokonut UI, HextaUI, Ruixen UI, ReUI, Origin UI…) |
| Free tier | 2 code retrievals / copies / installs **per day** total across web, MCP and CLI; unlimited search; paid plans remove the limit |
| Plans (2026-12) | Builder **$6/mo** billed yearly (list $8) · Builder + AI **$15/mo** yearly (list $20, 500 AI credits) · Team **$7.50/seat/mo** yearly (2–50 seats) |
| Licences (n=3,403 sample) | **65% MIT** (2,215) · **33% blank/no licence** (1,129 → all rights reserved by default) · ~1% other permissive (34) · ~0.7% custom (25) — always inspect the item's `license`, `license_url`, `copyright_notice` |

**Install, prompt and agent flows**

```bash
# shadcn install (API key from https://21st.dev/mcp; without it /r/ returns 403 auth_required)
npx shadcn@latest add "https://21st.dev/r/kokonutd/team-invitation?api_key=$API_KEY_21ST"

# 21st CLI (npm i -g @21st-dev/cli; v1.19.10)
npm i -g @21st-dev/cli
21st login                                    # browser login, stores token
21st search "pricing table"
21st add shaban/pricing                       # copies source into repo
21st find "pricing table"; 21st create "a pricing table" --variants 3
21st check src/; 21st publish ./PinList.tsx
21st add --api-key $API_KEY_21ST              # CI / scripts (or env API_KEY_21ST)
npx @21st-dev/cli@latest install-skill        # installs the 21st agent skill
npx @21st-dev/cli@latest init --client <cursor|claude|codex|vscode|devin> [--write]  # MCP config
```

- **MCP:** `https://21st.dev/api/mcp` (Streamable HTTP; read-only `/api/mcp/readonly`); auth =
  OAuth 2.1 dynamic client registration **or** API key (`x-api-key` / `Bearer`). Tools: `find`,
  `show`, `create`, `check`, `more`. Legacy tool names still answer.
- **REST** (`https://21st.dev/openapi.json`, OpenAPI 3.0.3, Bearer key): `GET /components/search`,
  `GET /components/install/{username}/{slug}` → "shadcn registry-item-shaped payload":
  ```json
  { "install_ref": "author/slug", "name": "slug", "slug": "slug", "description": "…",
    "registry": "ui", "visibility": "public", "author": "author", "runtime": "react",
    "files": [{ "path": "…", "type": "registry:component", "content": "…" }],
    "dependencies": ["next", "lucide-react"], "registry_dependencies": [],
    "index_css_url": null, "preview": { "bundle_html_url": "…", "preview_image_url": "…" } }
  ```
  Database extras: `compiled_css` (129 sampled items), `tailwind_config_extension` (3),
  `global_css_extension` (3), `primitive_lib` (`none|base-ui|radix|react-aria|headless-ui`),
  `variant_of_component_id`, `shader_recipe_id`/`ascii_recipe_id`/`gradient_recipe_id`,
  `refined_by_21st`, `source_url` (`21st.dev/<author>/<slug>`), `payment_url`/
  `is_free_for_marketplace` (rare, 3 items).
- **Agent-friendly pages:** append `.md` to component/category/author/library/pricing/mcp URLs
  (`https://21st.dev/@kokonutd/components/team-invitation.md`) or send `Accept: text/markdown`;
  discovery via `/llms.txt`, `/.well-known/api-catalog`, `/.well-known/ard.json`,
  `/.well-known/skills/index.json`, `/openapi.json`.
- **Prompt-first path:** every detail page has **Copy prompt** and publicly shows the demo usage
  file; the component's own source is retrieved via account/CLI/MCP. Install path copies source
  to `@/components/ui/<slug>` and installs listed dependencies.
- **Ethics/robots:** 21st's `robots.txt` sets `Content-Signal: ai-train=no, search=yes, ai-input=yes`
  and disallows `/api/`, `/r/` for generic bots (AI-agent bots are allowed registry access).
  **Do not bulk-mirror or train on the catalog**; use public pages/`.md` twins/llms.txt for
  research and the official CLI/MCP for installs. Empty/`no-license` items are **not** MIT.

---

## 4. Adjacent ecosystems — install cheat sheet

| Library | Free scale (scraped 2026-12-17) | Install | Licence / paid tier | Distinctive strengths |
|---|---|---|---|---|
| **shadcn/ui** | Base primitives + registry spec | `npx shadcn@latest add <name>` | MIT | The distribution layer & token system every library targets |
| **Magic UI** | 79 docs components | `npx shadcn@latest add @magicui/<name>` | MIT + paid Pro (50+ blocks/templates) | Marquees, beams, bento, dotted map, number ticker, dock, shine border |
| **Aceternity UI** | 134 docs entries (118+ free comps) | `npx shadcn@latest add @aceternity/<name>` | Free comps + paid All-Access (blocks/templates/pages) | 3D cards, background beams, container scroll, hero highlight, flip words |
| **Motion Primitives** | 33 docs pages | Copy-paste / per-docs install | MIT open source | Motion primitives: text effect/loop/morph/roll/scramble/shimmer, morphing dialog/popover, progressive blur, tilt, magnetic |
| **Cult UI** | 134 components | `npx shadcn@latest add @cult-ui/{name}` (built-in namespace; `/r/{name}.json`, index `/r/registry.json`) | MIT comps + paid AI SDK Agents blocks | Device mockups, AI blob warp, kanban, globe, fluted glass, illustrations |
| **Kokonut UI** | 152 entries (AI 44, Cards 20, Buttons 18, Inputs 19…) | `npx shadcn@latest add @kokonutui/<name>` | Free open source + Pro | AI composer/chat/voice/reasoning/tool cards, polished app UI |
| **HextaUI** | 65 comps + 9 hooks + 5 utils | `npx shadcn@latest add https://hextaui.com/r/<name>.json` (`…/r/all.json` all) | MIT + Pro $49 Solo / $249 Team (55 blocks) | AI chat UI blocks on Base UI: streaming, tool approvals, thinking, voice |
| **ReUI** | 1,265 free examples / 87 categories + paid blocks | `npx shadcn@latest add @reui/<name>` | Open comps + paid blocks | First-class shadcn registry; Base UI + Radix parity; hosted MCP |
| **Dice UI** | 71 llms entries | `npx shadcn@latest add @diceui/<name>` | MIT/open | Components shadcn lacks: combobox, data grid, kanban, file upload; Base UI + Radix, RTL-aware |
| **Animate UI** | Primitives for Radix/Base UI/React Aria | shadcn CLI (docs installation) | Open source | Animated drop-in headless primitives with exact primitive APIs |
| **Intent UI** | 109 docs entries | shadcn CLI / registry | Open source | React Aria kit with starters, dark mode, MCP |
| **8bitcn/ui** | 15 llms entries | `pnpm dlx shadcn@latest add @8bitcn/<name>` | Open source | Retro 8-bit pixel shadcn registry, blocks, game UI |
| **Componentry** | 60 llms entries | Per-component install / MCP | Open source | Curated text/scroll/background collections |
| **Origin UI / coss ui** | 315 llms entries | Copy-paste / registry | MIT | Large Tailwind UI building-block library (primitives/forms) |
| **Kibo UI** | Registry (no llms.txt) | shadcn CLI registry | MIT | Kanban, editor, dropzone, tree |

Use the **namespaces** first (built-in, no config); fall back to URL form; verify the item's
licence on its page before shipping. Free component + paid block libraries usually license the
free parts under MIT and the paid blocks under a separate commercial licence per seat/team.

---

## 5. Decision matrix — build vs. install vs. compose

| Situation | Choose | Why |
|---|---|---|
| Signature moment of the page (hero text effect, nav interaction, card surface, shader hero, pricing block) | **Build** with `01`–`06` | Must fit tokens, copy and a11y; registry defaults are recognizable and create a visual collage |
| Direction is generic visually / brand needs one ownable behaviour | **Build** | The "one idea" cannot come from a catalog item |
| Standard accessible primitive (dialog, combobox, select, date picker, toast, command menu, table) | **Install** (shadcn/Base UI/Radix/ReUI/Dice) or use what's already in the repo | Hard-to-get-right keyboard/ARIA/focus behavior; adapting is faster and safer than re-inventing |
| Screenshot-ready marketing section on a tight deadline, client approved a known look | **Install + adapt** (Aceternity/Magic/Kokutn/HextaUI) | Budget; still run the adaptation workflow below |
| Large app with existing design system | **Compose** primitives from the repo + install only the missing headless piece | Consistency beats novelty; avoid second design language |
| AI chat/agent surface | **Install** composer/tool-call primitives (Kokonut/HextaUI) or **build** thin UI on a headless base | State complexity is high; inspect licence and data-flow fit |
| Performance-sensitive hero on low-end mobile | **Build light** (CSS/Canvas, no WebGL) or install CSS-based effect | Registry shader items often ship heavy defaults |
| Anything you will redistribute (template, theme, component pack) | **Build original**; never resell registry items (React Bits explicitly forbids) | Licensing |

**Quick rule:** *install the hard accessibility plumbing, build the signature experience.*

---

## 6. Adaptation workflow — from registry item to brand-owned component

1. **Record provenance & licence before touching code.** Copy the item URL, author, licence id
   and `copyright_notice` into a `THIRD_PARTY_NOTICES.md` / file header. Blank licence = do not
   ship; ask the author. React Bits free = keep notice, no redistribution. 21st paid items =
   check `payment_url`.
2. **Install in a scratch branch** via the official CLI (`shadcn add …`). Inspect the diff:
   files added, npm deps, registry deps, CSS vars/keyframes, target paths.
3. **Tokenise.** Replace hardcoded colours/fonts/radii/shadows/easings with project CSS vars or
   Tailwind theme tokens; remove demo-authored palettes (`bg-purple-500`, `#0f172a`, etc.).
   Map accent/hover/focus/disabled to existing tokens; ensure dark/light both work.
4. **Prune the API and code.** Remove demo-only deps (icon packs like `@hugeicons/*`, demo
   chart data, `canvas-confetti` bundled for a demo), unused variants, dead props, demo copy,
   decoration not in the brief. Collapse overly generic props into the 3–6 the brief needs.
   Keep the original component identity: one behaviour still reads clearly.
5. **Normalise dependencies.** Project uses `motion/react` vs `framer-motion`? GSAP + plugin
   registration + cleanup? If item imports a library not in the project (e.g., `three` for a
   hover card), replace with lighter CSS/Motion or reject the item.
6. **A11y audit (non-negotiable).** Semantic element/roles, keyboard path (Tab/Shift+Tab,
   arrow keys, Home/End, Esc, Enter/Space), focus-visible ring, focus trap/restore for
   overlays, `aria-expanded/selected/current/pressed`, labels on icon-only buttons, live
   regions for async feedback, contrast AA on real backgrounds, reduced-motion branch renders
   final content (not a slower animation), touch targets ≥ 44px, works at 390px, no horizontal
   overflow, content readable without JS/with reduced motion.
7. **SSR & hydration.** `'use client'` at the interactive leaf only; no `window`/`document` at
   module scope; deterministic random seeds; `useId` for ARIA; dynamic import for WebGL
   (`ssr: false`) with fallback/poster and error boundary.
8. **Performance pass.** Remove unused deps, pause loops offscreen/hidden, DPR clamp, cleanup
   observers/rAF/listeners/GSAP contexts; measure bundle delta and verify no CLS from the item.
9. **Restyle to the direction.** Keep the mechanism, change the surface (radius, shadow vs
   hairline, colour, type role, motion tone). Re-check it does not clash with neighbouring
   components; remove if two competing signatures meet.
10. **Re-document & test.** New props table, usage with realistic content, a11y/motion/perf
    notes, states shown (empty/loading/error/disabled/success where relevant), keyboard and
    reduced-motion checks. Keep attribution header.

---

## 7. Attribution examples (short, honest)

```tsx
// Adapted from "Aurora Background" by <Author> (https://21st.dev/@author/components/aurora-background),
// licensed MIT. Modified: re-tokenised colours, removed demo controls, added reduced-motion still.
```

```tsx
// Based on "Split Text" from React Bits by David Haz (https://reactbits.dev/text-animations/split-text),
// MIT + Commons Clause License Condition v1.0 (see LICENSE). Reworked for this project's tokens;
// no redistribution as a component pack.
```

```md
<!-- THIRD_PARTY_NOTICES.md -->
- Magic UI "Marquee" — MIT — https://magicui.design/docs/components/marquee — modified for brand tokens.
- React Bits "Orb" — MIT + Commons Clause v1.0 — https://reactbits.dev/backgrounds/orb — used in-app; source adapted.
- 21st.dev item "Pricing" by @shaban — MIT (license_url as of 2026-12-17) — https://21st.dev/@shaban/components/pricing — adapted.
```

No attribution is required for patterns you re-implemented from scratch after studying them —
but do not copy code, names, assets or distinctive visual identities and call them original.
