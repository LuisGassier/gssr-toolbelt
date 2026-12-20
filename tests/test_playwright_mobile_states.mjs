// Integration test for playwright_audit.js --mobile-states: verifies the optional
// 390x844 reduced-motion / no-JS / blocked-WebGL fallback captures are recorded,
// and that omitting the flag leaves desktop-only state captures unchanged.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { ROOT, assert, findChrome, main, skip, withTemp } from "./lib.mjs";

const SCRIPT = join(ROOT, "skills/awwwards-audit/scripts/playwright_audit.js");

function findPlaywrightNodePath() {
  const candidates = [
    process.env.PLAYWRIGHT_NODE_PATH,
    process.env.NODE_PATH,
    join(ROOT, "node_modules"),
    resolve(ROOT, "..", "node_modules"),
    resolve(ROOT, "..", "leasio", "node_modules"),
    "/opt/homebrew/lib/node_modules",
    "/usr/local/lib/node_modules",
  ].filter(Boolean);
  return candidates.find((p) => existsSync(join(p, "playwright"))) || null;
}

function runNodeAsync(args, { env, cwd = ROOT, timeout = 45000 }) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, args, { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeout);
    child.stdout.on("data", (d) => { stdout += d.toString(); });
    child.stderr.on("data", (d) => { stderr += d.toString(); });
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on("close", (status) => {
      clearTimeout(timer);
      resolvePromise({ status, stdout, stderr, timedOut });
    });
  });
}

const FIXTURE_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Mobile states fixture</title>
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; }
    main { padding: 2rem; }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
  </style>
</head>
<body>
  <main>
    <h1>Mobile state fixture</h1>
    <p>Plain static content for state captures.</p>
    <button type="button">Action</button>
  </main>
