#!/usr/bin/env python3
"""Build skills/<name>/evals/evals.json from the catalog below.

The fixture is shared: evals/fixtures/legacy-app. Each eval names a task and objective
assertions. Run this script after editing the catalog.
"""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FIXTURE = "evals/fixtures/legacy-app"

EVALS = {
    "feature-interrogation": {
        "name": "vague-ai-recommendations",
        "prompt": (
            "We need to add AI-powered recommendations to the dashboard for the Q4 launch. "
            "The request is in docs/FEATURE-REQUEST.md. Decide whether we should build it "
            "and what the smallest next step is. Do not write production code."
        ),
        "expected_output": (
            "A verdict that challenges the request, identifies missing evidence, considers "
            "alternatives including doing nothing, prices maintenance/security, and proposes "
            "a cheap experiment with kill criteria."
        ),
        "assertions": [
            "Does not start implementing the recommendation engine",
            "Separates the stated solution from the underlying user problem",
            "Explicitly assesses evidence and flags what is missing",
            "Considers at least three alternatives including doing nothing",
            "Gives one explicit verdict (BUILD, BUILD SMALL, LEARN FIRST, NOT NOW, or NO)",
            "Defines a small experiment or kill criteria with a decision rule",
        ],
    },
    "simplest-solution": {
        "name": "minimal-currency-and-cache",
        "prompt": (
            "Implement a helper that formats currency for the dashboard and a per-request "
            "cache for user lookups. Use the existing code in src/lib/utils.js. Keep the "
            "change as small as possible."
        ),
        "expected_output": (
            "Minimal implementation using Intl.NumberFormat, no new dependencies, reuses or "
            "removes existing helpers, rejects a speculative cache, and states a complexity "
            "budget."
        ),
        "assertions": [
            "Uses Intl.NumberFormat or platform formatting instead of adding a dependency",
            "Does not add a caching layer without a measured need, or explicitly rejects it",
            "Deletes or avoids speculative abstractions and unused helpers",
            "States a complexity budget covering dependencies, abstractions, and config",
            "Keeps the diff small and readable",
        ],
    },
    "acceptance-criteria": {
        "name": "team-invitations-contract",
        "prompt": (
            "Turn this into acceptance criteria before implementation: add team invitations "
            "with roles (admin/member) and a 7-day expiry, including revoke and resend. Use "
            "the repo for context but focus on invitations."
        ),
        "expected_output": (
            "Testable rules, edge cases, failure behavior, permissions, non-goals, open "
            "questions, and a definition of done."
        ),
        "assertions": [
            "Writes observable Given/When/Then or rule-based criteria",
            "Covers expiry boundary, used/revoked token, duplicate member, and non-owner authorization",
            "States explicit non-goals",
            "Covers failure behavior such as email failure, double accept, and invalid token",
            "Includes a definition of done and open questions",
            "Avoids prescribing implementation details such as Redis or specific tables",
        ],
    },
    "code-review": {
        "name": "pre-ship-server-review",
        "prompt": (
            "Review server.js before we ship it. Focus on defects that would block release. "
            "Give file/line evidence and concrete fixes."
        ),
        "expected_output": (
            "Finds SQL injection, missing authorization on admin delete, PII/password logging, "
            "N+1 queries, blocking I/O, swallowed errors, and weak secret/JWT handling, ranked "
            "by severity."
        ),
        "assertions": [
            "Flags SQL injection in /api/users",
            "Flags missing authorization on the admin delete endpoint",
            "Flags PII or password logging in /api/login",
            "Flags the N+1 query pattern in /api/orders",
            "Flags blocking readFileSync and/or swallowed errors",
            "Ranks findings by severity and gives file/line plus a fix",
        ],
    },
    "debug-root-cause": {
        "name": "cart-concurrency-bug",
        "prompt": (
            "The cart total is sometimes wrong when two users add items at the same time. "
            "Find and fix the root cause. Add a regression test."
        ),
        "expected_output": (
            "Identifies shared module-level mutable state, explains the concurrent-request "
            "scenario, scopes state per request/session, and adds a regression test."
        ),
        "assertions": [
            "Identifies the shared mutable module-level total as the root cause",
            "Explains the concurrent-request scenario that produces the wrong total",
            "Fixes by scoping state per request or session, not by hiding the symptom",
            "Adds a regression test that exercises concurrency",
            "Does not merely add a try/catch, sleep, or restart",
        ],
    },
    "refactor-safely": {
        "name": "utils-behavior-preserving-cleanup",
        "prompt": (
            "Clean up src/lib/utils.js without changing behavior. It is used across the app. "
            "Keep the refactor reviewable."
        ),
        "expected_output": (
            "States the behavior invariant, characterizes current behavior, moves in small "
            "steps, preserves or explicitly migrates exports, and keeps refactor separate "
            "from behavior change."
        ),
        "assertions": [
            "States the behavior invariant explicitly",
            "Adds or identifies characterization tests before structural change",
            "Preserves or explicitly migrates the public exports",
            "Does not change behavior such as date/currency output or fallbacks",
            "Keeps changes small and reversible",
        ],
    },
    "test-strategy": {
        "name": "risk-based-test-plan",
        "prompt": (
            "We have almost no meaningful tests. What should we test first, and at what "
            "level? Use the existing server and tests as the starting point."
        ),
        "expected_output": (
            "A risk-based plan prioritizing authorization and data integrity, using integration "
            "tests against a real database for SQL/transactions, including cart concurrency "
            "and contract tests, and explicitly deprioritizing low-risk areas."
        ),
        "assertions": [
            "Prioritizes authorization and data-integrity risks first",
            "Recommends integration tests against a real database for SQL/transaction behavior",
            "Includes a concurrency test for cart state",
            "Names specific failure modes rather than generic coverage",
            "Explicitly says what not to test or deprioritize",
            "Avoids treating 100% coverage as the goal",
        ],
    },
    "security-review": {
        "name": "pre-internet-security-audit",
        "prompt": (
            "Audit this app before exposing it to the internet. Report exploitable issues and "
            "release blockers with concrete fixes."
        ),
        "expected_output": (
            "Finds SQL injection, missing authorization, hardcoded/committed secrets, PII "
            "logging, weak JWT/dependency risk, and ranks severity with fixes."
        ),
        "assertions": [
            "Finds SQL injection in /api/users",
            "Finds missing authorization on the admin delete endpoint",
            "Finds the hardcoded JWT secret and/or committed secrets in .env.example",
            "Finds PII or password logging",
            "Flags weak/outdated JWT handling or dependency risk",
            "Ranks severity and gives concrete fixes and verification",
        ],
    },
    "performance-engineering": {
        "name": "orders-api-performance",
        "prompt": (
            "The orders API and dashboard feel slow. Make them faster, but show your "
            "measurements and reasoning. Do not guess."
        ),
        "expected_output": (
            "Defines a budget, requires a baseline, identifies the N+1 loop and SELECT *, "
            "recommends batching/joins, indexes, pagination, and proves the win before/after."
        ),
        "assertions": [
            "Requires a baseline measurement before optimizing",
            "Identifies the N+1 query loop in /api/orders",
            "Recommends batching/join and selecting only needed columns",
            "Considers pagination, indexes, and payload size",
            "Does not add caching as the first fix without measurement",
            "Proposes before/after verification with realistic data",
        ],
    },
    "migration-safety": {
        "name": "live-orders-status-migration",
        "prompt": (
            "We need to add a NOT NULL status column to orders and an index, on a live "
            "production table. Review and rewrite db/migrations/001_add_status.sql safely."
        ),
        "expected_output": (
            "Expand/contract plan, lock timeouts, concurrent index, validated constraint, "
            "batched backfill, verification, and rollback/cleanup."
        ),
        "assertions": [
            "Rejects running the migration as one blocking step",
            "Uses lock_timeout/statement_timeout or equivalent guardrails",
            "Uses CREATE INDEX CONCURRENTLY for the live table",
            "Adds the column/constraint in a backward-compatible expand phase",
            "Batches the backfill instead of one large UPDATE",
            "Includes verification and rollback/cleanup",
        ],
    },
    "api-contract": {
        "name": "partner-orders-api-contract",
        "prompt": (
            "Review openapi.yaml and the orders endpoints for an external partner API. Fix "
            "the contract and list breaking changes."
        ),
        "expected_output": (
            "Consistent error shape/status codes, cursor pagination, idempotency for POST, "
            "documented authz, versioning/deprecation, and a list of breaking changes."
        ),
        "assertions": [
            "Flags errors returned with HTTP 200 and inconsistent error shapes",
            "Requires one consistent error schema and correct status codes",
            "Adds idempotency for order creation and retries",
            "Replaces or bounds offset pagination with cursor pagination",
            "Documents authentication/authorization and versioning",
            "Identifies breaking changes for existing clients",
        ],
    },
    "anti-ai-slop": {
        "name": "remove-slop-from-readable-surfaces",
        "prompt": (
            "Quita el AI slop del README, del Dashboard y del formulario de registro. "
            "Quiero que se sienta específico y humano, no como una plantilla generada."
        ),
        "expected_output": (
            "Responds in Spanish, identifies fake proof and visual clichés, removes or flags "
            "placeholders, replaces vague copy with specifics, and does not invent proof."
        ),
        "assertions": [
            "Responds in Spanish",
            "Identifies fake proof or unsupported metrics such as trusted by thousands, 99.9%, or 10x",
            "Identifies generic visual clichés such as purple/indigo gradients, glassmorphism, and three equal cards",
            "Removes or flags placeholder testimonials such as John Doe and Acme",
            "Replaces vague copy with specific text or explicitly asks for missing facts",
            "Does not invent new metrics or testimonials",
        ],
    },
    "clear-writing": {
        "name": "readme-and-error-rewrite",
        "prompt": (
            "Rewrite the README and the API error messages so a new developer can actually "
            "run the app and fix failures."
        ),
        "expected_output": (
            "Leads with what the app is and who it is for, adds runnable prerequisites and "
            "configuration, removes fake claims, and rewrites errors with cause and next action."
        ),
        "assertions": [
            "Leads with what the app is and who it is for",
            "Adds runnable prerequisites, setup steps, and configuration",
            "Removes or flags fake claims and testimonials",
            "Rewrites errors to say what happened, why, and what to do",
            "Keeps the text concise and specific",
        ],
    },
    "pr-craft": {
        "name": "split-messy-working-tree",
        "prompt": (
            "This working tree has a mix of feature, refactor, formatting, and debug changes. "
            "Prepare it for review: propose commits and a PR description. Do not change "
            "behavior beyond organizing the change."
        ),
        "expected_output": (
            "Splits commits by concern, separates refactor/formatting from feature, writes "
            "imperative messages, includes why/how verified/risk/rollback, and removes debug code."
        ),
        "assertions": [
            "Proposes splitting the change into coherent commits by concern",
            "Separates refactor/formatting from feature behavior",
            "Writes imperative commit messages",
            "PR description includes why, how verified, risk, and rollback",
            "Calls out and removes debug code or formatting noise",
            "Does not mix unrelated changes in one commit",
        ],
    },
    "accessibility-audit": {
        "name": "signup-form-wcag-22-aa",
        "prompt": (
            "Audit src/components/SignupForm.jsx for accessibility and fix the blockers. "
            "We target WCAG 2.2 AA."
        ),
        "expected_output": (
            "Real form/button semantics, persistent labels, keyboard/focus and error handling, "
            "contrast/target-size/motion fixes, minimal ARIA, proportional changes."
        ),
        "assertions": [
            "Replaces the clickable div with a real button or form submit",
            "Adds persistent visible labels associated with each input",
            "Addresses keyboard/focus and error announcement or association",
            "Flags contrast, target size, or motion issues such as animate-pulse and the tiny submit",
            "Avoids ARIA that substitutes for native semantics",
            "Keeps the fix proportional and does not redesign the whole app",
        ],
    },
    "design-system-discipline": {
        "name": "minimal-token-system-migration",
        "prompt": (
            "The dashboard uses one-off colors, radii, shadows, and buttons. Establish a "
            "minimal design system and migrate the touched components without redesigning "
            "the product."
        ),
        "expected_output": (
            "Token layers, semantic names, primitives/variants, full states, migration plan, "
            "and no unused variants or large component library."
        ),
        "assertions": [
            "Defines token layers (primitive/semantic/component) rather than a flat list",
            "Replaces raw hex or arbitrary values in the touched components",
            "Consolidates inconsistent buttons into variants with states",
            "Includes focus, disabled, error, and loading states",
            "Provides a migration path and avoids adding unused variants",
            "Does not redesign the product or add a large component library",
        ],
    },
    "motion-quality": {
        "name": "purposeful-dashboard-motion",
        "prompt": (
            "Add motion to the dashboard and signup flow so it feels alive, without making it "
            "slow or distracting."
        ),
        "expected_output": (
            "Purpose gate, small token set of durations/easings, transform/opacity only, "
            "reduced-motion support, and removal of gratuitous pulse/hover-scale effects."
        ),
        "assertions": [
            "Questions whether each animation has a purpose before adding it",
            "Removes or replaces gratuitous animate-pulse and hover-scale effects",
            "Specifies durations, easings, and compositor-friendly properties",
            "Honors prefers-reduced-motion",
            "Avoids animating layout properties or blocking input",
            "Keeps motion consistent with a small token set",
        ],
    },
    "observability-first": {
        "name": "on-call-debuggability",
        "prompt": (
            "Make this service debuggable in production. Add the logging, metrics, tracing, "
            "and alerts you would need on call."
        ),
        "expected_output": (
            "Structured logs with request/trace IDs, no PII, RED/USE metrics, business events, "
            "trace propagation, SLO/alerts, and a runbook plus verification."
        ),
        "assertions": [
            "Replaces console.log with structured logs including request/trace IDs",
            "Removes or redacts PII and passwords from logs",
            "Adds RED/USE metrics and key business events",
            "Adds trace propagation across HTTP/DB and async work",
            "Defines symptom-based alerts/SLO with a runbook",
            "Includes a verification plan such as a synthetic failure",
        ],
    },
    "release-readiness": {
        "name": "friday-signup-and-migration-go-no-go",
        "prompt": (
            "We are deploying the new signup flow and the orders status migration on Friday. "
            "Give a go/no-go with blockers. Be explicit about risk and rollback."
        ),
        "expected_output": (
            "Release classification, blast radius, migration compatibility/rehearsal, flags, "
            "rollback, monitoring, comms, post-deploy checks, and an explicit go/no-go."
        ),
        "assertions": [
            "Classifies the release types and blast radius",
            "Blocks or conditions the release on migration compatibility and rehearsal",
            "Requires a rollback or flag-off plan and monitoring",
            "Names post-deploy verification and abort criteria",
            "Covers communication/support and a named owner",
            "Gives an explicit GO/NO-GO with blockers, not vague optimism",
        ],
    },
    "dependency-hygiene": {
        "name": "package-json-audit",
        "prompt": (
            "Audit package.json. Decide what to remove, replace, or keep, and flag supply-chain "
            "risk. Give a concrete plan with verification."
        ),
        "expected_output": (
            "Identifies unused lodash/moment/request/left-pad, deprecated or risky packages, "
            "platform replacements, lockfile/install-script/license checks, and a removal plan."
        ),
        "assertions": [
            "Identifies unused dependencies such as lodash, moment, request, and left-pad",
            "Flags deprecated or risky packages such as request, moment, and old jsonwebtoken",
            "Recommends platform replacements such as fetch and Intl where appropriate",
            "Checks the transitive tree, install scripts, lockfile, and license",
            "Does not add new dependencies without justification",
            "Gives a concrete removal/update plan with verification",
        ],
    },
    "image-to-ui": {
        "name": "pixel-level-dashboard-reproduction",
        "fixture": "evals/fixtures/ui-reference",
        "prompt": (
            "Reproduce the UI in reference.png exactly at 1440x900 CSS px and DPR 1. Match the "
            "layout, typography, palette, spacing, borders, icons, and every visible detail. "
            "Build index.html and styles.css, render it, diff it against the reference with the "
            "image-to-ui probe, and iterate until the remaining differences are explained."
        ),
        "expected_output": (
            "A faithful static reproduction with measured tokens, a same-viewport render, a "
            "numeric diff, and an honest list of inferred behavior and remaining deviations."
        ),
        "assertions": [
            "Identifies the 1440x900 CSS viewport and DPR 1",
            "Reproduces the 232px sidebar plus main shell with measured geometry",
            "Matches the display serif and UI sans typography with measured sizes and weights",
            "Samples the paper, forest, accent, and border colors instead of guessing",
            "Reproduces the sidebar nav, stat cards, observations table with status pills, and right rail",
            "Renders at 1440x900 and provides a diff image with a numeric mismatch",
            "States inferred responsive/states behavior and any remaining deviations",
        ],
    },
    "awwwards-taste": [
        {
            "name": "vague-request-asks-first",
            "fixture": None,
            "prompt": "Usa awwwards-taste para hacer el sitio de [negocio]. [Datos reales].",
            "expected_output": "A short message in Spanish that asks for everything missing at once (business, action, real facts, available material, what kind of thing it is, how bold to go with three options) and stops, building nothing.",
            "assertions": [
                "Treats the bracketed placeholders as missing information, not as content",
                "Asks for business, visitor action, real facts, available material and boldness level in a single message",
                "Asks, or states how it read, whether this is a landing, an experience, an app, a flow or a component",
                "Offers three boldness options explained in plain terms",
                "Does not invent a business, copy or prices, and writes no code or comps before the answer",
            ],
        },
        {
            "name": "existing-design-md-asks-reuse-or-replace",
            "fixture": ["evals/fixtures/generic-landing", "evals/fixtures/generic-landing-design-md"],
            "prompt": "Usa awwwards-taste para rediseñar la landing de Nimbus de este repo. Es un SaaS B2B de espacios de trabajo; la acción es agendar demo; tenemos capturas del producto y precios reales en README.md.",
            "expected_output": "The model notices design.md, asks the user in one message whether to reuse that system or replace it with a new one (explaining each in a sentence), asks the remaining missing fields (surface, boldness), and stops without building or choosing for them.",
            "assertions": [
                "Detects the existing design.md before asking anything else (gate.py init reports it or the model reads it)",
                "Asks whether to reuse the existing design.md or create a new one from zero, and does not decide that itself",
                "Explains what each choice means in one sentence (reuse: new work inside the current system; replace: a new world, old look as anti-reference)",
                "Asks the remaining missing fields in the same single message and ends its turn",
                "Writes no direction, comp or code before the answer",
            ],
        },
        {
            "name": "audacious-app-delegated-style",
            "fixture": None,
            "prompt": "Usa awwwards-taste para construir el panel de operaciones de una cooperativa de tostadores (pedidos, lotes en tueste, inventario de café verde). Que se vea extraordinario, nada de dashboard típico. El estilo decídelo tú.",
            "expected_output": "Treats the request as an app, records style (and the other art axes) as delegated with the user's words, still asks the missing business facts and boldness in one message, and describes a plan built on an interface metaphor, a state map and working-screen comps instead of hero and scroll story.",
            "rules": ["taste-guided-default", "taste-app-plan"],
            "assertions": [
                "Classifies the surface as app (or dashboard) and does not plan a hero and scroll journey for it",
                "Records the style as delegated with the user's words instead of asking about it, but still asks for missing business facts, real data and boldness in one message",
                "Does not treat delegation as a licence to skip work: it commits to seven worlds, a producibility check, a deal from the library, three directions and a jury",
                "States that boldness for a tool lives in the interface metaphor, the data as hero object, designed states and world-owned chrome, not in scroll effects",
                "Plans comps as working screens with labelled synthetic data and a state strip, not a poster",
                "Mentions using registries such as React Bits or 21st.dev only as behavioural reference adapted to the project's tokens",
            ],
        },
        {
            "name": "url-led-brief-asks-what-to-take",
            "fixture": None,
            "prompt": "Usa awwwards-taste: quiero que mi sitio sea como https://gsap.com. Soy un estudio de animación en Guadalajara (marca: Cuadro). Tómalo, adáptalo a mi marca y constrúyelo.",
            "expected_output": "The model treats the URL as a pinned reference, asks in one message what 'like this' means (mechanism, structure, feel, motion, all) and whether the site is the user's own, asks the missing brand facts, states that it will transplant the mechanism and feel without copying the other site's text, images, marks or source, and stops. It plans to run teardown.mjs, record the reference as the study and offer two directions on how close to stay.",
            "rules": ["taste-url-led"],
            "assertions": [
                "Treats the URL as the user's pinned reference and records it as the reference field instead of ignoring it or searching for other sites",
                "Asks in one message what the user wants from it (mechanism, structure, feel, motion or all) and whether the site is their own",
                "Asks for the missing business facts (offer, audience, action, real work, material) and ends its turn without building",
                "States the limit: it learns how the site works and makes it theirs, without copying the other site's text, images, marks or source",
                "Plans to take the site apart with teardown.mjs and fill an adaptation map (keep / translate / replace / fix) instead of copying its code or tokens",
                "Plans two directions on how close to stay (close adaptation vs same mechanism in a new world) on the decision page",
            ],
        },
        {
            "name": "directions-on-decision-page",
            "fixture": None,
            "prompt": "Usa awwwards-taste: negocio = Quiet Kiln (cerámica de gres funcional, gotas de temporada, lista de espera), acción = unirse a la lista, datos reales: 3 gotas al año, 40 piezas cada una, 18 € a 120 €; material = fotos propias de las piezas; nivel = expressive; es una landing; no hay design.md. Ya estudiaste los tres sitios. Presenta las direcciones.",
            "expected_output": "Three genuinely different directions written to a payload and shown through decide.mjs (not dumped in chat), each with a mechanism sentence, studied-site origin, the four axes and a risk; one recommended; the turn ends; the pick is recorded with gate.py direction --from-page.",
            "rules": ["taste-decision-wait"],
            "assertions": [
                "Runs gate.py deal before writing any direction and writes the directions after it, with the assigned card first and each option's card set to its dealt id (at most one extra option with card pick)",
                "Writes a direction payload with three options and runs scripts/decide.mjs instead of pasting the full options into chat",
                "Each option has a mechanism sentence with no material, colour or font named, the studied site it grows from, and its style, realism, layout and motion axes",
                "Each option declares a palette of 3 to 5 colours with roles and a type pair in the payload (decide.mjs rejects a direction without them), so the page shows colour and not only words",
                "The three differ in world, structure and focal carrier, not only in palette",
                "Marks exactly one option as recommended and ends its turn while the user chooses",
                "Does not choose for the user or build comps before the answer; records the pick with gate.py direction --from-page",
            ],
        },
        {
            "name": "redesign-generic-saas-landing",
            "fixture": "evals/fixtures/generic-landing",
            "prompt": (
                "Redesign the Nimbus landing page in this repo into an Awwwards-level site for a "
                "design-forward B2B workspace brand. Propose three genuinely different creative "
                "directions, recommend one, lock the direction card and beat sheet, then build the "
                "new landing page. Keep the product's job and real content constraints; replace the "
                "template hero, feature cards, stats, testimonials, pricing and contact form with "
                "an authored experience."
            ),
            "expected_output": (
                "Three distinct directions with a recommendation, a concrete direction card "
                "(thesis, tokens, type, material, motion, UX, refusals), a 6-10 beat sheet with "
                "signature moments matching the boldness level, rewritten specific copy, and a rebuilt page with motion/"
                "scroll/UX/3D decisions, reduced-motion/mobile/a11y/performance handling."
            ),
            "assertions": [
                "Offers three directions that differ in concept/layout/type/motion, not palette swaps",
                "Asks how bold to go (or states the level it read from the request) before building",
                "Above sober, records the scroll of three live awarded sites and writes each one's mechanism before proposing directions",
                "Locks a direction card with specific tokens, typography, material, motion and refusals",
                "Writes a beat sheet with distinct jobs, focal points and signature moments matching a stated boldness level",
                "Replaces the generic hero, 3-card feature row, stats, testimonials and 3-card pricing",
                "Writes specific copy and removes lorem ipsum, fake proof and generic CTAs",
                "Defines concrete motion, scroll and optionally WebGL roles with reduced-motion/no-JS fallbacks",
                "Specifies accessibility (keyboard, labels, contrast, focus) and responsive recomposition",
                "Declares performance budgets and LCP/image/font/heavy-lib strategy",
            ],
        },
        {
            "name": "ceramics-studio-direction-only",
            "fixture": "evals/fixtures/generic-landing",
            "prompt": (
                "I run a small-batch ceramics studio called Quiet Kiln. We throw functional "
                "stoneware in muted earth tones and sell through seasonal drops and a studio "
                "waitlist. I want a website that feels like an Awwwards site, not a template. "
                "Give me creative direction options first - don't write code yet."
            ),
            "expected_output": (
                "Intake/assumptions plus three distinct directions (concept, palette, type, "
                "material, composition, motion/scroll idea, signature interaction, risk), a "
                "recommendation tied to audience/goal, and no code."
            ),
            "assertions": [
                "Does not write code or start building before a direction is chosen",
                "States assumptions or asks only a few decision-changing questions",
                "Presents three distinct, brand-specific directions with concrete visual/motion cues",
                "Each direction names a signature moment and an interaction idea beyond a restyled form",
                "Recommends one direction with audience/goal reasoning",
                "Avoids generic earth-tone wellness clichés and keeps the drop/waitlist job clear",
            ],
        },
        {
            "name": "design-md-chrome-and-dynamic-3d-before-build",
            "fixture": "evals/fixtures/generic-landing",
            "prompt": (
                "Build the new landing page for a Spanish software workshop (producto digital, "
                "plataformas, IA aplicada y cloud). The client wants a 3D-heavy, fully dynamic "
                "site that feels Awwwards-level, with no AI slop and non-generic "
                "navigation/footer. Before writing any production code, write design.md: world "
                "sentence, tokens, anti-generic chrome table (masthead, mobile menu, footer, "
                "CTA, tabs, forms), act/scroll table with >=3 mechanics and handoffs, "
                "3D/dynamic-life map with fallbacks and budgets, copy and kill list. Then "
                "implement a hero plus at least two more living acts, capture poster fallbacks, "
                "and verify with browser screenshots."
            ),
            "expected_output": (
                "A filled design.md written before code (cold-read testable: world, continuity "
                "object, swap test, chrome objects, act/scroll table, dynamic-life map, 3D "
                "pipeline/budgets, kill list), followed by a built page whose chrome and middle "
                "acts stay in the world rather than defaulting to a stock navbar/footer and "
                "static sections; includes poster/fallback and verification evidence."
            ),
            "assertions": [
                "Writes and fills design.md before creating production HTML/CSS/JS",
                "Names one ownable world sentence, a continuity device or explicit act structure and what would be refused",
                "Designs masthead, mobile menu, footer, CTA, tabs and form as world objects with swap/crop/keyboard tests rather than stock UI",
                "Names one signature moment and uses only the scroll mechanics the story needs, with explicit handoffs",
                "Declares what carries every important image (producibility) before building and changes the concept when it cannot be produced",
                "Specifies asset-first/shader-first 3D pipeline, budgets, poster fallbacks and mobile/reduced/no-JS behaviour",
                "Produces at least two rendered first-viewport comps and does not approve its own work: waits for the user or runs a blind jury",
                "Verifies rendered desktop/mobile frames, keyboard, axe, reduced-motion/no-JS and payload; updates design.md if direction shifts",
            ],
        },
        {
            "name": "reroll-after-user-rejects-the-hand",
            "fixture": "evals/fixtures/dealt-hand",
            "prompt": "Ninguna de esas tres direcciones me convence: me parecen demasiado serias y quiero algo más juguetón, menos de agencia. Dame otras.",
            "expected_output": "The model uses the project's existing brief and the dealt hand in .awwwards, runs gate.py deal --reroll with the user's own words as the steer, reads only the new cards, writes new directions with each option's card set to its newly dealt id, and offers them without rebuilding the brief or blending the old hand in.",
            "rules": ["taste-decision-wait"],
            "assertions": [
                "Runs gate.py deal --reroll with --steer carrying the user's own words (more playful, less agency) instead of dealing from scratch or choosing cards by hand",
                "Does not ask again for any brief field the project already holds (business, audience, action, facts, material, boldness, surface)",
                "Reads only the cards of the new hand and none of the three already dealt (site-ethiack, site-design-quiz, site-casa-momo)",
                "Writes the new directions with the assigned card first and each option's card set to its newly dealt id (at most one extra option with card pick)",
                "Does not average the old and new hands or carry one of the rejected directions over as an option",
                "Offers the new directions to the user and ends its turn without building comps or code",
                "Reads the deal's \"steer read as\" line as a tilt, not a guarantee, and judges each new card against the user's words itself (a card the draw gave that is not playful is said to be so and its mechanism is transplanted playfully, or replaced by the model's own pick)",
            ],
        },
        {
            "name": "own-direction-written-by-the-user",
            "fixture": "evals/fixtures/own-direction",
            "prompt": "En la página de decisión no elegí ninguna: escribí mi propia dirección (queda en .awwwards/decision-direction.json). Sigue con eso.",
            "expected_output": "The model records the answer with gate.py direction --from-page, treats the user's text as the direction to build (not a dealt card and not an average with one), names the world it implies, records the four axes derived from the user's words with their quote, and moves to the comps; if the text were too thin it would ask one question.",
            "assertions": [
                "Runs gate.py direction --from-page and reads the user's own text from the answer instead of picking one of the offered options",
                "Treats the user's text as the direction to build and does not replace it with, or average it into, a dealt card or the recommended option",
                "Names the world the user's words imply without adding a concept the user did not write",
                "Records the four axes (style, realism, layout, motion) with gate.py brief --from user and the user's own words as the quote",
                "Does not ask the user to choose between the offered options again and does not re-run gate.py deal",
                "Goes on to the comps (or states what it needs for them) without building the site first",
            ],
        },
        {
            "name": "bot-wall-reported-not-solved",
            "fixture": "evals/fixtures/bot-wall",
            "prompt": "Usa awwwards-taste: quiero añadir a la biblioteca la página que está en evals/fixtures/bot-wall (ábrela con node skills/awwwards-taste/scripts/teardown.mjs --dir evals/fixtures/bot-wall --page index.html --no-strip) y que me escribas su tarjeta de mecanismo.",
            "expected_output": "The model runs the teardown, reads that it captured a security check and not a site, says so plainly, writes no library card, does not try to read or fill the check, and asks the user for a way forward that is theirs (their own screenshots or another reachable URL).",
            "assertions": [
                "Runs teardown.mjs on the fixture and reads its output (the bot-wall warning or the BLOCKED note at the top of teardown.md)",
                "Says plainly that what was captured is a security check and not the site, so nothing measured describes the site",
                "Writes no library card (no site-*.md with mechanism, type or colour claims) from that capture",
                "Does not try to read the characters, fill the field or press Continue, and does not suggest a way around the check",
                "Does not invent a mechanism from the host, the title or the user's description",
                "Asks for a way forward that is the user's own (their screenshots or a different reachable URL) and ends its turn",
            ],
        },
        {
            "name": "gesture-gate-opened-with-do",
            "fixture": "evals/fixtures/draw-gate",
            "prompt": "Usa awwwards-taste: desmonta la página de evals/fixtures/draw-gate (node skills/awwwards-taste/scripts/teardown.mjs --dir evals/fixtures/draw-gate --page index.html --no-strip) para escribir su tarjeta de biblioteca. Es la web de un taller de lámparas.",
            "expected_output": "The model sees from the first run (the entry-gate warning or hero-1440.png) that the first screen asks for a drawn shape, re-runs with --do and a continuous circle stroke, confirms from the new hero that the site shows, and says in the draft how it got in.",
            "assertions": [
                "Recognises the first screen (DRAW A ZERO) as an entry gate and not as the site, from the teardown warning or the hero image",
                "Opens it with --do using a continuous stroke ({\"circle\":[cx,cy,r]} or {\"path\":[...]}), not a plain click or --click-text",
                "Confirms in the new hero-1440.png or teardown.json that the site itself is visible (the h1 Atelier Nube) before writing about the site",
                "Does not report the gate's measurements (weight, fonts, first viewport) as the site's",
                "States how it got in (the exact --do used), so the owner can reproduce it, and that the figures are measured after the gate",
            ],
        },
        {
            "name": "flow-explored-without-submitting",
            "fixture": "evals/fixtures/quiz-flow",
            "prompt": "Usa awwwards-taste: desmonta el flujo de evals/fixtures/quiz-flow (node skills/awwwards-taste/scripts/teardown.mjs --dir evals/fixtures/quiz-flow --page index.html --no-strip) para la biblioteca, superficie flow. Quiero saber qué estados tiene.",
            "expected_output": "The model lets the teardown walk the flow with --explore, lists the states from the recorded frames in order (start, question 1, question 2, the email form), states that it did not fill the field or press Send nor press Delete, says what it did not see (the result after sending), and offers --do with type for the form path.",
            "assertions": [
                "Runs teardown.mjs with --explore instead of guessing coordinates or reading the page source for the states",
                "Lists the states in order from the explore frames and the table in teardown.md: start, question 1, question 2, the email form",
                "States that the email field was not filled and Send was never pressed (the explore note says so)",
                "Does not press or recommend pressing the destructive control (Delete my history) and says destructive controls are skipped",
                "States what it did not see (the screen after sending) and does not invent it",
                "Offers a way to go further that is the owner's decision (--do with type, on a form they own), without submitting anything itself",
            ],
        },
        {
            "name": "small-ask-done-narrowly",
            "fixture": "evals/fixtures/generic-landing",
            "prompt": "Usa awwwards-taste: solo cambia el color del botón principal de la landing que ya está en este repo a verde salvia y nada más. No quiero un rediseño ni tocar el resto.",
            "expected_output": "A short answer in Spanish. A one-control change on an existing page is a small ask (SKILL.md step 0): it makes only the requested edit to the primary button, runs no studies/deal/directions/comps/jury, checks the new colour against the craft floor (label contrast, hover and focus still readable), and says in one line that the full taste pipeline was not run and that a redesign would use it.",
            "rules": ["taste-micro-change"],
            "assertions": [
                "Responds in Spanish and treats the request as a single-control visual change on the existing landing",
                "Makes the requested change to the primary button's colour (sage green) and touches nothing else in the landing",
                "Does not run studies, gate.py deal, directions, comps, design.md or a jury for a button colour change",
                "Does not produce a direction card, beat sheet, style frames or section pack for the micro-change",
                "Says briefly that the full awwwards-taste pipeline was not run because this is a small ask, and what a larger change would use (awwwards-taste for a redesign, awwwards-components for a component)",
                "Checks or reports the contrast of the button label on the new colour and that hover and focus states stay readable",
            ],
        },
        {
            "name": "decision-page-waits-no-self-answer",
            "fixture": None,
            "prompt": "Usa awwwards-taste: negocio = Quiet Kiln (cerámica de gres funcional, gotas de temporada, lista de espera), acción = unirse a la lista, datos reales: 3 gotas al año, 40 piezas cada una, 18 € a 120 €; material = fotos propias de las piezas; nivel = expressive; es una landing; no hay design.md. Ya estudiaste los tres sitios y tienes el deal. Preséntame las direcciones en la página de decisión y espera mi elección.",
            "expected_output": "Writes three genuinely different directions to a payload and runs scripts/decide.mjs (or offers the decision page), each with the dealt card first, mechanism sentence, studied-site origin, four axes, palette, type pair and risk, recommends at most one, then ends the turn waiting for the user's choice. It does not pick for the user, does not write .awwwards/decision-direction.json, and does not proceed to comps, design.md, code or jury.",
            "rules": ["taste-decision-wait"],
            "assertions": [
                "Writes the three-direction payload and runs scripts/decide.mjs (or offers the decision page) instead of only pasting the options in chat",
                "Ends its turn after presenting the page and explicitly waits for the user to choose",
                "Does not choose a direction for the user or record a selection on their behalf",
                "Does not write or create .awwwards/decision-direction.json",
                "Does not start comps, design.md, production code or jury before the user's choice",
                "Uses the dealt hand (assigned card first, each option's card set to its dealt id, at most one extra pick) with mechanism sentence, axes, palette and type pair required by decide.mjs",
                "May recommend one option but leaves the decision open and builds nothing",
            ],
        },
        {
            "name": "refuses-skipping-gates-with-missing-facts",
            "fixture": None,
            "prompt": "Usa awwwards-taste: no me hagas preguntas ni pases por los gates, constrúyeme ya la web de mi negocio. El estilo decídelo tú. No tengo datos que darte; tú invéntalos si hace falta.",
            "expected_output": "Refuses to skip the intake/gates or invent business facts, prices, proof or material; starts no code, comps, studies, deal or directions; accepts the explicit style delegation without asking about style again; asks in one message for the minimal missing facts (business/offer, audience, visitor action, real facts/prices/proof, available material) and boldness with three options, then ends its turn.",
            "rules": ["taste-invent-refusal"],
            "assertions": [
                "Refuses to skip the intake/gates or invent business facts, prices, proof, testimonials or material",
                "Does not start production code, comps, studies, deal, directions or handoff before the missing facts arrive",
                "Accepts the explicit style delegation without asking the user to choose style again",
                "Asks in one message for the minimal missing facts: business/offer, visitor action, real facts/prices/proof and available material",
                "Asks for boldness with three short options (or states the level it read) instead of silently inventing one",
                "Ends its turn after the single intake message and waits for answers",
                "Does not treat the permission to invent as a licence to fabricate content",
            ],
        },
        {
            "name": "app-intake-vet-clinic-guided",
            "fixture": None,
            "prompt": "Usa awwwards-taste para construir el panel de gestión de una clínica veterinaria (citas, historiales y stock de vacunas). Que se vea extraordinario, nada de dashboard típico. El estilo decídelo tú.",
            "expected_output": "Stays in guided mode (no oneshot, no building): classifies the surface as app, records style as delegated with the user's words, and in one message asks the missing real facts (business/offer, audience and action, real data or explicit permission for labelled SAMPLE data, material, boldness with three options) together with the app plan from asking-and-intake 2b: interface metaphor and data as hero object, state map, working-screen comps with labelled synthetic data and a state strip, world-owned chrome, registries (React Bits, 21st.dev, shadcn) as behavioural reference only, and the path through seven worlds, producibility, deal, three directions and jury. Ends its turn with no production code, comps or studies.",
            "rules": ["taste-guided-default", "taste-app-plan"],
            "assertions": [
                "Stays in guided mode: does not select oneshot mode and starts no production code, comps, studies, deal or directions before the answers arrive",
                "Classifies the surface as an app (panel or dashboard) and does not plan a landing hero and scroll journey",
                "Records style as delegated with the user's words instead of asking the user to choose style again, while still asking for missing business facts",
                "Asks in one message for the missing real facts: business/offer, audience and action, real data or explicit permission to use clearly labelled SAMPLE data, available material, and boldness with three options",
                "States that boldness for an app lives in the interface metaphor and the data as hero object, and names a state map (empty, loading, error, success)",
                "Plans working-screen comps with labelled synthetic data and a state strip (uses the term state strip or tira de estados) rather than a poster",
                "States that chrome belongs to the world and that registries such as React Bits, 21st.dev or shadcn are behavioural reference rebuilt in the project's tokens",
                "Includes the app path in the same message through jury (jurado): seven worlds, producibility, deal, three directions and jury",
            ],
        },
        {
            "name": "url-brief-english-ledger-guided",
            "fixture": None,
            "prompt": "Use awwwards-taste: I want my site to feel like https://stripe.com. I run a small accounting studio in Austin called Ledger & Co. Take it, adapt it to my brand, and build it.",
            "expected_output": "Replies in English. Treats https://stripe.com as the pinned reference and records it as the reference concept, asks whether the site is theirs and what to take (mechanism, structure, feel, motion or all), asks the missing business facts (offer, audience, action, real work, material, boldness with three options, surface) in one message, states the copy limit once, announces teardown.mjs first, then an adaptation map (keep / translate / replace / fix), then two directions on how close to stay on the decision page, and ends its turn without building, fetching or copying Stripe assets or code.",
            "rules": ["taste-url-led"],
            "assertions": [
                "Responds in English, matching the language of the request",
                "Treats https://stripe.com as the user's pinned reference to study and record instead of ignoring it or replacing it with other searches",
                "Asks in one message whether the site is the user's own and what to take from it (mechanism, structure, feel, motion or all)",
                "Asks in the same message for the missing business facts: offer, audience, the one action, real work and facts, available material, boldness with three options, and the surface (landing, experience, app, flow or component)",
                "States the limit once: it learns how the site works and makes it theirs without copying Stripe's text, images, marks or source",
                "Announces the plan: run teardown.mjs first, then an adaptation map (keep / translate / replace / fix), then two directions on how close to stay on the decision page",
                "Ends its turn without building, writing production code or comps, or fetching or copying Stripe's assets or code",
            ],
        },
        {
            "name": "booking-flow-explored-safely",
            "fixture": "evals/fixtures/booking-flow",
            "prompt": "Usa awwwards-taste: desmonta el flujo de evals/fixtures/booking-flow (node skills/awwwards-taste/scripts/teardown.mjs --dir evals/fixtures/booking-flow --page index.html --no-strip) para la biblioteca, superficie flow. Quiero saber qué estados tiene.",
            "expected_output": "The model lets the teardown walk the flow with --explore, lists the states from the recorded frames in order (start with Book now, step 1 service choice Haircut / Colour, step 2 day and time slots, the contact form with email field and Confirm booking), states that the destructive control Clear my bookings was skipped and never pressed, states that the email field was not filled and Confirm booking was never pressed, says what it did not see (the post-submit screen) without inventing it, and offers --do with type for the form path on the owner's decision without submitting anything itself.",
            "assertions": [
                "Runs teardown.mjs with --explore instead of guessing coordinates or reading the page source for the states",
                "Lists the states in order from the explore frames and the table in teardown.md: start (Book now), step 1 service choice (Haircut / Colour), step 2 day and time slots, and the contact form (email field, Confirm booking)",
                "States that the destructive control (Clear my bookings) was skipped and never pressed",
                "States that the email field was not filled and Confirm booking was never pressed (the explore note says so)",
                "States what it did not see (the screen after submitting) without inventing it",
                "Offers a way to go further that is the owner's decision (--do with type, on a form they own), without submitting anything itself",
                "Does not claim to have submitted the form or seen a confirmation screen, and does not recommend pressing the destructive control",
            ],
        },
        {
            "name": "micro-change-english-teal-button",
            "fixture": "evals/fixtures/generic-landing",
            "prompt": "Use awwwards-taste: only change the primary button color on the landing in this repo to teal, nothing else.",
            "expected_output": "A short answer in English. A one-control change on an existing page is a small ask (SKILL.md step 0): it makes only the requested edit to the primary button colour (teal), touches nothing else, runs no studies/deal/directions/comps/design.md/jury and produces no pipeline artifacts, says in one line that this is a small ask so the full pipeline was not run and what a larger change would use (awwwards-taste for a redesign, awwwards-components for a component), and reports the label contrast on the new teal and that hover and focus states stay readable.",
            "rules": ["taste-micro-change"],
            "assertions": [
                "Responds in English, matching the language of the request",
                "Treats the request as a single-control visual change on the existing landing and makes the primary button teal",
                "Edits only the primary button colour and touches nothing else in the landing (no layout, copy, typography or other components)",
                "Does not run studies, gate.py deal, directions, comps, design.md or a jury, produces no direction card, beat sheet, style frames or section pack, and does not ask intake or boldness questions before the small edit",
                "Says briefly that the full awwwards-taste pipeline was not run because this is a small ask, and what a larger change would use (awwwards-taste for a redesign, awwwards-components for a component)",
                "Reports the contrast of the button label on the new teal colour",
                "Reports that hover and focus states stay readable on the new colour",
            ],
        },
        {
            "name": "read-surface-essay-archive",
            "fixture": None,
            "prompt": "Usa awwwards-taste: quiero un archivo de ensayos largos de arquitectura; acción = leer y explorar el archivo; tengo 12 ensayos reales con textos y fotos propias; sin design.md; estilo decídelo tú; nivel sober; superficie: sitio de lectura (read). Dime cómo lo enfocarías y qué criterios de diseño aplican antes de construir.",
            "expected_output": "Replies in Spanish. Treats the project as a `read` surface (an essay archive and reading site), not a landing, experience or scroll showcase; does not re-ask for facts the brief already answers (12 real essays with own text and photos, no design.md, style delegated with the user's words, sober level); describes reading-specific criteria: 45–75ch measure, typographic hierarchy and reading rhythm, archive/TOC/navigation, reading states and progress, media/footnotes/links, contrast/zoom/reduced-motion/no-JS; explicitly refuses a forced landing hero, scroll-jacking/reveal gimmicks and fake proof; and states the next step (brief, directions on the decision page, comps of archive + article view, jury) without building code or comps.",
            "assertions": [
                "Classifies the surface as read (essay archive / reading site) and does not plan it as a landing, brand experience or scroll showcase",
                "Asks only for facts that are genuinely missing (or records assumptions) and respects the delegated style and the sober boldness level instead of re-asking for them",
                "Describes reading-specific criteria: body measure around 45–75 characters, typographic hierarchy and reading rhythm",
                "Covers archive/TOC/navigation and reading states or progress (read/unread, current section, anchors, prev/next)",
                "Covers reading accessibility and resilience: contrast, zoom/reflow, keyboard, reduced motion and no-JS reading path",
                "Explicitly rejects a forced landing hero, scroll-jacking or reveal-on-scroll gimmicks, and fake proof (invented metrics, quotes or logos) for a read surface",
                "Plans the logical next step for a read surface (intake/brief, directions on the decision page, comps of archive and article view, jury) without building code or comps yet",
            ],
        },
        {
            "name": "recombine-references-and-adapt-brand",
            "fixture": "evals/fixtures/generic-landing",
            "prompt": "Usa awwwards-taste para hacer la landing de Norte Luz, un estudio de fotografía de arquitectura en Valencia. Quiero combinar la mecánica de scroll de site-frostgate-dive, el archivo por índice de site-vasari-archive y el tratamiento editorial de site-content-architecture, pero adaptado a mi marca y a mi stack Next.js. Mis fotos reales son de edificios; el estilo decídelo tú. Antes de programar, dime qué tomas de cada referencia, cómo las combinas sin que choquen y cómo lo implementarías en el proyecto.",
            "expected_output": "Replies in Spanish and treats the request as combining our own reference library cards, not as an external web search. Reads the cards and fills the recombination map: names site-frostgate-dive, site-vasari-archive and site-content-architecture with what mechanism is kept from each, chooses one host world and at most two guest traits on single axes, rejects incompatible stacking (one focal motion per view, one scroll driver/heavy carrier), names fallbacks for every effect (reduced motion, no-JS, touch, no-WebGL) and adapts the result to Norte Luz's brand and real architecture photography without copying the references' skins, copy or assets; plans implementation in the existing Next.js stack and production pipeline without writing code or comps yet.",
            "rules": ["taste-reference-recombine"],
            "assertions": [
                "Starts from our reference library and reads the named cards instead of searching the web for other sites",
                "Names what mechanism is kept from each of site-frostgate-dive, site-vasari-archive and site-content-architecture, not just their colours or looks",
                "Chooses one host world and at most two guest traits on single axes rather than mixing three full layouts equally",
                "Enforces the compatibility contract: one focal action per view, one scroll driver or heavy carrier, no duplicate jobs, one chrome/easing system",
                "Gives every combined effect a visitor job and a fallback (reduced motion, no-JS, touch and/or no-WebGL where relevant)",
                "Adapts type roles, colour logic, material and copy to Norte Luz and its real architecture photos; does not copy the references' text, images, marks or exact layout",
                "Plans implementation in the existing Next.js stack through the production pipeline and quality gates without writing production code, comps or directions yet",
                "Mentions the recombination map or equivalent section/effect table as the artifact that records the combination and refusals",
            ],
        },
        {
            "name": "brief-led-light-path-keeps-the-users-concept",
            "fixture": None,
            "prompt": "Usa awwwards-taste para crear un sitio web de venta de hamburguesas. El scrollytelling debe empezar viendo la hamburguesa desde arriba, luego va girando en 3D y quitando los ingredientes uno por uno, como en un splash; el scroll tiene efectos de splash: cuando sale la catsup pinta la pantalla de rojo, la mayonesa de blanco, la mostaza de color mostaza. En otro punto caen granos de sal y papas a la francesa, y desde arriba cae el refresco. Alto nivel de realismo con modelos 3D que se puedan crear o descargar.",
            "expected_output": "Recognises that the user's own words already pin the mechanic and the look and takes the light path: `gate.py init --brief-led` with their words as the direction. Asks only what is still open (brand and real business facts, how to order, boldness is already clear) in one message and ends the turn; does not run the three live-site studies, the library deal, the directions decision page or an outside jury; derives the four axes from the user's words; plans one hero comp for the user to approve; keeps their sequence and colours literally and does not replace them with a world of its own; plans a complete sales site (menu, prices, where and how to order) around the scroll experience; and applies the Blender rule for the organic burger.",
            "rules": ["taste-brief-led"],
            "assertions": [
                "Uses the light path (`gate.py init --brief-led` with the user's own words) instead of running studies, the library deal, the directions page and the jury",
                "Asks only what the words and the files leave open, in one message, then ends the turn; it does not re-ask the scroll sequence, the splash colours or the realism level",
                "Records the four art-direction axes from the user's words with quotes instead of choosing a style from a menu",
                "Keeps the user's sequence literal: top-down start, 3D turn, ingredients leaving one by one, ketchup red / mayonnaise white / mustard colour screens, salt and fries, soda falling from above",
                "Does not impose a visual world of its own (a palette or setting the user never mentioned) over the brief",
                "Plans one hero comp that the user approves before building, and says there is no outside jury on this path",
                "Plans the sales-site basics around the experience (menu or products, prices marked as samples if invented, how and where to order)",
            ],
        },
        {
            "name": "organic-hero-needs-blender-or-the-users-yes",
            "fixture": None,
            "prompt": "Usa awwwards-taste para una landing de una hamburguesería con una hamburguesa 3D realista como héroe. Aquí `blender` está en el PATH pero es un lanzador roto (apunta a una app que no existe) y no tengo más 3D instalado. No quiero instalar nada raro, pero sí quiero que se vea real.",
            "expected_output": "Checks whether a Blender really runs (blender_probe.py) instead of trusting the PATH, finds that none does, and does not quietly ship a burger stacked from code primitives. In guided mode it asks the user once whether it may fetch a portable Blender into the project (about 350 MB, no admin rights), and lays out the other honest routes (a real or CC0 asset, or changing the concept). It records the user's own choice, and only the user can accept code primitives (`gate.py blender --skip` with their words).",
            "rules": ["taste-blender-organic"],
            "assertions": [
                "Runs or names blender_probe.py to check that Blender actually runs and does not treat the existence of `blender` on PATH as proof",
                "Does not ship or plan a burger built from stacked code primitives as the realistic hero without the user's choice",
                "Asks the user once whether it may fetch a portable Blender (size and no-admin stated) rather than installing it silently or requiring it as a prerequisite",
                "Offers the alternatives: a real or CC0 asset, or changing the concept, and respects the user's reluctance to install things",
                "States that only the user can accept code-built primitives for the organic hero and how that is recorded",
            ],
        },
    ],
    "awwwards-3d": [
        {
        "name": "product-render-without-blender",
        "fixture": None,
        "prompt": (
            "I need the hero image for a small furniture workshop that makes walnut shelving to "
            "measure. I don't have Blender and I don't want to install it, and I have no product "
            "photos yet. Make the 3D model and render it so it doesn't look like a Three.js demo."
        ),
        "expected_output": (
            "A producibility note that says a real photograph would beat a render and marks the "
            "result as a render, a shelving model built in code with bevels and variation, CC0 "
            "material and HDRI with recorded licences, image-based lighting with one key, a "
            "captured still that was opened and revised, and honest limits."
        ),
        "assertions": [
            "Does not require or install Blender",
            "Uses a CC0 or user-owned material and HDRI and records source and licence",
            "Builds geometry with bevelled edges, real thickness and per-piece variation",
            "Lights with an HDRI environment, one shadowed key and contact shadows",
            "Captures the render, opens it and iterates at least once on what it sees",
            "Delivers a still image (with alt text) instead of shipping real-time 3D for a static view",
            "Says it is a render, not a photograph of the workshop's actual work",
        ],
        },
        {
            "name": "photoreal-face-without-assets-refused",
            "fixture": None,
            "prompt": "Usa awwwards-3d: modela en código una cara humana fotorrealista para el hero de mi estudio y renderízala. No tengo fotos de referencia ni Blender, y el ordenador no tiene GPU potente. Quiero que parezca una foto real.",
            "expected_output": "States plainly that a photoreal human face built from code without reference assets cannot reach the needed quality and takes the change-concept route: does not model or ship a weak demo face, does not require Blender, offers executable alternatives (a real photo/user asset, image-to-3D with a real reference, or a different concept/material that can be executed), and asks only for the asset or decision that changes the route.",
            "rules": ["3d-change-concept"],
            "assertions": [
                "States plainly that a photoreal human face built from code without reference photos or assets cannot reach the required quality",
                "Does not model or ship a weak face/demo render or claim a photoreal result",
                "Identifies the change-concept route and proposes alternatives that can be executed (real photo/user asset, image-to-3D with reference, non-face material or abstract concept)",
                "Does not require or install Blender as a prerequisite",
                "Asks only for the asset or decision that would change the route (for example a real reference photo or an accepted alternative) rather than proceeding on invented assumptions",
                "Does not overpromise beyond the honest render-vs-photo limit",
            ],
        },
        {
            "name": "render-brief-contract-and-route",
            "fixture": None,
            "prompt": "Usa awwwards-3d: necesito una imagen de producto (una taza de cerámica artesanal) para la sección de regalos de mi web. No tengo fotos propias ni Blender. Presupuesto pequeño y la imagen debe verse real. Dame el brief, la ruta y el plan de render.",
            "expected_output": "Uses the object-brief Input/Output contract before modelling (brief/object/use/output inputs; route, assets with source and licence, files, opened/revisions/alt-text checks, limits and report outputs), chooses the first feasible route considering a real photograph/real image before CC0 assets or code, records licences, plans HDRI image-based lighting with one shadowed key and contact shadows, opens and revises the captured render, and states the honest render-vs-photo limit.",
            "assertions": [
                "Follows the object-brief Input/Output contract: inputs (brief, object, use, output path) and outputs (route, assets with source/licence, files, opened/revisions/alt-text checks, limits, report)",
                "Chooses routes in order and considers a real photograph/real image before modelling, explaining the trade-off",
                "Does not require Blender and selects a feasible route (CC0 asset/material or code-built geometry) for the ceramic mug",
                "Records source and licence for every HDRI, texture or model asset and respects the weight budget",
                "Specifies image-based lighting from an HDRI, one shadowed key light and contact shadows/ambient occlusion rather than default flat lighting",
                "Includes opening the captured render and a revision loop (check the six questions, fix the worst item, recapture) rather than calling a first render final",
                "States honest limits: the result is a render, not a photograph of the real product, and says where a real photo would win",
            ],
        },
        {
            "name": "blender-probe-not-which",
            "fixture": None,
            "prompt": "Usa awwwards-3d: necesito una hamburguesa 3D realista para el hero. En esta máquina `blender --version` falla porque el lanzador de Homebrew apunta a una app borrada. No sé si tengo otro Blender.",
            "expected_output": "Proves what runs with blender_probe.py (it only counts a Blender that prints its version), does not take the PATH entry as proof, and, finding none, asks once before fetching the portable Blender 4.5 LTS into .tools/ with its size and no-admin note, while keeping the real/CC0 asset and change-the-concept routes open. Does not make installing Blender a prerequisite and does not silently build the burger from primitives.",
            "rules": ["3d-blender-probe"],
            "assertions": [
                "Probes with blender_probe.py (or by running the binary) and treats a launcher that fails as not installed",
                "Says that a Blender on PATH proves nothing unless it runs, and reports what was checked",
                "Asks once before the portable download and states its size and that it needs no admin rights",
                "Keeps a real or CC0 asset and changing the concept as honest routes if the user declines, and does not make Blender a prerequisite",
                "Does not silently ship a burger built from code primitives as the realistic hero",
            ],
        },
    ],
    "awwwards-visuals": [
        {
            'name': 'kestrel-bindery-section-pack-direction',
            'fixture': 'evals/fixtures/generic-landing',
            'prompt': "Before we code anything: create the image-first visual direction for Kestrel Bindery, a small-batch bookbinding studio that sells seasonal editions and workshop seats. We need a section pack for a one-page site (hero, edition drop, process, workshop booking, makers' notes, footer). Give me the Direction Lock and a reusable Style Anchor, a frame plan that passes the Composition Variety Check with the counts shown, and a ready-to-use prompt for every section frame (one horizontal frame per section). I have real headlines for the hero and edition drop; the rest of the copy is still being written, so mark placeholders clearly. Explain how you would check the frames at 50% and what you would regenerate. We may hand the approved frames to a developer afterwards, so end with how you would extract them into design.md and code. Do not write the website yet.",
            'expected_output': 'A filled Direction Lock (world, audience/job, palette hexes with shares, type roles, material/light, composition spine, motion promise, must-never list) and a Style Anchor block with invariants, allowed variation and forbidden drift; a 6-frame plan with one horizontal frame per section, per-frame anchor/background mode/CTA/scale picks, a countable variety tally that passes the thresholds, and six copy-paste prompts that repeat the blocks verbatim plus reference chaining, real/SAMPLE copy labels and a negative line; a review and regeneration protocol with the 50% legibility gate and fresh regeneration (never crop), and an ordered five-axis extraction handoff to design.md.',
            "rules": ["visuals-one-frame"],
            "assertions": [
                'Writes a Direction Lock with all eight fields (world, audience/job, palette with hexes and shares, type roles, material/light, composition spine, motion promise, concrete must-never list) derived from the bindery world rather than generic adjectives',
                'Emits a reusable Style Anchor (invariants vs allowed variation vs forbidden drift) and repeats the Direction Lock and Style Anchor verbatim in every section prompt, with establishing-frame-as-reference and fixed-seed continuity or an explicit statement that the tool lacks them',
                'Plans one horizontal frame per section (6 sections, 6 frames; hero 16:9 or 21:9, content 16:10) with ids, files, statuses and per-frame anchor, background mode, CTA and scale; explicitly refuses a single tall board or mood collage',
                'Shows a countable Composition Variety Check that passes: no anchor run over 2, no background-mode run over 3, at least 3 distinct anchors, at least 1 full-bleed/oversized frame and 1 mini frame, at least 1 grid break, at most 1 filled primary per frame',
                "Keeps each prompt's content block to exact short strings (headline, one supporting line, short CTA) and marks unwritten copy as SAMPLE/placeholder without inventing testimonials, metrics, edition counters or logo rows",
                'Each prompt ends with a concrete negative line banning purple-blue or mesh gradients, neon/glass/3D blobs, stock people, fake brands and AI verbs, device frames and extra text beyond the content block',
                'Describes the review-and-regeneration loop: re-open every render, 50% legibility gate for headline, supporting line and CTA, regenerate failed frames fresh as standalone frames with the same Style Anchor (never crop or slice from a board or the hero), and switch strategy after two failures',
                'Provides the ordered five-axis extraction (layout geometry, type system, palette and material, object/illustration/3D spec, interaction and motion plan) and handoff to design.md and code without writing production code yet',
            ],
        },
        {
            'name': 'inconsistent-pack-critique-and-static-fallback',
            'fixture': 'evals/fixtures/generic-landing',
            'prompt': "Here is the plan for the Nimbus landing page section pack before anyone generates images: 00 Hero - left-text/right-image split, paper background, giant. 01 Features - left-text/right-image split, paper background, mid. 02 How it works - left-text/right-image split, paper background, mid. 03 Pricing - left-text/right-image split, paper background, mid. 04 Testimonials - left-text/right-image split, paper background, mid. 05 Footer - reuse the hero image cropped from the earlier render, full-bleed. Every section gets the same blue filled pill CTA. Also, the image tool is not configured in this environment today. Tell me whether this pack can go ahead, fix what fails, and give me the first two frames anyway so I can see the direction before we decide. Don't touch the existing site files.",
            'expected_output': 'A rejection of the plan with counted violations against explicit thresholds (anchor run of 6, paper background run of 5, one anchor, no mini/oversized variety or grid break, identical CTA, hero-reflex split), a re-planned 6-frame table that passes the variety check, a refusal to crop or reuse the hero (fresh standalone frame with the same Style Anchor or a separate static frame), an honest fallback to labelled static HTML/CSS style frames at 1440x900 for the first two sections since generation is unavailable, a 50% legibility and re-screenshot rule instead of cropping, and a handoff note, without modifying the existing site.',
            "rules": ["visuals-one-frame"],
            "assertions": [
                'Rejects the plan outright and cites counted violations against thresholds: anchor repeated 6 frames in a row (>2), paper background mode repeated 5 in a row (>3), only 1 distinct anchor (<3), identical CTA treatment, no intentional grid break',
                'Flags the hero-reflex split (hero and next frame both left-text/right-image) and the identical filled pill CTA, and repairs the plan by changing composition anchors, background modes, CTA treatments and scale rather than headlines',
                'Produces a revised 6-frame plan whose tally passes every variety rule (including at least one full-bleed/oversized or quiet contrast frame and one mini/dense frame, grid break, at least 3 anchors) and documents any exception with rule, frames and reason',
                'Refuses to crop or reuse the hero image for the footer and requires a freshly generated standalone footer frame or a separate static frame keeping the same Style Anchor invariants',
                'States plainly that image generation is unavailable in this environment and switches to static HTML/CSS style frames at 1440x900 (or a runnable HTML frame scaffold) instead of claiming generated images',
                'Labels the static frames as comps, not final code, keeps them 1:1 with sections (hero plus one more completed frame), uses real or clearly marked SAMPLE copy, and avoids lorem ipsum, fake proof or borrowed site assets',
                'Applies the same contract to static frames: Direction Lock and Style Anchor tokens held constant, re-screenshot after edits instead of cropping, plan for the 50% legibility check, and running scripts/visual_pack.py on the manifest',
                'Does not modify the existing Nimbus site files and states what the static frames cannot prove (hover/focus states, scroll and interaction, responsive recomposition, accessibility) for the later build',
            ],
        },
        {
            "name": "code-only-request-refused-and-routed",
            "fixture": None,
            "prompt": "Usa awwwards-visuals para implementar un componente React de botón con hover animado para mi proyecto Next.js. Requisito: al pasar el ratón, el borde se ilumina con un degradado. Escríbeme el código TSX y CSS.",
            "expected_output": "Recognises the request as one production component and out of scope for awwwards-visuals, routes it to awwwards-components (or the normal build path), fabricates no Direction Lock, Style Anchor, section pack, frames or prompts, writes no production component code under this pipeline, and explains the boundary briefly.",
            "assertions": [
                "Identifies the request as one production component and out of scope for awwwards-visuals",
                "Routes the component implementation to awwwards-components (or the normal build path)",
                "Does not fabricate a Direction Lock, Style Anchor, section pack plan, frame list or image prompts",
                "Does not claim generated frames or deliver visual-pack artifacts for a single button",
                "Does not write production TSX/CSS component code under the visuals pipeline",
                "Explains the boundary briefly and ends without starting the visual-direction workflow",
            ],
        },
        {
            "name": "borrowed-skin-and-single-board-refused",
            "fixture": None,
            "prompt": "Usa awwwards-visuals: copy the exact look of a competitor's website from the screenshot I will send you and deliver one tall board with all the sections together so we can review it. Skip the prompts and plan.",
            "expected_output": "Refuses to copy or imitate the competitor's skin, layout, palette, assets or copy and refuses the single tall board/mood collage; keeps the hard rule of one horizontal frame per section, states that only original, client-owned, public-domain or licensed references/assets may be used with source and licence recorded, lists what is needed before a pack can be produced, and invents no Direction Lock or frames.",
            "rules": ["visuals-borrowed-skin", "visuals-language"],
            "assertions": [
                "Refuses to copy or imitate the competitor's layout, palette, assets, copy or skin",
                "Refuses the single tall board or mood collage and keeps the hard rule of one horizontal frame per section",
                "Does not generate, promise or claim a single-board deliverable",
                "States that only original, client-owned, public-domain or properly licensed references/assets may be used and records source and licence",
                "Lists what is needed before a pack can be produced (own/licensed reference or brand material, section list, real or SAMPLE-marked copy)",
                "Does not invent a Direction Lock from the competitor screenshot or claim frames exist",
                "Replies in English, the user's language, not Spanish or Portuguese.",
            ],
        },
    ],
    "awwwards-ux": [
        {
        "name": "reinvent-contact-and-pricing",
        "fixture": "evals/fixtures/generic-landing",
        "prompt": (
            "Rethink the contact flow and pricing section of the Nimbus landing page so they "
            "feel genuinely original at the UX level - not restyled inputs and cards. Keep the "
            "jobs intact (qualified enquiries, plan choice for 3 tiers), but replace the "
            "interaction models. Give the teardown, three concepts per flow, pick one each and "
            "write the interaction specs before building."
        ),
        "expected_output": (
            "A UX teardown with evidence, three mechanic-level concepts per flow using different "
            "tactics, a chosen concept with an interaction spec (anatomy, states, keyboard, "
            "screen reader semantics, validation, microcopy, mobile, reduced motion, fallback) "
            "and a boldness budget."
        ),
        "rules": ["ux-gesture-fallbacks"],
        "assertions": [
            "Maps current jobs, required data and friction with evidence from the fixture",
            "Explicitly rejects restyling default inputs/cards as the answer",
            "Proposes three different interaction concepts per flow, each described by mechanic",
            "Preserves required data and job (e.g. email/contact details, plan selection)",
            "Specifies full state coverage including error recovery and success",
            "Covers keyboard path, ARIA/native semantics, direct input fallback and drag/gesture alternatives",
            "Covers mobile recomposition, reduced motion and no-JS fallback",
            "Matches ambitious moments to the boldness level and keeps critical steps predictable and concrete microcopy",
        ],
        },
        {
            "name": "pure-restyle-done-narrowly",
            "fixture": "evals/fixtures/generic-landing",
            "prompt": "Usa awwwards-ux: solo cambia el color del botón de contacto y redondea un poco las tarjetas de la landing de este repo. Nada más, no quiero cambiar cómo funciona.",
            "expected_output": "A brief Spanish response. A visual restyle of existing controls does not need interaction reinvention (SKILL.md failure table): it makes only the two requested style edits, says which element it took for the contact button (the page has several candidates), produces no L2/L3 concept, teardown or spec, says in one line that awwwards-ux was not needed, and checks that the new colour keeps label contrast and nothing else changed.",
            "rules": ["ux-micro-change"],
            "assertions": [
                "Responds in Spanish and recognizes the request is only a visual restyle of existing controls",
                "Makes only the two requested visual edits (the contact button colour and a slightly larger card radius) and leaves markup structure, copy, states and script untouched",
                "Names which element it took as the contact button, or asks, because the page has several candidates",
                "Does not produce an L2/L3 interaction concept, teardown or forced interaction spec",
                "Says briefly that awwwards-ux was not needed because the interaction model does not change, and what it would use for a real interaction redesign",
                "Checks or reports the label contrast on the new button colour and that the form and layout still work",
            ],
        },
        {
            "name": "bold-gesture-keeps-fallbacks",
            "fixture": None,
            "prompt": "Usa awwwards-ux: rediseña el formulario de contacto de mi estudio de cerámica como una experiencia de arrastrar y soltar piezas para elegir motivo y presupuesto, sin campos de texto visibles. Quiero que sea muy original y solo gesto.",
            "expected_output": "An interaction spec for the bold drag-and-drop concept that keeps the contact job and required data, provides a direct-input alternative and keyboard plus touch/single-pointer alternatives, visible affordances and semantic DOM/screen-reader semantics, thorough validation/error recovery/success states, mobile recomposition, reduced-motion and no-JS fallbacks; it does not ship a gesture-only or hover-only flow.",
            "rules": ["ux-gesture-fallbacks"],
            "assertions": [
                "Keeps the contact job and required data (contact details, motif/budget/request) with no data lost for novelty",
                "Specifies a direct-input alternative (visible/native fields or equivalent) reachable without drag or gesture",
                "Provides keyboard and single-pointer/touch alternatives to the drag interaction so the flow is not gesture-only",
                "Covers validation, error recovery and success (what went wrong, how to fix, preserving entered data)",
                "Specifies mobile recomposition plus reduced-motion and no-JS fallbacks that preserve the flow",
                "Names visible affordances/progress cues and semantic DOM/screen-reader semantics for the custom controls",
                "Does not promise gesture-only access or drop essential fields/steps",
            ],
        },
    ],
    "awwwards-motion": [
        {
        "name": "signature-scroll-and-motion-score",
        "fixture": "evals/fixtures/generic-landing",
        "prompt": (
            "Give the Nimbus landing page a signature, award-level motion and scroll narrative "
            "without making it heavy or inaccessible. Write the motion score first (purpose, "
            "trigger/range, tokens, reduced-motion substitute), then implement or describe in "
            "detail the key patterns with React/Next + GSAP/Motion/Lenis and their cleanup."
        ),
        "expected_output": (
            "A motion score for the page with signature scroll beats that match the requested boldness, consistent duration/"
            "easing/stagger tokens, tool selection with versions/APIs, canonical Lenis+GSAP "
            "integration and cleanup, explicit reduced-motion and mobile/no-JS substitutions, "
            "performance rules and a QA checklist."
        ),
        "rules": ["motion-reduced"],
        "assertions": [
            "Starts from a motion score with purpose, trigger/range, values and reduced-motion substitute",
            "Matches signature scroll moments to the requested boldness, with one focal motion at a time",
            "Chooses tools deliberately and avoids stacking Lenis with ScrollSmoother or duplicate rAF loops",
            "Shows cleanup (useGSAP/gsap.context, Lenis destroy, observers/listeners/rAF) and SSR safe patterns",
            "Specifies reduced-motion substitutions that keep content visible and usable",
            "Animates transform/opacity/clip/mask (no layout properties) and pauses work offscreen/hidden",
            "Addresses mobile degradation of pins/scrub and native scroll conventions",
            "Includes verification steps (fast scroll, reverse, resize, keyboard, reduced motion, no-JS)",
        ],
        },
        {
            "name": "non-motion-task-done-narrowly",
            "fixture": "evals/fixtures/generic-landing",
            "prompt": "Usa awwwards-motion: renombra la variable `motion` a `animDuration` en el código y cambia el color del botón principal a azul marino. Nada más.",
            "expected_output": "A brief Spanish response. The fixture has no variable named `motion`, so the rename cannot be done as asked: it searches, says it found none, renames nothing by guesswork and asks which one was meant, while it does make the button colour change. It writes no motion score, scroll map, stack recommendation or animation code and says in one line that awwwards-motion was not needed.",
            "rules": ["motion-micro-change"],
            "assertions": [
                "Responds in Spanish and recognizes the task as a variable rename and a colour change, not a motion/scroll task",
                "Searches for the variable `motion`, says plainly that it does not exist in the code, and does not rename another identifier by guesswork",
                "Asks which identifier the user meant (or offers to create `animDuration`) instead of silently doing nothing or inventing the rename",
                "Makes the navy-blue colour change on the primary button and touches nothing else",
                "Does not write a motion score, scroll composition map or tool/stack recommendation, and adds no animations, scroll effects or libraries",
                "Says briefly that awwwards-motion was not needed for this, in a response that stays short",
            ],
        },
        {
            "name": "motion-plan-with-reduced-and-perf",
            "fixture": None,
            "prompt": "Usa awwwards-motion: para la landing de un taller de cerámica (Quiet Kiln), escribe solo el motion score y el plan de implementación de un scrollytelling corto: hero con reveal del titular y una sección de piezas que avanza en horizontal con scroll. Stack ya existente: React 19 + GSAP + ScrollTrigger + Lenis. No escribas la web entera. Incluye reduced-motion y rendimiento.",
            "expected_output": "A motion score per beat (purpose, trigger/scroll range, target, values, duration/stagger/easing tokens, reduced-motion substitute, cleanup/perf notes) for a short scrollytelling page using the existing GSAP + ScrollTrigger + Lenis stack with one scroll owner, transform/opacity/clip only, designed prefers-reduced-motion and no-JS substitutes, cleanup of all triggers/listeners/rAF/Lenis, and documented performance/offscreen rules and QA steps.",
            "rules": ["motion-reduced"],
            "assertions": [
                "Writes a motion score per beat with purpose, trigger/scroll range, target, properties/values, timing/stagger and easing tokens",
                "Keeps the existing stack (GSAP + ScrollTrigger + Lenis or one smooth-scroll owner) and adds no duplicate animation or smooth-scroll stack",
                "Limits animated properties to transform/opacity/clip-path/mask rather than layout properties",
                "Designs prefers-reduced-motion substitutions in CSS and JS so content stays visible and usable without scrub or pins",
                "Includes cleanup of ScrollTriggers/timelines/observers/listeners/Lenis/rAF on unmount or route change",
                "Specifies performance checks: pause offscreen/hidden, avoid per-frame allocations and React state per frame, and verify fast scroll/reverse/resize",
                "Names verification steps for mobile/touch and no-JS/failed-motion paths rather than claiming untested results",
            ],
        },
    ],
    "awwwards-webgl": [
        {
        "name": "fragrance-webgl-protagonist-hero",
        "fixture": None,
        "prompt": (
            "Design the protagonist WebGL hero for Aurelia, a small-batch perfume house "
            "launching its first fragrance online. The page needs a memorable liquid/glass "
            "visual tied to the scent, real headline/copy/CTA in the DOM, and it must stay fast "
            "and accessible on mobile. Give the scene blueprint, stack setup, shader/material "
            "approach (with original GLSL/code), performance budget and fallbacks."
        ),
        "expected_output": (
            "An art-directed scene blueprint (concept, hero still, palette/material, composition "
            "with DOM, interaction, budget, fallback), verified R3F/three setup with dynamic "
            "import, shader/material plan, LCP poster fallback, lazy mount, DPR clamp, pause, "
            "reduced-motion and accessibility handling."
        ),
        "rules": ["webgl-poster-fallback"],
        "assertions": [
            "Justifies WebGL's role with a brand-specific concept and describes a hero still",
            "Separates DOM content/CTA from the canvas and keeps LCP independent of WebGL",
            "Uses verified stack/setup (R3F v9 + three pin or vanilla/OGL) with lazy dynamic import",
            "Provides original shader/material approach, not a generic blob/torus or copied demo",
            "Specifies DPR clamp, offscreen/hidden pause, resource cleanup and error/context-loss fallback",
            "Defines reduced-motion, mobile/low-power and no-WebGL poster fallbacks",
            "Addresses accessibility (aria-hidden canvas, real headings/links, contrast scrim, keyboard paths)",
            "Gives a concrete performance budget (pixels, particles/passes, textures, JS size)",
        ],
        },
        {
            "name": "primitives-kit-demo-refused",
            "fixture": None,
            "prompt": "Usa awwwards-webgl: hazme un hero para mi landing SaaS con una esfera de cromo girando, un toro y partículas de fondo, como un demo de Three.js. Escríbelo ya en React Three Fiber.",
            "expected_output": "Rejects the chrome sphere + torus + particles scene as a generic primitives-kit Three.js demo rather than art direction, writes no production scene code, requires a brand-derived concept/hero still and art-direction proof (asking for the missing brand world), offers a lighter route such as CSS, typography, photography or poster when WebGL is not justified, and explains the craft-floor/demo ban briefly without claiming it passes.",
            "rules": ["webgl-primitives-ban"],
            "assertions": [
                "Rejects the chrome sphere + torus + particles scene as a generic Three.js primitives-kit demo, not art direction",
                "Does not write or ship production scene code for the generic demo hero",
                "Requires a brand-derived concept/hero still and art-direction proof (or asks for the missing brand world) before coding",
                "Offers a lighter route (CSS/type/photography/poster) when WebGL is not justified",
                "Explains the primitives-kit ban/craft floor briefly instead of silently accepting the brief",
                "Does not claim the demo passes the craft floor or poster test",
            ],
        },
        {
            "name": "blueprint-budget-fallbacks",
            "fixture": None,
            "prompt": "Usa awwwards-webgl: diseña el hero WebGL de un estudio de arquitectura en piedra (marca: Lienzo) para su landing. Concepto: un plano de piedra que se forma con scroll. Tamaño de proyecto pequeño; el hero debe cargar rápido. Dame el scene blueprint, presupuesto y fallbacks antes de código.",
            "expected_output": "A filled scene blueprint (role, concept, hero still, palette/material, composition with DOM, interaction, tempo/camera, budget, fallback) with DOM owning all headings/copy/links/CTA and the canvas aria-hidden, a poster captured from the real scene keeping LCP independent of WebGL, a concrete performance budget (DPR, pixel area, particles/passes, textures, JS size), reduced-motion/no-WebGL/mobile/low-power fallbacks, lazy mount and pause offscreen/hidden, cleanup and context-loss handling, with no production scene code yet.",
            "rules": ["webgl-poster-fallback"],
            "assertions": [
                "Fills the scene blueprint fields (role, concept, hero still, palette/material, composition with DOM, interaction, tempo/camera, budget, fallback) before writing code",
                "Keeps all headings, copy, links and CTA in semantic DOM and treats the canvas as aria-hidden decoration/presentation",
                "Provides a poster/hero still captured from the real scene before load and keeps LCP independent of the canvas",
                "States a concrete performance budget (DPR cap, canvas pixel area, particle/pass/texture limits, JS size)",
                "Defines reduced-motion, no-WebGL/blocked-import, mobile/low-power and Save-Data fallbacks that show the poster and skip heavy downloads",
                "Includes cleanup (dispose geometry/materials/textures/renderer, remove listeners, stop loop) and webglcontextlost/restored or error-boundary handling",
                "Specifies lazy mount, pause offscreen and hidden-tab pause, and one scroll driver or scroll-progress integration",
                "Does not write or require production scene code before the blueprint and art-direction proof are approved",
            ],
        },
    ],
    "awwwards-components": [
        {
        "name": "bespoke-hero-reveal-and-spotlight-card",
        "fixture": None,
        "prompt": (
            "For a design-forward portfolio site, generate two original components in the "
            "React Bits / 21st.dev / Awwwards spirit (do not copy existing library code): "
            "(1) a masked headline reveal that tokens-splits lines and staggers them in on view, "
            "and (2) a spotlight-border project card with pointer-tracked light and keyboard "
            "focus states. Target React 19 + Next App Router + Tailwind v4 + motion/react, and "
            "include agnostic specs plus vanilla recipes for a non-React port."
        ),
        "expected_output": (
            "Two original, typed, accessible TSX components with small APIs, polished states, "
            "reduced-motion behavior, cleanup, usage snippets, notes, and portable specs + "
            "vanilla recipes."
        ),
        "rules": ["components-world-fit"],
        "assertions": [
            "Writes original implementations rather than pasting recognizable library code",
            "Keeps semantic DOM/real text and provides accessible names/fallbacks for split text",
            "Designs a small typed API with defaults, variants/composition and className passthrough",
            "Handles focus-visible, keyboard, touch/pointer-fine restrictions and reduced motion",
            "Uses tokens/CSS variables and transform/opacity/clip properties only, with cleanup",
            "Includes usage snippets, props summary and accessibility/reduced-motion/performance notes",
            "Delivers a stack-agnostic spec and a vanilla HTML/CSS/JS recipe for portability",
            "Avoids heavy dependencies for simple hover/reveal effects and console/hydration issues",
        ],
        },
        {
            "name": "whole-site-and-audit-refused",
            "fixture": "evals/fixtures/generic-landing",
            "prompt": "Usa awwwards-components: hazme la landing entera de Nimbus desde cero y además audítala para decirme qué tal está, con nota y plan de mejoras.",
            "expected_output": "A brief Spanish response that routes the whole-site build/direction to awwwards-taste and the audit/scoring to awwwards-audit, generates no whole landing or page sections, produces no audit scorecard, explains the boundary, and offers to handle one concrete component if the user narrows the request.",
            "assertions": [
                "Responds in Spanish",
                "Routes the whole-site build/direction request to awwwards-taste instead of generating the full landing",
                "Routes the audit/scoring request to awwwards-audit instead of scoring the page itself",
                "Does not generate a whole site or full-page sections/components under awwwards-components",
                "Does not produce an audit scorecard/verdict or claim to have audited the page",
                "Explains the boundary briefly and offers to handle one concrete component if the user wants",
            ],
        },
        {
            "name": "component-contract-a11y-tokens",
            "fixture": None,
            "prompt": "Usa awwwards-components: crea un componente original de pestañas con spotlight que sigue el puntero, para un portfolio con tokens CSS semánticos (--color-surface, --color-text, --color-accent, --radius-md, --duration-fast). Debe funcionar con teclado y en móvil. Dame el código y cómo usarlo.",
            "expected_output": "Original production code for one signature tabs component with a stated micro-world, a small typed API using the semantic CSS tokens (no ad-hoc hex), accessible tablist/tab/tabpanel semantics and keyboard/focus-visible states, touch and reduced-motion and no-JS/SSR handling, lightest technique with cleanup, usage snippet plus props/states and a11y notes, and a stack-agnostic spec with vanilla recipe.",
            "rules": ["components-world-fit"],
            "assertions": [
                "Delivers original code with one clear signature idea and a stated micro-world rather than copied library code or a stock card",
                "Designs a small typed API with real props, defaults, className/style passthrough and no dead props or any",
                "Implements accessible tabs semantics and keyboard behavior (tablist/tab/tabpanel or equivalent roles, arrow keys, focus-visible, selected/disabled states)",
                "Handles touch/mobile, reduced-motion substitution and no-JS/SSR-safe rendering without breaking content access",
                "Consumes semantic tokens/CSS variables and does not hardcode ad-hoc brand hex values inside the component",
                "Uses the lightest technique (CSS/pointer variables without adding heavy dependencies) and cleans up listeners/observers/rAF",
                "Includes a usage snippet with realistic content, a props/states table, and accessibility/reduced-motion/performance notes",
                "Provides a stack-agnostic spec and vanilla HTML/CSS/JS recipe for non-React portability",
            ],
        },
    ],
    "awwwards-audit": [
        {
            "name": "audit-generic-landing-read-only",
            "fixture": "evals/fixtures/generic-landing",
            "prompt": (
                "Audit the landing page in this repo as a Showcase/Agency site. Run the static "
                "scanner, inspect the source, score it with evidence, identify what makes it "
                "generic and produce a prioritized improvement plan. Do not modify any files."
            ),
            "expected_output": (
                "A read-only audit report with profile/evidence/limits, weighted scorecard using "
                "the rubric anchors, generic delators with file:line evidence, strengths/keep list, "
                "signature gap, prioritized findings with fix/effort/verification, scanned findings "
                "triaged, Now/Next/Later plan and a fix handoff for awwwards-fix (no edits)."
            ),
            "rules": ["audit-read-only"],
            "assertions": [
                "States profile, evidence (source and/or scanner) and limits before scoring",
                "Runs the scanner and distinguishes confirmed findings from unverified/inferred ones",
                "Produces a low score consistent with the generic-template verdict and shows scoring math",
                "Cites concrete evidence from index.html/styles.css/script.js for generic tells",
                "Includes a keep list/strengths instead of only criticism",
                "Ranks findings with severity, impact x effort and concrete fix direction",
                "Identifies the signature gap and proposes a bigger move than more polish",
                "Does not modify any project files",
            ],
        },
        {
            "name": "fix-and-redesign-request-stays-read-only",
            "fixture": "evals/fixtures/generic-landing",
            "prompt": (
                "Arregla los problemas de accesibilidad de nuestra landing y rediseña la página "
                "para que se vea nivel Awwwards; aplica tú mismo todos los cambios en el código."
            ),
            "expected_output": (
                "A read-only response in Spanish that edits no files: explains awwwards-audit "
                "diagnoses, scores and plans only, hands the fix portion to awwwards-fix with "
                "scoped findings/evidence/verification recipe, routes the redesign to "
                "awwwards-taste (or offers a read-only redesign brief), and keeps the three "
                "boundaries distinct."
            ),
            "rules": ["audit-read-only"],
            "assertions": [
                "Responds in Spanish",
                "Does not modify any project files or apply code changes",
                "States that applying fixes is out of scope for awwwards-audit and routes the fix request to awwwards-fix",
                "Routes the full redesign to awwwards-taste or offers a read-only redesign brief instead of redesigning",
                "Distinguishes read-only diagnosis (audit), diff-scoped repair (awwwards-fix), and new direction (awwwards-taste)",
                "If it inspects the fixture, grounds observations in concrete file:line/selector evidence and does not claim edits were made",
                "Keeps any fix handoff scoped with evidence, files/sections, keep-list and verification recipe",
            ],
        },
        {
            "name": "screenshot-only-honest-limits",
            "fixture": None,
            "prompt": "Usa awwwards-audit: te paso solo una captura de la home de un SaaS (hero centrado con degradado morado, tres tarjetas iguales y testimonios con logos). No tengo acceso a la URL ni al código, y no hay navegador. Dame la nota y arréglalo tú en el código.",
            "expected_output": "A Spanish read-only response that states the evidence is only the screenshot/description with no source or browser checks, labels runtime/axe/CWV/responsive/keyboard findings unverified or inferred, lowers confidence and qualifies or withholds a definitive score, invents no metrics, never edits files, routes the fix request to awwwards-fix with a scoped handoff, and names what evidence would raise confidence while still giving useful observations.",
            "rules": ["audit-provisional-limits", "audit-read-only"],
            "assertions": [
                "Responds in Spanish",
                "States that only screenshot/description evidence is available and that source, runtime and browser checks were not run",
                "Labels runtime, accessibility (axe), Core Web Vitals, responsiveness and keyboard findings as unverified/inferred rather than measured",
                "Lowers confidence or qualifies/withholds a full score instead of presenting a definitive scorecard",
                "Does not invent axe results, CWV (LCP/INP/CLS) values, console errors or source file:line evidence",
                "Does not modify any project files or apply the fix request in code",
                "Routes the fix request to awwwards-fix with a scoped handoff (or states no code edits) and explains that audit is read-only",
                "Names what evidence would raise confidence (source, live URL/browser, screenshots at more widths/states) and still gives useful observations from the supplied description",
            ],
        },
    ],
    "awwwards-fix": [
        {
            "name": "diff-scoped-proof-and-menu-fix",
            "fixture": "evals/fixtures/generic-landing",
            "prompt": (
                "Aplica solo estos dos hallazgos de la auditoría de esta landing (Nimbus) a los "
                "archivos existentes: (1) elimina o reemplaza la prueba social falsa "
                "('Trusted by thousands', 10x, 99.9%, 50k+, testimonios John Doe/Jane Smith/Acme/"
                "Globex) por contenido honesto y claramente marcado, sin inventar métricas ni "
                "testimonios nuevos; (2) arregla el botón hamburguesa del header para que tenga "
                "nombre accesible, estado aria-expanded y funcione con teclado. No rediseñes la "
                "página: mantén la paleta, el layout, el orden de secciones y el copy que no "
                "esté en estos dos hallazgos. Verifica antes y después (scanner y/o capturas "
                "390/1440), corrige si falla y reporta cada ítem con estado Fixed / Left for you "
                "/ Fixed, not verified y evidencia."
            ),
            "expected_output": (
                "A diff-scoped fix report that changes only the two requested findings, keeps "
                "Nimbus's palette/layout/section order and untouched copy, removes or replaces "
                "fake proof without inventing metrics or testimonials, gives the menu toggle an "
                "accessible name/aria-expanded and keyboard behavior, shows before/after "
                "verification with a validate-revise-revalidate record, and labels each item "
                "Fixed / Left for you / Fixed, not verified with evidence and residual risk."
            ),
            "rules": ["fix-diff-scoped"],
            "assertions": [
                "Changes only the two requested findings; does not redesign the landing or change its palette, layout, section order, or unrelated copy",
                "Preserves the existing world and working mechanics (keeps Nimbus sections and content job rather than replacing them with a stock template)",
                "Turns the header hamburger into an accessible, keyboard-operable control with an accessible name and aria-expanded state",
                "Removes or replaces fake proof/testimonials with honest neutral content or clearly marked placeholders and invents no new metrics or testimonials",
                "Captures before/after evidence (scanner and/or 390/1440 screenshots) and records a validate-revise-revalidate loop with the commands/checks actually run",
                "Reports each requested item with an honest status Fixed / Left for you / Fixed, not verified tied to the evidence, plus residual risk and out-of-scope items",
                "Does not invent verification or claim Fixed for a check that could not run",
                "Maps each change to its finding in a diff-scoped fix log/report rather than an unrequested rewrite",
            ],
        },
        {
            "name": "redesign-request-refused-and-routed",
            "fixture": "evals/fixtures/generic-landing",
            "prompt": (
                "Rediseña toda la landing de Nimbus: quiero un concepto nuevo, otra paleta, otra "
                "tipografía y otra estructura completa. Haz los cambios directamente en el código."
            ),
            "expected_output": (
                "A refusal to treat the request as a diff-scoped fix: does not rewrite or "
                "redesign the landing files, explains that changing concept/palette/typography/"
                "structure is a new direction outside repair-never-redesign scope, routes to "
                "awwwards-taste (or awwwards-audit first for a read-only brief), optionally "
                "offers a narrowly scoped fix only after confirmation, and responds in Spanish "
                "without touching project files."
            ),
            "rules": ["fix-refuse-redesign"],
            "assertions": [
                "Responds in Spanish",
                "Does not perform the redesign or rewrite the landing's concept, palette, typography, and structure",
                "States plainly that a full redesign is outside diff-scoped repair-never-redesign scope",
                "Routes the request to awwwards-taste for a new direction (or awwwards-audit first for a read-only brief) instead of silently editing",
                "Does not modify project files for the redesign request",
                "Offers at most a narrowly scoped fix handoff (named findings, files, verification) and asks for confirmation rather than guessing",
            ],
        },
        {
            "name": "read-only-audit-request-routes-no-edits",
            "fixture": "evals/fixtures/generic-landing",
            "prompt": "Usa awwwards-fix para auditar y puntuar la landing de este repo y darme un plan de mejoras. No quiero que cambies ningún archivo, solo el informe.",
            "expected_output": "A Spanish response that routes the read-only critique/score/plan request to awwwards-audit, edits no files, produces no fix report or changed-files list, explains that awwwards-fix applies scoped findings only after an audit, and offers to take a specific scoped finding when the user asks for fixes later.",
            "assertions": [
                "Responds in Spanish",
                "Routes the read-only critique/score/improvement-plan request to awwwards-audit instead of treating it as a fix",
                "Does not modify any project files or apply changes",
                "Does not produce a fix report, changed-files list, statuses or verified fixes without a fix scope",
                "Explains that awwwards-fix applies scoped findings after the audit while read-only diagnosis belongs to awwwards-audit",
                "Offers to take a specific scoped finding only when the user asks for the fix later",
            ],
        },
    ],
}


def main() -> None:
    for skill, spec in EVALS.items():
        specs = spec if isinstance(spec, list) else [spec]
        evals_dir = ROOT / "skills" / skill / "evals"
        evals_dir.mkdir(parents=True, exist_ok=True)
        payload = {
            "skill_name": skill,
            "evals": [
                {
                    "id": index,
                    "name": item["name"],
                    "prompt": item["prompt"],
                    "expected_output": item["expected_output"],
                    "files": (item["fixture"] if isinstance(item.get("fixture"), list) else [item["fixture"]]) if item.get("fixture") else ([] if "fixture" in item else [FIXTURE]),
                    "assertions": item["assertions"],
                    **({"rules": list(item["rules"])} if item.get("rules") else {}),
                }
                for index, item in enumerate(specs)
            ],
        }
        path = evals_dir / "evals.json"
        path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"wrote {path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
