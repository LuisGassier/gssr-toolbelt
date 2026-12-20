// Tests for skills/awwwards-taste/scripts/recipes.py: list, show, new (blanks the brand-specific fields),
// check --strict (rejects TODO), table (producibility rows), and the card -> recipe lookup the deal uses.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, assert, main, skip, withTemp } from "./lib.mjs";

const RECIPES = join(ROOT, "skills/awwwards-taste/scripts/recipes.py");
const LIB = join(ROOT, "skills/awwwards-taste/references/library/recipes");
const PY = process.env.PYTHON || "python3";
const run = (args, cwd) => {
  const r = spawnSync(PY, [RECIPES, ...args], { encoding: "utf8", cwd, timeout: 60000 });
  return { status: r.status, out: r.stdout, err: r.stderr };
};
const fill = (o) => typeof o === "string" ? (/^TODO/i.test(o.trim()) ? "filled for the test" : o)
  : Array.isArray(o) ? o.map(fill)
  : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fill(v)]))
  : o;

await main("recipes cli", async () => {
  if (spawnSync(PY, ["--version"]).status !== 0) skip("python3 not found");

  // list / show
  let r = run(["list", "--json"]);
  assert(r.status === 0, "list failed: " + r.err);
  const items = JSON.parse(r.out);
  assert(items.length >= 8 && items.every((i) => i.id && i.tier && i.genes.length), "list should describe every recipe");
  assert(!items.some((i) => i.id.startsWith("_")), "the template must not be listed");
  r = run(["show", "stride"]);
  assert(r.status === 0 && JSON.parse(r.out).acts.length === 3, "show stride should print its 3 acts");
  r = run(["show", "no-such-recipe"]);
  assert(r.status === 2 && /no library recipe/.test(r.err), "an unknown id should exit 2");

  await withTemp("recipes-cli-", async (dir) => {
    // new --from blanks the brand-specific fields and keeps the mechanism
    const out = join(dir, "r.json");
    r = run(["new", "--id", "demo", "--from", "ember-bun", "--out", out]);
    assert(r.status === 0, "new failed: " + r.err);
    const src = JSON.parse(readFileSync(join(LIB, "ember-bun.recipe.json"), "utf8"));
    const d = JSON.parse(readFileSync(out, "utf8"));
    assert(d.id === "demo" && d._derived_from === "ember-bun", "id and _derived_from");
    assert(/^TODO/.test(d.premise) && /^TODO/.test(d.genes.subject) && /^TODO/.test(d.genes.stage_colour.value), "brand fields must be TODO");
    assert(d.media.every((m) => /^TODO/.test(m.brief_inferred)), "media briefs must be TODO");
    assert(d.numbers.measurable.every((s) => /^TODO/.test(s)), "the source's measurements must not carry over");
    assert(JSON.stringify(d.acts[0].family) === JSON.stringify(src.acts[0].family) && d.acts[0].carrier === src.acts[0].carrier, "the mechanism is kept");
    assert(Array.isArray(d._adapt) && d._adapt.length >= 2, "an _adapt note must say what to rewrite");
    assert(!("_notes" in d), "the source's notes must not carry over");
    // refuses to overwrite
    r = run(["new", "--id", "demo", "--from", "ember-bun", "--out", out]);
    assert(r.status === 2 && /already exists/.test(r.err), "new must not overwrite without --force");
    // valid in general, invalid when strict, valid once filled
    r = run(["check", out]);
    assert(r.status === 0, "a TODO recipe is structurally valid:\n" + r.out);
    r = run(["check", out, "--strict"]);
    assert(r.status === 1 && /premise: still says TODO/.test(r.out) && /tokens\.stage/.test(r.out), "strict must list the TODO fields:\n" + r.out);
    writeFileSync(out, JSON.stringify(fill(d), null, 2));
    r = run(["check", out, "--strict"]);
    assert(r.status === 0, "a filled recipe must pass strict:\n" + r.out);

    // template: a static page, valid, TODO until filled
    const t = join(dir, "t.json");
    r = run(["new", "--id", "plain", "--out", t]);
    assert(r.status === 0, "new from the template failed: " + r.err);
    assert(JSON.parse(readFileSync(t, "utf8")).acts[0].family === "static", "the template is a static page");
    assert(run(["check", t, "--strict"]).status === 1, "the template must not pass strict until filled");
  });

  // table: one row per medium, with the gate kind the declaration needs
  r = run(["table", join(LIB, "stride.recipe.json"), "--json"]);
  const rows = JSON.parse(r.out);
  assert(rows.length === 3, "stride lists 3 media");
  const bar = rows.find((x) => x.id === "bar-model");
  assert(bar.gate_kind === "geometry" && /yes/.test(bar.achievable), "a code-built model is achievable here and declared as geometry");
  assert(rows.find((x) => x.id === "intro-clip").achievable === "ASK THE USER", "a clip must be confirmed with the user");
  r = run(["table", join(LIB, "ember-bun.recipe.json")]);
  assert(/\| Medium \|/.test(r.out) && /gate\.py asset --name clips --kind render/.test(r.out) && /\*\*before\*\* the comps/.test(r.out), "the table text:\n" + r.out);

  // the deal's card -> recipe lookup
  r = spawnSync(PY, ["-c", `import sys; sys.path.insert(0, ${JSON.stringify(join(ROOT, "skills/awwwards-taste/scripts"))}); import recipes; print(recipes.by_card("site-motionsites-ember-bun.md"), recipes.by_card("site-igloo.md"))`], { encoding: "utf8" });
  assert(r.stdout.trim() === "['ember-bun'] []", "by_card lookup: " + r.stdout + r.stderr);

  // every library recipe names a card that exists and is listed in INDEX.md; cards parse and grow the library
  const libraryDir = join(ROOT, "skills/awwwards-taste/references/library");
  const index = readFileSync(join(libraryDir, "INDEX.md"), "utf8");
  const py = `import sys, json; sys.path.insert(0, ${JSON.stringify(join(ROOT, "skills/awwwards-taste/scripts"))}); import gate, recipes; print(json.dumps({"cards": gate.library_cards(), "byCard": {f: recipes.by_card(f) for _, f, _ in [(r, (d.get("source") or {}).get("card"), d) for r, _, d in recipes.library()]}}))`;
  const info = JSON.parse(spawnSync(PY, ["-c", py], { encoding: "utf8" }).stdout || "{}");
  const cards = info.cards || [];
  assert(cards.length >= 49, `expected at least 49 cards after the corpus promotion, got ${cards.length}`);
  const cardIds = new Set(cards.map((c) => c.id));
  assert(cardIds.size === cards.length, "card ids must be unique");
  for (const f of readdirSync(LIB).filter((x) => x.endsWith(".recipe.json") && !x.startsWith("_"))) {
    const rid = f.replace(".recipe.json", "");
    const d = JSON.parse(readFileSync(join(LIB, f), "utf8"));
    const card = (d.source || {}).card;
    assert(card && index.includes(`(${card})`), `${f}: source.card ${card} must be listed in INDEX.md`);
    assert(card && existsSync(join(libraryDir, card)), `${f}: card file ${card} must exist`);
    assert(cardIds.has(card.replace(/\.md$/, "")), `${f}: card id should be in library_cards`);
    assert((info.byCard || {})[card]?.includes(rid), `${f}: card ${card} should map back to the recipe`);
  }
});
