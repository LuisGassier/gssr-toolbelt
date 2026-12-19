# Copy, Content, and Microcopy

## Contents

- 0. Banned AI-era copy tics (v1.1, read first)
- 1. Voice before words
- 2. Specificity is the whole game
- 3. Headlines
- 4. Section copy
- 5. Microcopy for bold UX
- 6. Content modeling and placeholder discipline
- 7. Editorial devices
- 8. Tone calibration by style family
- 9. Copy QA checklist

Award juries read. A visually spectacular site with "We craft digital experiences that elevate
brands" loses to a quieter site that says something specific in an unmistakable voice. Copy is
half of art direction: it determines line lengths, headline shapes, rhythm, and whether the
site feels real.

## 0. Banned AI-era copy tics (v1.1, read first)

These patterns make specific brands sound like the same model wrote them. Treat them as
**bans** in deliverable copy; the only exception is an irony-free quotation the brand really
uses and can source.

- **The aforistic two-beat cadence:** "No vendemos horas. Construimos sistemas que…", "No es
  X. Es Y.", "Cuatro fases. Cero teatro.", "El software es una máquina." + single coloured
  period, "Hagamos algo que aguante.", "Menos X. Más Y." It reads as a copywriting model, not
  a person. Replace with a concrete claim, number, process detail or fact.
- **Punchy fragments as a whole page:** sentence fragments of 2–4 words stacked as headings
  in every section; rule-of-three lists everywhere; one-sentence paragraphs engineered to be
  screenshotted. Vary sentence lengths and let some headings be plain descriptions.
- **Em-dash rhythm:** every paragraph built as "X — Y — Z". Use commas/parentheses/periods.
- **Fake data chrome in copy:** availability quarters (`DISPONIBLES · Q1 2027`), coordinates,
  local-time footers, telemetry labels (`MOD. 02 — PLATAFORMAS`), barcodes, editions,
  `CAP. 03`, `[ ... ]` bracketed brand taglines. Only if the world supplies real data.
- **Eyebrow/kicker labels:** small uppercase label above every heading. **Banned** — the
  heading carries itself. No `MANIFIESTO`, `CAP. 02`, `SECCIÓN 01` over headings unless the
  label is real navigation/content the reader uses.
- **Generic tech/agency filler:** "elevate", "unlock", "seamless", "next-level", "cutting-edge",
  "transformamos ideas en experiencias", "empoderamos", "llevamos tu marca al siguiente
  nivel", "a medida" as a paragraph.
- **Manufactured importance:** "No es solo X. Es Y.", "Esto no es una agencia.", "Olvida
  todo lo que sabes de…".
- **Fake specificity:** invented percentages, "trusted by thousands", fake awards, invented
  deadlines/availability. Use real facts or clearly labelled sample content.

**Replacement rule:** every section must contain at least one **checkable specific** — a real
number with context, a named tool/method, a concrete deliverable, a real constraint, a place,
a date, an example. If the brief has none, invent *plausible sample content* and label it as
sample in the handoff (`content.md`), not as proof.

## 1. Voice before words

Define a **voice card** in the direction lock:

- Three voice attributes (e.g. "dry, precise, quietly confident"; "loud, playful, fast";
  "warm, sensory, unhurried").
- One thing it never does (e.g. never exclamation marks; never corporate jargon; never irony
  about the user).
- Reading temperature: does the visitor feel like a guest, a peer, a student, or a client?
- One reference sentence that sounds right (write it yourself).

Voice applies to headlines, labels, buttons, errors, empty states, and alt text. UI copy in a
"luxury" voice should not suddenly say "Oops! Something went wrong 😅".

## 2. Specificity is the whole game

| Weak (generic) | Better (specific) |
| --- | --- |
| "We craft digital experiences that elevate brands." | "Brand films and websites for independent fashion houses — 12 launches in 2025." |
| "Empowering teams to do their best work." | "One shared floor plan for a 40-person studio: tasks, files, and client feedback in one place." |
| "Fast, secure, reliable." | "Deploys finish in 38 seconds; rollbacks are one click; 99.95% uptime over 12 months." |
| "Discover our collection." | "Spring 2026 — 14 pieces cut from deadstock Japanese denim." |
| "Get started" | "Book a 20-minute fit call" / "Start with 3 free scenes" / "See the 2026 lookbook" |
| "Learn more" | "Read the case study (4 min)" |
| "Submit" | "Send the brief" / "Reserve my seat" |
| "Trusted by thousands" | "Used by 2,300 film editors at 180 studios" (only if true and verifiable) |

