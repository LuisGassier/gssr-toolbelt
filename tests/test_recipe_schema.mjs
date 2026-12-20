// Test for skills/awwwards-taste/scripts/recipes.py check: the library recipes validate, and a set of deliberately broken
// copies each fail with the right message (a validator that cannot fail proves nothing).
import { spawnSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, assert, main, skip, withTemp } from "./lib.mjs";

const DIR = join(ROOT, "skills/awwwards-taste/references/library/recipes");
const CHECK = join(ROOT, "skills/awwwards-taste/scripts/recipes.py");
const PY = process.env.PYTHON || "python3";

const run = (args) => {
  const r = spawnSync(PY, [CHECK, "check", "--library", ...args], { encoding: "utf8", timeout: 60000 });
  return { status: r.status, out: r.stdout, err: r.stderr };
};

await main("recipe schema", async () => {
  if (spawnSync(PY, ["--version"]).status !== 0) skip("python3 not found");

  // 1) every shipped recipe is valid
  const shipped = readdirSync(DIR).filter((f) => f.endsWith(".recipe.json"));
  assert(shipped.length >= 9, `expected the template and at least 8 recipes, found ${shipped.length}`);
  let r = run(shipped.map((f) => join(DIR, f)));
  assert(r.status === 0, "shipped recipes should validate:\n" + r.out + r.err);
  assert((r.out.match(/^ok  /gm) || []).length === shipped.length, "every shipped file should print ok:\n" + r.out);

  // 2) broken copies must fail, each for the right reason
  const base = JSON.parse(readFileSync(join(DIR, "ember-bun.recipe.json"), "utf8"));
  const cases = [
    ["family outside the enum", (d) => { d.acts[0].family = "banana"; }, /family.*banana/],
    ["carrier outside the enum", (d) => { d.acts[0].carrier = "magic"; }, /carrier.*magic/],
    ["driver outside the enum", (d) => { d.acts[0].driver = ["telepathy"]; }, /driver.*telepathy/],
    ["timeline without time_map", (d) => { delete d.acts[0].time_map; }, /timeline act needs time_map/],
    ["time_map kind without its block", (d) => { d.acts[0].time_map.kind = "keyframes"; }, /no 'keyframes' block/],
    ["missing top-level key", (d) => { delete d.qa_hook; }, /missing top-level key 'qa_hook'/],
    ["tier outside the enum", (d) => { d.tier = "huge"; }, /tier.*huge/],
    ["state without secondary", (d) => { delete d.acts[0].state.secondary; }, /needs both 'primary' and 'secondary'/],
    ["media kind outside the enum", (d) => { d.media[0].kind = "hologram"; }, /kind.*hologram/],
    ["stage colour mode outside the enum", (d) => { d.genes.stage_colour.mode = "rainbow"; }, /stage_colour\.mode.*rainbow/],
    ["acceptance not present/absent", (d) => { d.acceptance = "maybe"; }, /acceptance.*maybe/],
    ["no acts", (d) => { d.acts = []; }, /acts must be a non-empty list/],
    ["field act without field block", (d) => { d.acts[0].family = "field"; delete d.acts[0].time_map; }, /field act needs a field block/],
    ["field source outside the enum", (d) => { d.acts[0].family = "field"; delete d.acts[0].time_map; d.acts[0].field = { source: "magic", decay: "", effect: "x" }; }, /field\.source.*magic/],
    ["lut time_map without lut block", (d) => { d.acts[0].time_map = { kind: "lut" }; }, /no 'lut' block/],
    ["controls not a list", (d) => { d.acts[0].controls = {}; }, /controls must be a list/],
    ["fallbacks not a list", (d) => { d.acts[0].fallbacks = "none"; }, /fallbacks must be a list/],
  ];
  await withTemp("recipe-schema-", async (dir) => {
    for (const [name, mutate, expect] of cases) {
      const d = JSON.parse(JSON.stringify(base));
      mutate(d);
      const f = join(dir, "ember-bun.recipe.json");
      writeFileSync(f, JSON.stringify(d));
      const x = run([f]);
      assert(x.status === 1, `${name}: expected exit 1, got ${x.status}\n${x.out}`);
      assert(expect.test(x.out), `${name}: expected message ${expect}, got:\n${x.out}`);
    }
    // id must match the file name
    const d = JSON.parse(JSON.stringify(base));
    const f = join(dir, "other-name.recipe.json");
    writeFileSync(f, JSON.stringify(d));
    let x = run([f]);
    assert(x.status === 1 && /does not match the file name/.test(x.out), "id/file-name mismatch should fail:\n" + x.out);
    // keys starting with _ are ignored, so notes never break validation
    const n = JSON.parse(JSON.stringify(base));
    n._notes = [{ path: "x", text: "anything" }]; n._scratch = { whatever: [1, 2, 3] };
    writeFileSync(join(dir, "ember-bun.recipe.json"), JSON.stringify(n));
    x = run([join(dir, "ember-bun.recipe.json")]);
    assert(x.status === 0, "underscore keys must be ignored:\n" + x.out);
    // unreadable JSON and a missing schema are exit codes, not crashes
    writeFileSync(join(dir, "bad.recipe.json"), "{ not json");
    x = run([join(dir, "bad.recipe.json")]);
    assert(x.status === 1 && /cannot read/.test(x.out), "bad JSON should be reported:\n" + x.out);
  });
});
