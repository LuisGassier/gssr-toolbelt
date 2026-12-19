# Static Style Frames and Fallbacks

## Contents

- 1. Rules
- 2. Folder layout
- 3. Minimal frame starter (copy and fill)
- 4. Screenshotting and re-rendering
- 5. Fallback ladder
- 6. Message when generation is unavailable
- 7. Do not import

Use this when image generation is unavailable — no tool, no credentials, rate limit — after two
failed regenerations for a frame, or when the user asks for a code-first preview. Static style
frames keep the same visual-direction contract; only the medium changes.

## 1. Rules

- One static HTML file per section, rendered at **1440×900** (or the frame's planned size) and
  screenshotted to PNG. Same count rule: six sections → six frames. No tall single-page
  screenshot standing in for sections.
- HTML/CSS only: no JavaScript required, no production dependencies, no copied site markup.
  Real text from the content block; sample strings labelled in the plan.
- Use the same Style Anchor tokens as CSS custom properties at the top of each file, the same
  Composition Anchor / Background Mode / CTA / Scale picks, and the same variety checks.
- These are **comps, not final code.** Never present a static style frame as the production
  page, and never promote one to production without the `design.md` handoff.
- Flat 1440×900 viewport: no browser chrome, no device frames, no captions inside the frame.
- Manifest honesty: `source: "static_frame"`; status `rendered` only after the PNG exists and
  was inspected, otherwise `fallback-html`.

## 2. Folder layout

```text
visual-pack/
  visual-pack.json
  frames/
    source/00-hero.html
    source/01-editions.html
    00-hero.png
    01-editions.png
  review/
    visual-review.md
    visual-pack-report.md
```

`source/` holds the HTML; PNGs use the manifest paths. If no headless browser is available,
keep the HTML, set status `fallback-html`, and state that screenshots were not taken — the
frame is `html-only`, not visually approved.

## 3. Minimal frame starter (copy and fill)

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=1440">
<title>Style frame 00 — [Section label] — [Project]</title>
<style>
  :root {
    --paper: #EFE6D6; --ink: #1A1714; --accent: #8C2F24;
    --thread: #1F4E5F; --brass: #C49A4A;
    --display: "Arial Narrow", "Helvetica Neue", sans-serif;
    --text: Georgia, "Times New Roman", serif;
  }
  * { box-sizing: border-box; margin: 0; }
  html, body { width: 1440px; height: 900px; overflow: hidden; }
  body {
    background: var(--paper); color: var(--ink);
    font-family: var(--text); -webkit-font-smoothing: antialiased;
  }
  /* frame pick: oversized-inline-type · paper-solid · giant */
  .frame { position: relative; width: 1440px; height: 900px; padding: 64px 96px; }
  h1 {
    font-family: var(--display); font-weight: 700; text-transform: uppercase;
    font-size: 168px; line-height: 0.86; letter-spacing: -0.01em; max-width: 12ch;
  }
  .sub { font-size: 22px; line-height: 1.45; max-width: 46ch; margin-top: 28px; }
  .cta {
    display: inline-block; margin-top: 36px; padding: 16px 26px;
    background: var(--ink); color: var(--paper); text-decoration: none;
    font-family: var(--display); letter-spacing: 0.08em; text-transform: uppercase;
  }
</style>
</head>
<body>
  <main class="frame">
    <h1>[Headline from content block]</h1>
    <p class="sub">[One supporting line]</p>
    <a class="cta" href="#">[CTA label]</a>
  </main>
</body>
</html>
```

Fill the composition to match the frame pick from
`references/01-section-pack-and-variety.md`. For `full-bleed-image` or `off-grid-collage`,
build the field from CSS gradients, patterns and shapes, or a licensed placeholder recorded in
the manifest. Never copy another site's art or hotlink its images.

## 4. Screenshotting and re-rendering

Use any headless browser that is already available. Examples:

```bash
# Playwright (if installed in the project or globally)
npx playwright screenshot --viewport-size=1440,900 \
  "file://$PWD/frames/source/00-hero.html" frames/00-hero.png

# Chrome / Chromium headless
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu \
  --hide-scrollbars --screenshot="frames/00-hero.png" --window-size=1440,900 \
  "file://$PWD/frames/source/00-hero.html"
```

- Confirm the screenshot is 1440×900 (headless Chrome includes no browser chrome; if the output
  differs, fix the window or scale, do not crop).
- Prefer system or locally bundled fonts so the render needs no network. Wait for fonts before
  screenshotting.
- After every HTML/CSS edit, re-screenshot the same frame. Never crop or slice a previous
  screenshot to fake a new frame or turn a tall page into section frames.
- Review the PNG exactly like a generated frame, including the 50% legibility sheet.
- Run `python3 scripts/visual_pack.py --manifest visual-pack.json --out review/ --check-duplicates`.

## 5. Fallback ladder

| Situation | Do this | Do not |
| --- | --- | --- |
| Image tool available | Image-first pack per references 00–03 | — |
| No image tool or no credentials | Static HTML/CSS frames at 1440×900 plus screenshots, labelled comps | Claim images were generated, or describe images you did not see |
| No image tool and no browser | Ship Direction Lock, Style Anchor, plan, prompts and HTML sources with `fallback-html`; state that no rendered visual exists | Invent a screenshot or call the HTML "visually verified" |
| One frame keeps failing after two attempts | Switch that frame to a static style frame; keep the rest generated | Crop the hero, or loop the same prompt a third time |
| User supplies comp images only | Review them with `assets/templates/visual-review.md`; extract with five axes; regenerate or replace failed frames | Treat a borrowed comp as original direction |

## 6. Message when generation is unavailable

```text
Image generation is not available in this environment, so no generated frames were made.
I am delivering the pack as static HTML/CSS style frames at 1440×900 — labelled comps, not
production code — together with the Direction Lock, Style Anchor, prompts and manifest.
Status: [rendered and reviewed | html-only, screenshots not taken].
```

## 7. Do not import

- Wireframe kits, UI library defaults or component-catalogue layouts as "style frames".
- Screenshots of live reference sites as own frames. Reference study is separate, cited with
  URL and date, and never passed off as generated direction.
