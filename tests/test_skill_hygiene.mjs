// Static hygiene checks for the awwwards-* skill suite:
// - compatibility declared, description fits 1024 and includes Spanish trigger text
// - no loose root DESIGN/PRODUCT/.impeccable or raw ms-prompt corpus inside the skill
// - rules explain reasons instead of only listing imperative orders (heuristic, not a proof)
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ROOT, assert, main } from "./lib.mjs";

const SKILLS = join(ROOT, "skills");
const ORDER = /\b(?:must|never|do not|don't|always)\b/gi;
const REASON = /\b(?:because|since|so that|reason|why|therefore|as a result)\b/gi;
const SPANISH = /[áéíóúüñ¿¡]|«|»/;

function frontmatter(text) {
  assert(text.startsWith("---"), "missing frontmatter");
  return text.split("---", 2)[1];
}

await main("skill-hygiene", async () => {
  const dirs = readdirSync(SKILLS).filter((n) => n.startsWith("awwwards-")).sort();
  assert(dirs.length === 9, `expected 9 awwwards skills, got ${dirs.length}`);
  for (const name of dirs) {
    const dir = join(SKILLS, name);
    const text = readFileSync(join(dir, "SKILL.md"), "utf8");
    const fm = frontmatter(text);
    const body = text.split("---").slice(2).join("---");

    const desc = (fm.match(/^description: "(.*)"$/m) || [])[1] || "";
    assert(desc.length > 80 && desc.length <= 1024, `${name}: description length ${desc.length}`);
    assert(SPANISH.test(desc), `${name}: description needs Spanish trigger phrases`);
    const compat = (fm.match(/^compatibility: "(.*)"$/m) || [])[1] || "";
    assert(compat.length > 20 && compat.length <= 500, `${name}: compatibility must be declared (20-500 chars)`);

    assert(!existsSync(join(dir, "DESIGN.md")) && !existsSync(join(dir, "PRODUCT.md")), `${name}: DESIGN.md/PRODUCT.md belong under assets/`);
    assert(!existsSync(join(dir, ".impeccable")), `${name}: .impeccable review artifacts should not ship in the skill`);
    const lib = join(dir, "references", "library");
    if (existsSync(lib)) {
      const raw = readdirSync(lib).filter((f) => /^ms-prompts?-.*\.md$/.test(f));
      assert(raw.length === 0, `${name}: raw ms-prompt corpus must live outside the skill (found ${raw.length})`);
    }

    const orders = (body.match(ORDER) || []).length;
    const reasons = (body.match(REASON) || []).length;
    assert(orders <= 8, `${name}: ${orders} imperative orders in body (target <=8; explain consequences instead)`);
    assert(reasons >= 8, `${name}: only ${reasons} explanatory joins in body (target >=8)`);
    assert(reasons >= orders, `${name}: reasons (${reasons}) should not trail orders (${orders})`);
    assert(body.split("\n").length <= 500, `${name}: body exceeds 500 lines`);
  }
});
