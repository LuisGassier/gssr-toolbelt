// Tests evals/benchmark_metrics.py: aggregates grading.json + timing.json + run.json,
// computes mean/stddev and pass-rate delta, and writes benchmark.json / benchmark.md.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT, assert, main, skip, withTemp } from "./lib.mjs";

const PY = process.env.PYTHON || "python3";

function writeRun(dir, { arm, id, name, passed, total, seconds, tokens }) {
  mkdirSync(dir, { recursive: true });
  const expectations = Array.from({ length: total }, (_, i) => ({
    text: `assertion ${i}`,
    passed: i < passed,
    evidence: i < passed ? "seen" : "missing",
  }));
  writeFileSync(join(dir, "grading.json"), JSON.stringify({
    expectations,
    summary: { passed, total, pass_rate: total ? passed / total : 0 },
  }, null, 2));
  writeFileSync(join(dir, "timing.json"), JSON.stringify({
    duration_ms: seconds * 1000,
    total_duration_seconds: seconds,
    total_tokens: tokens,
  }, null, 2));
  writeFileSync(join(dir, "run.json"), JSON.stringify({
    arm, skill: "awwwards-taste", eval_id: id, eval_name: name,
  }, null, 2));
}

await main("benchmark-metrics", async () => {
  if (spawnSync(PY, ["--version"]).status !== 0) skip("python3 not found");
  await withTemp("benchmark-", async (dir) => {
    writeRun(join(dir, "with_skill", "eval-16"), { arm: "skill", id: 16, name: "vet", passed: 4, total: 5, seconds: 10, tokens: 2000 });
    writeRun(join(dir, "with_skill", "eval-17"), { arm: "skill", id: 17, name: "ledger", passed: 2, total: 5, seconds: 20, tokens: 3000 });
    writeRun(join(dir, "without_skill", "eval-16"), { arm: "baseline", id: 16, name: "vet", passed: 1, total: 5, seconds: 5, tokens: 1000 });

    const out = join(dir, "benchmark.json");
    const md = join(dir, "benchmark.md");
    let r = spawnSync(PY, [join(ROOT, "evals/benchmark_metrics.py"), dir, "--out", out, "--md-out", md], { encoding: "utf8" });
    assert(r.status === 0, `aggregate failed: ${r.stderr}`);
    const report = JSON.parse(readFileSync(out, "utf8"));
    assert(report.metadata.run_count === 3, "should find all grading.json files");
    const ws = report.run_summary.with_skill;
    assert(ws.runs === 2, "with_skill has two runs");
    assert(Math.abs(ws.pass_rate.mean - 0.6) < 1e-6, `pass_rate mean should be 0.6, got ${ws.pass_rate.mean}`);
    assert(Math.abs(ws.pass_rate.stddev - 0.2) < 1e-6, `pass_rate stddev should be 0.2, got ${ws.pass_rate.stddev}`);
    assert(ws.time_seconds.mean === 15, "mean time should be 15s");
    assert(ws.tokens.mean === 2500, "mean tokens should be 2500");
    assert(report.run_summary.without_skill.pass_rate.mean === 0.2, "baseline mean should be 0.2");
    assert(report.run_summary.delta.pass_rate === "+0.4000", "delta should be +0.4000");
    const markdown = readFileSync(md, "utf8");
    assert(markdown.includes("with_skill") && markdown.includes("Pass-rate delta"), "markdown should show summary and delta");
    const jsonOut = spawnSync(PY, [join(ROOT, "evals/benchmark_metrics.py"), dir, "--json"], { encoding: "utf8" });
    assert(JSON.parse(jsonOut.stdout).metadata.run_count === 3, "--json should print the report");

    const empty = join(dir, "empty");
    mkdirSync(empty);
    r = spawnSync(PY, [join(ROOT, "evals/benchmark_metrics.py"), empty], { encoding: "utf8" });
    assert(r.status === 1 && /no grading\.json/.test(r.stderr), "empty dir should exit 1");
  });
});
