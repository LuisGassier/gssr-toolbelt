# Component & craft modules from the 36-prompt corpus

Reusable component mechanics seen across the prompt corpus (`docs/recipe-pilot/all-prompts-comparison.md`).
They are ingredients, not ready-made skins: adapt tokens/typography/motion to the project's world
(`world-fit-and-anti-slop.md`, `component-craft.md`).

## Media & sheets

- **Alpha-bbox cutout crop** (`kicklab`, `vasari`, `blendy`): one transparent sheet (or single cutout) placed
  inside a fixed contain box with `img { width: 100/bw %; height: 100/bh %; left: −x0/bw*100 %; top: −y0/bh*100 % }`,
  and `padding-top: 100/ar %` thumbnails. Never slice the file. Maintain a shared contain box/aspect so objects
  with different silhouettes line up on one baseline.
- **CSS cutout-sheet crop** (`pokepal`, `blendy`, `stride`, `moomoo-carton-ring`): `background-size: (sheetW/w*100)% (sheetH/h*100)%`
  and `background-position` by fractions; size the element exactly to the crop box and use `drop-shadow` (not
  `clip-path`) so shadows are not clipped.
- **Label sheet UV crop on 3D** (`moomoo-carton-ring`): `texture.repeat = (.25*(faceW/faceH)/(panelW/panelH), .94)`,
  offsets per panel; draw small labels onto a canvas texture rather than baking them into photos.
- **Cutout sheet → canvas texture** (`stride`): reuse the same crop formula in CSS and when uploading a sprite to
  WebGL so DOM and canvas layers stay registered.

## Layout & chrome

- **Design-unit scaling + optical width** (`consentinel`, most prompts): every size is `N*u` with
  `--u = min(100vw/W, 100vh/H)`; a second "type scale" for phones (`--t = max(--u, min(.85px, 100vh/780))`) keeps
  controls legible while display type stays width-tied. Optical correction per glyph via a separate `--sx` value.
- **Fluid fill dashboard frame** (`iris`, `lauberhorn`): rail/top bar/hero stretch into spare space in a
  `min(100vw/W, 100dvh/H)` frame so letterboxing never appears; switch to a stacked card flow on phones.
- **Liquid-glass gradient border** (`flowpath`): translucent background + `backdrop-filter: blur()`,
  `::before` inset 1.4px gradient border using `mask-composite: exclude`, inner highlight; make sure dropdown
  ancestors get explicit positioning and test contrast over bright media.
- **Scalloped receipt/edge** (`pokepal`): repeating radial-gradient half circles mask; rotate the receipt −1.2°
  and print lines at 110ms intervals with a count-up total.
- **Octagonal cut button** (`vortx`): 8-vertex `clip-path` with `calc(100% − Npx)` corners; bordered variant via
  `::before` inset 1px + foreground `z-index`. Use only when the world calls for cut corners — it is a signature,
  not a default.

## Motion & feedback micro-modules

- **WAAPI entrance table** (`consentinel`, `kicklab`, `rime`): array of behaviours (masked rise with
  `clip-path: inset(100% 0 -14% 0)`, quiet lift 0.7em/560ms, glass settle scale .985→1, accent draw); exact
  element delays 60→1140ms; a head script adds a `pre` class only when `Element.animate` exists and reduced
  motion is not set, self-heals after ~4s, and cancels on completion so no-JS sees finished CSS.
- **Measured wipe table** (`blendy`): pre-sample a clip-path cover curve into 16 normalized points, smoothstep
  between them; outgoing layers drift at a fraction of frame width, incoming layers arrive with per-layer
  parallax factors; forward and reverse use the same table. Ignore clicks during the transition (one lock).
- **GSAP burst / colour flood** (`mint-tin`): pull-back mirror timeline (items accelerate in reverse, headline
  exits up, lid closes), then a second gradient layer floods with `clip-path: circle(...)` while the lid spins;
  swap content at the midpoint, take the new gradient on completion. Letter hover uses `scaleY(.78) scaleX(1.12)`
  elastic; keep a separate wrapper for idle float so it never fights the timeline.
- **Fly-to-cart snapshot** (`kicklab`, `brewnight`, `rime`, `stride`): crop the visible product, fly it along a
  Bézier into the cart with a pick-up pop, rotate ≤14°, fade the last 10%; squish the cart and pop badge; cancel
  if state changes mid-flight.
- **Ghost smear clones** (`brewnight`): 3–12 low-opacity clones spread along velocity, no blur filter.
- **Slice/shutter loader** (`saltline`): 10 bars (5 phone) sweeping top→bottom with 52ms stagger; ~750ms total,
  canvas hidden afterwards.
- **Glove cursor** (`pokepal`): fixed inline SVG with open/point/grab states, held item attached under fingers,
  `body { cursor:none }`; always add a visible keyboard/touch alternative and never make it the only feedback.
- **Typewriter + pill CTA row** (`feltling`): 38ms/char typewriter with blinking 2px caret, static blurred
  eyebrow label, pills with white/outline hover swap and copy-to-clipboard on the contact pill; add reduced
  motion and aria-live for typed text.

## Shared module names worth reusing in specs

`wheel-step-gesture` · `fly-to-cart-snapshot` · `ghost-smear-clones` · `measured-wipe-table` ·
`mask-slide-text` · `sprite-crop` / `alpha-bbox-crop` · `design-unit` / `optical-scale` · `gsap-burst-flood` ·
`waapi-entrance-table` · `liquid-glass-border` · `scalloped-receipt` · `glove-cursor` · `typewriter-pills`.