</body>
</html>
`;

await main("playwright_mobile_states", async () => {
  const playwrightNodePath = findPlaywrightNodePath();
  if (!playwrightNodePath) skip("Playwright installation not found (set PLAYWRIGHT_NODE_PATH or NODE_PATH)");
  if (!findChrome()) skip("Chrome not found (set CHROME_PATH)");

  const env = { ...process.env, NODE_PATH: playwrightNodePath };
  const server = createServer((req, res) => {
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
    res.end(FIXTURE_HTML);
  });
  await new Promise((resolvePromise) => server.listen(0, "127.0.0.1", resolvePromise));
  const port = server.address().port;
  const url = `http://127.0.0.1:${port}/index.html`;

  try {
    await withTemp("pw-mobile-states-", async (dir) => {
      const baseArgs = [
        SCRIPT,
        "--url", url,
        "--slug", "fixture",
        "--widths", "none",
        "--steps", "1",
        "--mobile-steps", "0",
        "--no-mobile",
        "--settle", "80",
        "--scroll-wait", "50",
        "--state-wait", "80",
        "--timeout", "10000",
      ];

      // Run WITH --mobile-states
      const withDir = join(dir, "with-mobile-states");
      const withRun = await runNodeAsync([...baseArgs, "--out", withDir, "--mobile-states"], { env });
      assert(withRun.status === 0, `playwright_audit.js failed (${withRun.status}): ${withRun.stderr}\n${withRun.stdout}`);
      const withReport = JSON.parse(readFileSync(join(withDir, "audit-report.json"), "utf8"));
      assert(withReport.meta.options.mobileStates === true, "meta.options.mobileStates should be true");
      assert(withReport.mobileStates && !withReport.mobileStates.error, "mobileStates should be present in JSON");
      for (const key of ["reduced", "nojs", "fallback"]) {
        const state = withReport.mobileStates[key];
        assert(state && !state.error, `mobileStates.${key} should be captured: ${state && state.error}`);
        assert(state.viewport && state.viewport.width === 390 && state.viewport.height === 844,
          `mobileStates.${key}.viewport should be 390x844, got ${JSON.stringify(state.viewport)}`);
        assert(state.screenshots && state.screenshots.length === 1, `mobileStates.${key} should have 1 screenshot`);
        const shot = state.screenshots[0];
        assert(shot.file === `screenshots/state-${key}-mobile-hero.png`,
          `unexpected mobile state file name: ${shot.file}`);
        assert(existsSync(join(withDir, shot.file)), `missing screenshot file ${shot.file}`);
        assert(withReport.screenshots.some((s) => s.file === shot.file), `mobile ${key} shot missing from report.screenshots`);
      }
      assert(withReport.mobileStates.reduced.snapshot.prefersReducedMotion === true,
        "mobile reduced-motion snapshot should report prefersReducedMotion true");
      // Desktop state captures remain present alongside mobile state captures.
      for (const key of ["reduced", "nojs", "fallback"]) {
        const shot = withReport.states[key].screenshots[0];
        assert(shot.file === `screenshots/state-${key}-hero.png`, `desktop ${key} shot renamed: ${shot.file}`);
        assert(existsSync(join(withDir, shot.file)), `missing desktop state file ${shot.file}`);
      }
      const withMd = readFileSync(join(withDir, "audit-report.md"), "utf8");
      assert(withMd.includes("Mobile state passes"), "Markdown summary should include mobile state pass row");
      assert(withMd.includes("state-reduced-mobile-hero.png"), "Markdown should list mobile state screenshot");
      assert(withMd.includes("Reduced motion (mobile)"), "Markdown state snapshots should label mobile states");
      assert(withMd.includes("mobile states on"), "Markdown run options should note mobile states");
      const stateShots = withReport.screenshots.filter((s) => s.name.startsWith("state-"));
      const mobileStateShots = stateShots.filter((s) => s.name.endsWith("-mobile-hero.png"));
      assert(mobileStateShots.length === 3, `expected 3 mobile state screenshots, got ${mobileStateShots.length}`);
      assert(stateShots.length === 6, `expected 6 state screenshots (3 desktop + 3 mobile), got ${stateShots.length}`);
      for (const key of ["reduced", "nojs", "fallback"]) {
        const expectedName = `state-${key}-mobile-hero.png`;
        const shot = mobileStateShots.find((s) => s.name === expectedName);
        assert(shot && shot.mode === `${key}-mobile`, `mobile ${key} shot should record mode ${key}-mobile`);
      }

      // Run WITHOUT --mobile-states: existing behavior unchanged, no mobile state captures.
      const withoutDir = join(dir, "without-mobile-states");
      const withoutRun = await runNodeAsync([...baseArgs, "--out", withoutDir], { env });
      assert(withoutRun.status === 0, `playwright_audit.js baseline failed (${withoutRun.status}): ${withoutRun.stderr}\n${withoutRun.stdout}`);
      const withoutReport = JSON.parse(readFileSync(join(withoutDir, "audit-report.json"), "utf8"));
      assert(withoutReport.meta.options.mobileStates === false, "meta.options.mobileStates should default false");
      assert(!withoutReport.mobileStates, "mobileStates should be absent/null without --mobile-states");
      for (const key of ["reduced", "nojs", "fallback"]) {
        const shot = withoutReport.states[key].screenshots[0];
        assert(shot.file === `screenshots/state-${key}-hero.png`, `desktop ${key} shot changed: ${shot.file}`);
        assert(existsSync(join(withoutDir, shot.file)), `missing desktop state file ${shot.file}`);
      }
      assert(!withoutReport.screenshots.some((s) => /-mobile-hero\.png$/.test(s.name)),
        "no mobile state screenshots should be recorded when flag is omitted");
      assert(!withoutReport.screenshots.some((s) => s.name.startsWith("state-") && s.mode.endsWith("-mobile")),
        "no mobile state entries should appear when flag is omitted");
      const withoutMd = readFileSync(join(withoutDir, "audit-report.md"), "utf8");
      assert(!withoutMd.includes("Mobile state passes"), "Markdown should not mention mobile state passes when flag is omitted");
      assert(!withoutMd.includes("mobile states on"), "Markdown run options should not mention mobile states when flag is omitted");
      assert(!withoutMd.includes("-mobile-hero.png"), "Markdown should not list mobile state screenshots when flag is omitted");
    });
  } finally {
    await new Promise((resolvePromise) => server.close(resolvePromise));
  }
});
