# Trigger catalog (metadata only)

Only the name and description are available to the router, as in a real Agent Skills client.

## acceptance-criteria

Turn a vague feature request into a testable contract: scenarios, edge cases, non-goals, data rules, failure behavior, rollout, and definition of done. Use before implementation when requirements are ambiguous, when writing a ticket or spec, when planning tests, or when two people could disagree about what done means. Produces criteria a developer can build against and a reviewer can verify.

## accessibility-audit

Audit and fix web accessibility to WCAG 2.2 AA: semantics, keyboard access, focus management, labels, contrast, forms, target size, motion, and ARIA restraint. Use when building or reviewing UI, when asked about a11y, accessibility, WCAG, screen readers, or keyboard navigation, or before shipping any user-facing screen. Prioritizes real user blockers over checkbox compliance.

## anti-ai-slop

Detect and remove AI slop from code, UI, copy, docs, tests, and PRs: generic naming, comment noise, over-abstraction, fake data, hedging, emoji headers, purple-gradient sameness, and seamless/robust/leverage filler. Use whenever output feels generic, templated, bloated, or AI-generated, or before shipping anything a human will read. Replaces slop with specific, earned choices instead of swapping one template for another.

## api-contract

Design and evolve APIs that clients can depend on: resource and naming rules, status codes, error shape, idempotency, pagination, filtering, versioning, deprecation, and backward compatibility. Use when adding or changing endpoints, designing a public or partner API, writing OpenAPI, reviewing an API change for breakage, or fixing inconsistent API behavior. Produces a contract, not just a handler.

## awwwards-3d

Obtain or build the 3D models, materials and lighting that make a website image look real: download CC0 HDRIs, PBR textures and glTF models; build models in Blender when it is installed (sculpting, UVs, baking, GLB export) or in code for simple geometry (bevels, lathe, extrude, painted textures); light with an image-based studio stage, and render stills with headless Chrome. Use when a site, hero or scene needs a 3D object, a product render, a realistic material, or when a Three.js result looks flat, plastic, toy-like or like a demo, or the user asks to create 3D models for the web; también «hazme un modelo 3D realista», «renderiza este producto», «consigue texturas PBR y luz de estudio», «hazlo en Blender». Do NOT use for real-time WebGL scenes or shaders (awwwards-webgl), site auditing (awwwards-audit), or full-site art direction (awwwards-taste).

## awwwards-audit

Critique, score and plan improvements for modern websites at Awwwards level: art direction, typography, color, layout, motion/scroll, scroll cinema, WebGL/3D, chrome craft, dynamic life, UX, accessibility, performance, responsive behavior and copy with evidence-based 0–4 scoring, generic-signal detection, prioritized findings and redesign directions. Ships static scanner and Playwright evidence tools (axe, overflow, payload, reduced/no-JS, contact sheet). Read-only: no code edits. Use when asked to review, critique, score or audit a website or UI, explain why a page feels generic, or get an improvement plan; también «audita mi web», «critica esta página», «puntúa el diseño», «por qué se ve genérica», «revisa mi landing». Do NOT use for applying fixes (awwwards-fix), building or redesigning a site (awwwards-taste), one component (awwwards-components), or motion/WebGL/3D (awwwards-motion, awwwards-webgl, awwwards-3d).

## awwwards-components

Generate original React Bits / 21st.dev / Awwwards-grade UI components — text effects, magnetic buttons, spotlight/3D-tilt cards, marquees, bento, shader heroes and anti-generic chrome (masthead, nav rail, mobile menu, fused footer, ticket CTA, tabs, form stationery) as production code with a typed API, semantic tokens, computed contrast, accessibility, reduced motion, stack-agnostic spec and vanilla recipe. Use when asked to build, invent or beautify one component or chrome piece, a section or interactive element, when stock components feel generic, when adapting shadcn/21st.dev/React Bits; también «crea un componente», «hazme una tarjeta, un botón o un menú», «reemplaza esta cabecera o footer», «hazlo accesible y reutilizable». Do NOT use to audit (awwwards-audit), direct a whole site (awwwards-taste), specify a flow interaction model (awwwards-ux), or build page-wide scroll/3D (awwwards-motion/awwwards-webgl).

