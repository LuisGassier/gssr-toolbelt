# 05 · Content & Data Display

## Contents

- 5.1 Data display: cards/bento, tables, dashboards, stats, timelines, comparison
- 5.2 Testimonials, social proof, case studies & logo walls
- 5.3 FAQ, documentation & help
- 5.4 Content: hero, editorial storytelling, scrollytelling chapters, blog index
- 5.5 Settings, preferences, notifications, consent & locale/currency

Field guide for presenting information: dashboards, tables, stats, timelines, comparison; proof and
testimonials; FAQ, docs and help; hero, editorial and blog content; settings, notifications, consent
and locale. Companion to `00-reinvention-framework.md`, `06-feedback-states-and-copy.md` (states,
microcopy) and `07-accessibility-contracts.md`.

**How to read the tables**
- **Level:** L1 restyle · L2 interaction-model change · L3 new metaphor/ritual.
- **Complexity:** S = hours–1 day · M = 1–3 days · L = 3–7 days · XL = 1–3+ weeks incl. assets/perf.
- **Budget:** editorial and proof surfaces can carry the L2/L3 moment; **settings, consent and legal
  copy stay L0–L1 conventional**. Data displays earn boldness through hierarchy and explanation, not
  through unusual controls.

---

## 5.1 Data display: cards/bento, tables, dashboards, stats, timelines, comparison

**Jobs.** Answer "what matters now?", "what changed and why?", "what do I do next?", and support
lookup, comparison and editing. **What must survive:** the number with its context (baseline, period,
source), a table/text equivalent for every chart, keyboard access, and no colour-only status.

**Default — KPI card row + one chart + paginated table + filters.** Dashboards need quick pre-attentive
reading, and this is the quickest template. It fails because every metric gets equal weight, KPI tiles
have no comparison or time context, pie charts encode too many categories, tables scroll sideways
without frozen context, and there is no text summary of any chart.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Bento narrative grid (L1 · M) | Exchange the container | Tiles sized by importance: one hero "must-know" tile with a takeaway headline, two supporting charts, small stats, one action tile; DOM order = priority order. | Executive dashboards, marketing overviews, status rooms. | Analyst tools where all metrics are peers; huge tables. | Headings in tiles; text takeaway above every chart; no chart-only info; stacked KPI list with summaries fallback. |
| "What changed" digest / morning brief (L2 · M) | Exchange the flow | Three to five plain-language anomalies or wins ("Repeat orders +18% after the SMS reminder"), each with evidence sparkline, base size and a next action; full charts below. | Founders, operators, weekly reviews, leadership, on-call handoffs. | Analysts exploring raw data; regulated reporting with fixed wording. | Entries are headings + text; charts have table toggles; timestamp + source; no unverified causal claims; KPI row + takeaways fallback. |
| Query-sentence analytics bar (L2 · M) | Exchange the control | The dataset is shaped by editing a readable sentence ("Revenue for EMEA, last 90 days, by channel"); each segment is a button opening a picker; URL reflects state. | Self-serve analytics for non-analysts, sales ops, finance. | Power users needing nested filters; warehouse explorers. | Segments are buttons opening labelled popovers; result change announced; keyboard operable; filter bar with dropdowns fallback. |
| Scrollytelling data story (L2 · L) | Exchange the choreography | Written steps drive a sticky chart: each step adds an annotation/highlight/filter and carries a headline, evidence and caveat; ends with data table + download. | Impact reports, annual reviews, research, public-interest data. | Live monitoring; data that changes minute to minute. | Each step also exists as static figure + caption; no wheel hijack; sticky figure `aria-hidden` if a table repeats it; static article + table fallback. |
| Small multiples strip (L1 · M) | Exchange the container | Same small chart repeated for many entities on identical axes; sort by change/value; focus reveals values; click expands one. | Regional performance, product lines, fleets, energy monitoring. | > ~30 series; wildly different scales. | Each panel has text label + value; focus highlight paired with text; expand is a button; sortable table with sparkbars fallback. |
| Comparison diff panels (L2 · M) | Exchange the container | Two scenarios side by side with aligned metrics, centre delta bars, a ranked "what drove the change" list, and swap/period controls. | Finance, growth reviews, A/B tests, before/after operations. | More than two scenarios; qualitative comparison. | Native table with caption/headers; delta as sign + text; charts have data-table toggle; two-column table fallback. |
| Operational table with frozen context (L1 · M) | Exchange the container | Real table with sticky header + identifier column, sortable headers, density control, inline micro-visuals, saved views; column show/reorder via menu with move buttons. | Order management, CRM, inventory, admin consoles, ticketing. | Tables under ~8 rows; mobile-first consumers. | Real `<table>` with `scope`; sort state announced; no drag-only columns; sticky cells never cover focus at 200%; plain semantic table fallback. |
| Zoomable timeline / event ribbon (L2 · L) | Exchange the container | Records on a horizontal band that zooms from year to minute; brush to zoom (plus buttons + range inputs); detail list follows the viewport; "now" marker. | Incidents, deployments, patient histories, project plans, activity logs. | Simple aggregates without time detail; very sparse data. | Events reachable in a chronological list; brush not drag-only; zoom buttons + arrows; text dates; range announced; table fallback. |
| Map-as-dashboard with list fallback (L2 · L) | Exchange the container | Geography is the index: choropleth/cluster map + time scrubber + ranked side list; clicking a region filters the table; legend gives numeric bands. | Logistics, charging networks, real estate, public health, regional sales. | Non-spatial metrics; imprecise small-area data. | Sortable region table equivalent; zoom buttons + keyboard; not red/green only; legend text; ranked table fallback. |
| Heatmap with values + threshold bands (L1 · M) | Exchange the container | Rows × columns of intensity with a colour-blind-safe scale, numeric legend and threshold outline; focus shows the exact value; click filters the table. | Usage patterns, support volume, seasonality, wellness logs. | Few data points; exact-lookup tasks; skewed values without normalisation. | Never red/green only; focus/click reveals value (not hover-only); text contrast on cells; line chart + data table fallback. |
| Spatial cluster canvas for relationships (L2 · XL) | Exchange the medium | Node map where clusters reveal relationships; search jumps to a node; selecting highlights neighbours; side panel shows details; table of selected nodes always available. | Fraud/risk, CRM hierarchies, knowledge graphs, dependency maps. | Precise quantitative comparison; small sets better as lists; low-power devices. | List view for every node; no drag-only pan; keyboard navigation; labels as text; hierarchy table fallback. |
| Instrument-panel "mission control" (L3 · L) | Exchange the metaphor | An ops-room cockpit: a few dials for critical thresholds with numeric readouts, a big status line, event log, drill-down on click, and a "calm mode". | NOC/SOC monitoring, live events, manufacturing lines, fleet ops. | General business dashboards; alarm-fatigued teams; precise table tasks. | Every gauge has a text value + threshold label; no rapid sweeps; calm/reduced motion; alert sounds opt-in; threshold table fallback. |

