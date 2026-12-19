# Generation Prompts — Reusable Briefs for Component Work

## Contents

- 1. Text effect prompt
- 2. Interactive element / card prompt
- 3. Background / atmosphere prompt
- 4. Hero / section block prompt
- 5. Navigation / overlay prompt
- 6. WebGL shader component prompt
- 7. Registry adaptation audit prompt
- 8. Stack-agnostic port prompt
- 9. Premium polish pass — critique & upgrade prompt

Compact, copy-ready briefs for the most common requests. They are **shorter cousins** of the
canonical full brief in `assets/templates/component-prompt.md` — use that file when the
component is a flagship/critical deliverable, and these when you need a focused, repeatable
prompt for a specific family or follow-up task. Replace every `[bracketed]` field; "any" is
not a design decision. Pair prompts with the matching taxonomy (`01`–`05`) and recipe (`06`).

---

## 1. Text effect prompt

```text
Build an original [ComponentName] text effect for [brand / page section] using [React 19 + Tailwind v4 + motion/react | CSS-only | GSAP].

BRIEF
- Text: "[exact headline or short phrase]" — [role: hero H1 / section title / eyebrow / stat / quote].
- Signature behaviour: [e.g., words decode from noise left-to-right on first view, settle in 900ms].
- Chosen pattern: [A-ID + name from references/01]; do not stack a second text effect.
- Emotion: [precise / playful / editorial / technical].

CONTRACT
- Props: text (or lines[]), as [h1|h2|h3|p|span], [duration], [trigger: view|mount|hover], className, onComplete?.
- Defaults must look finished; no required config beyond text.
- Tokens: [ink, accent, display font]; no hardcoded brand hex inside logic.

TECHNIQUE & FALLBACKS
- Tier: [CSS / Motion / GSAP / Canvas / WebGL]; explain in one line why it is the lightest tool.
- Trigger once via IntersectionObserver, unobserve after enter; cleanup rAF/observers/timeline.
- Reduced motion: renders the final text immediately, zero transforms/loops.
- No-JS: text fully visible and readable.
- Touch: [hover effect becomes tap/focus or is omitted]; hover must have focus parity if interactive.

ACCESSIBILITY
- Real text stays in the DOM; visual tokens aria-hidden with sr-only/aria-label twin only when necessary.
- Preserve spaces/punctuation; no animated gradient on body copy; contrast passes in every state.

DELIVER
1) Complete typed code file. 2) 3-line rationale + signature detail. 3) Usage with the real copy.
4) Compact props table. 5) A11y / reduced-motion / perf notes. 6) One-line agnostic spec.
```

---

## 2. Interactive element / card prompt

```text
Create an original [ComponentName] [button | card | container] for [product / section], with the signature detail: "[one sentence, e.g., hairline border light tracks the pointer while the card tilts 7° on fine pointers]".

DIRECTION
- Material: [paper grain / night glow / brushed metal / frosted glass / crisp editorial].
- Tokens: --ink [..], --surface [..], --accent [..], --radius-card [..]; type [display / text roles].
- Must feel: [tactile / confident / quiet / playful]; must not look like: [generic gradient card, purple glass, icon-card row].

BEHAVIOUR
- Interaction: [spotlight / tilt / magnetic / drag / expand / copy feedback / press squash / segmented glide].
- Pointer: one listener, rAF-coalesced, writes CSS vars (--mx/--my/--rx/--ry) or transforms; lerp [0.16]; reset on pointerleave + blur; pointer-events:none on light layers.
- States: default, hover, focus-visible, active, disabled, [loading | selected | empty | error].
- Motion tokens: [ease-out cubic-bezier(.22,1,.36,1), 180ms UI, spring stiffness 280 damping 26].
- Keyboard: real button/a; focus ring visible and stable; no movement on keyboard focus; Enter/Space works.

STRUCTURE & API
- Semantic root ([article/button/a/li]); heading + body + action; if whole card links use stretched-link ::after and lift nested actions above it; never nest button in a.
- Props: data props ([items / title / body / media / href]), only real variant/size, className, style, children?; no boolean explosion.
- Touch: [tap reveals active state / spotlight hidden / drag replaced by buttons].
- Reduced motion: [no tilt/magnet/transition; content static and complete].
- Perf: transform/opacity only; no layout-triggering animation; no per-frame React state; cleanup listeners/rAF.

STACK
- [React 19 + TS strict + Tailwind v4 + motion/react only if needed]. Self-contained; no remote images required.

DELIVER
1) Code file. 2) Signature + technique rationale. 3) Usage with realistic content. 4) Props/states table.
5) A11y / motion / perf notes. 6) Agnostic spec (structure, tokens, state machine, motion math, cleanup, acceptance).
```