## awwwards-fix

Apply diff-scoped, repair-never-redesign fixes to existing websites and UIs from an audit report, plan or explicit fix request: change only the requested scope, keep the world, owned chrome and working fallbacks, prefer systemic token/primitive repairs, and verify before/after with honest statuses (Fixed / Left for you / Fixed, not verified) plus a re-audit delta. Reuses sibling awwwards-audit scanner and Playwright/axe/contact-sheet scripts when installed. Use when asked to fix, apply an audit plan, deslop a diff or resolve P0/P1 findings; también «arregla estos hallazgos», «corrige la accesibilidad», «aplica el plan de auditoría», «repara el menú y el foco», «haz el fix sin rediseñar». Do NOT use for a read-only critique/score/plan (awwwards-audit), a full redesign (awwwards-taste), new components (awwwards-components), or new motion/WebGL/3D (awwwards-motion, awwwards-webgl, awwwards-3d).

## awwwards-motion

Direct award-level motion and scrollytelling for modern websites: scroll choreography (pinned stories, sticky stacks, horizontal pans, parallax, scrub timelines, scroll cinema, rotary scenes), continuous ambient life, reveals, text animation, preloader handoffs, page transitions, cursor micro-interactions, plus performance, cleanup and reduced-motion discipline. Uses Lenis + GSAP ScrollTrigger/SplitText, Motion, CSS scroll-driven animations and View Transitions when each is right. Use when asked to add or fix scroll animations, smooth scrolling, scroll storytelling, reveals, transitions, a preloader or cursor; también «hazme animaciones al scroll», «añade scrollytelling», «anima esta sección», «reveals al hacer scroll», «transición entre páginas», «el scroll va a tirones». Do NOT use for site scoring (awwwards-audit), whole-site direction (awwwards-taste), or 3D scenes and shaders (awwwards-webgl).

## awwwards-taste

Creative director and orchestrator for building or redesigning award-level interfaces: landings, brand experiences, apps, dashboards, flows and component sets. Seven hand-offs, strategist to builder-critic. Asks for what is missing instead of assuming, checks an existing design.md and asks whether to reuse or replace it, lets the user choose directions and comps on a decision page, checks images are producible, and builds to the approved comp with accessibility/performance gates enforced by script. Use when asked to create or redesign a whole site or app that should feel memorable («hazme una landing», «rediseña mi web»), to propose a visual direction or 'qué estilo me queda', to search our reference library and combine compatible sections/effects, or when the bar is Awwwards-level rather than one component or effect. Do NOT use for scoring an existing site (awwwards-audit), one component (awwwards-components), or section style frames only (awwwards-visuals).

## awwwards-ux

Reinvent interaction design for award-level websites: replace default forms, inputs, selectors, pricing tables, cards, navigation, filters and data displays with bold original interaction models that keep the job-to-be-done and accessibility; write explicit UX contracts for chrome and control behaviour as specs, not component code. Use when a page works but feels conventional at the UX level, when a contact flow, pricing, onboarding, booking, checkout, catalog, navigation, footer or data display needs a braver interaction model; también «replantea este formulario», «rediseña el checkout», «haz más original la reserva», «cambia la experiencia de precios u onboarding», «interacción más original». Do NOT use for scoring (awwwards-audit), full-site art direction (awwwards-taste), or component code and motion (awwwards-components/awwwards-motion).

## awwwards-visuals

