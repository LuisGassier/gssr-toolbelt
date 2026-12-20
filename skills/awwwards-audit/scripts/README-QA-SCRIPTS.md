# QA / Evidence Capture Scripts

Reusable, generic CLIs for measured audit evidence and scroll-cinema capture. They complement
`awwwards_scan.py` (static heuristics) with runtime evidence. Every report labels its evidence
tier as **Measured** and never assigns fix statuses automatically.

| Script | Location | Runtime / deps | Purpose |
| --- | --- | --- | --- |
| `playwright_audit.js` | `skills/awwwards-audit/scripts/` | Node 18+, Playwright + Chrome, optional axe-core JS file | Screenshots, axe, overflow matrix, payload, console errors → JSON + Markdown |
| `contact_sheet.py` | `skills/awwwards-audit/scripts/` | Python 3.9+, Pillow | Labeled contact sheets from a folder of images (+ 50% legibility preview) |
| `render_film_frames.js` | `skills/awwwards-webgl/scripts/` | Node 18+, Playwright + Chrome | Deterministic frame capture from `window.__renderFilmFrame(i, total)` |
| `encode_film_frames.py` | `skills/awwwards-webgl/scripts/` | Python 3.9+, Pillow; optional ffmpeg (`libsvtav1`) for AVIF | WebP/AVIF encoding, poster, size + decode budget JSON |

## Setup / dependency resolution

No npm installs are performed by these scripts. They use an existing Playwright installation:

```bash
# Either run from a directory that has node_modules/playwright ...
cd /path/to/research            # contains node_modules/playwright and node_modules/axe-core
# ... or point NODE_PATH at its node_modules:
NODE_PATH=/path/to/research/node_modules node skills/awwwards-audit/scripts/playwright_audit.js --help
```