---

## 3. Background / atmosphere prompt

```text
Design an original [ComponentName] background for [hero / CTA band / section behind [content]], carrying the material idea "[e.g., single slow aurora band on warm black / blueprint grid that lights under the pointer]".

CONTENT & FIT
- Foreground: [headline, subcopy, CTA]; must stay readable at every animation frame.
- Direction tokens: --bg [..], --ink [..], --accent [..], optional --accent-2 [..]; max 2–3 hues.
- Occasion: one structural moment ([hero / transition / success]); must not repeat in every section.
- Avoid clichés: [purple mesh default, particles + aurora + grain stacked, floating cubes with no meaning].

PATTERN & TECHNIQUE
- Pattern: [D-ID + name from references/03]; visual idea in one line: "[...]".
- Tier: [CSS gradient/SVG pattern | Canvas 2D | raw WebGL2/OGL]; if WebGL, justify why CSS/Canvas fails.
- Cost budget: [low | med | high]; mobile variant: [reduced density / CSS-only / static].
- Designer knobs (8–14 max, all optional with tuned defaults): [colors/colorStops, speed, amplitude, scale, glow, opacity, layers, direction, mouseInteraction, paused, dpr, className, children?].

SAFETY
- Static fallback (CSS gradient / poster / first frame) for no-JS, no-WebGL, context lost, reduced motion.
- Layer: absolute inset-0, aria-hidden, pointer-events:none, z-0; content in DOM above z-10 with scrim/mask if contrast is borderline.
- Pause loop when offscreen (IntersectionObserver), tab hidden, or paused prop; DPR ≤ [1.75–2]; ResizeObserver; cleanup rAF/observers/GL resources; dynamic import for WebGL with error boundary.
- Reduced motion: static frame or fallback; no drifting/looping.

DELIVER
1) Code file. 2) Why this technique + cost tier. 3) Usage wrapping real foreground content.
4) Controls table. 5) A11y/contrast, reduced-motion, perf + fallback notes. 6) Agnostic spec or handoff note
   ("shader scene beyond component scope → awwwards-webgl; scroll choreography → awwwards-motion").
```

---

## 4. Hero / section block prompt

