# Static Scanner (`scripts/awwwards_scan.py`)

## Contents

- 1. CLI
- 2. What it reads and skips
- 3. Output shape
- 4. Detector catalogue (72, grouped)
- 5. Triage workflow (mandatory)
- 6. Test fixtures (for maintainers)
- 7. Optional live probe (not part of the script)

A dependency-free, read-only heuristic scanner (Python 3.9+, stdlib only) that scans a
project's source text and emits prioritized static signals. It **never executes project
code**, never follows symlinks, and never writes inside the scanned project unless you point
`--json`/`--md` there.

> **Scanner findings are leads, not verdicts.** Every finding has severity + confidence and
> must be confirmed in code context, screenshots or runtime before it becomes a reported
> defect. The scanner never produces the audit score; ignore its advisory dimension hints
> when scoring the rubric.

## 1. CLI

```bash
python3 scripts/awwwards_scan.py <project_dir> [options]
```

| Option | Default | Meaning |
| --- | --- | --- |
| `--json FILE` | — | Write full JSON report (`-` prints JSON to stdout, suppresses summary). |
| `--md FILE` | — | Write Markdown summary (top findings + advisory dimension table). |
| `--min-severity {info,low,medium,high,critical}` | `info` | Minimum severity included/output/exit evaluation. |
| `--fail-on {critical,high,medium,low,info,none}` | `high` | Exit 1 when any emitted finding is at/above this level; `none` always 0. |
| `--profile {showcase,product,ecommerce}` | `showcase` | Label carried into JSON (does not change heuristics). |
| `--max-file-kb N` | `512` | Skip files larger than N KB. |
| `--top N` | `25` | Max findings rendered in the Markdown summary. |
| `--version` | — | Print version. |

With no `--json`/`--md`, the Markdown summary prints to stdout. Examples:

```bash
python3 scripts/awwwards_scan.py ./site --md /tmp/scan.md --json /tmp/scan.json
python3 scripts/awwwards_scan.py ./site --min-severity high --top 15
python3 scripts/awwwards_scan.py ./site --json - | python3 -m json.tool | less
```

**Exit codes:** `0` scan completed, nothing at/above `--fail-on`; `1` at least one emitted
finding at/above `--fail-on`; `2` usage/IO error.

## 2. What it reads and skips

- **Scanned:** `.css .scss .sass .less .js .jsx .ts .tsx .mjs .cjs .mts .cts .vue .svelte
  .astro .html .htm .md .mdx .svg .xml .webmanifest .txt` and `package.json`.
- **Skipped directories:** `node_modules`, `.next`, `.nuxt`, `.svelte-kit`, `.output`,
  `.vercel`, `.netlify`, `dist`, `build`, `out`, `coverage`, `vendor`, `bower_components`,
  `storybook-static`, `.git`, `.hg`, `.svn`, `.turbo`, `.cache`, `.parcel-cache`, `.astro`,
  `.docusaurus`, `__pycache__`, `.venv`, `venv`, `.idea`, `.vscode`, `.pytest_cache`, `tmp`,
  `.tmp`, `raw`.
- `raw/` is skipped to avoid fixture/spike/test-script false positives (e.g. placeholder copy
  in capture scripts). Copy a shipped file out of `raw/` or pass its parent path if you really
  need to scan it.
- **Skipped files:** lockfiles, `*.min.*`, `*.d.ts`, binaries (image/video/audio/font/pdf/zip/
  wasm/3D assets), binary-looking files, other `.json` than `package.json`, generated
  single-line bundles, symlinks, files > `--max-file-kb`.
- CSS comments are blanked to keep line numbers aligned; each check is isolated so one
  failure never aborts the scan; findings are de-duplicated and capped per `(detector,file)`.

## 3. Output shape

**JSON (`schema_version: "1.0"`):** `root`, `profile`, `summary` (`static_risk` band,
`findings_total`, `by_severity`, `files_scanned`, `bytes_scanned`, `skipped`, detectors
triggered/total, errors), `advisory_dimensions` (0–4 triage hint per rubric dimension — **not**
a score), `findings[]` with `detector`, `title`, `severity`, `confidence`, `dimensions`,
`file`, `line`, `evidence`, `message`, `fix`, optional `wcag`, `tags`, `fingerprint`; plus
`dimensions` counts and `detectors` statuses. `static_risk` bands: `clean`, `minor`,
`moderate`, `elevated`, `high`, `critical`.

