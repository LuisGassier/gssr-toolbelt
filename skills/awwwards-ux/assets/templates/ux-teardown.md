# UX Teardown Template

Use for redesigns, audits, or before proposing a bold UX concept. Evidence first: inspect the
live page/code, screenshots at desktop and mobile, and interaction states. Do not judge from a
single hero screenshot.

```markdown
# UX Teardown — [Product / page]
**Scope:** [flow or screens audited] · **Evidence:** [URL/screenshots/code paths, dates]
**Primary user & job:** [...]
**Business goal:** [...] · **Primary conversion path:** [...]

## Flow map
| Step | Screen / control | User's job | Current pattern | Friction / drop-off risk | Evidence |
| --- | --- | --- | --- | --- | --- |
| 1 | Hero | Understand offer | Centered H1 + 2 CTAs | Value unclear without scrolling | fold screenshot |
| 2 | Contact | Send brief | 5 text inputs + submit | High effort; no expectations set | form code + mobile shot |
| ... |

## Conventionality score
Rate 0–4 where 0 = default template, 2 = styled standard pattern, 4 = distinctive interaction
model that still stays usable.

| Surface | Score | Why (evidence) | Worth reinventing? |
| --- | --- | --- | --- |
| Hero / first action | 2 | Split layout, stock photo, no signature moment | Yes — needs concept |
| Contact / lead form | 1 | Plain inputs, generic labels | Yes — high leverage (L2) |
| Pricing | 1 | Three cards + monthly/yearly | Yes — map value better |
| Navigation | 3 | Clear, branded | No — keep predictable |
| Checkout | 2 | Standard form | No — trust first |

## Jobs & content inventory (what must survive)
- **Data the system needs:** [fields, values, constraints, legal/required items]
- **Content available:** [copy, images, plans, prices, timestamps, real proof]
- **What users must be able to do:** [actions and success criteria]
- **What works and must be kept:** [brand equity, trust signals, familiar navigation]

## Friction & generic tells
- [Finding with evidence — e.g. "Four inputs for a task most users describe in one paragraph."]
- [Finding — hover-only previews on mobile, no progress on 3-step flow, error only on submit.]
- [Generic tell — icon card ×3, default pricing table, placeholder copy.]

## Reinvention opportunities
| Flow / section | Default → tactic | 3 concept headlines (mechanic in one line) | Chosen | Why |
| --- | --- | --- | --- | --- |
| Contact | Stacked form → Exchange flow | A. 4-step brief conversation with live summary · B. Visual brief builder (service tiles + budget/timeline sliders + drop zone) · C. Link/board intake that auto-structures a brief | [letter] | [fit, risk] |
| Pricing | 3 cards → Exchange container | A. Usage slider + live estimate · B. Plan stage ladder · C. Compare-only-the-differences slider | [letter] | [...] |

## Guardrails & risks
- High-stakes or conventional path to preserve: [...]
- Accessibility risks & planned fallbacks: [...]
- Mobile behavior: [...]
- Analytics / success metrics to watch: [start, step completion, fallback, errors, conversion]

## Recommended interaction specs
- Link/list of specs to produce: [Interaction Spec — Concept A], ...
```
