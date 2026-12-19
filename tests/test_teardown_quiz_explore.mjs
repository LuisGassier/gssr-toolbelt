// Script-level policy check for teardown.mjs --explore on evals/fixtures/quiz-flow:
// discovers states in order (start -> q1 -> q2 -> form), captures a frame per state, and
// records that the form field was not filled and Send was never pressed.
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { assert, findChrome, main, runNode, skip, TEARDOWN, withTemp } from "./lib.mjs";

if (!findChrome()) skip("Chrome not found (set CHROME_PATH) — teardown policy tests need headless Chrome");

await withTemp("teardown-quiz-", async (dir) => {
  const out = join(dir, "out");
  const r = runNode([TEARDOWN, "--dir", "evals/fixtures/quiz-flow", "--out", out, "--widths", "1440", "--settle", "200", "--hover", "0", "--no-strip", "--explore", "12", "--click-wait", "500"], { timeout: 120000 });
  await main("explore walks start -> q1 -> q2 -> form without typing or submitting", async () => {
    assert(r.status === 0, `teardown exited ${r.status}; stdout=${r.stdout} stderr=${r.stderr}`);
    assert(r.stdout.includes("explore: 3 state(s) beyond the start"), `unexpected explore summary; stdout=${r.stdout}`);
    assert(r.stdout.includes("stopped because only a form submit is left (never pressed)"), `unexpected stop reason; stdout=${r.stdout}`);
    assert(r.stdout.includes("form fields seen (not filled): your email"), `missing not-filled form note; stdout=${r.stdout}`);
    const json = JSON.parse(await readFile(join(out, "teardown.json"), "utf8"));
    const e = json.explore;
    assert(e, "explore block missing from teardown.json");
    assert(e.rule.includes("never typed") && e.rule.includes("never submitted") && e.rule.includes("never left the origin"), `explore rule wrong: ${e.rule}`);
    assert(e.stopped === "only a form submit is left (never pressed)", `unexpected stopped: ${e.stopped}`);
    assert(JSON.stringify(e.formsSeen) === JSON.stringify(["your email"]), `formsSeen wrong: ${JSON.stringify(e.formsSeen)}`);
    assert(JSON.stringify(e.submitsSeen) === JSON.stringify(["Send"]), `submitsSeen wrong: ${JSON.stringify(e.submitsSeen)}`);
    const labels = e.steps.map((s) => s.label);
    assert(labels.length === 4, `expected start + 3 presses, got ${JSON.stringify(labels)}`);
    assert(labels[0] === "(start)", `step 0 wrong: ${labels[0]}`);
    assert(/^start$/i.test(labels[1]), `step 1 should press Start, got "${labels[1]}"`);
    assert(/^(black|with milk)$/i.test(labels[2]), `step 2 should press a q1 option, got "${labels[2]}"`);
    assert(/^next$/i.test(labels[3]), `step 3 should press Next, got "${labels[3]}"`);
    assert(e.steps[1].text.includes("1 / 2") && e.steps[2].text.includes("2 / 2"), `state order wrong: ${JSON.stringify(e.steps.slice(1).map((s) => s.text))}`);
    assert(e.steps[3].text.includes("Send me my result"), `form state not reached: ${e.steps[3].text}`);
    assert(!e.steps.some((s) => /delete/i.test(s.label)), "must never press Delete");
    assert(json.widths["1440"].page.title === "Coffee quiz", `form must not be submitted (title changed?): ${json.widths["1440"].page.title}`);
    for (const s of e.steps) assert(s.file && existsSync(join(out, s.file)), `frame missing: ${s.file}`);
    const md = await readFile(join(out, "teardown.md"), "utf8");
    assert(md.includes("Form fields seen, **not filled**: your email"), "teardown.md missing not-filled form field");
    assert(md.includes("Submit buttons seen, **never pressed**: Send"), "teardown.md missing never-pressed submit button");
    assert(md.includes("only a form submit is left (never pressed)"), "teardown.md missing stop reason");
  });
});