**Findings sort order:** severity desc → confidence desc → detector → file → line.
Fingerprints are stable across runs for diffing before/after fix passes.

**Severity = expected user/brand impact if true:** `high` (likely WCAG A/AA failure, resource
leak, broken core UX, placeholder content on shipped pages), `medium` (notable craft/perf/
a11y gap), `low` (polish/consistency/distinctiveness signal), `info` (optional). Current
detectors emit at most `high`; `critical` is reserved.

**Confidence:** `high` (pattern almost always meaningful), `medium` (usually meaningful but
intent may be handled elsewhere — e.g. reduced motion via JS), `low` (lead to verify).

## 4. Detector catalogue (72, grouped)

| Area | Detector IDs (default severity) |
| --- | --- |
| **Typography & fonts** | `font-no-display-swap` (M), `font-not-preloaded` (L), `font-google-no-preconnect` (L), `font-legacy-format` (L), `generic-default-fonts` (L) |
| **Color & surface** | `default-blue-palette` (L), `generic-gradient-combos` (L), `inline-hex-colors` (L), `unused-css-vars` (L), `heavy-backdrop-blur` (M), `many-backdrop-filters` (L) |
| **Layout & responsive** | `root-overflow-hidden` (M), `z-index-abuse` (L), `heading-order-skip` (L), `missing-main-landmark` (M), `viewport-height-100vh-no-dvh` (L), `viewport-meta-missing` (M), `touch-target-too-small` (M), `zoom-disabled-meta` (M), `next-image-missing-sizes` (M), `img-missing-dimensions` (M), `img-missing-lazy` (L), `img-missing-decoding` (I) |
| **Motion & scroll** | `css-animates-layout-props` (M), `css-transition-layout-props` (L), `reduced-motion-absent` (H), `reduced-motion-ineffective` (M), `utility-animate-default` (L), `utility-transition-all` (L), `utility-hover-scale` (L), `obsolete-motion-elements` (M), `motion-no-pause-control` (L), `scroll-jacking-wheel-preventdefault` (M), `scroll-snap-mandatory-root` (L), `scroll-listener-not-passive` (L), `will-change-overuse` (L), `raf-layout-thrash` (L) |
| **GSAP / Lenis / effects cleanup** | `gsap-no-context-cleanup` (H), `gsap-ticker-no-remove` (M), `lenis-duplicate-raf` (H), `lenis-multiple-instances` (M), `lenis-no-destroy` (M), `lenis-raf-no-cleanup` (H), `effect-listener-no-cleanup` (M), `effect-raf-no-cleanup` (H), `effect-timer-no-cleanup` (M) |
| **WebGL / 3D / video** | `webgl-no-context-null-check` (M), `webgl-no-dpr-clamp` (M), `webgl-no-fallback` (M), `webgl-no-context-loss-handler` (M), `webgl-no-pause-offscreen` (M), `heavy-3d-lib-eager-import` (M), `video-no-poster` (L), `video-autoplay-not-muted` (M), `video-autoplay-no-playsinline` (M), `video-missing-dimensions` (L), `video-preload-auto` (L) |
| **Accessibility** | `icon-button-no-accessible-name` (H), `input-without-label` (H), `img-missing-alt` (M), `outline-removed-no-focus-style` (M), `outline-removed-verify-focus` (L), `positive-tabindex` (L), `html-missing-lang` (M), `user-select-none-global` (L), `custom-cursor-no-touch-fallback` (M) |
| **Next.js images** | `next-image-priority-deprecated` (L), `next-image-priority-overuse` (M) — newer Next.js deprecates `priority` in favour of `preload`/eager + `fetchPriority`; verify against the project's Next version |
| **Content & distinctiveness** | `emoji-as-icons` (L), `lorem-ipsum-copy` (M), `placeholder-copy` (L), `stale-copyright-year` (L) |