Rules:

- **Real facts only.** Never invent testimonials, client logos, numbers, awards, or press.
  If facts are missing, use plausible placeholder content clearly marked in a separate
  `content.md` or inline note, or ask the user. Do not present fabricated proof as real.
- Numbers need context: baseline, period, sample. "2.4× faster" → "2.4× faster on 10k-row
  imports (from 48s to 19s, median of 30 runs)".
- When the product is abstract, describe the **moment of use** rather than the technology.

## 3. Headlines

The hero headline is a design object. Write 8–15 candidates, then choose by how they compose
in the layout, not only by meaning.

Headline engines:

- **Outcome / tension**: "Your archive is a mess. Make it an instrument."
- **Audience callout**: "For studios that ship in days, not quarters."
- **Point of view / provocation**: "Websites should be remembered, not just visited."
- **Concrete noun + number**: "14 pieces. One season. Zero restocks."
- **Metaphor with a payoff**: "Sound, cast in glass." (then explain exactly what it is)
- **Question that names a real pain**: "Still exporting 40 spreadsheets a week?"
- **First-person stance**: "We make exhibitions people carry home."
- **Imperative**: "Take the long way through."

Avoid: "Empowering", "Elevating", "Transforming", "Redefining", "The future of X", "Where
innovation meets craft", "Unleash/Unlock", "Seamlessly", "Next-level", "Your vision, our
passion", rhetorical-generic questions, sentences that could belong to any company in the
category. One unexpected word is worth ten superlatives.

Hero copy anatomy:

- **Eyebrow/kicker**: **banned above headings** (craft floor). If orientation is genuinely
  needed, let the H1/sub carry it or place context in real navigation/meta, not a decorative
  label.
- **H1**: usually 2–9 words (display faces get huge; long headlines must still wrap
  intentionally). It must make a specific claim or set a concrete scene, not a slogan.
- **Sub**: 1–2 lines (15–30 words) explaining what/who/where; add one concrete detail.
- **CTA**: one primary with a verb-object label + optional quiet secondary ("View index" or
  scroll cue). Never more than two actions.
- **Immediate proof cue (optional)**: a named client, real award, shipping promise, or price
  anchor; no fake star ratings.

## 4. Section copy

- **Manifesto**: 2–4 short lines with rhythm; can be big type. Must express a real belief
  about the work, not generic "quality, passion, innovation".
- **Features**: write **behavior → outcome**: heading names the capability, one line of
  concrete mechanism, optional short proof. Max 3–5 key features; combine the rest in a
  compact list.