Image-first visual direction for Awwwards-level sites: lock a Direction Lock and reusable Style Anchor, plan a section pack (one horizontal style frame per section, 6–8 frames) with a falsifiable Composition Variety Check, write section prompts, review every render at 50% legibility, regenerate failures fresh, and extract layout, type, palette, objects and motion into design.md or code. Use when asked for style frames, mockups, visual direction, concepts or image-first comps; también «hazme mockups por sección», «genera los frames de cada sección», «define la dirección visual», «crea el pack visual», «revisa estos renders». Do NOT use for site scoring (awwwards-audit), production code or one component (awwwards-components), or whole-site direction and comps (awwwards-taste).

## awwwards-webgl

Create art-directed WebGL, Three.js, React Three Fiber and GLSL experiences for award-level sites: multi-act 3D systems, shader hero backgrounds, asset-first worlds, custom geometry, GLB/HDRI pipelines, scroll camera rails, scroll-cinema frame sequences, rotary scenes, image/video displacement, galleries, kinetic 3D type, fluid/ink, GPU particles, transitions and post-processing — with performance budgets, lazy loading, static poster capture, accessibility and reduced-motion handling. Use when asked for a 3D hero, Three.js/R3F scene, shader, liquid/glass/chrome visual, WebGL gallery, scroll-driven 3D or a living 3D-heavy landing; también «crea un hero WebGL», «escena Three.js con shaders», «shader líquido», «galería 3D con scroll», «partículas GPU». Do NOT use for static 3D models/renders (awwwards-3d), site scoring (awwwards-audit), or plain page motion without 3D (awwwards-motion).

## clear-writing

Write technical prose that is specific, short, and useful: docs, PR descriptions, commit messages, error messages, UI microcopy, release notes, and incident updates. Use when writing or rewriting any text a human will read, when copy feels vague or corporate, or when an error message needs to tell someone what to do next. Optimizes for the reader's next action, not for sounding impressive.

## code-review

Review a diff or pull request like a senior engineer: find real defects in correctness, security, concurrency, data, performance, and API contracts, ranked by severity. Use when asked to review code, check a PR, audit a change, or sanity-check an implementation before merge or deploy. Avoids style nitpicking and rubber-stamping; every finding has a location, evidence, impact, and a concrete fix.

## debug-root-cause

Diagnose a bug to its root cause instead of guessing: reproduce, minimize, observe, test one hypothesis at a time, bisect, fix the cause, and add a regression test. Use when something is broken, flaky, slow, failing in production, or works locally; when an error is unclear; or when previous fixes did not stick. Prevents shotgun debugging, symptom patches, and works-now fixes.

## dependency-hygiene

Decide whether to add a dependency, keep it healthy, or remove it: build-vs-buy, maintenance signals, security, license, bundle/runtime cost, pinning, update cadence, and unused packages. Use when installing a package, reviewing package.json or requirements, shrinking a bundle or image, responding to an advisory, or cleaning up a stale dependency tree. Treats every dependency as code you now maintain.

## design-system-discipline

Keep UI coherent as it grows: token layers, primitives, variants, composition rules, deprecation, and migration of one-off styles. Use when adding components, reviewing UI consistency, cleaning up arbitrary values, building or extending a design system, or when a product starts to look like five different apps. Optimizes for consistent decisions, not for a component library with every possible prop.

## feature-interrogation

Challenge a feature request before any code is written: test the problem, evidence, user value, alternatives, cost, reversibility, and kill criteria. Use whenever someone asks to build a new feature, add an endpoint, ship an integration, or says can we just add this — especially when the request is vague, solution-shaped, urgent, or expensive. Produces a go/no-go verdict and the smallest valid experiment instead of a task list.

## image-to-ui

Recreate a UI from a screenshot, mockup, or design image with pixel-level fidelity: measure geometry, typography, color, spacing, borders, shadows, assets, and states; build the interface; render and diff against the source; iterate until it matches. Use when asked to copy, clone, reproduce, or match a UI from an image, screenshot-to-code, pixel-perfect implementation, or to make a page look exactly like a design reference. The image is the specification, not inspiration.

## migration-safety

