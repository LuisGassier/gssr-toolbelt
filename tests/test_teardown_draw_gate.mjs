// Script-level policy check for teardown.mjs on evals/fixtures/draw-gate:
// first run must warn that the numbers measured an entry gate; a re-run with the circle
// gesture must open it and record "Atelier Nube" in teardown.json/teardown.md.
import { existsSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { assert, findChrome, main, runNode, skip, TEARDOWN, withTemp } from "./lib.mjs";

const DO = '[{"wait":1200},{"circle":[720,450,220],"ms":1400},{"wait":2000}]';
const FLAGS = ["--widths", "1440", "--settle", "200", "--hover", "0", "--no-strip"];

if (!findChrome()) skip("Chrome not found (set CHROME_PATH) — teardown policy tests need headless Chrome");

await withTemp("teardown-draw-gate-", async (dir) => {
  await main("first run warns the gate was measured, not the site", async () => {
    const out = join(dir, "gate-closed");
    const r = runNode([TEARDOWN, "--dir", "evals/fixtures/draw-gate", "--out", out, ...FLAGS], { timeout: 120000 });
    assert(r.status === 0, `teardown exited ${r.status}; stdout=${r.stdout} stderr=${r.stderr}`);
    assert(r.stdout.includes("WARNING: the first screen looks like an entry gate"), `missing entry-gate warning; stdout=${r.stdout}`);
    assert(r.stdout.includes("DRAW A ZERO"), `warning should name DRAW A ZERO; stdout=${r.stdout}`);
    const json = JSON.parse(await readFile(join(out, "teardown.json"), "utf8"));
    assert(json.guard && json.guard.gate, `guard.gate missing: ${JSON.stringify(json.guard)}`);
    assert(!json.guard.blocked, "draw-gate is not a bot wall");
    assert(String(json.guard.gate.text || "").includes("DRAW A ZERO"), `gate text wrong: ${JSON.stringify(json.guard.gate)}`);
    assert(json.widths["1440"].text.h1 === "", `gate-closed run should not see the site h1, got "${json.widths["1440"].text.h1}"`);
    const md = await readFile(join(out, "teardown.md"), "utf8");
    assert(md.includes("GATE NOT OPENED"), "teardown.md must warn GATE NOT OPENED");
    assert(md.includes("DRAW A ZERO"), "teardown.md must name the gate text");
    assert(existsSync(join(out, "hero-1440.png")), "hero-1440.png missing");
  });

  await main("re-run with --do circle opens the gate and records Atelier Nube", async () => {
    const out = join(dir, "gate-open");
    const r = runNode([TEARDOWN, "--dir", "evals/fixtures/draw-gate", "--out", out, ...FLAGS, "--do", DO], { timeout: 120000 });
    assert(r.status === 0, `teardown exited ${r.status}; stdout=${r.stdout} stderr=${r.stderr}`);
    assert(!r.stdout.includes("looks like an entry gate"), `opened run should not warn about a gate; stdout=${r.stdout}`);
    const json = JSON.parse(await readFile(join(out, "teardown.json"), "utf8"));
    assert(!json.guard, `opened run should have no guard: ${JSON.stringify(json.guard)}`);
    assert(json.entry && json.entry.do === DO, `entry.do not recorded: ${JSON.stringify(json.entry)}`);
    const d = json.widths["1440"];
    assert(d.text.h1 === "Atelier Nube", `teardown.json h1 should be "Atelier Nube", got "${d.text.h1}"`);
    assert(d.content.headings.some((h) => h.text === "Atelier Nube"), `headings missing Atelier Nube: ${JSON.stringify(d.content.headings)}`);
    const md = await readFile(join(out, "teardown.md"), "utf8");
    assert(md.includes("Atelier Nube"), "teardown.md should include Atelier Nube");
    assert(!md.includes("GATE NOT OPENED") && !md.includes("**BLOCKED.**"), "opened run must not carry gate/blocked warnings");
    const hero = join(out, "hero-1440.png");
    assert(existsSync(hero), "hero-1440.png missing");
    assert((await stat(hero)).size > 1000, "hero-1440.png looks empty");
  });
});
