// Per-skill trigger eval sets for skill-creator run_loop.py:
// 20 queries each (10 should-trigger / 10 should-not-trigger), bilingual,
// kept in sync with evals/trigger-queries.json.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT, assert, main } from "./lib.mjs";

const DIR = join(ROOT, "evals/trigger-eval-sets");
const SPANISH = /[áéíóúüñ¿¡]|\b(hazme|crea|crear|añade|rediseña|audita|arregla|revisa|quiero|mi web|mi landing|componente|página|experiencia|formulario|animaciones|renderiza|define)\b/i;

await main("trigger-eval-sets", async () => {
  const queries = JSON.parse(readFileSync(join(ROOT, "evals/trigger-queries.json"), "utf8"));
  const bySkillPrompt = new Map(queries.map((q) => [`${q.skill}\u0000${q.prompt}`, q.should_trigger]));
  const files = readdirSync(DIR).filter((f) => f.endsWith(".json")).sort();
  assert(files.length === 9, `expected 9 awwwards trigger eval sets, got ${files.length}`);
  for (const file of files) {
    const skill = file.replace(/\.json$/, "");
    assert(skill.startsWith("awwwards-"), `unexpected set: ${file}`);
    const set = JSON.parse(readFileSync(join(DIR, file), "utf8"));
    assert(Array.isArray(set) && set.length === 20, `${file}: expected 20 queries`);
    const pos = set.filter((q) => q.should_trigger === true);
    const neg = set.filter((q) => q.should_trigger === false);
    assert(pos.length === 10 && neg.length === 10, `${file}: expected 10/10 split, got ${pos.length}/${neg.length}`);
    assert(set.every((q) => Object.keys(q).sort().join(",") === "query,should_trigger" && typeof q.query === "string" && q.query.trim()), `${file}: each item must be {query, should_trigger}`);
    assert(new Set(set.map((q) => q.query)).size === 20, `${file}: duplicate queries`);
    for (const item of set) {
      const key = `${skill}\u0000${item.query}`;
      assert(bySkillPrompt.has(key), `${file}: query not present in trigger-queries.json for ${skill}: ${item.query}`);
      assert(bySkillPrompt.get(key) === item.should_trigger, `${file}: label differs from trigger-queries.json: ${item.query}`);
    }
    const spanish = set.filter((q) => SPANISH.test(q.query));
    assert(spanish.length >= 4, `${file}: needs Spanish trigger coverage, got ${spanish.length}`);
    assert(spanish.some((q) => q.should_trigger) && spanish.some((q) => !q.should_trigger), `${file}: Spanish coverage needs positives and negatives`);
  }
});
