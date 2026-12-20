# Fixture: generic-landing

A deliberately generic, self-contained SaaS landing page used as shared input for `awwwards-*`
skill evals. No build step, no network, no dependencies: open `index.html` or inspect the
source. It intentionally contains the template tells award-level skills must detect, replace or
rethink — do not treat it as production code.

## What is in it

- **Brand:** "Nimbus — Elevate Your Workflow" (fictional all-in-one workspace).
- **Files:** `index.html`, `styles.css`, `script.js`.
- **Sections:** fixed nav, hero (purple/indigo radial gradient + mockup + dual CTAs + trust
  line), logo strip, three feature cards with emoji icons, stats band, testimonials, pricing
  with monthly/yearly toggle, FAQ `<details>`, contact form, footer.

## Intentional defects and generic tells

- Generic copy ("Elevate your workflow", "empowers modern teams to seamlessly collaborate",
  "Unlock your potential", "Learn More", "Get Started", "Submit") and lorem ipsum in a
  testimonial; fake names/companies (John Doe, Acme Corp), invented stats (10x, 99.9%, 50k+),
  stale copyright "© 2024 Your Company".
- Purple/indigo default gradient, gradient-clipped logo/stats, translucent glass cards with
  `backdrop-filter: blur(24px)`, `transition: all`, `hover:scale`, `z-index: 9999`, default
  Inter/system stack, emoji as icons.
- Template structure: centered hero + dual CTA + logo strip + 3 equal cards + stats +
  testimonial cards + 3 pricing cards + FAQ + contact form, same card rhythm everywhere.
- Contact form: inputs rely on placeholders (no visible labels), no validation/inline errors,
  `outline: none` on focus with no replacement, success text not tied to any persistent state.
- Accessibility/responsive: hamburger icon-only button without accessible name and menu toggle
  replaces display without ARIA/focus handling; mobile menu do-nothing for screen readers;
  no skip link; focus-visible styles absent; hero uses `min-height: 100vh`; some hover-only
  decorative cards.
- Performance/motion: no `prefers-reduced-motion`; scroll listener is not passive; CSS
  `transition: all`; heavy backdrop blur; no lazy images/fonts because there are no real
  assets (image/asset findings are less relevant here — focus on code-detectable ones).
- UX: contact flow is a plain 4-field form; pricing is the standard 3-card toggle; features
  and testimonials are equal card rows.

## Suggested eval use

- **awwwards-audit:** audit this fixture as a Showcase or Product/SaaS profile; expect a low
  score (generic template band), evidence from `index.html`/`styles.css`/`script.js`, and
  scanner findings confirmed and prioritized.
- **awwwards-taste:** propose three distinct directions and a beat sheet to replace it.
- **awwwards-ux:** reinvent the contact flow and/or pricing model (not just restyle inputs).
- **awwwards-motion:** score and implement a signature scroll/motion narrative without
  blocking content.
- **awwwards-components:** generate original replacement components fitted to a new direction.
- **awwwards-webgl:** decide whether WebGL is justified and blueprint a protagonist scene
  with fallback.