```text
Compose an original [section name: hero / feature bento / pricing / testimonials / FAQ / CTA / footer] block for [product / brand / page beat], using the direction [tokens / beat position].

PURPOSE & STORY
- One message: "[what the visitor must understand]"; primary action [CTA label → destination]; secondary [if any].
- Where: [page position / beat]; previous section ends with [..]; next section begins with [..].
- Real content: [headline, subcopy, items/data, proof, media]; voice: [3 attributes].
- Scope: this is a COMPOSITION of primitives; direction/typography → awwwards-taste, interaction model/copy → awwwards-ux, scroll choreography → awwwards-motion, shader/3D → awwwards-webgl.

LAYOUT & TOKENS
- Grid: [12-col / bento spans / split]; max width [..]; spacing rhythm [..]; fluid type scale clamp([..]).
- Material tokens: [field, surface, ink, ink-soft, line, accent, accent-ink, radii].
- One focal visual idea: [e.g., live mini-demo in tile 2 / editorial serif headline over quiet aurora]; everything else stays still.
- Mobile recomposition: [order, collapsed cards/grid, sticky CTA?]; no horizontal overflow at 390px.

COMPONENT CONTRACT
- Typed data props for content ([items], [headline], [actions]) + children/slots where flexible; no site-specific links baked in.
- Reuse/imported primitives: [SlidingTabs, Accordion, SpotlightCard, InfiniteMarquee, SplitLinesReveal from 06]; do not duplicate them.
- States: [loading/empty/error for data], focus-visible, hover, disabled; real links/buttons/tables/lists.
- Motion budget: one reveal (in-view) + micro-states; no auto-looping except [marquee/carousel] with pause + reduced-motion static.

A11Y & PERF
- Landmarks + heading hierarchy (one h1 in a hero; labelled section); skip link if sticky nav; alt text; contrast AA.
- Images sized/aspect-ratio reserved; no CLS; lazy below fold; no remote hotlinks.

DELIVER
1) Code file(s) with realistic default content. 2) Composition rationale + beat fit. 3) Usage.
4) Props/content model table. 5) Responsive/a11y/motion notes. 6) Handoff list for sibling skills if anything exceeds component scope.
```

---

## 5. Navigation / overlay prompt

```text
Build an original [ComponentName] [navbar / dock / command palette / dialog / drawer / popover / menu / toast] for [app / site], matching [brand tokens].

BEHAVIOUR
- Trigger & placement: [sticky top / bottom sheet / centered modal / anchored popover]; open/close triggers [click, focus, hover-safe, ⌘K, route change].
- States: closed → opening → open → closing; plus [loading/empty/error/disabled] if applicable.
- Signature detail: "[one subtle idea, e.g., active pill glides between links with a measured transform; sheet drag handle snaps to 40/90%]".
- Content: [items: id, label, href, icon?, description?]; active id derived from [pathname / value].

ACCESSIBILITY (non-negotiable)
- Use [native <dialog> / Base UI / Radix / APG pattern]; focus trap + restore, Escape closes, outside click, scroll lock with cleanup, aria-modal/labeledby/describedby, trigger aria-expanded.
- Menus/listboxes: roving tabindex or active-descendant, Arrow/Home/End/Enter/Space/typeahead as per APG; links are real anchors; icon-only buttons have labels.
- Mobile: [sheet/fullscreen menu] with same semantics; targets ≥ 44px; safe-area insets.
- Reduced motion: no slide/scale/spring — instant show/hide or short opacity; keyboard focus never animated.
- SSR: portal only after mount; deterministic ids via useId; no hydration mismatch.

STACK & API
- [React 19 + TS strict + Tailwind v4 + motion/react AnimatePresence optional]; controlled/uncontrolled where state matters (value/defaultValue/onValueChange, open/defaultOpen/onOpenChange).
- Props: items/children, [open state], className, asChild where sensible; no dead variants.

DELIVER
1) Code file. 2) Rationale + pattern choice. 3) Usage. 4) Props/states table.
5) Keyboard map + screen-reader notes + reduced-motion substitution. 6) Agnostic spec state machine (events → transitions → cleanup).
```

---

## 6. WebGL shader component prompt

