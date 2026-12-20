// Tests for `gate.py init`: guided stays the default, and `--mode oneshot` needs the user's
// explicit one-shot/no-questions words via --user-asked (stored as oneshot_quote).
// Every case runs in an isolated temp project; nothing is written outside it.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { assert, main, ROOT, withTemp } from "./lib.mjs";

const GATE = join(ROOT, "skills/awwwards-taste/scripts/gate.py");

function runGate(cwd, args) {
  const r = spawnSync("python3", [GATE, ...args], { cwd, encoding: "utf8", timeout: 30000 });
  if (r.error) throw r.error;
  return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" };
}

async function readState(dir) {
  return JSON.parse(await readFile(join(dir, ".awwwards", "state.json"), "utf8"));
}

async function freshProject(dir) {
  await rm(join(dir, ".awwwards"), { recursive: true, force: true });
}

await withTemp("gate-oneshot-", async (dir) => {
  await main("init: guided works without --user-asked", async () => {
    const r = runGate(dir, ["init"]);
    assert(r.status === 0, `guided init failed: exit ${r.status}\nstdout=${r.stdout}\nstderr=${r.stderr}`);
    assert(r.stdout.includes("initialised (guided)"), `unexpected stdout: ${r.stdout}`);
    const state = await readState(dir);
    assert(state.mode === "guided", `expected guided mode, got ${state.mode}`);
    assert(!("oneshot_quote" in state), `guided state should not record a oneshot quote: ${JSON.stringify(state)}`);
  });

  await main("init: oneshot without --user-asked exits 2 with HINT and creates no state", async () => {
    await freshProject(dir);
    const r = runGate(dir, ["init", "--mode", "oneshot"]);
    assert(r.status === 2, `expected exit 2, got ${r.status}\nstdout=${r.stdout}\nstderr=${r.stderr}`);
    assert(r.stderr.includes("HINT:"), `missing HINT: ${r.stderr}`);
    assert(r.stderr.includes("--user-asked"), `HINT should name --user-asked: ${r.stderr}`);
    assert(/guided is the default/i.test(r.stderr), `HINT should say guided is the default: ${r.stderr}`);
    assert(!existsSync(join(dir, ".awwwards", "state.json")), "state.json must not be created on refused oneshot init");
  });

  await main("init: blank --user-asked is refused like a missing one", async () => {
    await freshProject(dir);
    for (const quote of ["", "   "]) {
      const r = runGate(dir, ["init", "--mode", "oneshot", "--user-asked", quote]);
      assert(r.status === 2, `blank quote "${quote}" should exit 2, got ${r.status}\n${r.stderr}`);
      assert(r.stderr.includes("HINT:"), `missing HINT: ${r.stderr}`);
      assert(!existsSync(join(dir, ".awwwards", "state.json")), "state.json must not be created for a blank quote");
    }
  });

  await main("init: oneshot with the user's words succeeds and records the quote", async () => {
    await freshProject(dir);
    const quote = "hazlo directo sin preguntar";
    const r = runGate(dir, ["init", "--mode", "oneshot", "--user-asked", quote]);
    assert(r.status === 0, `oneshot init failed: exit ${r.status}\nstdout=${r.stdout}\nstderr=${r.stderr}`);
    assert(r.stdout.includes("initialised (oneshot)"), `unexpected stdout: ${r.stdout}`);
    const state = await readState(dir);
    assert(state.mode === "oneshot", `expected oneshot mode, got ${state.mode}`);
    assert(state.oneshot_quote === quote, `expected oneshot_quote ${JSON.stringify(quote)}, got ${JSON.stringify(state.oneshot_quote)}`);
  });

  await main("brief: read is an accepted surface", async () => {
    await freshProject(dir);
    let r = runGate(dir, ["init"]);
    assert(r.status === 0, `init failed: ${r.stderr}`);
    r = runGate(dir, ["brief", "--field", "surface", "--value", "read", "--from", "user"]);
    assert(r.status === 0, `read surface was refused: exit ${r.status}\nstdout=${r.stdout}\nstderr=${r.stderr}`);
    const state = await readState(dir);
    assert(state.brief.surface.value === "read", `expected surface read, got ${JSON.stringify(state.brief.surface)}`);
  });
});
