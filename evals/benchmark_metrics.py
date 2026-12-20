#!/usr/bin/env python3
"""Aggregate behavior-eval runs into a benchmark.json / benchmark.md report.

The report is compatible with the spirit of skill-creator's benchmark schema and is
dependency-free. It scans a run tree for:

    <run>/grading.json    {"expectations": [{"text", "passed", "evidence"}, ...],
                           "summary": {"passed", "total", "pass_rate"}}
    <run>/timing.json     {"duration_ms": int, "total_tokens": int|null, ...}
    <run>/run.json        {"skill", "eval_id", "eval_name", "arm"}  (optional)

Configuration is derived from run.json `arm` or the path:
`with_skill`/`skill` -> with_skill, `without_skill`/`baseline` -> without_skill,
`old_skill` -> old_skill.

Usage:
    python3 evals/benchmark_metrics.py <runs-dir> [--out benchmark.json] [--md-out benchmark.md]
    python3 evals/benchmark_metrics.py <runs-dir> --json

Exit codes: 0 ok, 1 no grading.json found, 2 usage/input error.
"""
from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path
from typing import Any

ARM_NAMES = {
    "with_skill": "with_skill",
    "skill": "with_skill",
    "without_skill": "without_skill",
    "baseline": "without_skill",
    "old_skill": "old_skill",
}


def mean_std(values: list[float]) -> dict[str, float] | None:
    if not values:
        return None
    mean = sum(values) / len(values)
    variance = sum((v - mean) ** 2 for v in values) / len(values)
    return {
        "mean": round(mean, 4),
        "stddev": round(math.sqrt(variance), 4),
        "min": round(min(values), 4),
        "max": round(max(values), 4),
    }


def read_json(path: Path) -> dict[str, Any] | None:
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return None
    return data if isinstance(data, dict) else None


def find_run_metadata(run_dir: Path) -> dict[str, Any]:
    for candidate in (run_dir / "run.json", run_dir.parent / "run.json"):
        data = read_json(candidate)
        if data:
            return data
    return {}


def config_for(run_dir: Path, meta: dict[str, Any]) -> str:
    arm = str(meta.get("arm", "")).lower()
    if arm in ARM_NAMES:
        return ARM_NAMES[arm]
    parts = [p.lower() for p in run_dir.parts]
    for key in ("with_skill", "without_skill", "old_skill", "baseline"):
        if key in parts:
            if key == "baseline":
                return "without_skill"
            return ARM_NAMES.get(key, key)
    return "with_skill"


def load_run(grading_path: Path) -> dict[str, Any] | None:
    grading = read_json(grading_path)
    if not grading:
        return None
    expectations = grading.get("expectations")
    if not isinstance(expectations, list):
        assertions = grading.get("assertions")
        if isinstance(assertions, list):
            expectations = [
                {"text": str(a), "passed": False, "evidence": "missing pass/fail"}
                if not isinstance(a, dict) else a
                for a in assertions
            ]
        else:
            expectations = []
    passed = sum(1 for e in expectations if isinstance(e, dict) and e.get("passed") is True)
    total = len(expectations)
    summary = grading.get("summary") if isinstance(grading.get("summary"), dict) else {}
    if total == 0 and isinstance(summary.get("total"), int):
        total = int(summary.get("total", 0))
        passed = int(summary.get("passed", 0))
    pass_rate = (passed / total) if total else 0.0
    run_dir = grading_path.parent
    timing = read_json(run_dir / "timing.json") or {}
    meta = find_run_metadata(run_dir)
    seconds = timing.get("total_duration_seconds")
    if seconds is None and isinstance(timing.get("duration_ms"), (int, float)):
        seconds = timing["duration_ms"] / 1000.0
    tokens = timing.get("total_tokens")
    return {
        "eval_id": meta.get("eval_id"),
        "eval_name": meta.get("eval_name") or run_dir.name,
        "skill": meta.get("skill"),
        "configuration": config_for(run_dir, meta),
        "run_dir": str(grading_path.parent),
        "result": {
            "pass_rate": round(pass_rate, 4),
            "passed": passed,
            "total": total,
            "time_seconds": round(float(seconds), 3) if isinstance(seconds, (int, float)) else None,
            "tokens": int(tokens) if isinstance(tokens, (int, float)) else None,
        },
        "expectations": expectations,
    }