```text
Build an original [ComponentName] WebGL component for [hero / card / section], pattern [D-ID + name from references/03 or 05], visual idea: "[one sentence]".

SCOPE CHECK
- Is WebGL required? [yes because continuous noise field / refraction / >2k particles; CSS/Canvas cannot do it because ...].
- If the scene spans multiple sections, needs 3D models, fluid simulation or post-processing: STOP and hand off to awwwards-webgl; keep this prompt for self-contained shader components only.

IMPLEMENTATION CONTRACT
- Stack: [raw WebGL2 | OGL | three/R3F]; component file + optional shader string; no remote textures (use local/procedural or prop src with CORS note).
- Props: [src/alt if image-based], colors/colors[], speed, amplitude/scale, intensity/glow, mouseInteraction, paused, dpr, className, children?; 8–14 knobs max with tuned defaults.
- Uniforms: uTime, uRes, uMouse (lerped), uProgress, uPaused?; single rAF loop; delta time clamped.
- Lifecycle: dynamic import/lazy init when near viewport (IntersectionObserver rootMargin 200px); ResizeObserver → canvas size × min(devicePixelRatio, [1.75]); pause offscreen/hidden/paused; context-lost handler; cleanup rAF, observers, buffers, textures, program, loseContext; StrictMode-safe.
- Fallback: CSS gradient/poster/<img> visible before hydration and on any failure (no WebGL, shader compile error, image CORS/load error, reduced motion).
- Text & content: always DOM above canvas with scrim/mask if needed; canvas aria-hidden, pointer-events per design (none unless interactive).
- Reduced motion: one representative frame or CSS fallback; no loop.
- Performance: octave/loop budget [..]; mobile degradation [lower DPR/density or disable]; no per-frame React state; no layout shift.

DELIVER
1) Complete code. 2) Shader/visual explanation (1 paragraph, no stolen shader code) + perf budget.
3) Usage. 4) Uniform/props table. 5) Fallback/a11y/perf notes. 6) Agnostic spec: canvas layers, uniforms, lifecycle, fallback, acceptance checks.
```

---

## 7. Registry adaptation audit prompt

```text
You are adapting an external registry component into [project]'s design system. Do not paste it unchanged.

INPUT
- Item: [name, source URL / registry command, author, licence id + url / notice].
- Installed files & deps: [list from CLI diff].
- Project tokens: [ink, surface, accent, accent-ink, fonts, radii, motion durations/easings].
- Project stack/versions: [React 19 / Next App Router / Tailwind v4 / motion/react / existing Base UI or Radix / icon set].
- Where it will live: [hero / section / overlay]; expected content: [..].

STEP 1 — LICENCE & PROVENANCE
- Confirm licence: allowed to use here? [MIT / MIT+Commons Clause / blank => STOP]. Record header comment + THIRD_PARTY_NOTICES entry.
- If blank or no-license on 21st.dev: do not ship; choose a licensed alternative or build original.

STEP 2 — CLASSIFY THE DECISION
- Is this a commodity primitive (dialog/combobox/select/toast/table) or a signature visual?
- Decision: [install & adapt | compose with existing primitives | rebuild the mechanism from scratch].
- If demo-only deps exist ([@hugeicons/react, lucide-react, framer-motion vs motion, three for a hover card, demo data]), list what gets removed/replaced.

STEP 3 — TOKEN & API ADAPTATION
- Map hardcoded colours/fonts/radii/shadows/easings to project CSS vars/Tailwind tokens; verify light+dark.
- Prune props/variants to [3–6] needed; rename to project conventions; keep real variants only; remove dead demo controls.
- Keep the one signature behaviour readable; remove anything competing with the direction.

STEP 4 — A11Y, MOTION, SSR, PERF AUDIT (report PASS/FAIL + fix for each)
- Semantic element/roles, labels, keyboard path, focus-visible, focus trap/restore, aria state, live regions, contrast AA.
- Reduced-motion branch renders final content; touch/tap parity; hover-only removed; 390px overflow check.
- 'use client' at leaf; no window at module scope; deterministic seeds/ids; WebGL dynamic + fallback + error boundary.
- rAF/observer/listener/GSAP cleanup; pause offscreen; DPR clamp; bundle delta; CLS check.

OUTPUT
1) Audit table (item / status / action taken). 2) Adapted code file(s) with attribution header.
3) Removed deps/props list. 4) Before/after API table. 5) Remaining risks or reasons to reject the item.
```

---

## 8. Stack-agnostic port prompt