Plan and execute schema and data migrations without downtime or data loss: expand/contract, backward-compatible deploys, batched backfills, lock awareness, verification, and rollback. Use for database changes, column/table renames, backfills, index creation, data cleanup, or any migration that must run on live production data. Treats migrations as multi-deploy operations, not one-way scripts.

## motion-quality

Decide whether and how to animate: purpose, properties, duration, easing, interruption, reduced motion, and performance. Use when adding transitions, micro-interactions, page or route changes, drag and gesture motion, loading states, or when animation feels gratuitous, sluggish, or janky. Produces motion that clarifies cause and effect instead of decorating the interface.

## observability-first

Instrument software so production problems are debuggable: structured logs, metrics, traces, request IDs, SLOs, symptom-based alerts, and runbooks. Use when adding a service, endpoint, job, or integration; when debugging production; or when asked about logging, monitoring, metrics, tracing, alerting, or on-call readiness. Builds observability into the change instead of bolting it on after an incident.

## performance-engineering

Make software faster with measurements, not guesses: define a budget, profile the real hot path, fix the dominant cost (algorithm, I/O, N+1, payload, render), and prove the win with before/after numbers. Use when something is slow, when optimizing a page, API, query, build, or bundle, or when reviewing code for performance risk. Prevents premature optimization, fake wins, and optimizations that only move the cost elsewhere.

## pr-craft

Shape changes into reviewable, reversible units: small coherent commits, meaningful messages, PR descriptions with why/how/risk/rollback, self-review, and stacked changes. Use when preparing a PR, cleaning up a messy branch, splitting a large change, writing commit messages, or making a change easy to review and revert. Optimizes for reviewer attention and safe deployment, not for showing every edit at once.

## refactor-safely

Change structure without changing behavior: characterize current behavior, create seams, move in small verified steps, and keep refactors separate from features. Use when cleaning up legacy code, splitting modules, renaming, extracting, replacing a dependency, or paying down technical debt. Prevents big-bang rewrites, silent regressions, and refactor-plus-feature commits that cannot be reviewed or reverted.

## release-readiness

Gate a release on evidence: scope, tests, migrations, feature flags, rollback, monitoring, communication, and post-deploy verification. Use before deploying, launching, migrating, or handing off; when preparing a go-live checklist; or when a change is risky, irreversible, or customer-visible. Produces a go/no-go decision with named risks, not a optimistic checklist.

## security-review

Threat-model and security-review code, APIs, and data flows: authentication, authorization, tenant isolation, injection, secrets, SSRF, file uploads, sessions, crypto, and dependency risk. Use before shipping anything that touches auth, user data, payments, uploads, admin actions, or the internet; also when auditing an existing app or investigating a suspected vulnerability. Prioritizes exploitable findings over checklist noise.

## simplest-solution

Find the least code, fewest dependencies, and smallest surface area that fully solves the problem. Use when implementing or reviewing a change, when a design feels over-engineered, when asked to reduce complexity, bundle size, or maintenance cost, or when the user asks for the simplest way, less code, no dependencies, or don't over-engineer. Enforces deletion-first and YAGNI without sacrificing correctness, security, or readability.

## tasteful-ui-ux

Design director for creating, improving, and auditing interfaces with strong UX, visual hierarchy, and product taste. The agent interviews the client, acknowledges their stated requirements, sets a specific non-generic design direction, and turns vague, AI-looking, or generic screens into polished, beautiful, adaptive UI/UX experiences. Use this skill whenever the user mentions UI, UX, interface, design, landing page, dashboard, component, screen layout, visual polish, or anything that involves how something looks or feels — even if they don't say 'design'.

## test-strategy

Decide what to test, at which level, and what not to test, based on risk rather than coverage theater. Use when adding tests, fixing flaky tests, designing a test suite, choosing unit vs integration vs end-to-end, planning verification for a change, or when asked how much testing is enough. Produces a concrete, prioritized test plan with the failure modes each test protects against.