def summarize(runs: list[dict[str, Any]]) -> dict[str, Any]:
    configs: list[str] = []
    for run in runs:
        if run["configuration"] not in configs:
            configs.append(run["configuration"])
    summary: dict[str, Any] = {}
    for config in configs:
        group = [r for r in runs if r["configuration"] == config]
        summary[config] = {
            "pass_rate": mean_std([r["result"]["pass_rate"] for r in group]),
            "time_seconds": mean_std([r["result"]["time_seconds"] for r in group if r["result"]["time_seconds"] is not None]),
            "tokens": mean_std([r["result"]["tokens"] for r in group if r["result"]["tokens"] is not None]),
            "runs": len(group),
        }
    if "with_skill" in summary and "without_skill" in summary:
        a = summary["with_skill"]["pass_rate"]
        b = summary["without_skill"]["pass_rate"]
        if a and b:
            summary["delta"] = {
                "pass_rate": f"{a['mean'] - b['mean']:+.4f}",
            }
    return summary


def to_markdown(report: dict[str, Any]) -> str:
    lines = ["# Benchmark", "", "| Configuration | Runs | Pass rate (mean ± sd) | Time s (mean) | Tokens (mean) |", "| --- | ---: | --- | ---: | ---: |"]
    for config, stats in report["run_summary"].items():
        if config == "delta":
            continue
        pr = stats.get("pass_rate") or {}
        ts = stats.get("time_seconds") or {}
        tk = stats.get("tokens") or {}
        lines.append(
            f"| {config} | {stats.get('runs', 0)} | {pr.get('mean', '—')} ± {pr.get('stddev', '—')} | "
            f"{ts.get('mean', '—')} | {tk.get('mean', '—')} |"
        )
    delta = report["run_summary"].get("delta")
    if delta:
        lines.extend(["", f"Pass-rate delta (with_skill − without_skill): **{delta['pass_rate']}**"])
    lines.extend(["", "## Per run", "", "| Eval | Config | Passed | Total | Pass rate | Time s | Tokens |", "| --- | --- | ---: | ---: | ---: | ---: | ---: |"])
    for run in report["runs"]:
        r = run["result"]
        lines.append(
            f"| {run.get('skill') or ''} {run.get('eval_name') or ''} | {run['configuration']} | "
            f"{r['passed']} | {r['total']} | {r['pass_rate']} | {r['time_seconds'] if r['time_seconds'] is not None else '—'} | "
            f"{r['tokens'] if r['tokens'] is not None else '—'} |"
        )
    lines.append("")
    return "\n".join(lines)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Aggregate grading/timing runs into a benchmark report.")
    parser.add_argument("runs_dir", help="directory containing grading.json files (searched recursively)")
    parser.add_argument("--out", help="write benchmark.json to this path")
    parser.add_argument("--md-out", help="write benchmark markdown to this path")
    parser.add_argument("--json", action="store_true", help="print the report as JSON")
    args = parser.parse_args(argv)

    root = Path(args.runs_dir)
    if not root.is_dir():
        print(f"error: not a directory: {root}", file=sys.stderr)
        return 2
    runs = []
    for grading in sorted(root.rglob("grading.json")):
        run = load_run(grading)
        if run:
            runs.append(run)
    if not runs:
        print(f"error: no grading.json found under {root}", file=sys.stderr)
        return 1
    report: dict[str, Any] = {
        "metadata": {"runs_dir": str(root), "run_count": len(runs)},
        "runs": runs,
        "run_summary": summarize(runs),
    }
    text = json.dumps(report, indent=2, ensure_ascii=False) + "\n"
    if args.out:
        Path(args.out).write_text(text, encoding="utf-8")
    if args.md_out:
        Path(args.md_out).write_text(to_markdown(report), encoding="utf-8")
    if args.json or not (args.out or args.md_out):
        print(text, end="")
    else:
        print(f"wrote {args.out or args.md_out} ({len(runs)} run(s))")
    return 0


if __name__ == "__main__":
    sys.exit(main())