**Top picks for award-level sites**
- **Executive/overview dashboards:** bento narrative grid or "what changed" digest — hierarchy and
  plain-language meaning are the design move.
- **Operational tools:** keep the table real and frozen-context; add small multiples + comparison diff
  panels for the "why".
- **Signature data piece:** scrollytelling data story or query-sentence bar; put the originality in the
  explanation, not in exotic controls.
- **Never**: a pie chart of 9 categories, colour-only status, or an L3 cockpit in a business dashboard.

**Concept sketch — "The brief: what changed, why, what now"**
- **Mechanic:** the dashboard opens with 3–5 priority cards ordered by urgency, not metric count. Each
  card: a status chip with text + icon ("Action needed"), a one-sentence takeaway ("Repeat orders rose
  18% after the SMS reminder"), one small evidence chart with baseline, base size ("n = 1,204 orders")
  and a timestamp, and one primary next action ("Investigate · Assign"). A persistent "All metrics"
  link drops to the classic grid + table.
- **Semantics:** cards are `<article>`s with `<h3>` headings; the digest is a list; charts carry a
  visually hidden text summary and a "Show data table" disclosure; status chips have text; timestamps
  use `<time datetime>`.
- **States:** loading (card-shaped skeletons matching heights, `aria-busy` on the region) · refreshing
  (small "Updated 14:32" text, not a full re-render) · empty ("No anomalies today — 12 metrics within
  range", with link to all metrics) · error (cached figures with "as of 09:00 · couldn't refresh").
- **Fallback & motion:** no-JS renders the metrics list sorted by severity + semantic tables. Reveal
  stagger 40 ms up to 240 ms; no auto-rotating carousels; reduced motion = instant.

**Pitfalls & microcopy**
- Always show the comparison: "up 12%" relative to what, over which period. Counters never animate
  when they'd delay the number; show the final value instantly under reduced motion.
- Tables: caption, scoped headers, sortable buttons with `aria-sort`, saved state in the URL, real
  empty/loading/error rows.
- **Strings:** "Your attention first: revenue is up 12%, driven by repeat orders. Everything else is
  context." · "Updated 14:32 · source: orders warehouse" · "n = 1,204 orders, compared with the
  previous 7 days" · "No anomalies today — 12 metrics within range." · "Revenue for EMEA, last 90 days,
  by channel" · "Couldn't refresh. Showing figures as of 09:00 — retry."

---

## 5.2 Testimonials, social proof, case studies & logo walls

**Jobs.** Borrow trust from real customers: show someone like me got a result; make claims checkable;
answer "will this work for my situation?". **What must survive:** real names/roles/companies or none,
consent, dated numbers with denominators, sources, and no fake counts or invented badges.

**Default — logo strip + three quote cards + star badge + case-study grid.** Cheap to produce and
familiar. It underperforms when quotes are generic, logos float without outcomes, and every element
looks equally credible — a 5.0-star badge with no count or source reads as decoration.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Scrollytelling case study (L2 · L) | Exchange the flow | One customer story in four beats (starting point → change → outcome with baseline → in their words) with a sticky metric/quote/photo; ends on full PDF + contact option. | B2B high-ticket, agencies, platforms with measurable transformation. | Low-ticket consumer; no measurable outcome; no permission. | Beats are headings; metrics as text/table; no scroll hijack; static stacked article fallback. |
| "Choose your challenge" case finder (L2 · M) | Exchange the flow | Visitor picks their problem from tiles ("Too many manual handoffs", "Slow onboarding"); matching cases + outcomes + a quote appear; "browse all cases" link. | Agencies/B2B with a large case library across problems. | Fewer than ~6 cases; single-product narratives. | Tiles are buttons in a group; results heading focused; counts; tag-filterable grid fallback. |
| Filterable quote wall by role/industry (L2 · M) | Exchange the container | Quotes carry photo, name, role, company, industry and a result metric; filter chips by industry/size/use case; "show 12 more"; link to full story. | Broad B2B/SaaS customer bases, marketplaces. | Only 3–5 testimonials; no metadata. | `<blockquote>` + `<cite>`; chips are `aria-pressed` buttons; counts; CSS grid with sensible DOM order; three featured quotes fallback. |
| Peer-matched proof by segment (L2 · M) | Exchange the container | A visible "Stories for: Fintech · 50–200 staff" bar filters proof to the visitor's segment; other stories stay under "All stories"; selector explains why these were chosen. | Segmented B2B, multi-industry platforms, regional proof. | Tiny customer bases; segments with no real stories. | Selector is a native select/radio group; explains the match; no silent IP personalisation; static featured list fallback. |
| Before/after outcome slider (L2 · S) | Exchange the medium | A split panel or slider compares old vs new workflow (screens, time, cost) with baseline, date and source; one story at a time; Before/After buttons. | Redesigns, automation, sustainability, operations, education. | Unattributable outcomes; multi-variable results. | Native range or two explicit buttons; both states have text/alt; numbers not colour-only; methodology note; side-by-side images fallback. |
| Live third-party review feed + breakdown (L2 · M) | Exchange the container | Full star distribution (5→1), count, source, as-of date, latest 3–5 reviews from the independent platform API, "Read all on G2/Trustpilot", verified criteria explained. | Ecommerce, SaaS, marketplaces, local services with real profiles. | No external profile; under ~10 reviews (show none instead of weak proof). | Text: "4.6 out of 5 from 1,284 reviews, updated Dec 2026"; distribution as a list; external links labelled; static badge + link fallback. |
| Logo constellation with context (L1 · M) | Exchange the container | Logos grouped by sector/outcome; focusing one shows a mini-card with what that client achieved + case link; "view all 48" expands. | Agencies, B2B platforms with recognisable logos and real cases. | Unknown logos; confidential clients. | Logos are links/buttons whose names include company + outcome; text names always beneath; grouped static wall fallback. |
| Receipts: sourced stat counters (L2 · S) | Exchange the container | Every headline number carries its qualifier like a footnote: sample size, date, source link; counts up once in view or shows final value. | B2B homepages, impact/investor pages, enterprise trust sections. | Vanity metrics; tiny samples. | Number + qualifier as text; denominator never in a tooltip; static stat blocks fallback. |
| Chaptered video testimonial reel (L2 · L) | Exchange the medium | 60–90 s customer reel cut into chapters (Problem / Switch / Result / Advice) with poster, captions, transcript, chapter timestamps; click-to-play only. | Services, agencies, education, community brands with video budget. | No budget; anonymous customers; low bandwidth. | No autoplay; captions + transcript; keyboard controls; transcript + three photo quotes fallback. |
| Message-style testimonials (with consent) (L2 · S) | Exchange the container | Real chat/email praise, re-typeset as message cards (first name, role, platform, date), personal details blurred, consent recorded. | Community apps, creators, indie SaaS, consumer brands. | Enterprise procurement; private health/finance data. | Re-typeset text beats an image; if image, provide alt; no fake chat UI; quote-card fallback. |
| Moderated community gallery (UGC) (L2 · L) | Exchange the medium | Customer photos/results as cards with handle, product tag, caption, permission badge; filter by product/use case; report/remove path; submission form with consent + moderation queue. | Beauty, fashion, fitness, home, hobby brands, courses. | Regulated health claims; misuse risk; no moderation capacity. | Alt text describes customer content; captions as text; moderation policy visible; curated editorial gallery + share form fallback. |

**Top picks for award-level sites**
- **B2B/agency:** "choose your challenge" case finder + scrollytelling case study; add sourced stat
  receipts instead of a lone "94%".
- **Broad SaaS:** peer-matched proof bar + filterable quote wall; link to a live third-party review
  breakdown when one exists.
- **Ecommerce/community:** moderated UGC gallery or message-style testimonials (with consent).
- **Avoid** invented urgency like star counters without counts; fewer, stronger proofs beat a wall.

**Concept sketch — "Problem first, proof second"**
- **Mechanic:** a proof section opens with a one-line heading ("What are you trying to fix?") and four
  problem tiles. Choosing one swaps the section below to 2–3 matched case cards: outcome metric with
  baseline, a one-sentence "how", a quote with real name/role/company, and a link to the full story.
  A quiet "Browse all 14 case studies" link stays put.
- **States:** idle (tiles + featured case) · selected (results region updates; URL hash reflects
  choice; heading "Cases for: Slow onboarding (3)" gets focus) · empty (no matching cases yet → link to
  all cases + talk to sales; never stretch an unrelated quote) · no-JS (all cases render as a tag-filtered
  list; tiles are links with query params).
- **Semantics & motion:** tiles are buttons with `aria-pressed`; results are an `<ol>` of `<article>`s
  with headings; result change is announced once; card stagger 40 ms max 200 ms; reduced motion
  instant; no auto-rotating carousel.

**Pitfalls & microcopy**
- A quote without a face, role and company-specific outcome is filler; cut it rather than style it.
- Never display a rating without source, count and date; never fabricate logos, users or consent.
- **Strings:** "How a 40-person team cut onboarding from 11 days to 3 — in four steps." · "Stories for:
  Fintech · 50–200 staff · Change segment" · "4.6 out of 5 from 1,284 reviews on G2 · updated Dec 2026 ·
  Read all reviews ↗" · "n = 1,208 customers, 2026 survey · methodology" · "What are you trying to fix?
  Pick one — we'll show the closest story."

---

## 5.3 FAQ, documentation & help

**Jobs.** Get an answer in seconds; diagnose a problem and reach a fix; reach a human when self-service
fails; understand a policy or quantity. **What must survive:** answer text accessible without
interaction, searchable content, consistent human handoff (WCAG 3.2.6), and no auto-closing accordions.

**Default — auto-closing accordion + docs sidebar + contact link at the bottom.** Accordions keep pages
short and work for a few independent questions. They fail when most answers are hidden, questions are
marketing-speak, siblings collapse when one opens, and the only human path is a mailto link.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Open Q&A ledger with jump links + expand-all (L1 · S) | Exchange the container | 8–15 questions visible as a scannable index; answers open independently (no auto-close); Expand all / Collapse all; anchor link per question; last-updated stamp. | Pricing/event/policy FAQ, checkout help, small help centres. | Dozens of topics; code-heavy docs. | Heading buttons with `aria-expanded` + `aria-controls`; collapsed content truly hidden; expand-all labelled; all answers visible fallback. |
| Search-first help centre with answer previews (L1 · M) | Exchange the flow | Large search with top tasks and real 2-line answer snippets grouped by type (Answers · Guides · Community) with updated dates; zero results → human contact. | Large docs, SaaS support, ecommerce help, banks/utilities. | FAQs under 10 items; single-product pages. | Combobox/listbox; result count announced; snippets are real text; descriptive links; static FAQ fallback. |
| Decision-tree troubleshooter (L2 · M) | Exchange the flow | "What's not working?" cards → 2–4 branching questions → a fix card with steps/video; "Still stuck" pre-fills a ticket with the answers. | Complex products, hardware, billing, account recovery, public services. | One-paragraph answers; issues needing human judgment early. | Breadcrumb trail with Back; answers preserved; result heading focused; ticket inherits context (no re-entry); searchable FAQ fallback. |
| Grounded "ask the docs" with citations (L2 · L) | Exchange the medium | A question in the visitor's words returns a short answer quoted from maintained docs with source chips, limitations, follow-ups and "Did this help?"; no source → route to support. | Developer docs, help centres, policy Q&A with a maintained corpus. | No maintained corpus; regulated advice; account-specific questions without secure lookup. | Label the assistant and scope; cite sources; never answer account data from generic docs; streaming announced once or politely; keyword search fallback. |
| Inline contextual help at the point of need (L2 · M) | Exchange the choreography | Small "Why do you ask?" / "What is this?" buttons beside fields and settings open a short popover/drawer with one or two sentences + learn-more; same content feeds FAQ search. | Complex forms, KYC, billing settings, permissions, pricing caveats. | Simple forms where helper text is enough. | Trigger is a `<button aria-expanded aria-controls>`; text stays in DOM / linked via `aria-describedby`; Esc closes; 24 px targets; plain helper text fallback. |
| Interactive calculator as help content (L2 · M) | Exchange the control | A compact calculator for cost, sizing, eligibility or timing with sensible defaults, line-by-line output, visible assumptions and shareable result. | Pricing/energy, sizing/fit, tax, shipping, benefits estimates. | Regulated advice without oversight; trivial answers. | Labelled inputs with units; results table; assumptions visible; no drag-only; polite output updates; worked examples + formula table fallback. |
| Guided support ticket brief builder (L2 · M) | Exchange the flow | "What do you need?" tiles → tailored questions + screenshot/log upload → diagnostics shown as removable chips → "what happens next" + response time before Send; ticket ID after. | SaaS support, banking, telecom, marketplaces, hardware warranty. | Live outages (phone/chat belongs on top); anonymous feedback. | Labels + error suggestions; accessible upload; never send diagnostics silently; plain support email + FAQ fallback. |
| Video-first "fix it" walkthroughs (L2 · L) | Exchange the medium | Short chaptered video paired with numbered written steps, copyable commands, transcript and updated date/version; click-to-play only. | Installation, troubleshooting, hardware setup, admin tasks. | One-line answers; UI that changes weekly. | No autoplay; captions + transcript; keyboard controls; copy status; written steps fallback. |
| Verified community answers (L2 · L) | Exchange the flow | Q&A threads where the accepted answer is labelled in text, alternatives listed, votes counted, version/date badges flag outdated answers. | Developer tools, open source, creator products. | Low-traffic forums; regulated topics. | "Accepted answer" in text; vote state + count; timestamps; moderation path; curated FAQ fallback. |
| Docs as a map / chapter navigator (L2 · L) | Exchange the container | An overview of connected modules (Getting started → Auth → Endpoints → Webhooks) gives progress and opens chapters; sidebar stays standard. | API docs, courses, onboarding curricula, complex tools. | Long reference lists; tiny docs. | Text tree remains; overview is supplementary with real anchors; no canvas-only interaction; keyboard; standard sidebar + breadcrumbs fallback. |
| Consistent human-handoff bar (L2 · M) | Exchange the container | The same bar in the same relative place on every help page: "Talk to a person", honest wait time, hours, callback slots, chat; context travels into chat. | High-stakes support: billing, health, travel disruption, government. | Self-service only with no support offered (don't show the bar). | WCAG 3.2.6: same order every page; real labelled button; wait times truthful; contact page + email fallback. |

**Top picks for award-level sites**
- **Small/medium FAQ:** open Q&A ledger with jump links + expand-all (S). Fixes the accordion's worst
  habits and looks editorial.
- **Support at scale:** search-first with answer snippets + decision-tree troubleshooter; add the
  consistent human-handoff bar. Grounded ask-the-docs only with a real maintained corpus and citations.
- **Inline "Why do we ask?"** next to sensitive fields is the cheapest trust win in any form-heavy site.

**Concept sketch — "Question index with inline answers"**
- **Mechanic:** a two-column index (sticky category jump links left, questions right). Each question is
  a heading-button; opening it expands its answer in place without closing others; a top bar has
  Expand all and Collapse all; each question has an anchor link and "Updated Nov 2026". At the bottom
  of each category, a human handoff card repeats in the same order: chat wait time · call hours ·
  callback slots · email.
- **Semantics:** `<h3><button aria-expanded aria-controls="a1">…</button></h3>` + `<div id="a1" hidden>`;
  the anchor link is a real link next to the heading; Expand all updates every button's state and
  announces once.
- **States:** collapsed (default; first question may start open only if it's the top search hit) ·
  expanded · filtering by category (heading count updates) · no-JS (all answers visible, no buttons).
- **Motion:** 160 ms height/fade; reduced motion instant. No auto-collapse; print stylesheet shows all
  answers.

**Pitfalls & microcopy**
- Questions in the visitor's words ("Why was I charged twice?") beat feature names ("Billing
  mechanics").
- The human escape hatch must exist on every page and look the same; never hide it at the bottom.
- Inline help triggers must be buttons, not hover tooltips; 24 px minimum, 44 px preferred.
- **Strings:** `Search help — type "refund" and read the answer in the results` · "Why do you ask for
  my tax ID? — We only need it for business invoices; it appears on your receipts." · "Still stuck?
  Chat now (about 4 min wait) · Call Mon–Fri 9–18 · Leave your number for a callback · Email" ·
  "Fixed it? Yes / No — No shows a pre-filled ticket with your last 3 answers." · "AI assistant ·
  Answers come from our docs; check the sources below."

---

## 5.4 Content: hero, editorial storytelling, scrollytelling chapters, blog index

**Jobs.** Understand the offer in five seconds; feel the brand; read a story or argument at the right
pace; find articles worth reading; move to the next discovery. **What must survive:** real `<h1>`
text, readable contrast over media, no scroll-jacking, keyboard scrolling, reduced-motion static
frames, and dates/authors.

**Default — centered hero + feature trio + blog card grid.** Templates are fast and predictable, which
is why every site converges there. They undersell distinctive brands, make every story look like the
same card, and let blog indexes rot; scroll effects longer than ~2 viewport heights hurt orientation.

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Anti-hero typographic statement (L1 · S) | Exchange the container | One confident claim in 48–96 px type on solid brand colour, two-line support, two CTAs, proof immediately after; no stock image. | Distinctive B2B, architecture, legal, finance, personal sites. | Products that must be seen; ecommerce where product is hero. | Real selectable text; contrast; reflows at 200% zoom; CTA above fold on mobile; plain hero fallback. |
| Kinetic-type hero with product as co-star (L1 · M) | Exchange the control | Oversized multi-line headline built around one specific promise, one line overlapping the product shot; single primary CTA + text link; optional one-line marquee. | Food, fashion, launches, events, studios with a voice. | Feature-led B2B; low bandwidth; regulated claims. | Real `<h1>`; overlay contrast verified per frame; marquee pausable + reduced motion; no text in images; static hero fallback. |
| Interactive explainer hero (L2 · M) | Exchange the medium | A compact playable answer to "what does this do?" under a 6–10 word promise: slider, toggle or mini-demo updates a result and a CTA; static readable default. | Energy, finance, SaaS with tangible output, education, health calculators. | Abstract services where interaction adds no understanding. | Static default state + real labels; CTA never gated by the widget; keyboard operable; result announced politely; static value prop fallback. |
| Live "now" / studio pulse hero (L1 · M) | Add character | Promise + one honest live strip: local time, availability, latest shipped project, current milestone — each from a real source, no fake counters. | Agencies, freelancers, communities, venues, open source. | No real live data; privacy-sensitive activity. | Text alternatives; `<time>` for clocks; updates not announced unless relevant; status not colour-only; static "latest news" line fallback. |
| Scroll-chapter scrollytelling (L2 · L) | Exchange the choreography | One or two chapters where a sticky visual changes with each text step (highlight/annotation); progress line + chapter label; exits back to normal scroll after ≤ 3 viewport heights. | Explainers, impact reports, product mechanisms, before/after stories. | Plain blog posts; skim-for-phone-number pages; long mobile pins. | Steps are headings + text in DOM; visual has alt or a text equivalent; no wheel hijack; keyboard PageDown works; static step/caption pairs fallback. |
| Horizontal gallery story (L2 · M) | Exchange the choreography | One section moves sideways as a shelf of full-height panels via native horizontal scroll-snap + Prev/Next + progress ticks; drag optional; resumes vertical after. | Portfolios, lookbooks, film archives, photo essays, product lineups. | Text-heavy articles; SEO-critical long copy; vertical-only input. | No vertical-wheel-to-horizontal hijack; visible buttons; Left/Right keys; DOM order matches panels; reduced motion = instant; stacked cards fallback. |
| Choose-your-path narrative (L2 · M) | Exchange the flow | A branch offers 2–3 large cards ("I rent / I own / I'm an architect"); the path swaps hero, chapters and CTA; breadcrumb shows the choice; "read all" remains; state in URL. | Multi-persona case studies, policy explainers, tours by role. | One-audience pages; short posts. | Branches are links/buttons; back returns to the branch; new chapter heading focused; single linear article with persona sections fallback. |
| Blog as magazine issue / cover story (L2 · M) | Exchange the container | An issue cover (theme, date, one hero essay) + 3–4 departments + editorial index; "Latest" link keeps reverse-chronological access; RSS + reading time. | Design/tech/culture publications, agency journals, research labs. | Company news feeds; SEO support blogs. | Semantic `<article>`/headings; cover image alt; issue nav labelled; dates visible; reverse-chron list with featured post fallback. |
| Queryable knowledge index (L2 · M) | Exchange the container | Blog as a filterable body of knowledge: topic, format, reading time, year chips + search; cards show thesis line, author, date, read time; URL reflects filters. | Mature blogs (50+ posts), research archives, docs-adjacent content. | Small blogs (<15 posts); breaking news. | Chips are toggle buttons; results count announced; clear filters; empty state with broader topic; topic dropdown + search fallback. |
| Field-notes timeline (L1 · S) | Exchange the container | Posts sit on a vertical time axis grouped by quarter, with context annotations and milestones (launches, trips) on the same line; topic filters. | Agency journals, founder blogs, research logs, open-source project blogs. | High-volume news blogs; SEO landing pages. | Chronological list with `<time>`; headings per year; filters are buttons; static reverse-chron list fallback. |
| Scene-to-scene shared-element transitions (L2 · M) | Exchange the choreography | Clicked image/title travels into the next page and back again (≤ 500 ms); URL changes immediately; content ready before the morph ends. | Portfolios, galleries, film archives, product collections. | Slow next pages; text-only sites; multi-tab workflows. | Real links + normal navigation fallback (View Transitions as enhancement); focus to new `<h1>`; scroll reset; reduced motion = instant cut. |
| Immersive 3D world homepage (L2 · XL) | Exchange the metaphor | The homepage is a place: rooms/scenes route to chapters, with a persistent "Skip the experience — normal site" link, sound off, static tour fallback. | Experiential brands, museums, game launches, travel destinations. | Utility B2B; lead-gen where message speed matters; low-end mobile. | DOM equivalent chapters/links in the same page; skip link first focusable; keyboard hotspots; no sound autoplay; editorial scroll page fallback. |
| Narrated / ambient visual essay (L2 · L) | Exchange the medium | Big-type essay with optional "Listen" narration (synced transcript highlight) and slow optional ambience; silent version complete; pause/skip. | Long-form investigations, art/design essays, travel journals. | Quick news; no audio production; noisy public contexts. | Never autoplay sound; transcript always available; captions; keyboard play/pause; reduced motion static; text essay + optional audio link fallback. |

**Top picks for award-level sites**
- **Hero:** pick one of anti-hero typographic statement, kinetic type, or interactive explainer hero —
  whichever proves the promise fastest. One L2 max above the fold.
- **Story:** scroll-chapter scrollytelling for a real mechanism (≤ 3 viewport heights per chapter) or a
  choose-your-path narrative; reserve the 3D world homepage for experiential brands with fallback.
- **Blog:** magazine issue or queryable knowledge index for 50+ posts; field-notes timeline for studio
  journals. Always keep "Latest" one click away.

**Concept sketch — "Two-chapter scrollytelling that exits cleanly"**
- **Mechanic:** under a plain typographic hero, one product mechanism is explained in two chapters: a
  sticky visual (diagram, product video or annotated frame) on the left; three short text steps on the
  right. As a step passes the viewport centre, the visual highlights the matching part and the step's
  heading becomes the chapter label in a progress rail ("1 of 3 · Where heat escapes"). After the third
  step the section releases and normal sections resume.
- **Semantics & fallback:** the visual is a figure with `aria-hidden="true"` if the steps already carry
  the meaning; steps are `<h3>` + `<p>` in a semantic list; the whole story sits inside a container
  maxed at ~2.5 viewport heights of scroll; keyboard PageDown/arrow scrolling moves it naturally;
  without JS or with reduced motion, steps and static frames render as stacked figure/caption pairs.
- **Motion:** IntersectionObserver-triggered state changes 240 ms; no scroll smoothing library; no
  pinned horizontal scroll; progress line is CSS transform only; reduced motion = instant frame swap.

**Pitfalls & microcopy**
- Headlines must be a claim, not a category ("One bottle, three punches — find your heat level", not
  "Crafted solutions for modern brands").
- Every scrollytelling piece needs a visible chapter list or jump links; never trap the wheel.
- **Strings:** "Scroll the story — or skip to the specs." · "Chapter 1 of 2 · Where the warmth escapes" ·
  "Skip the experience — normal site" · "Issue 04 · Winter 2026 · Cover story: The quiet return of the
  repair shop" · "Latest →" · "Listen (6 min) · Read the transcript"

---

## 5.5 Settings, preferences, notifications, consent & locale/currency

**Jobs.** Change how the site behaves/appears; choose what messages arrive and where; make a genuine
privacy choice; buy/ship in the right locale. **What must survive:** equal-weight consent, instant
honest feedback, undo, easy withdrawal, and no auto-redirect.

**Default — switch list + Save button, quirky cookie banner, footer locale dropdown.** People visit
settings when they no longer trust defaults, so every ambiguity is costly. Asymmetric consent buttons
and hidden locale pickers are legal and trust failures (CNIL/EDPB; WCAG 3.2.6 and 2.5.8 apply).

| Pattern (L · C) | Tactic | Mechanic in one line | Best for | Avoid when | A11y + fallback |
| --- | --- | --- | --- | --- | --- |
| Equal-weight consent card (L1 · S) | Exchange the choreography | Three equally prominent buttons — Accept all, Reject all, Manage choices — plus a plain-language purpose summary, policy link, no pre-ticked boxes, persistent "Cookie settings" link. | Every site with EU/UK/EEA traffic or privacy-forward audiences. | Nothing — asymmetric banners are a legal and trust risk. | Same size/prominence/contrast for accept & reject; labelled dialog; Esc ≠ accept; no cookie wall; no pulsing/countdown; CMP configured correctly. |
| Purpose pantry: consent by job (L2 · M) | Exchange the container | Consent by purpose ("Analytics", "Personalised ads", "Functional") with plain description, examples, vendor count; Necessary always on and explained; details expand to vendor list; withdraw as easily as grant. | GDPR sites with many trackers, publishers, retail media. | Sites using only strictly necessary cookies (no banner needed). | Real checkboxes/switch semantics; optional purposes never pre-ticked; labelled Save; granular controls reachable from first layer; persistent settings link. |
| Respect privacy signals + visible status (L1 · S) | Exchange the control | If GPC is detected, non-essential toggles default off and a small "Privacy signal respected · Manage" chip replaces the banner; preferences remain accessible. | US state privacy laws, privacy-first audiences, global sites. | Regions where GPC has no effect and an explicit prompt is expected. | Status as text, not icon-only; management keyboard accessible; no re-prompt on every page; standard equal banner fallback. |
| Notification matrix: what × when × how (L2 · M) | Exchange the container | Rows = event types (Mentions, Weekly digest, Billing, Product news), columns = In-app/Email/Push/SMS, frequency per row, a sample notification preview, "Pause all for 24 h"; essential notices marked non-toggleable. | Multi-channel products, marketplaces, SaaS, communities. | Single-channel apps (one master toggle is enough). | Real table/fieldsets; checkbox names include event + channel; no pre-ticked marketing; Save status announced; mobile stacks by row; master toggle + switches fallback. |
| Live-preview settings panel (L2 · M) | Exchange the choreography | Each change applies instantly to a sample or the real UI, with an Undo chip, reset-to-default and "what changed" summary; autosave indicator. | Appearance, density, accessibility, editor preferences, brand kits. | Settings needing approval; destructive account changes. | Checkboxes/toggles with real state; changes announced politely; Undo reachable; no Save needed if instant; form + Save fallback. |
| Reduce-energy / calm suite (L2 · S) | Add character | Dark mode, Reduce animation and Data saving presented as comfort/energy choices with a simple low/med/high use indicator; respects OS preferences by default. | Motion-heavy sites, sustainable brands, editorial/ecommerce. | Dark mode harms the brand; motion is essential to understand content. | Motion preference also honours `prefers-reduced-motion`; energy claims explained; immediate toggle; contrast in dark mode; OS-default fallback. |
| Locale & currency ribbon with live consequence (L1 · M) | Exchange the control | Choose country/language/currency and immediately see "Prices in EUR incl. VAT; ships to France in 2–4 days"; prices update in place without losing scroll; remembered. | Global ecommerce, travel, SaaS with regional pricing. | Single-country services; untranslated legal content. | Native labelled selects; preview text updated + announced; prices with currency code; never auto-redirect; footer select that reloads fallback. |
| Dismissible region/locale suggestion (L1 · S) | Exchange the choreography | A slim status banner: "Looks like you're in France — switch to Français / EUR?" with Switch and Stay; no auto-redirect; dismissal remembered 30 days; switch keeps the current page. | Global ecommerce, media, travel, localised billing. | Single-locale sites; VPN-heavy audiences (allow quick change). | `role="status"`, not alert; buttons labelled; focus not stolen; native language names; footer locale selector fallback. |
| Inline units & formats switches (L1 · S) | Exchange the control | A small segmented control next to dimensions/temperatures/times flips every value on the page and remembers the choice; mirrored in settings. | Furniture, recipes, weather, fitness, travel, engineering. | Single-unit pages; legally fixed measurements. | Buttons with `aria-pressed` + group label; converted values are real text; don't announce every field on a long page; locale-default static values fallback. |
| Preference modes / presets with visible contents (L2 · M) | Exchange the container | Named modes ("Focus", "Calm", "Full") each disclose exactly what they change; selecting applies instantly and shows which individual toggles moved; "Custom" appears after edits; individual settings remain below. | Apps with many settings, editors, accessibility profiles, dashboards. | Fewer than ~5 options. | Cards are radios; "What changes" is real text; individual controls remain; changes announced; no marketing opt-in defaults; individual settings fallback. |
| Searchable setting command list (L2 · M) | Exchange the flow | Type "reduce motion" or "export"; results list settings grouped by category with current value and inline control; Enter jumps to the setting; synonyms supported. | Complex SaaS, developer tools, admin consoles, accessibility settings. | Apps with under ~10 settings. | Combobox/listbox; current value announced; inline controls keyboard reachable; no-results offers categories; settings page with clear headings fallback. |
| Privacy dashboard / "your data" timeline (L2 · L) | Exchange the container | Show what is collected, why, retention and third parties; export data; delete account with cooling-off explanation; recent activity list; plain-language policy links. | Privacy-forward apps, fintech, health, education, EU-facing SaaS. | Minimal data collection where a short note suffices. | Headings; export/delete are real buttons with confirm dialogs; destructive action not autofocused; status announced; email request fallback. |
| Consent as scrollytelling explainer (L2 · L) | Exchange the choreography | A 3–4 step illustrated explainer of what cookies do ("This one remembers your basket"), skippable at every step, ending in the same equal-weight controls. | Complex data flows, ad-supported media, platforms with privacy scrutiny. | Everyday sites where a short equal card is clearer. | Never delay or block Reject; Reject visible on every step; no auto-advance or guilt; keyboard accessible; plain equal card fallback. |

**Top picks for award-level sites**
- **Consent:** equal-weight card is the floor; add the purpose pantry when there are real trackers, and
  the dismissible locale suggestion for global shops. Playful art direction (branded split panel, fun
  copy) is welcome *only* if Accept and Reject stay equal in size, contrast and clicks.
- **Notifications:** the what × when × how matrix (M) turns a nagging settings page into a trust
  signal.
- **Appearance/motion:** live-preview settings + calm suite; respect OS preferences as the default.
- **Keep** settings search, privacy dashboard and presets conventional in mechanics.

**Concept sketch — "Settings that answer back"**
- **Mechanic:** a two-pane settings page: categories on the left (Appearance, Motion & energy,
  Notifications, Privacy, Region), controls on the right. Every control applies instantly; a live
  sample card beside/below shows the effect ("Denser rows · 44 px → 32 px"); an Undo chip appears for
  ~10 s; a status line reads "Changed live · saved". Row-level "Why this matters" help opens inline.
- **Consent variant:** the privacy category opens with the equal-weight first layer (Accept all ·
  Reject all · Manage choices). "Manage" expands four purpose cards with plain copy, examples and
  vendor counts; Necessary is on and explained; Save choices is explicit; withdrawal is two clicks
  from the footer "Cookie settings" link.
- **Semantics:** sections as headings + fieldsets; toggles are native checkboxes restyled or
  `role="switch"` with `aria-checked`; each change announced politely via `role="status"`; Undo is a
  real button that stays focusable; destructive actions (delete account) open a confirm dialog with
  the safe option focused.
- **States:** loading (settings list skeleton) · saving ("Saving…" → "Saved") · error ("Couldn't save
  Reduce motion — retry") · no-JS (standard form with Save button that reloads) · reset ("Reset to
  defaults" restores OS-respecting settings).
- **Mobile & motion:** one column, sticky category tabs, 44 px row targets; theme crossfade 180 ms;
  turning off motion stops all decorative loops immediately; reduced motion = instant.

**Pitfalls & microcopy**
- Never make Reject a tiny text link beside a filled Accept button; never pre-tick optional cookies;
  Esc must not mean accept.
- Toggles that apply instantly must not look like they need a global Save (and vice versa).
- Locale switching must preserve the current page and path; never auto-redirect on geo without a
  dismissible prompt.
- **Strings:** "Changed live. Denser rows apply right away — Undo is here for 10 seconds." · "Cookies?
  Yes, please. — Accept all · Reject all · Manage choices. We use analytics to see which pages help;
  nothing is sold." · "Use of your data: Analytics (3 vendors) — helps us see which guides get used.
  Off." · "Looks like you're in France — switch to Français (EUR)? Switch · Stay in English (USD)" ·
  "Monthly digest · Email · Weekly · Pause all for 24 h" · "Prices in EUR, VAT included; ships to
  France in 2–4 days."