```text
Port this component to [Vue 3 | Svelte 5 | Astro | Solid | plain HTML/CSS/JS | Webflow embed | React Native] using the spec format in references/07-agnostic-specs-and-vanilla.md.

SOURCE
- Component + file(s): [paste code or name recipe from references/06].
- Behaviour to preserve: [signature detail, states, keyboard, motion params, reduced-motion fallback, a11y].
- Target constraints: [framework version, build tool, no-JS expectations, SSR/island directive, allowed deps ≤ [..]].

SPEC (fill first, in markdown)
1) Structure: semantic HTML skeleton, layers, data-* hooks, ARIA, accessible names.
2) Tokens: CSS custom properties consumed + defaults; per-instance override path.
3) State machine: states, triggers, clamped/lerped values, what is announced.
4) Motion & math: durations/easings, stagger, distance, lerp, thresholds; property changed; reduced-motion substitution.
5) Fallback & cleanup: touch, reduced motion, JS failure, offscreen; listeners/observers/rAF/timers to remove.
6) Acceptance checks: observable behaviours (keyboard, SR, reduced motion, mobile, error).

IMPLEMENTATION RULES
- Preserve DOM semantics and layer order; don't move interactive duties onto canvas.
- Use [CSS variables + rAF | Web Animations | framework primitives]; no React-only assumptions; scope keyframes/classes.
- Content visible without JS when possible (arm hidden states only via JS/media queries).
- Keep reduced-motion, touch and keyboard parity identical to the source; honor SSR/hydration rules of target.

DELIVER
1) Six-block spec. 2) Runnable code recipe (single file where possible). 3) Parity checklist vs original
   (what matches, what is intentionally reduced). 4) Usage example in target framework.
```

---

## 9. Premium polish pass — critique & upgrade prompt

```text
Act as a senior design engineer doing a premium polish pass on [component / section file(s) / screenshot]. Do NOT rewrite from scratch unless the structure is broken; make surgical, prioritized upgrades that keep the signature idea.

CONTEXT
- Brief: [purpose, audience, where it lives]; signature detail must remain: "[one sentence]".
- Direction tokens: [ink, surface, accent, display/text faces, radii, motion feel]; anti-patterns: [purple gradient, generic cards, glass everywhere...].
- Constraints: [no new deps / keep API stable / React 19 + Tailwind v4 / reduced-motion & a11y mandatory].

CRITIQUE (score each 0–2, cite the exact line/class/element)
1) Idea & hierarchy — is there one clear focal behaviour; does layout/type rank content correctly?
2) Typography — fluid clamp() scale, display tracking, balanced headline, measure 45–75ch, tabular numerals, real copy.
3) Surface craft — hairlines, inner highlight, layered shadows, radius ladder, palette discipline, grain/scrim.
4) Motion — custom ease-out/spring, durations (UI ≤ 700ms, hover ≤ 200ms), stagger 30–70ms, interruptibility, one focal motion only.
5) States — hover, focus-visible, active, disabled, loading, empty, error, success, dark/light.
6) Accessibility — semantics, labels, keyboard path, focus ring, contrast AA on real backgrounds, touch targets ≥ 44px.
7) Resilience — reduced motion final state, touch parity, 390px layout, SSR/hydration, no-JS content.
8) Performance — transform/opacity only, no per-frame React state, rAF/observer/GL cleanup, pause offscreen, no CLS.

UPGRADE PLAN
- List the 5 highest-leverage fixes ranked (effort S/M/L, impact), grouped as: [Remove] what to cut, [Tighten] type/spacing/palette/motion, [Add] missing states/a11y.
- Be specific: exact token, duration, easing, class or prop change, and before → after effect.
- Flag at most one "wow" upgrade that strengthens the signature detail without adding a second idea; reject anything that adds trends without purpose.

DELIVER
1) Scored critique table. 2) Prioritized plan (Remove / Tighten / Add / Wow). 3) Patched code diff or full updated file.
4) Re-score + what improved and any remaining compromises. 5) Updated a11y/reduced-motion/perf notes if changed.
```

---

**Usage tips:** paste only the relevant prompt + the real brief tokens; never paste a library's
source as "inspiration" to copy — name the pattern ID and describe the behaviour instead. For
flagship work, prepend: *"Follow assets/templates/component-prompt.md (full brief) and use
references/06-flagship-recipes.md for technique."*
