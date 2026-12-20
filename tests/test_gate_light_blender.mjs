// Tests for two rules added after the burger A/B:
//  - `gate.py init --brief-led "<user words>"`: the user's brief is the direction, so studies, deal, the
//    direction page and the outside jury are not asked for; one approved comp and a comp-match capture are.
//  - The Blender rule: an organic hero built from code geometry blocks the comps/build gates unless it is a
//    declared GLB or the user waived it; a launcher on PATH that does not run does not count as Blender.
// Every case runs in an isolated temp project; Blender is faked with a one-line shell script.
import { spawnSync } from "node:child_process";
import { chmodSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { assert, main, ROOT, withTemp } from "./lib.mjs";

const GATE = join(ROOT, "skills/awwwards-taste/scripts/gate.py");
const PROBE = join(ROOT, "skills/awwwards-3d/scripts/blender_probe.py");
const BRIEF = "sitio de venta de hamburguesas: el scroll empieza viendo la hamburguesa desde arriba, luego gira en 3D y quita los ingredientes uno por uno; " +
  "la catsup pinta la pantalla de rojo, la mayonesa de blanco, la mostaza de mostaza; caen sal, papas y refresco desde arriba; alto realismo";

function run(cmd, args, cwd, env = {}) {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", timeout: 60000, env: { ...process.env, ...env } });
  if (r.error) throw r.error;
  return { status: r.status, out: (r.stdout || "") + (r.stderr || "") };
}
const gate = (cwd, args, env) => run("python3", [GATE, ...args], cwd, env);

function fakeBlender(dir, ok) {
  const path = join(dir, ok ? "fake-blender" : "dead-blender");
  writeFileSync(path, ok ? '#!/bin/sh\necho "Blender 4.5.9 LTS"\n' : '#!/bin/sh\nexec /nonexistent/Blender "$@"\n');
  chmodSync(path, 0o755);
  return path;
}

function fillBrief(dir) {
  for (const [f, v, src] of [["business", "venta de hamburguesas", "user"], ["audience", "público general", "assumed"], ["action", "pedir", "user"],
    ["facts", "precios de ejemplo", "user"], ["material", "modelos 3D", "user"], ["boldness", "extreme", "user"], ["surface", "experience", "user"],
    ["style", "splash de salsas", "user"], ["realism", "fotorrealista", "user"], ["layout", "una escena", "user"], ["motion", "scroll gira y quita capas", "user"]]) {
    const r = gate(dir, ["brief", "--field", f, "--value", v, "--from", src, "--quote", "q"]);
    assert(r.status === 0, `brief ${f} failed: ${r.out}`);
  }
}

await withTemp("gate-light-", async (dir) => {
  await main("brief-led: a short quote is refused and creates no state", async () => {
    const r = gate(dir, ["init", "--brief-led", "hazme una web de hamburguesas bonita"]);
    assert(r.status === 2 && r.out.includes("HINT:"), `expected exit 2 with HINT: ${r.status} ${r.out}`);
    assert(!r.out.includes("initialised"), "must not initialise");
  });

  await main("brief-led: cannot be combined with oneshot", async () => {
    const r = gate(dir, ["init", "--mode", "oneshot", "--user-asked", "no me preguntes", "--brief-led", BRIEF]);
    assert(r.status === 2, `expected exit 2, got ${r.status}: ${r.out}`);
  });

  await main("brief-led: studies, deal and direction are not asked for; one comp and comp-match are", async () => {
    const r = gate(dir, ["init", "--brief-led", BRIEF]);
    assert(r.status === 0 && r.out.includes("brief-led"), `init failed: ${r.out}`);
    fillBrief(dir);
    const next = gate(dir, ["next"]).out;
    assert(!/studied|no deal yet|has not chosen a direction/.test(next), `light path must not ask for studies/deal/direction: ${next}`);
    const deal = gate(dir, ["deal"]);
    assert(deal.status !== 0 && /brief-led/.test(deal.out), `deal must be refused on the light path: ${deal.out}`);
    const status = gate(dir, ["status"]).out;
    assert(/brief-led/.test(status), `status should show brief-led: ${status}`);
    const ship = gate(dir, ["check", "ship"]).out;
    assert(!/has not faced an outside jury/.test(ship), `no jury round on the light path: ${ship}`);
    assert(/comp-match/.test(ship), `ship should ask for the comp-match capture: ${ship}`);
  });
});

await withTemp("gate-blender-", async (dir) => {
  const ok = fakeBlender(dir, true);
  const dead = fakeBlender(dir, false);

  await main("blender probe: a launcher that does not run is not Blender; a working one is", async () => {
    const bad = run("python3", [PROBE, "--root", dir], dir, { AWWWARDS_BLENDER: dead, BLENDER_BIN: dead, PATH: "/usr/bin:/bin" });
    assert(bad.status === 1 && bad.out.includes('"found": false'), `dead launcher must not count: ${bad.status} ${bad.out}`);
    const good = run("python3", [PROBE, "--root", dir], dir, { AWWWARDS_BLENDER: ok });
    assert(good.status === 0 && good.out.includes('"found": true') && good.out.includes("Blender 4.5.9"), `working binary must count: ${good.out}`);
  });

  await main("blender rule: organic code geometry blocks; GLB, waiver or non-organic clears it", async () => {
    assert(gate(dir, ["init", "--brief-led", BRIEF]).status === 0, "init failed");
    fillBrief(dir);
    gate(dir, ["asset", "--name", "burger-model", "--kind", "geometry", "--source", "hamburguesa en código"]);
    const withBlender = gate(dir, ["check", "comps"], { AWWWARDS_BLENDER: ok }).out;
    assert(/burger-model.*organic.*Blender runs here/s.test(withBlender), `should send the organic hero to Blender: ${withBlender}`);
    const without = gate(dir, ["check", "comps"], { AWWWARDS_BLENDER: "none" }).out;
    assert(/burger-model.*no Blender runs here/s.test(without) && /portable/.test(without), `should offer the portable copy: ${without}`);
    gate(dir, ["asset", "--name", "tile-wall", "--kind", "geometry", "--source", "azulejos"]);
    assert(!gate(dir, ["check", "comps"], { AWWWARDS_BLENDER: ok }).out.includes("tile-wall"), "non-organic geometry must stay free");
    const noQuote = gate(dir, ["blender", "--skip", "demo"]);
    assert(noQuote.status !== 0, "waiver without the user's words must be refused");
    // a declared GLB replaces the geometry asset of the same name
    writeFileSync(join(dir, "burger.glb"), "glb");
    gate(dir, ["asset", "--name", "burger-model", "--kind", "model", "--file", "burger.glb", "--license", "own", "--source", "Blender"]);
    assert(!gate(dir, ["check", "comps"], { AWWWARDS_BLENDER: ok }).out.includes("burger-model"), "a declared GLB clears the rule");
    gate(dir, ["asset", "--name", "burger-model", "--kind", "geometry", "--source", "hamburguesa en código"]);
    assert(gate(dir, ["blender", "--skip", "demo rápido", "--quote", "hazlo en código"]).status === 0, "waiver with quote must work");
    assert(!gate(dir, ["check", "comps"], { AWWWARDS_BLENDER: ok }).out.includes("burger-model"), "the user's waiver clears the rule");
  });
});
