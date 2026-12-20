// Guard evals/trigger-catalog.md against drifting from skills/*/SKILL.md frontmatter.
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ROOT, assert, main } from "./lib.mjs";

function python(args) {
  return spawnSync("python3", args, { cwd: ROOT, encoding: "utf8", timeout: 30000 });
}

await main("trigger-catalog-sync", async () => {
  const ok = python(["evals/trigger_test.py", "catalog", "--check"]);
  assert(ok.status === 0, `catalog --check should pass:\n${ok.stdout}\n${ok.stderr}`);

  const catalog = await readFile(join(ROOT, "evals", "trigger-catalog.md"), "utf8");
  assert(catalog.includes("## awwwards-taste"), "catalog must list awwwards-taste");
  assert(!catalog.includes("``"), "catalog must not wrap descriptions in stray backticks");

  const dir = await mkdtemp(join(tmpdir(), "trigger-catalog-"));
  try {
    const stale = join(dir, "stale.md");
    await writeFile(stale, "# stale\n", "utf8");
    const bad = python(["evals/trigger_test.py", "catalog", "--check", "--file", stale]);
    assert(bad.status === 1, `stale catalog must exit 1, got ${bad.status}`);
    assert(bad.stderr.includes("out of date"), "stale check must explain the drift");

    const write = python(["evals/trigger_test.py", "catalog", "--file", stale]);
    assert(write.status === 0, `catalog write failed:\n${write.stderr}`);
    assert((await readFile(stale, "utf8")) === catalog, "generated catalog must match the tracked file");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
