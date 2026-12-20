// Policy tests for awwwards_scan.py: new context-loss detector and
// false-positive fixes from real-use findings (Addendum 9 / backlog #9-10).
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ROOT, assert, main, withTemp } from "./lib.mjs";

const SCAN = join(ROOT, "skills/awwwards-audit/scripts/awwwards_scan.py");
const PYTHON = process.env.PYTHON || "python3";

function writeTree(dir, files) {
  for (const [rel, content] of Object.entries(files)) {
    const full = join(dir, rel);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
  }
}

function scan(dir) {
  const r = spawnSync(PYTHON, [SCAN, dir, "--json", "-"], {
    cwd: ROOT,
    encoding: "utf8",
    timeout: 30000,
  });
  if (r.error) throw r.error;
  assert(
    r.status === 0 || r.status === 1,
    `scanner exited ${r.status} on ${dir}\nstdout: ${r.stdout}\nstderr: ${r.stderr}`,
  );
  try {
    return JSON.parse(r.stdout);
  } catch (err) {
    throw new Error(`scanner output was not JSON: ${err.message}\nstdout: ${r.stdout}\nstderr: ${r.stderr}`);
  }
}

function detectors(report, id) {
  return report.findings.filter((f) => f.detector === id);
}

const MINIMAL_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Policy fixture</title>
</head>
<body><main><h1>Fixture</h1><p>Specific fixture copy.</p></main></body>
</html>
`;

await main("scanner_policy", async () => {
  // 1. Existing fixture stays predictable: 28 findings, no WebGL context-loss finding.
  const generic = scan(join(ROOT, "evals/fixtures/generic-landing"));
  assert(
    Array.isArray(generic.findings) && generic.findings.length === 28,
    `generic-landing expected 28 findings, got ${generic.findings.length}`,
  );
  assert(
    detectors(generic, "z-index-abuse").length === 1,
    "generic-landing should still report its z-index 9999 nav",
  );
  assert(
    detectors(generic, "webgl-no-context-loss-handler").length === 0,
    "generic-landing has no WebGL and must not get a context-loss finding",
  );
  assert(generic.summary.errors.length === 0, `generic-landing scanner errors: ${generic.summary.errors.join("; ")}`);

  await withTemp("scan-policy-", async (dir) => {
    // 2. Pure static page: no WebGL finding.
    const staticDir = join(dir, "static");
    writeTree(staticDir, { "index.html": MINIMAL_HTML });
    const staticReport = scan(staticDir);
    assert(
      detectors(staticReport, "webgl-no-context-loss-handler").length === 0,
      "pure static page must not get webgl-no-context-loss-handler",
    );

    // 2b. 2D canvas page: not a WebGL project, no finding and check_webgl does not error.
    const canvas2dDir = join(dir, "canvas2d");
    writeTree(canvas2dDir, {
      "index.html": MINIMAL_HTML.replace(
        "</main>",
        '<canvas id="chart" width="320" height="160"></canvas></main><script src="chart.js"></script>',
      ),
      "chart.js": "const ctx = document.getElementById('chart').getContext('2d');\nif (ctx) ctx.fillRect(0, 0, 10, 10);\n",
    });
    const canvas2dReport = scan(canvas2dDir);
    assert(
      detectors(canvas2dReport, "webgl-no-context-loss-handler").length === 0,
      "2D canvas must not be treated as WebGL context-loss risk",
    );
    assert(
      !canvas2dReport.summary.errors.some((e) => e.includes("check_webgl")),
      `check_webgl errored on 2D canvas: ${canvas2dReport.summary.errors.join("; ")}`,
    );

    // 3. WebGL without a context-loss handler emits the new finding.
    const glMissingDir = join(dir, "gl-missing");
    writeTree(glMissingDir, {
      "index.html": MINIMAL_HTML.replace(
        "</main>",
        '<canvas id="scene"></canvas></main><script src="app.js"></script>',
      ),
      "app.js": "const canvas = document.getElementById('scene');\nconst gl = canvas.getContext('webgl');\nif (gl) requestAnimationFrame(function tick() {});\n",
    });
    const glMissing = scan(glMissingDir);
    const glHits = detectors(glMissing, "webgl-no-context-loss-handler");
    assert(glHits.length === 1, `expected 1 context-loss finding, got ${glHits.length}`);
    assert(
      glHits[0].severity === "medium" || glHits[0].severity === "low",
      `context-loss finding severity should be medium/low, got ${glHits[0].severity}`,
    );
    assert(
      /webglcontextlost/.test(glHits[0].fix) && /webglcontextlost/.test(glHits[0].message),
      "context-loss finding should name webglcontextlost in message and fix hint",
    );

    // 3b. Same project with a handler (and restore listener) does not emit.
    const glHandledDir = join(dir, "gl-handled");
    writeTree(glHandledDir, {
      "index.html": MINIMAL_HTML.replace(
        "</main>",
        '<canvas id="scene"></canvas></main><script src="app.js"></script>',
      ),
      "app.js": [
        "const canvas = document.getElementById('scene');",
        "const gl = canvas.getContext('webgl');",
        "if (!gl) throw new Error('WebGL unavailable');",
        "canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); }, false);",
        "canvas.addEventListener('webglcontextrestored', () => {}, false);",
      ].join("\n") + "\n",
    });
    const glHandled = scan(glHandledDir);
    assert(
      detectors(glHandled, "webgl-no-context-loss-handler").length === 0,
      "project with webglcontextlost listener must not be flagged",
    );

    // 3c. R3F equivalent: onContextLost handler in JSX is accepted.
    const r3fHandledDir = join(dir, "r3f-handled");
    writeTree(r3fHandledDir, {
      "Scene.jsx": "import { Canvas } from '@react-three/fiber';\nexport default function Scene() {\n  return <Canvas onContextLost={() => console.warn('lost')} />;\n}\n",
    });
    const r3fHandled = scan(r3fHandledDir);
    assert(
      detectors(r3fHandled, "webgl-no-context-loss-handler").length === 0,
      "R3F onContextLost handler must not be flagged",
    );

    // 4. touch-target-too-small: small spans / pseudo-elements inside a 44px button are not targets.
    const touchNestedDir = join(dir, "touch-nested");
    writeTree(touchNestedDir, {
      "index.html": MINIMAL_HTML.replace(
        "</main>",
        '<button class="btn" type="button"><span class="icon">+</span>Open</button></main>',
      ),
      "styles.css": [
        ".btn { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; padding: 12px 16px; }",
        ".btn span { width: 12px; height: 12px; }",
        ".btn .icon { width: 18px; height: 18px; }",
        ".btn > span.icon { width: 16px; height: 16px; }",
        ".btn::after { width: 8px; height: 8px; }",
        ".btn .icon::before { width: 6px; height: 6px; }",
      ].join("\n") + "\n",
    });
    const touchNested = scan(touchNestedDir);
    assert(
      detectors(touchNested, "touch-target-too-small").length === 0,
      `nested span/pseudo inside 44px button should not be flagged: ${JSON.stringify(detectors(touchNested, "touch-target-too-small"))}`,
    );

    // 4b. Standalone tiny interactive targets are still flagged.
    const touchTinyDir = join(dir, "touch-tiny");
    writeTree(touchTinyDir, {
      "index.html": MINIMAL_HTML.replace(
        "</main>",
        '<button class="icon-btn tiny" type="button">x</button></main>',
      ),
      "styles.css": ".icon-btn { width: 20px; height: 20px; }\nbutton.tiny { width: 20px; height: 20px; }\n",
    });
    const touchTiny = scan(touchTinyDir);
    const tinyHits = detectors(touchTiny, "touch-target-too-small");
    assert(
      tinyHits.some((f) => f.message.includes(".icon-btn")) && tinyHits.some((f) => f.message.includes("button.tiny")),
      `standalone 20px targets should be flagged: ${JSON.stringify(tinyHits.map((f) => f.message))}`,
    );

    // 5. placeholder-copy ignores raw/ but still reports shipped source files.
    const rawDir = join(dir, "raw-skip");
    writeTree(rawDir, {
      "index.html": MINIMAL_HTML,
      "raw/test-fixture.js": "const brand = 'Acme Corp';\nconst person = 'John Doe';\n",
      "src/copy.js": "export const partner = 'Acme Corp';\n",
    });
    const rawReport = scan(rawDir);
    const placeholders = detectors(rawReport, "placeholder-copy");
    assert(
      placeholders.every((f) => !String(f.file || "").startsWith("raw/")),
      `placeholder-copy leaked from raw/: ${JSON.stringify(placeholders.map((f) => f.file))}`,
    );
    assert(
      placeholders.some((f) => f.file === "src/copy.js"),
      "placeholder-copy should still flag shipped files outside raw/",
    );

    // 6. z-index-abuse: coherent layered stack (32 declarations, max 500) is not flagged.
    const zCalmDir = join(dir, "z-calm");
    const calmCss = Array.from({ length: 32 }, (_, i) => `.layer-${i} { z-index: ${i === 31 ? 500 : (i + 1) * 10}; }`).join("\n") + "\n";
    writeTree(zCalmDir, {
      "index.html": MINIMAL_HTML.replace("</main>", '<div class="layer-31 z-[500]">Stack</div></main>'),
      "styles.css": calmCss,
    });
    const zCalm = scan(zCalmDir);
    assert(
      detectors(zCalm, "z-index-abuse").length === 0,
      `coherent max-500/32-layer stack should not be flagged: ${JSON.stringify(detectors(zCalm, "z-index-abuse"))}`,
    );

    // 6b. Extreme value (>=1000) is still flagged.
    const zExtremeDir = join(dir, "z-extreme");
    writeTree(zExtremeDir, {
      "index.html": MINIMAL_HTML,
      "styles.css": ".modal { z-index: 9999; }\n",
    });
    const zExtreme = scan(zExtremeDir);
    const zExtremeHits = detectors(zExtreme, "z-index-abuse");
    assert(zExtremeHits.length === 1, `expected z-index-abuse for 9999, got ${zExtremeHits.length}`);
    assert(zExtremeHits[0].severity === "medium", `expected medium severity for 9999, got ${zExtremeHits[0].severity}`);

    // 6c. Heavy declaration sprawl (>40 small values) is still flagged as a low-severity lead.
    const zSprawlDir = join(dir, "z-sprawl");
    const sprawlCss = Array.from({ length: 45 }, (_, i) => `.s${i} { z-index: ${i + 1}; }`).join("\n") + "\n";
    writeTree(zSprawlDir, { "index.html": MINIMAL_HTML, "styles.css": sprawlCss });
    const zSprawl = scan(zSprawlDir);
    const zSprawlHits = detectors(zSprawl, "z-index-abuse");
    assert(zSprawlHits.length === 1, `expected z-index-abuse for 45 declarations, got ${zSprawlHits.length}`);
    assert(zSprawlHits[0].severity === "low", `expected low severity for sprawl, got ${zSprawlHits[0].severity}`);
  });
});
