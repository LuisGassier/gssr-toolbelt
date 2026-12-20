// Integration test: the recipe step is part of the gates by default (landing / experience), can be waived only with
// the user's words, ties every recipe medium to a declared asset, and does not touch app / flow / component projects.
import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, assert, main, skip, withTemp } from "./lib.mjs";

const GATE = join(ROOT, "skills/awwwards-taste/scripts/gate.py");
const RECIPES = join(ROOT, "skills/awwwards-taste/scripts/recipes.py");
const PY = process.env.PYTHON || "python3";
const sh = (script, args, cwd) => {
  const r = spawnSync(PY, [script, ...args], { cwd, encoding: "utf8", timeout: 60000 });
  return { status: r.status, out: r.stdout + r.stderr };
};
const gate = (args, cwd) => sh(GATE, args, cwd);
const fill = (o) => typeof o === "string" ? (/^TODO/i.test(o.trim()) ? "filled for the test" : o)
  : Array.isArray(o) ? o.map(fill)
  : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fill(v)])) : o;
const NEEDS_RECIPE = /no recipe registered/;

await main("gate recipe step", async () => {
  if (spawnSync(PY, ["--version"]).status !== 0) skip("python3 not found");

  await withTemp("gate-recipe-", async (dir) => {
    assert(gate(["init", "--boldness", "expressive"], dir).status === 0, "init failed");
    assert(JSON.parse(readFileSync(join(dir, ".awwwards/state.json"), "utf8")).recipe_required === true, "init must switch the recipe step on");
    assert(gate(["brief", "--field", "surface", "--value", "landing", "--from", "user"], dir).status === 0, "brief surface failed");

    // 1) default: a landing is blocked until a recipe is registered
    let r = gate(["check", "comps"], dir);
    assert(r.status === 1 && NEEDS_RECIPE.test(r.out), "a landing must need a recipe by default:\n" + r.out);
    assert(/recipes\.py list/.test(r.out), "the message must say how to start");

    // 2) write one from the nearest library recipe: TODO fields are rejected
    r = sh(RECIPES, ["new", "--id", "demo", "--from", "ember-bun", "--out", join(dir, ".awwwards/recipe.json")], dir);
    assert(r.status === 0, "recipes new failed:\n" + r.out);
    r = gate(["recipe", "--file", ".awwwards/recipe.json"], dir);
    assert(r.status === 1 && /still says TODO/.test(r.out), "an unfilled recipe must be refused:\n" + r.out);

    // 3) fill it, register it: the producibility table is printed, the gate stops asking
    const file = join(dir, ".awwwards/recipe.json");
    writeFileSync(file, JSON.stringify(fill(JSON.parse(readFileSync(file, "utf8"))), null, 2));
    r = gate(["recipe", "--file", ".awwwards/recipe.json"], dir);
    assert(r.status === 0 && /registered/.test(r.out), "a filled recipe must register:\n" + r.out);
    assert(/\| Medium \|/.test(r.out) && /ASK THE USER/.test(r.out) && /gate\.py asset --name clips/.test(r.out), "the producibility table must be printed:\n" + r.out);
    r = gate(["check", "comps"], dir);
    assert(!NEEDS_RECIPE.test(r.out), "the recipe problem must be gone once registered:\n" + r.out);
    assert(/recipe: demo/.test(gate(["status"], dir).out), "status must show the recipe");

    // 4) editing it after registration is caught
    const d = JSON.parse(readFileSync(file, "utf8")); d.premise = "changed after registering";
    writeFileSync(file, JSON.stringify(d, null, 2));
    r = gate(["check", "comps"], dir);
    assert(/changed after it was registered/.test(r.out), "a changed recipe must be caught:\n" + r.out);
    assert(gate(["recipe", "--file", ".awwwards/recipe.json"], dir).status === 0, "re-register failed");

    // 5) every medium of the recipe must be declared before building
    r = gate(["check", "build"], dir);
    for (const id of ["clips", "start-still", "lineup-plate"]) assert(new RegExp(`recipe medium '${id}'`).test(r.out), `build must ask for '${id}':\n${r.out}`);
    for (const id of ["clips", "start-still", "lineup-plate"]) assert(gate(["asset", "--name", id, "--kind", "geometry"], dir).status === 0, "asset declare failed");
    r = gate(["check", "build"], dir);
    assert(!/recipe medium/.test(r.out), "declared media must clear the recipe medium problems:\n" + r.out);
  });

  // 6) the waiver needs the user's words
  await withTemp("gate-recipe-skip-", async (dir) => {
    gate(["init", "--boldness", "sober"], dir);
    gate(["brief", "--field", "surface", "--value", "experience", "--from", "user"], dir);
    assert(NEEDS_RECIPE.test(gate(["check", "comps"], dir).out), "an experience needs a recipe too");
    let r = gate(["recipe", "--skip", "just a simple page"], dir);
    assert(r.status !== 0 && /--quote/.test(r.out), "a waiver without the user's words must be refused:\n" + r.out);
    r = gate(["recipe", "--skip", "just a simple page", "--quote", "no hace falta, es una página sencilla"], dir);
    assert(r.status === 0, "a waiver with a quote must work:\n" + r.out);
    assert(!NEEDS_RECIPE.test(gate(["check", "comps"], dir).out), "a waived recipe must stop blocking");
    assert(/recipe: waived/.test(gate(["status"], dir).out), "status must say waived");
  });

  // 7) other surfaces are untouched
  for (const surface of ["app", "flow", "component"]) {
    await withTemp(`gate-recipe-${surface}-`, async (dir) => {
      gate(["init", "--boldness", "expressive"], dir);
      gate(["brief", "--field", "surface", "--value", surface, "--from", "user"], dir);
      const r = gate(["check", "comps"], dir);
      assert(!NEEDS_RECIPE.test(r.out), `${surface} must not need a recipe:\n${r.out}`);
    });
  }

  // 8) projects started before this step (no flag in their state) are not newly blocked
  await withTemp("gate-recipe-old-", async (dir) => {
    gate(["init", "--boldness", "expressive"], dir);
    gate(["brief", "--field", "surface", "--value", "landing", "--from", "user"], dir);
    const sf = join(dir, ".awwwards/state.json");
    const s = JSON.parse(readFileSync(sf, "utf8")); delete s.recipe_required; delete s.recipe;
    writeFileSync(sf, JSON.stringify(s, null, 2));
    assert(!NEEDS_RECIPE.test(gate(["check", "comps"], dir).out), "an older state must not be newly blocked");
  });
});
