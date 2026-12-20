#!/usr/bin/env python3
"""Prepare and score the metadata-only trigger test.

The trigger test shows an independent router only each skill's name + description
(frontmatter only, no SKILL.md body) plus unlabeled prompts, then checks the answers
against `evals/trigger-queries.json`:

    python3 evals/trigger_test.py prepare --out-dir /tmp/trigger-check
    # run 3 independent router passes over trigger-catalog-neutral.md and
    # trigger-queries-neutral.json, then save each answer array as a results JSON
    # file ([{"id": 0, "choice": "skill-name-or-none"}, ...]).
    python3 evals/trigger_test.py catalog --check
    python3 evals/trigger_test.py score evals/trigger-results-10.json evals/trigger-results-11.json evals/trigger-results-12.json

Scoring: a positive query passes when the router chooses the labeled skill; a near-miss
negative query passes when the router chooses anything else (another skill or "none").
Exit codes: 0 all passes clean, 1 at least one failure, 2 usage or malformed input.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILLS_DIR = ROOT / "skills"
QUERIES_PATH = ROOT / "evals" / "trigger-queries.json"
CATALOG_NAME = "trigger-catalog-neutral.md"
QUERIES_NAME = "trigger-queries-neutral.json"


def parse_frontmatter(text: str) -> dict[str, str]:
    """Read top-level `key: value` frontmatter lines (strings only)."""
    if not text.startswith("---"):
        return {}
    parts = text.split("---", 2)
    if len(parts) < 3:
        return {}
    fields: dict[str, str] = {}
    for raw in parts[1].splitlines():
        if not raw.strip() or raw.lstrip().startswith("#") or raw[:1].isspace():
            continue
        if ":" not in raw:
            continue
        key, value = raw.split(":", 1)
        fields[key.strip()] = value.strip()
    return fields


def unquote(value: str) -> str:
    value = value.strip()
    if len(value) >= 2 and value[0] == '"' and value[-1] == '"':
        try:
            return str(json.loads(value))
        except json.JSONDecodeError:
            return value[1:-1]
    if len(value) >= 2 and value[0] == "'" and value[-1] == "'":
        return value[1:-1].replace("''", "'")
    return value


def single_line(text: str) -> str:
    return " ".join(text.split())


def routable_skill_dirs() -> list[Path]:
    """Skills that can actually be routed: skip workspace copies, hidden dirs, and
    meta/legacy folders without evals (skill-template, frontend-polish)."""
    dirs = []
    for path in sorted(SKILLS_DIR.glob("*")):
        if not path.is_dir() or path.name.startswith(".") or path.name.endswith("-workspace"):
            continue
        if not (path / "SKILL.md").is_file():
            continue
        if not (path / "evals" / "evals.json").is_file():
            continue
        dirs.append(path)
    return dirs


def load_queries() -> list[dict]:
    queries = json.loads(QUERIES_PATH.read_text(encoding="utf-8"))
    if not isinstance(queries, list) or not queries:
        raise ValueError("evals/trigger-queries.json must be a non-empty JSON array")
    for index, query in enumerate(queries):
        if not isinstance(query, dict) or not isinstance(query.get("prompt"), str):
            raise ValueError(f"trigger query {index}: missing string prompt")
        if not isinstance(query.get("skill"), str) or not query["skill"]:
            raise ValueError(f"trigger query {index}: missing string skill")
        if not isinstance(query.get("should_trigger"), bool):
            raise ValueError(f"trigger query {index}: should_trigger must be true or false")
    return queries


def metadata_entries() -> list[tuple[str, str]]:
    entries: list[tuple[str, str]] = []
    for skill_dir in routable_skill_dirs():
        text = (skill_dir / "SKILL.md").read_text(encoding="utf-8")
        fields = parse_frontmatter(text)
        name = unquote(fields.get("name", "")).strip()
        description = single_line(unquote(fields.get("description", "")))
        if not name or not description:
            raise ValueError(f"{skill_dir / 'SKILL.md'} missing name or description")
        entries.append((name, description))
    if not entries:
        raise ValueError("no routable skills found under skills/")
    return entries


def render_catalog(entries: list[tuple[str, str]]) -> str:
    catalog_lines = [
        "# Trigger catalog (metadata only)",
        "",
        "Only the name and description are available to the router, as in a real Agent Skills client.",
        "",
    ]
    for name, description in entries:
        catalog_lines.extend([f"## {name}", "", description, ""])
    return "\n".join(catalog_lines)


def cmd_catalog(args: argparse.Namespace) -> int:
    try:
        entries = metadata_entries()
    except ValueError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    catalog_text = render_catalog(entries)
    path = Path(args.file)
    if args.check:
        try:
            current = path.read_text(encoding="utf-8")
        except OSError as exc:
            print(f"error: cannot read {path}: {exc}", file=sys.stderr)
            return 2
        if current != catalog_text:
            print(
                f"error: {path} is out of date with skills/*/SKILL.md descriptions\n"
                "HINT: run `python3 evals/trigger_test.py catalog` to regenerate it",
                file=sys.stderr,
            )
            return 1
        print(f"OK: {path} matches {len(entries)} skill descriptions")
        return 0
    path.write_text(catalog_text, encoding="utf-8")
    print(f"wrote {path} ({len(entries)} skills)")
    return 0


def cmd_prepare(args: argparse.Namespace) -> int:
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    try:
        entries = metadata_entries()
    except ValueError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2
    catalog_text = render_catalog(entries)

    queries = load_queries()
    neutral = [{"id": index, "prompt": query["prompt"]} for index, query in enumerate(queries)]

    catalog_path = out_dir / CATALOG_NAME
    queries_path = out_dir / QUERIES_NAME
    catalog_path.write_text(catalog_text, encoding="utf-8")
    queries_path.write_text(json.dumps(neutral, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"prepared {len(entries)} skills -> {catalog_path}")
    print(f"prepared {len(neutral)} queries -> {queries_path}")
    return 0


def load_results(path: Path, expected_count: int) -> list[str]:
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, list):
        raise ValueError("expected a JSON array of {\"id\", \"choice\"} objects")
    by_id: dict[int, str] = {}
    for index, item in enumerate(data):
        if not isinstance(item, dict):
            raise ValueError(f"item {index}: expected an object")
        query_id = item.get("id")
        choice = item.get("choice")
        if not isinstance(query_id, int) or isinstance(query_id, bool):
            raise ValueError(f"item {index}: \"id\" must be an integer")
        if not isinstance(choice, str) or not choice:
            raise ValueError(f"item {index}: \"choice\" must be a non-empty string or \"none\"")
        if query_id in by_id:
            raise ValueError(f"duplicate id {query_id}")
        if not 0 <= query_id < expected_count:
            raise ValueError(f"id {query_id} out of range 0..{expected_count - 1}")
        by_id[query_id] = choice
    missing = [i for i in range(expected_count) if i not in by_id]
    if missing:
        raise ValueError(f"missing ids: {missing[:10]}{'…' if len(missing) > 10 else ''}")
    return [by_id[i] for i in range(expected_count)]


def score_pass(results_path: Path, queries: list[dict]) -> dict:
    choices = load_results(results_path, len(queries))
    positives = {"passed": 0, "total": 0}
    negatives = {"passed": 0, "total": 0}
    failures = []
    outcomes = []
    for index, (query, actual) in enumerate(zip(queries, choices)):
        expected = query["skill"]
        if query["should_trigger"]:
            positives["total"] += 1
            ok = actual == expected
            if ok:
                positives["passed"] += 1
            else:
                failures.append({
                    "id": index,
                    "kind": "positive-miss",
                    "expected_skill": expected,
                    "choice": actual,
                    "prompt": query["prompt"],
                })
        else:
            negatives["total"] += 1
            ok = actual != expected
            if ok:
                negatives["passed"] += 1
            else:
                failures.append({
                    "id": index,
                    "kind": "near-miss-triggered",
                    "expected_skill": expected,
                    "choice": actual,
                    "prompt": query["prompt"],
                })
        outcomes.append(ok)
    passed = positives["passed"] + negatives["passed"]
    total = positives["total"] + negatives["total"]
    return {
        "file": str(results_path),
        "passed": passed,
        "total": total,
        "positives": positives,
        "negatives": negatives,
        "failures": failures,
        "outcomes": outcomes,
        "ok": not failures,
    }


def preview(text: str, limit: int = 90) -> str:
    collapsed = " ".join(text.split())
    return collapsed if len(collapsed) <= limit else collapsed[: limit - 1] + "…"


def cmd_score(args: argparse.Namespace) -> int:
    try:
        queries = load_queries()
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        print(f"error: cannot read evals/trigger-queries.json: {exc}", file=sys.stderr)
        return 2

    passes = []
    for raw_path in args.results:
        path = Path(raw_path)
        try:
            passes.append(score_pass(path, queries))
        except (OSError, ValueError, json.JSONDecodeError) as exc:
            print(f"error: {raw_path}: {exc}", file=sys.stderr)
            print("HINT: each results file must be a JSON array with one {\"id\", \"choice\"} entry per trigger query", file=sys.stderr)
            return 2

    total_queries = len(queries)
    n_passes = len(passes)
    pos_passed = sum(p["positives"]["passed"] for p in passes)
    pos_total = sum(p["positives"]["total"] for p in passes)
    neg_passed = sum(p["negatives"]["passed"] for p in passes)
    neg_total = sum(p["negatives"]["total"] for p in passes)
    all_passed = sum(p["passed"] for p in passes)
    all_total = sum(p["total"] for p in passes)
    all_every_pass = sum(
        1 for index in range(total_queries) if all(p["outcomes"][index] for p in passes)
    )
    ok = all(p["ok"] for p in passes)

    if args.json:
        report = {
            "ok": ok,
            "passes": [
                {
                    "file": p["file"],
                    "passed": p["passed"],
                    "total": p["total"],
                    "positives": p["positives"],
                    "negatives": p["negatives"],
                    "failures": p["failures"],
                }
                for p in passes
            ],
            "totals": {
                "passed": all_passed,
                "total": all_total,
                "positives": {"passed": pos_passed, "total": pos_total},
                "negatives": {"passed": neg_passed, "total": neg_total},
                "all_queries_every_pass": all_every_pass,
                "queries": total_queries,
                "passes": n_passes,
            },
        }
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return 0 if ok else 1

    for number, p in enumerate(passes, start=1):
        print(f"Pass {number}: {Path(p['file']).name} — {p['passed']}/{p['total']}")
        print(
            f"  positives {p['positives']['passed']}/{p['positives']['total']}, "
            f"near-miss negatives {p['negatives']['passed']}/{p['negatives']['total']}"
        )
        for failure in p["failures"]:
            if failure["kind"] == "positive-miss":
                detail = f"positive for {failure['expected_skill']!r} chose {failure['choice']!r}"
            else:
                detail = f"near-miss for {failure['expected_skill']!r} wrongly chose {failure['choice']!r}"
            print(f"  FAIL query {failure['id']}: {detail} — {preview(failure['prompt'])}")
        if not p["failures"]:
            print("  no failures")

    print()
    print(f"Totals: {all_passed}/{all_total} across {n_passes} pass(es) × {total_queries} queries")
    print(f"Positives: {pos_passed}/{pos_total}; near-miss negatives: {neg_passed}/{neg_total}")
    if n_passes > 1:
        print(f"All queries {n_passes}/{n_passes}: {all_every_pass}/{total_queries}")
    print("OK" if ok else "FAILED: trigger test has failures")
    return 0 if ok else 1


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = parser.add_subparsers(dest="command", required=True)

    prepare = sub.add_parser("prepare", help="write neutral catalog and unlabeled queries")
    prepare.add_argument("--out-dir", required=True, help="directory for the neutral files")
    prepare.set_defaults(func=cmd_prepare)

    catalog = sub.add_parser("catalog", help="regenerate or check evals/trigger-catalog.md from frontmatter")
    catalog.add_argument("--file", default=str(ROOT / "evals" / "trigger-catalog.md"), help="catalog path")
    catalog.add_argument("--check", action="store_true", help="fail if the catalog is out of date")
    catalog.set_defaults(func=cmd_catalog)

    score = sub.add_parser("score", help="score one or more saved router result arrays")
    score.add_argument("results", nargs="+", help="results JSON file(s), e.g. evals/trigger-results-10.json")
    score.add_argument("--json", action="store_true", help="emit a machine-readable report")
    score.set_defaults(func=cmd_score)
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())