Chrome is launched with `channel: 'chrome'` by default (pass `--channel chromium` if only
Playwright's bundled Chromium is installed). Python scripts need only Pillow
(`python3 -c "import PIL"` to check); `encode_film_frames.py --format avif` uses `ffmpeg` with
`libsvtav1` when on `PATH`, falling back to Pillow's AVIF writer if built with AVIF support.

## 1. `playwright_audit.js` — generic evidence audit

```bash
node skills/awwwards-audit/scripts/playwright_audit.js \
  --url http://127.0.0.1:4178/index.html \
  --out /tmp/audit-test --slug my-site \
  --steps 9 --widths 360,390,430,560,768,860,861,1024,1280,1440,1920 \
  --breakpoints 860,768 \
  --axe /path/to/node_modules/axe-core/axe.min.js
```

What it captures (all generic — no site-specific clicks hardcoded):

- **Desktop** (`--desktop 1440x900`): hero, `--steps` scroll-fraction screenshots, footer.
- **Mobile** (`--mobile 390x844`, DPR 2, isMobile + hasTouch, `--mobile-steps 6`; `--no-mobile` to skip).
- **States** (`--no-states` to skip): reduced motion hero, no-JS hero, blocked-WebGL hero
  (`--block-pattern '**/three*.js'` requests aborted) at the desktop viewport.
- **Mobile states** (`--mobile-states`, optional; off by default to keep normal runs fast):
  repeats the reduced-motion, no-JS and blocked-WebGL passes at the mobile viewport
  (`390x844`, DPR 2, isMobile + hasTouch), writing `state-reduced-mobile-hero.png`,
  `state-nojs-mobile-hero.png`, `state-fallback-mobile-hero.png` and recording
  `mobileStates` in JSON plus Summary/Evidence/Console errors/State snapshots/Screenshots
  sections in Markdown. Ignored with `--no-states`.
- **Axe** (only with `--axe <path-to-axe.min.js>`): top, scroll steps nearest to
  `--axe-fractions` (default `0.25,0.5,0.75,1`), footer, mobile top/footer, reduced-motion hero.
  Tags default to `wcag2a,wcag2aa,wcag21a,wcag21aa,wcag22aa,best-practice`.
- **Overflow matrix**: fresh page per width; `--breakpoints` auto-adds each `bp` and `bp-1px`;
  reports `scrollWidth` vs `innerWidth` plus candidate culprit elements.
- **Payload**: unique transferred bytes (`max(transferSize, encodedBodySize)` per URL from
  Resource Timing) initial and after the scroll pass, by initiator, top files, scripts,
  film-like image counts (paths containing `frame`/`frames`/`film`), `scrollHeight`.
- **Errors**: console errors, page errors, failed requests, HTTP ≥ 400 per mode (blocked-WebGL
  aborts are listed separately as intentional).

Outputs in `--out`:

- `audit-report.json` — structured evidence (`meta`, `desktop`, `mobile`, `states`,
  `mobileStates` (null unless `--mobile-states`), `overflow`, `axeSummary`, `errorsSummary`,
  `screenshots`, `customChecks`).
- `audit-report.md` — headings: Summary (with **Fixed / Left for you / Fixed, not verified**
  status placeholders), Evidence & limits, Axe, Overflow, Payload, Console errors, Screenshots
  index, State snapshots, Custom checks, Unverified / manual checks. Evidence tier labels are
  `Measured`.
- `screenshots/desktop-*.png`, `mobile-*.png`, `state-*.png`; with `--mobile-states` also
  `state-reduced-mobile-hero.png`, `state-nojs-mobile-hero.png`,
  `state-fallback-mobile-hero.png` (mode `reduced-mobile` / `nojs-mobile` / `fallback-mobile`).

Optional `--mobile-states` adds the three state passes at 390×844 in addition to desktop
(see above); omit it for the existing desktop-only state behavior. Axe also scans the
mobile reduced-motion state when both `--axe` and `--mobile-states` are passed.

Site-specific interactions (open menu, tabs, form errors, receipt) are intentionally not
hardcoded. Add evaluate probes in `runCustomChecks()` in the script; results land in JSON
`customChecks` and the Markdown "Custom checks" section.

Exit codes: `0` completed; `1` completed with axe violations when `--fail-on-axe` is passed;
`2` fatal (bad args, missing dependency, target unreachable, cannot write output).

## 2. `contact_sheet.py` — labeled contact sheets

```bash
python3 skills/awwwards-audit/scripts/contact_sheet.py \
  --dir audit-test/screenshots --pattern "desktop-*.png" \
  --out audit-test/contact-desktop.jpg --cols 4 --width 360

python3 skills/awwwards-audit/scripts/contact_sheet.py \
  --dir audit-test/screenshots --pattern "mobile-*.png,state-*.png" \
  --out audit-test/contact-mobile.jpg --cols 5 --width 220 --max-height 320 \
  --thumbs-dir audit-test/thumbs
```

- `--pattern` accepts comma-separated globs (case-insensitive, natural sort: `frame-2` before
  `frame-10`); `--files a.png,b.png` picks explicit order and skips missing names with a warning.
- Labels are filename stems (index + stem); long names are ellipsized; `--no-labels` disables.
- Mixed aspect ratios: cells are top-aligned and each row takes its tallest cell. `--max-height`
  fits tall images (e.g. mobile captures) inside `width × max-height`, centered.
- `--thumbs-dir DIR` also writes `<stem>.jpg` per image and `legibility-50.jpg` (the finished
  sheet scaled to 50% width) for checking label/copy legibility at small sizes.
- Output format from `--out` extension: `.jpg`/`.jpeg` (q86), `.png`, `.webp`.
- Exit codes: `0` written; `1` no usable images; `2` usage/IO/Pillow error.

## 3. `render_film_frames.js` — deterministic scroll-cinema frames

Page contract: `window.__renderFilmFrame(i, total)` (Promise/value) renders frame `i` of `total`;
optional `window.__filmReady` becomes truthy when the scene is ready. The scene must be
deterministic (seeded / time-independent).

```bash
node skills/awwwards-webgl/scripts/render_film_frames.js \
  --url http://127.0.0.1:4175/film.html \
  --out /tmp/film-raw --frames 28 --width 1280 --height 800 \
  --poster /tmp/film-raw/poster-first.png
```

- For each frame: calls the hook, waits two `requestAnimationFrame` ticks + `--settle` (default
  80 ms), screenshots the viewport clip (`0,0,width,height`) or `--selector <sel>` element box.
- Outputs `frame-00.png`… (`--prefix` changes prefix; zero-padding adapts to `--frames`) and
  `film-capture.json` with `url`, `viewport`, `clip`, `frames` (index/file/bytes/sha256),
  `duplicateFrames`, `errors`, `poster`, `complete`, `fatal`.
- `--ready-var ""` or `--ready-var none` skips waiting for a ready flag; `--channel`, `--headed`,
  `--dpr 1`, `--timeout` tune the browser.
- Exit codes: `0` all frames captured (page console/request errors are recorded in JSON);
  `2` fatal — a partial `film-capture.json` with `fatal` is still written when `--out` is writable.

## 4. `encode_film_frames.py` — scrub-ready encode + budget

```bash
python3 skills/awwwards-webgl/scripts/encode_film_frames.py \
  --in /tmp/film-raw --out /tmp/film-assets \
  --width 1120 --height 700 --quality 56 --format webp --max-total-kb 2400
```

- Reads PNG/JPG frames from `--in` (natural sort; excludes `film-poster.*`; `--pattern` filters).
- Resizes LANCZOS to `--width × --height` (`--fit exact` default, `cover`, `contain` with `--bg`).
- Encodes WebP (quality `--quality` default 56, `--method` default 6) or AVIF (`--format avif`:
  ffmpeg `libsvtav1` with `crf = round((100 - quality) * 0.63)`, e.g. q56 → crf 28; Pillow AVIF
  fallback when ffmpeg is unavailable).
- Writes `film-poster.webp` from frame 0 (`--poster-quality` default 80) and `film-budget.json`
  with `count`, `totalBytes`, `totalKB`, `avgKB`, `posterKB`, `estimatedDecodeMB`
  (`width * height * 4 * count / 1e6`), per-frame sizes, encoder info, `withinBudget`.
- Exit codes: `0` within budget; `1` over `--max-total-kb` (warning on stderr; outputs and budget
  JSON are still written); `2` fatal/usage/IO/encoder error.

Reference: V3 film 28 frames at 1120×700 WebP q56 ≈ 1.8 MB total + ~104 KB poster
(`estimatedDecodeMB` ≈ 87.8 MB for 28 frames).

## Security & safety notes

- All scripts are **read-only toward the audited site**: navigation, scrolling, screenshots, axe
  evaluation and the page's own render hook only. No clicks, form submissions, or state mutations
  are hardcoded (add explicit probes in `runCustomChecks()` only if you intend to interact).
- Writes are confined to `--out` (and `--poster`, `--thumbs-dir` where supported). Nothing is
  written into the scanned project or skill directory.
- `--axe` is read as text and evaluated in the page; only point it at a trusted axe-core build.
- No new npm/pip installs are required or performed; Python uses stdlib + Pillow only.
- Payload totals are lower bounds when cross-origin resources lack Timing-Allow-Origin or are
  served from memory cache. Overflow culprit elements are candidates (an ancestor may clip them).
- Lab evidence (Chrome headless, one machine/network) is not field Core Web Vitals, real-device
  testing, or a screen-reader certification; the Markdown report lists the manual checks left.

## 5. `cross_browser_qa.js` — Chromium / Firefox / WebKit matrix

Requires Playwright browsers (`npx playwright install firefox webkit`; Chromium uses `--channel chrome`).
Runs each URL × desktop/mobile × chosen engines with fresh pages: console/pageerror/requestfailed,
horizontal overflow at top + scroll states, title/lang/h1, font failures, primary CTA presence and
guarded trial click, canvas state, optional axe injection at top, screenshots per state, JSON+MD.

```bash
NODE_PATH=<playwright-node_modules> node skills/awwwards-audit/scripts/cross_browser_qa.js \
  --url http://127.0.0.1:4177/index.html --out qa/cc --slug camara-clara \
  --browsers webkit,firefox,chromium --axe <path>/axe.min.js \
  --scroll-fractions 0.5 --scroll-selectors "#archivo,#encargo" --fail-on-error
```
Use `--no-mobile`, `--widths`, `--axe-tags`, `--no-trial-click`, `--channel`, `--headed`, `--steps`.
Outputs `cross-browser-report.json` + `.md` + `screenshots/<engine>-<viewport>-<nn>-<state>.png`;
exit 2 fatal / 1 with `--fail-on-error` + failure / 0 normal. Tested on 3 live landings (18/18 cells)
and a broken fixture (overflow + axe failures, exit 1). WebKit≈Safari engine, not Safari.app.

## 6. `cwv_lab_probe.js` — Playwright/CDP lab Core Web Vitals

Mobile/desktop lab-only probe (LCP, CLS, FCP, load, TBT proxy from long tasks, main-thread, bytes,
medians over `--runs`): default mobile uses 390×844 DPR2, 4× CPU throttle, Slow 4G CDP; desktop
1440×900 unthrottled. Emits `cwv-report.json` + `cwv-report.md` labelled **LAB, not field p75**.
Flags: `--url --out --slug --runs --mobile|--desktop --cpu-throttle --network slow4g|none
--settle --timeout --channel --fail-on-budget`. Exit 2 fatal, 1 when `--fail-on-budget` breached.

```bash
NODE_PATH=<node_modules> node skills/awwwards-audit/scripts/cwv_lab_probe.js \
  --url http://127.0.0.1:4178/index.html --out qa/cwv --slug mariposa --runs 3
```

## 7. `ax_tree_probe.js` — automated accessibility-tree & focus walk

Automated **AX tree / screen-reader semantics** probe (Chrome + Playwright): landmarks, heading
outline (h1 count/skips), controls with unnamed count, form labels, image alt, live regions, duplicate
ids, positive tabindex, aria-hidden focusables, skip-link first, Tab sample (`--tabs 15`) with visible
focus indicator; optional axe and `--fail-on-issues`. Emits `ax-report.json` + `.md` explicitly
labelled automated (not a manual VoiceOver/NVDA test).
Flags: `--url --out --slug --viewport desktop|mobile|both --tabs --tab-wait --settle --axe
--axe-tags --fail-on-issues`. Exit 2 fatal, 1 with `--fail-on-issues` + issue/failure.

## 8. `psi_field_probe.js` — real field CrUX / PSI probe (needs public URL)

Queries PageSpeed Insights v5 for a **deployed, public** URL (`--url`, optional `--key` or
`PSI_API_KEY`/`GOOGLE_API_KEY`), extracts field LCP/CLS/INP + lab fallback, emits
`psi-field-report.json` + `.md`. Local URLs are rejected as `non-public-url`; no field data →
`FIELD UNAVAILABLE` (exit 1) — never fabricated. Parse logic tested with PSI-shaped fixtures and
missing-field branch; live field 200 needs a public deployment and API quota. Flags: `--url --out
--key --strategy --timeout --fixture --json --force`.

## 9. Field CrUX reality

Lab probes (Lighthouse/Playwright) are **not** field p75. Field LCP/INP/CLS come from real traffic
via CrUX/PSI/RUM after deployment; run `psi_field_probe.js` on the public URL (or CrUX dashboard).