- **Process**: 3–5 named steps with verbs and deliverables ("01 Diagnosis — we audit the
  current flow and name the three biggest leaks"). Not "Discovery, Design, Development,
  Launch" clichés unless given real specifics.
- **Case studies**: context → constraint → move → result with real numbers; one pull quote
  from the client (real) or none.
- **Stats**: big number + short label + context line (source/period/baseline).
- **Testimonials**: specific voice, full name, role, company, and ideally outcome. A single
  detailed quote beats five "Great to work with!" cards.
- **FAQ**: write actual objections: price, timeline, what is included, who is it not for,
  cancellation, data, support. Answers direct and honest; 1–3 sentences.
- **CTA band**: remind the value in one line, reduce friction ("Replies within one business
  day", "No deck required", "Free for the first 3 projects"), then one action.
- **Footer**: identity line, real contact, location/timezone or local time, site index,
  newsletter only if it actually exists and does something, legal links, credits (type,
  imagery, build) as a craft signal.

## 5. Microcopy for bold UX

Bold interaction models live or die on microcopy: users need to know what to do without a
manual.

- **Labels**: visible, specific, 1–3 words. Placeholders are examples, never the only label.
- **Hints**: explain the mechanic in one line ("Drag the dial, or type a number").
- **Progress**: show step and remaining effort ("2 of 4 — about 40 seconds left").
- **Errors**: cause + recovery in plain language ("That email needs an @ — check for a typo?").
  Never blame the user; never "Invalid input".
- **Success**: confirm what happened and what happens next ("Brief received. We reply within
  one business day.").
- **Empty states**: explain what belongs here, why it matters, and the first action.
- **Loading**: describe what is happening ("Rendering your 3D preview…") and how long if known.
- **Buttons**: verb + object; keep tense consistent; no "Submit" when the action is sending a
  brief. Destructive actions name the object ("Delete 3 drafts") and use a confirm step.
- **Consent / optional fields**: say why data is asked and how it is used, in one line.

## 6. Content modeling and placeholder discipline

Create a `content.md` (or structured data) in the project that lists every section's real
copy and asset references. Rules:

- **No lorem ipsum, no "Your headline here", no John Doe / Acme Corp as final content.** If
  the user has no real content, write plausible sample content tied to the brief, label it
  clearly (e.g. `<!-- SAMPLE: replace with real client names -->` or a visible "*" note in the
  handoff), and never invent credentials or verifiable numbers.
- Match content volume to layout: a display headline with 14 words will break the concept;
  either write shorter copy or adjust layout. Design and copy are negotiated together.
- Alt text: describe what matters in the image in context, not "image of". Decorative images
  use `alt=""`.
- Links and buttons: accessible names must make sense out of context; avoid "Click here".
- Language: one primary language per page; if mixing, use italics/quote marks consistently.
  Locale formatting for dates, currency, decimals.
- SEO: page `<title>` (brand + concrete value, ≤ 60 chars), meta description (140–160 chars,
  specific), Open Graph image/title, one H1 per page.

## 7. Editorial devices

Use these to give content an authored texture (one or two, not all):

- Numbered indexes (`01 / 06`), years, locations, coordinates, edition lines.
- Marginal notes and captions beside media, like a printed spread.
- Tags/labels in mono uppercase with consistent notation.
- Pull quotes and large statement lines between dense sections.
- Dates and "last updated" or local time in footer (if meaningful).
- Tiny credits line for typefaces, imagery, and collaborators (craft signal; confirm accuracy).
- Inline footnotes or asides for long-form; progressive disclosure for depth.

## 8. Tone calibration by style family

| Style family | Headline energy | Body register | Avoid |
| --- | --- | --- | --- |
| Editorial cinematic | Confident, short, image-driven | Literary but concrete | Over-explaining the vibe |
| Dark-tech luminous | Precise, technical, calm | Specs, outcomes, clear scope | Generic "AI-powered future" |
| Neo-brutalist | Blunt, funny, punchy | Plain, direct, lowercase okay | Trying too hard to be edgy |
| Swiss kinetic | Declarative, numbered, systematic | Terse, factual | Whimsy that breaks grid logic |
| Luxury minimal | Sparse, evocative, material | Quiet, sensory, specific | Exclamation marks, discounts, hype |
| Organic / fluid | Warm, sensory, unhurried | Conversational, grounded | Wellness clichés ("journey", "vibrate") |
| Retro-future / Y2K | Playful, nostalgic, glitchy | Energetic, self-aware | Irony overload, illegible wordplay |
| Playful / toy | Imperative, curious, game-like | Friendly, simple verbs | Corporate speak, long sentences |
| HUD / data-dense | Analytical, precise | Labels, values, context | Dense prose in HUD type |
| Collage / expressive | Fragmentary, rhythmic, poetic | Short bursts | Randomness without hierarchy |
| Cinematic luxury (Y2K+) | Sensual, minimalist | Material + provenance | Buzzwords, over-claiming |

## 9. Copy QA checklist

- [ ] Voice card exists and copy follows it across headlines, UI, errors, footer.
- [ ] Hero says what it is, for whom, and why in ≤ 3 seconds; every CTA names its action.
- [ ] No unsupported superlatives, fake proof, lorem ipsum, or placeholders presented as real.
- [ ] Numbers have context (baseline, period, source) or are replaced.
- [ ] Headlines were tested in the actual layout at 390px and 1440px.
- [ ] Errors explain cause + recovery; empty/loading/success states written.
- [ ] Links/buttons have descriptive accessible names; form labels are real.
- [ ] Title/meta/OG tags written; alt text meaningful.
- [ ] One language and consistent notation; no mixed date/currency formats.
- [ ] Content file or clear placeholders handed off for replacement.
