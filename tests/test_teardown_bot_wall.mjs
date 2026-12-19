// Script-level policy check for teardown.mjs on evals/fixtures/bot-wall:
// a detected bot wall must be reported as BLOCKED in teardown.md, skip the strip, and not
// pretend the wall measurements are the site's card.
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { assert, findChrome, main, ROOT, runNode, skip, TEARDOWN, withTemp } from "./lib.mjs";

if (!findChrome()) skip("Chrome not found (set CHROME_PATH) — teardown policy tests need headless Chrome");

await withTemp("teardown-bot-", async (dir) => {
  const out = join(dir, "out");
  const r = runNode([TEARDOWN, "--dir", "evals/fixtures/bot-wall", "--out", out, "--widths", "1440", "--settle", "200", "--hover", "0", "--no-strip"], { timeout: 120000, cwd: ROOT });
  await main("bot-wall is flagged BLOCKED and strip skipped", async () => {
    assert(r.status === 0, `teardown exited ${r.status}; stdout=${r.stdout} stderr=${r.stderr}`);
    assert(r.stdout.includes("WARNING: this looks like a bot wall"), `missing bot-wall warning; stdout=${r.stdout}`);
    assert(r.stdout.includes("strip skipped because the page is a bot wall"), `missing strip-skipped note; stdout=${r.stdout}`);
    assert(!r.stdout.includes("recording the scroll"), `strip must not run on a bot wall; stdout=${r.stdout}`);
    assert(!existsSync(join(out, "strip.png")), "strip.png must not be produced for a bot wall");
    const json = JSON.parse(await readFile(join(out, "teardown.json"), "utf8"));
    assert(json.guard && json.guard.blocked && json.guard.blocked.title === "Security check", `guard.blocked missing or wrong: ${JSON.stringify(json.guard)}`);
    assert(!json.guard.gate, `bot wall should not also be classified as an entry gate: ${JSON.stringify(json.guard)}`);
    const md = await readFile(join(out, "teardown.md"), "utf8");
    assert(md.includes("**BLOCKED.**"), "teardown.md must contain the BLOCKED warning");
    assert(md.includes("bot wall"), "teardown.md must name the bot wall");
    assert(md.includes("nothing below describes the site"), "teardown.md must say measurements describe the wall");
    assert(md.includes("Do not turn this into a card"), "teardown.md must tell the reader not to make a card");
  });
});
