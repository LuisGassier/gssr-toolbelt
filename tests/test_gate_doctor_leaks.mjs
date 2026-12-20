// Tests for `gate.py doctor` (read-only drift checklist) and `gate.py leaks` (read-only ship scan).
// Every case runs in an isolated temp project; nothing is written outside it.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { assert, main, ROOT, withTemp } from "./lib.mjs";

const GATE = join(ROOT, "skills/awwwards-taste/scripts/gate.py");

function runGate(cwd, args) {
  const r = spawnSync("python3", [GATE, ...args], { cwd, encoding: "utf8", timeout: 30000 });
  if (r.error) throw r.error;
  return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
}

function sha(text) {
  return createHash("sha256").update(text).digest("hex");
}

async function writeText(dir, rel, text) {
  const path = join(dir, rel);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, text);
  return path;
}

async function writeJson(dir, rel, value) {
  return writeText(dir, rel, JSON.stringify(value, null, 2) + "\n");
}

async function snapshot(dir) {
  const out = {};
  async function walk(current, rel) {
    for (const ent of (await readdir(current, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
      const path = join(current, ent.name);
      const name = rel ? `${rel}/${ent.name}` : ent.name;
      if (ent.isDirectory()) await walk(path, name);
      else out[name] = createHash("sha256").update(await readFile(path)).digest("hex");
    }
  }
  await walk(dir, "");
  return out;
}

function minimalState(overrides = {}) {
  return {
    schema: 5,
    mode: "oneshot",
    brief: {},
    designmd: { found: null },
    deal_on: false,
    deal: null,
    studies: [],
    study_skip: null,
    direction: null,
    boldness: "sober",
    static: false,
    assets: [],
    comps: [],
    jury: [],
    evidence: {},
    approval: null,
    ...overrides,
  };
}

await withTemp("gate-doctor-", async (dir) => {
  await main("doctor: fresh guided project is healthy and untouched", async () => {
    const init = runGate(dir, ["init"]);
    assert(init.status === 0, `init failed: ${init.stderr}`);
    const before = await snapshot(dir);
    const r = runGate(dir, ["doctor"]);
    assert(r.status === 0, `expected exit 0, got ${r.status}\nstdout=${r.stdout}\nstderr=${r.stderr}`);
    assert(r.stdout.includes("OK    schema: version 5"), `missing schema OK line: ${r.stdout}`);
    assert(!r.stdout.includes("FAIL"), `fresh init should have no FAIL: ${r.stdout}`);
    assert(r.stdout.includes("doctor: 0 fail"), `missing summary: ${r.stdout}`);
    const after = await snapshot(dir);
    assert(JSON.stringify(before) === JSON.stringify(after), "doctor changed files in the project");
    assert(!existsSync(join(dir, ".awwwards", "commands.log")), "doctor must not write commands.log");
  });

  await main("doctor: missing state exits 1 with cause + HINT and writes nothing", async () => {
    await rm(join(dir, ".awwwards"), { recursive: true, force: true });
    const r = runGate(dir, ["doctor"]);
    assert(r.status === 1, `expected exit 1, got ${r.status}`);
    assert(r.stdout.includes("FAIL  state: no .awwwards/state.json here"), `missing FAIL cause: ${r.stdout}`);
    assert(r.stdout.includes("HINT: run `gate.py init`"), `missing HINT: ${r.stdout}`);
    assert(!existsSync(join(dir, ".awwwards")), "doctor created .awwwards on a missing state");
  });

  await main("doctor: invalid JSON state fails cleanly with HINT", async () => {
    await writeText(dir, ".awwwards/state.json", "{ not json");
    const r = runGate(dir, ["doctor"]);
    assert(r.status === 1, `expected exit 1, got ${r.status}`);
    assert(r.stdout.includes("FAIL  state: cannot read .awwwards/state.json"), `missing cause: ${r.stdout}`);
    assert(r.stdout.includes("HINT:"), `missing HINT: ${r.stdout}`);
  });
});

await withTemp("gate-doctor-drift-", async (dir) => {
  await main("doctor: missing asset, changed comp and missing comp fail with evidence + HINT", async () => {
    const aOriginal = "original-a";
    const bOriginal = "original-b";
    await writeText(dir, ".awwwards/comps/a.png", "changed-a");
    await writeText(dir, ".awwwards/comps/b.png", bOriginal);
    const state = minimalState({
      assets: [{ name: "oak", kind: "texture", file: "assets/oak.jpg", license: "CC0", source: "https://example.com" }],
      comps: [
        { id: "a", file: ".awwwards/comps/a.png", world: "Tile wall", form: "Menu wall", focal: "Tile phrase", sha256: sha(aOriginal) },
        { id: "b", file: ".awwwards/comps/b.png", world: "Cylinder", form: "Reel", focal: "Cards", sha256: sha(bOriginal) },
      ],
    });
    await writeJson(dir, ".awwwards/state.json", state);
    await rm(join(dir, ".awwwards/comps/b.png"));
    const before = await snapshot(dir);
    const r = runGate(dir, ["doctor"]);
    assert(r.status === 1, `expected exit 1, got ${r.status}\nstdout=${r.stdout}`);
    assert(r.stdout.includes("FAIL  assets: asset 'oak': file missing"), `missing asset cause: ${r.stdout}`);
    assert(r.stdout.includes("FAIL  comps: comp 'a' changed after it was registered"), `missing comp change cause: ${r.stdout}`);
    assert(r.stdout.includes("FAIL  comps: comp 'b': file missing"), `missing comp file cause: ${r.stdout}`);
    assert(r.stdout.includes("HINT:"), `missing HINT: ${r.stdout}`);
    const after = await snapshot(dir);
    assert(JSON.stringify(before) === JSON.stringify(after), "doctor modified drift project files");
  });

  await main("doctor: recorded design.md that disappeared fails; unrecorded extra is a warning", async () => {
    await writeText(dir, ".awwwards/comps/a.png", "a");
    await writeJson(dir, ".awwwards/state.json", minimalState({ designmd: { found: "design.md" } }));
    let r = runGate(dir, ["doctor"]);
    assert(r.status === 1, `missing recorded design.md should fail: ${r.stdout}`);
    assert(r.stdout.includes("FAIL  design.md: state records 'design.md' but that file no longer exists"), `missing design cause: ${r.stdout}`);
    assert(r.stdout.includes("HINT:"), `missing HINT: ${r.stdout}`);

    await rm(join(dir, ".awwwards"), { recursive: true });
    await writeText(dir, "design.md", "# Existing system\n");
    await writeJson(dir, ".awwwards/state.json", minimalState({ designmd: { found: null } }));
    r = runGate(dir, ["doctor"]);
    assert(r.status === 0, `unrecorded design.md should only warn: exit ${r.status}\n${r.stdout}`);
    assert(r.stdout.includes("WARN  design.md: 'design.md' exists but state records none"), `missing warning: ${r.stdout}`);
    assert(!r.stdout.includes("FAIL"), `unexpected FAIL: ${r.stdout}`);
  });

  await main("doctor: stale evidence code_sha is detected", async () => {
    await writeText(dir, "index.html", "<!doctype html><p>Real page</p>");
    await writeText(dir, ".awwwards/captures/nojs.png", "capture-bytes");
    const state = minimalState({
      evidence: {
        nojs: {
          file: ".awwwards/captures/nojs.png",
          sha256: sha("capture-bytes"),
          code_sha: "0".repeat(64),
        },
      },
    });
    await writeJson(dir, ".awwwards/state.json", state);
    const r = runGate(dir, ["doctor"]);
    assert(r.status === 1, `stale evidence should fail: ${r.stdout}`);
    assert(r.stdout.includes("FAIL  evidence: 'nojs': code changed after the capture: it is stale"), `missing stale cause: ${r.stdout}`);
    assert(r.stdout.includes("HINT:"), `missing HINT: ${r.stdout}`);
  });
});

await withTemp("gate-leaks-", async (dir) => {
  await main("leaks: clean project, legitimate placeholder attr, excluded dirs stay clean", async () => {
    await writeText(dir, "index.html", '<!doctype html>\n<label>Email <input type="email" name="email" placeholder="Email"></label>\n<p>Real copy only.</p>\n');
    await writeText(dir, "styles.css", "input { color: #1b1a17; }\n");
    await writeText(dir, "app.js", 'export const ready = true;\nconst placeholder = "Email";\n');
    await writeText(dir, ".awwwards/state.json", JSON.stringify(minimalState()) + "\nSAMPLE .awwwards/data\n");
    await writeText(dir, ".awwwards/notes.json", '{"marker":"SAMPLE data-brief"}\n');
    await writeText(dir, "docs/demo.js", "// SAMPLE lorem ipsum TODO data-brief .awwwards/state.json\n");
    await writeText(dir, "tests/example.test.js", "// SAMPLE TODO .awwwards\n");
    await writeText(dir, "examples/demo.html", "<p>SAMPLE</p>\n");
    await writeText(dir, "evals/demo.js", "// SAMPLE\n");
    await writeText(dir, "shots/hero.html", "<p>SAMPLE</p>\n");
    await writeText(dir, "node_modules/pkg/index.js", "// SAMPLE\n");
    await writeText(dir, "README.md", "SAMPLE lorem ipsum TODO\n");
    const before = await snapshot(dir);
    const r = runGate(dir, ["leaks"]);
    assert(r.status === 0, `expected clean exit 0, got ${r.status}\nstdout=${r.stdout}\nstderr=${r.stderr}`);
    assert(r.stdout.includes("leaks: clean"), `missing clean line: ${r.stdout}`);
    assert(!r.stdout.includes("LEAK "), `clean project reported leaks: ${r.stdout}`);
    const after = await snapshot(dir);
    assert(JSON.stringify(before) === JSON.stringify(after), "leaks modified project files");
  });
});

await withTemp("gate-leaks-dirty-", async (dir) => {
  const html = [
    "<!doctype html>",
    "<html lang=\"en\">",
    "<body>",
    '  <input type="email" placeholder="Email" name="email">',
    "  <p>SAMPLE proof quote</p>",
    '  <section data-brief="internal">',
    "</body>",
    "</html>",
    "",
  ].join("\n");
  const js = [
    "// TODO: replace the sample copy",
    'const note = "lorem ipsum dolor sit amet";',
    'const state = ".awwwards/state.json";',
    "export { note, state };",
    "",
  ].join("\n");

  await main("leaks: SAMPLE, lorem, TODO and data-brief are listed with file:line; placeholder attr is not", async () => {
    await writeText(dir, "index.html", html);
    await writeText(dir, "app.js", js);
    const r = runGate(dir, ["leaks"]);
    assert(r.status === 1, `expected exit 1, got ${r.status}\nstdout=${r.stdout}`);
    for (const expected of [
      "LEAK index.html:5: [sample-marker]",
      "LEAK index.html:6: [internal-data-attr]",
      "LEAK app.js:1: [todo-marker]",
      "LEAK app.js:2: [lorem-ipsum]",
      "LEAK app.js:3: [internal-state-ref]",
    ]) {
      assert(r.stdout.includes(expected), `missing finding ${expected}\n${r.stdout}`);
    }
    assert(!r.stdout.includes("index.html:4:"), `legitimate placeholder attr was flagged:\n${r.stdout}`);
    assert(!r.stdout.includes('placeholder="Email"'), `placeholder attr text appeared in findings:\n${r.stdout}`);
    assert(r.stdout.includes("HINT:"), `missing HINT: ${r.stdout}`);
  });

  await main("leaks: --json returns the same findings and exit 1; unknown flags exit 2 with HINT", async () => {
    const r = runGate(dir, ["leaks", "--json"]);
    assert(r.status === 1, `expected exit 1, got ${r.status}`);
    const data = JSON.parse(r.stdout);
    assert(data.ok === false, "json ok should be false");
    assert(Array.isArray(data.findings) && data.findings.length >= 5, `expected >=5 findings: ${r.stdout}`);
    const found = data.findings.map((f) => `${f.file}:${f.line}:${f.pattern}`);
    assert(found.includes("index.html:5:sample-marker"), `json missing sample finding: ${found}`);
    assert(found.includes("app.js:1:todo-marker"), `json missing todo finding: ${found}`);
    assert(!found.some((entry) => entry.startsWith("index.html:4:")), `json flagged placeholder attr: ${found}`);
    assert(typeof data.hint === "string" && data.hint.length > 0, "json missing hint");

    const usage = runGate(dir, ["leaks", "--bogus"]);
    assert(usage.status === 2, `unknown flag should exit 2, got ${usage.status}`);
    assert(usage.stderr.includes("HINT:"), `usage error missing HINT: ${usage.stderr}`);
  });
});