Severity key: H high · M medium · L low · I info. Some detectors strengthen/soften by
measured values (e.g. `z-index-abuse` fires only for clearly extreme layering — max ≥1000
(medium) or >40 declarations (low, medium confidence) — so coherent authored stacks such as
canvas/chrome/menu layers up to ~999 with ≤40 declarations are not flagged; `inline-hex-
colors` escalates with 12+ hex values and zero custom properties; `root-overflow-hidden` is
medium for `overflow: hidden` and low for `overflow-x: hidden`).

Detector notes for real-run accuracy:

- `webgl-no-context-loss-handler` (M): fires when project code uses WebGL/Three/R3F (a
  `webgl`/`webgl2` context, `THREE.WebGLRenderer`, or three/R3F import) and no
  `webglcontextlost`/`webglcontextrestored`/`onContextLost` handler or context-restore path
  exists anywhere. Pure static pages and 2D-only `<canvas>` pages are not flagged; a try/catch
  or canvas fallback alone does not satisfy this check (it is separate from `webgl-no-fallback`).
  Fix: listen for `webglcontextlost` (`e.preventDefault()`, pause the loop) and
  `webglcontextrestored` (rebuild buffers/textures), or use the framework's context-loss hook
  plus an error boundary/poster fallback.
- `touch-target-too-small` (M): CSS `width`/`height` rules only count when the selector's
  final compound is the interactive target itself (a button/link/summary/input tag, interactive
  `role`, or control-like class token). Decorative spans/icons/arrows and `::before`/`::after`
  pseudo-elements nested inside a larger button are ignored, so a 44px/42px button with a 12px
  inner span is not flagged; a standalone 20px button/control still is. Tailwind checks still
  cover small `w-*`/`h-*` sizes on `<button>`/`<a>` themselves.
- `placeholder-copy` (L): skips the `raw/` directory (test fixtures, capture scripts) but still
  reports shipped HTML/JS/CSS content; verify fixture README prose in context.
- `z-index-abuse` (L/M): conservative thresholds above; arbitrary Tailwind `z-[n]` values need
  `n ≥ 1000` (low, medium at ≥5000). Intentional layered canvas/chrome stacks below those
  thresholds are treated as authored layering, not slop.

## 5. Triage workflow (mandatory)

1. Run with `--md`/`--json`; note summary counts and top findings.
2. For each high/medium finding: open the cited file:line, read context, decide
   **confirmed / false positive / needs runtime check**.
3. Dismiss false positives explicitly in the report (e.g. `reduced-motion-absent` when the
   project uses Motion `useReducedMotion` only, or `next-image-priority-overuse` where the
   marked images are genuinely LCP candidates).
4. Convert only confirmed leads into findings using the finding format in
   `references/report-templates.md`; add visual/runtime evidence.
5. Never paste the scanner's advisory dimension scores into the rubric scorecard or quote
   `static_risk` as the audit verdict.

Common false-positive sources: CSS-in-JS/styled tokens hiding hex values; animation runtimes
other than the one the detector expects; reduced-motion handled by a shared hook/library;
lazy loading handled by a framework component; `overflow-x: hidden` on a wrapper vs body;
`priority` legitimately used on the single LCP image; intentional decorative emoji.

## 6. Test fixtures (for maintainers)

The research prototype ships tests (`test_scanner.py` + `fixtures/{risky-site,clean-site,
edge-site}`): a deliberately flawed Next-style fixture triggers 77 findings (9 high / 35
medium / 31 low / 2 info, 56 detectors, exit 1); a careful fixture produces **0 findings**
(exit 0); a partially-handled fixture produces only expected signals with no false
high-severity leaks. This repo's `tests/test_scanner_policy.mjs` pins the policy fixes against
`evals/fixtures/generic-landing` (28 findings) plus synthetic WebGL/touch/raw/z-index fixtures.
When editing detectors, run the tests and keep the clean fixture at zero.

## 7. Optional live probe (not part of the script)

The scanner is static and offline. In deep audits with browser tooling, pair it with a live
probe: screenshots at 1440×900 / 390×844, console errors, library detection, fonts, LCP/
layout-shift observations, keyboard pass and reduced-motion emulation. Record what was run
and its limits (single-run headless measurements are directional, not field data).
