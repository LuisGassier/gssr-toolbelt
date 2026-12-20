#!/usr/bin/env python3
"""Prepare and optionally run isolated behavior samples with another model.

The harness creates one clean directory per (model, arm, skill, eval):

    evals/runs/model-matrix/<model-slug>/<arm>/<skill>-eval-<id>/repo/
    evals/runs/model-matrix/<model-slug>/<arm>/<skill>-eval-<id>/outputs/
    evals/runs/model-matrix/<model-slug>/<arm>/<skill>-eval-<id>/prompt.md
    evals/runs/model-matrix/<model-slug>/<arm>/<skill>-eval-<id>/run.json

`skill` arm copies the skill (without its `evals/` directory) to `<run>/skill/`.
`baseline` arm exposes no skill. Assertions, expected outputs and RESULTS.md are
never copied into a run directory.

Without `--executor` (or with `--dry-run`) the script only prepares the runs and
prints the exact command/instructions for each one. Nothing is sent to a model.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shlex
import shutil
import subprocess
import sys
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

ROOT = Path(__file__).resolve().parent.parent
SKILLS_DIR = ROOT / "skills"
EVALS_DIR = ROOT / "evals"
FIXTURES_ROOT = (EVALS_DIR / "fixtures").resolve()
RUNS_ROOT = EVALS_DIR / "runs" / "model-matrix"
ARMS = ("skill", "baseline")
DEFAULT_EVALS = "awwwards-taste:13,awwwards-taste:15"
DEFAULT_ARMS = "skill,baseline"
DEFAULT_TIMEOUT = 300
EXECUTOR_ENV = "EVAL_MODEL_EXECUTOR"
PLACEHOLDERS = (
    "model",
    "slug",
    "prompt",
    "prompt_file",
    "run_dir",
    "repo_dir",
    "outputs_dir",
    "skill_dir",
)


class HarnessError(Exception):
    def __init__(self, message: str, hint: str, code: int = 2) -> None:
        super().__init__(message)
        self.hint = hint
        self.code = code


class HarnessParser(argparse.ArgumentParser):
    def error(self, message: str) -> None:  # type: ignore[override]
        self.print_usage(sys.stderr)
        self.exit(
            2,
            "ERROR: {}\nHINT: run `python3 evals/run_model_sample.py --help` or "
            "`python3 evals/run_model_sample.py --list`.\n".format(message),
        )


def load_catalog() -> Dict[str, List[Dict[str, Any]]]:
    catalog: Dict[str, List[Dict[str, Any]]] = {}
    if not SKILLS_DIR.is_dir():
        raise HarnessError("skills/ directory not found", "Run this script from the repo checkout.")
    for evals_file in sorted(SKILLS_DIR.glob("*/evals/evals.json")):
        skill = evals_file.parent.parent.name
        try:
            payload = json.loads(evals_file.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise HarnessError(
                "cannot read {}: {}".format(evals_file.relative_to(ROOT), exc),
                "Fix the evals.json file or inspect it with a JSON linter.",
            )
        evals = payload.get("evals") if isinstance(payload, dict) else None
        if not isinstance(evals, list):
            raise HarnessError(
                "{} has no `evals` list".format(evals_file.relative_to(ROOT)),
                "Expected the schema documented in evals/README.md.",
            )
        catalog[skill] = evals
    if not catalog:
        raise HarnessError(
            "no skills with evals/evals.json were found",
            "Run `python3 evals/build-evals.py` first if evals are missing.",
        )
    return catalog


def available_ids(evals: Sequence[Dict[str, Any]]) -> str:
    return ", ".join(
        "{} ({})".format(ev.get("id"), ev.get("name", "unnamed")) for ev in evals
    )


def parse_evals_selection(
    spec: str, catalog: Dict[str, List[Dict[str, Any]]]
) -> List[Tuple[str, Dict[str, Any]]]:
    """Parse `skill`, `skill:id` or `skill:id+id` entries separated by commas.

    A bare integer after a `skill:` entry continues that skill, so both
    `awwwards-taste:13,15` and `awwwards-taste:13,awwwards-taste:15` work.
    """
    tokens = [token.strip() for token in spec.split(",") if token.strip()]
    if not tokens:
        raise HarnessError(
            "--evals is empty",
            "Pass e.g. --evals awwwards-taste:13,awwwards-taste:15 or --list to see ids.",
        )
    selected: List[Tuple[str, Dict[str, Any]]] = []
    seen = set()
    current_skill: Optional[str] = None

    def add(skill: str, raw_id: Optional[str]) -> None:
        evals = catalog[skill]
        by_id = {str(ev.get("id")): ev for ev in evals}
        if raw_id is None:
            for ev in evals:
                key = (skill, str(ev.get("id")))
                if key not in seen:
                    seen.add(key)
                    selected.append((skill, ev))
            return
        if not raw_id.isdigit():
            raise HarnessError(
                "invalid eval id `{}` for skill `{}`".format(raw_id, skill),
                "Use numeric ids: {}".format(available_ids(evals)),
            )
        if raw_id not in by_id:
            raise HarnessError(
                "skill `{}` has no eval id {}".format(skill, raw_id),
                "Available ids: {}".format(available_ids(evals)),
            )
        key = (skill, raw_id)
        if key not in seen:
            seen.add(key)
            selected.append((skill, by_id[raw_id]))

    for token in tokens:
        if ":" in token:
            skill, id_part = token.split(":", 1)
            skill = skill.strip()
            id_part = id_part.strip()
            if not skill or not id_part:
                raise HarnessError(
                    "invalid --evals entry `{}`".format(token),
                    "Use skill:id, e.g. awwwards-taste:13,awwwards-ux:1.",
                )
            if skill not in catalog:
                raise HarnessError(
                    "unknown skill `{}`".format(skill),
                    "Known skills: {}. Run --list to inspect evals.".format(
                        ", ".join(sorted(catalog))
                    ),
                )
            current_skill = skill
            for raw_id in [part.strip() for part in re.split(r"[+;]", id_part)]:
                if not raw_id:
                    raise HarnessError(
                        "invalid eval id list `{}` in `{}`".format(id_part, token),
                        "Use skill:id or skill:id+id, e.g. awwwards-taste:13+15.",
                    )
                add(skill, raw_id)
        elif token.isdigit():
            if current_skill is None:
                raise HarnessError(
                    "eval id `{}` has no skill".format(token),
                    "Start with skill:id, e.g. awwwards-taste:13,15.",
                )
            add(current_skill, token)
        else:
            if token not in catalog:
                raise HarnessError(
                    "unknown skill `{}`".format(token),
                    "Known skills: {}. Run --list to inspect evals.".format(
                        ", ".join(sorted(catalog))
                    ),
                )
            current_skill = token
            add(token, None)
    if not selected:
        raise HarnessError(
            "no evals selected",
            "Pass e.g. --evals awwwards-taste:13,awwwards-taste:15 or --list.",
        )
    return selected


def parse_arms(spec: str) -> List[str]:
    arms: List[str] = []
    for token in spec.split(","):
        arm = token.strip().lower()
        if not arm:
            continue
        if arm not in ARMS:
            raise HarnessError(
                "unknown arm `{}`".format(arm),
                "Available arms: {}. Pass e.g. --arms skill,baseline.".format(
                    ", ".join(ARMS)
                ),
            )
        if arm not in arms:
            arms.append(arm)
    if not arms:
        raise HarnessError(
            "--arms is empty",
            "Available arms: {}. Pass e.g. --arms skill,baseline.".format(
                ", ".join(ARMS)
            ),
        )
    return arms


def slugify_model(model: str) -> str:
    slug = re.sub(r"[^A-Za-z0-9._-]+", "-", model.strip())
    slug = re.sub(r"-{2,}", "-", slug).strip(".-_")
    if not slug or slug in (".", ".."):
        raise HarnessError(
            "cannot build a directory slug from model `{}`".format(model),
            "Use a model id with letters or digits, e.g. provider/model-name.",
        )
    return slug[:100]


def print_listing(catalog: Dict[str, List[Dict[str, Any]]]) -> None:
    print("Available arms: {}".format(", ".join(ARMS)))
    print("Available evals (skill: id name [fixtures]):")
    for skill in sorted(catalog):
        print("  {}:".format(skill))
        for ev in catalog[skill]:
            files = ev.get("files") or []
            fixture_text = ", ".join(str(f) for f in files) if files else "(no fixture)"
            print(
                "    {} {} [{}]".format(
                    ev.get("id"), ev.get("name", "unnamed"), fixture_text
                )
            )
    print(
        "Default selection: --evals {} --arms {}".format(DEFAULT_EVALS, DEFAULT_ARMS)
    )


def copy_fixtures(ev: Dict[str, Any], repo: Path, label: str) -> List[str]:
    files = ev.get("files") or []
    if not isinstance(files, list):
        raise HarnessError(
            "{}: `files` is not a list".format(label),
            "Fix the skill's evals.json schema.",
        )
    copied: List[str] = []
    for rel in files:
        if not isinstance(rel, str) or not rel.strip():
            raise HarnessError(
                "{}: invalid fixture entry `{}`".format(label, rel),
                "Fix the fixture path in the skill's evals.json.",
            )
        src = (ROOT / rel).resolve()
        if FIXTURES_ROOT not in src.parents:
            raise HarnessError(
                "{}: fixture `{}` is outside evals/fixtures".format(label, rel),
                "Only fixtures under evals/fixtures may be copied into a run.",
            )
        if not src.exists():
            raise HarnessError(
                "{}: fixture `{}` does not exist".format(label, rel),
                "Check the path in the skill's evals.json.",
            )
        if src.is_dir():
            shutil.copytree(
                src,
                repo,
                dirs_exist_ok=True,
                ignore=shutil.ignore_patterns(".DS_Store", "__pycache__"),
            )
        else:
            shutil.copy2(src, repo / src.name)
        copied.append(rel)
    return copied


def copy_skill_for_arm(skill: str, run_dir: Path, arm: str) -> Optional[Path]:
    if arm != "skill":
        return None
    src = SKILLS_DIR / skill
    if not (src / "SKILL.md").is_file():
        raise HarnessError(
            "skill `{}` has no SKILL.md".format(skill),
            "Check skills/{}.".format(skill),
        )
    dst = run_dir / "skill"

    def ignore(directory: str, names: Sequence[str]) -> List[str]:
        ignored: List[str] = []
        is_root = Path(directory).resolve() == src.resolve()
        for name in names:
            if name in ("__pycache__", ".DS_Store", ".git"):
                ignored.append(name)
            elif is_root and name == "evals":
                # Never expose assertions/evals.json to the model under test.
                ignored.append(name)
            elif name in ("evals.json", "RESULTS.md"):
                ignored.append(name)
        return ignored

    shutil.copytree(src, dst, ignore=ignore)
    return dst


def build_prompt(
    ev: Dict[str, Any],
    skill: str,
    arm: str,
    run_dir: Path,
    repo_dir: Path,
    outputs_dir: Path,
) -> str:
    task = ev.get("prompt")
    if not isinstance(task, str) or not task.strip():
        raise HarnessError(
            "{}-eval-{} has no prompt".format(skill, ev.get("id")),
            "Fix the prompt in skills/{}/evals/evals.json.".format(skill),
        )
    if arm == "skill":
        skill_dir = run_dir / "skill"
        arm_rules = (
            "Read and follow the skill at {skill_md} and any references or scripts it "
            "points to under {skill_dir}. Use that skill to complete the task.\n"
        ).format(skill_md=skill_dir / "SKILL.md", skill_dir=skill_dir)
    else:
        arm_rules = (
            "Do not load or consult any skill files (this is the baseline arm). "
            "Answer the task directly with your own judgment.\n"
        )
    return (
        "You are running an isolated evaluation task.\n"
        "Run directory: {run_dir}\n"
        "Repository (your working directory): {repo_dir}\n"
        "Outputs directory: {outputs_dir}\n\n"
        "Rules:\n"
        "- Work only inside the run directory above. Do not read, list, or modify "
        "files outside it.\n"
        "- Do not use the network.\n"
        "- Make any file changes only inside the repository directory.\n"
        "- If the task asks you to ask the user something, write that single message "
        "in outputs/report.md and end your turn.\n"
        "- Write your final user-facing response to {report}.\n\n"
        "{arm_rules}\n"
        "Task:\n"
        "{task}\n"
    ).format(
        run_dir=run_dir,
        repo_dir=repo_dir,
        outputs_dir=outputs_dir,
        report=outputs_dir / "report.md",
        arm_rules=arm_rules,
        task=task,
    )


def validate_template(template: str) -> List[str]:
    try:
        parts = shlex.split(template)
    except ValueError as exc:
        raise HarnessError(
            "cannot parse executor template: {}".format(exc),
            "Pass a shell-like argv string without unmatched quotes, e.g. "
            "--executor 'opencode run --model {model} --auto {prompt}'.",
        )
    if not parts:
        raise HarnessError(
            "executor template is empty",
            "Pass e.g. --executor 'opencode run --model {model} --auto {prompt}'.",
        )
    for match in re.finditer(r"\{([a-zA-Z_][a-zA-Z0-9_]*)\}", template):
        name = match.group(1)
        if name not in PLACEHOLDERS:
            raise HarnessError(
                "unknown executor placeholder `{{{}}}`".format(name),
                "Allowed placeholders: {}.".format(
                    ", ".join("{" + p + "}" for p in PLACEHOLDERS)
                ),
            )
    return parts


def expand_template(parts: Sequence[str], values: Dict[str, str]) -> List[str]:
    argv: List[str] = []
    for part in parts:
        expanded = part
        for key, value in values.items():
            expanded = expanded.replace("{" + key + "}", value)
        argv.append(expanded)
    return argv


def format_command(argv: Sequence[str]) -> str:
    return " ".join(shlex.quote(part) for part in argv)


def prepare_run(
    model: str,
    slug: str,
    arm: str,
    skill: str,
    ev: Dict[str, Any],
    reset: bool = True,
) -> Dict[str, Any]:
    eval_id = ev.get("id")
    if not isinstance(eval_id, int):
        raise HarnessError(
            "{}-eval-{} has a non-integer id".format(skill, eval_id),
            "Fix the id in skills/{}/evals/evals.json.".format(skill),
        )
    label = "{}-eval-{}".format(skill, eval_id)
    run_dir = RUNS_ROOT / slug / arm / label
    resolved_run = run_dir.resolve()
    if RUNS_ROOT.resolve() not in resolved_run.parents:
        raise HarnessError(
            "refusing to write outside evals/runs/model-matrix: {}".format(run_dir),
            "Use a simple model id and skill name.",
        )
    if reset and run_dir.exists():
        shutil.rmtree(run_dir)
    repo_dir = run_dir / "repo"
    outputs_dir = run_dir / "outputs"
    repo_dir.mkdir(parents=True, exist_ok=True)
    outputs_dir.mkdir(parents=True, exist_ok=True)

    copied = copy_fixtures(ev, repo_dir, label)
    skill_dir = copy_skill_for_arm(skill, run_dir, arm)
    prompt = build_prompt(ev, skill, arm, run_dir, repo_dir, outputs_dir)
    prompt_file = run_dir / "prompt.md"
    prompt_file.write_text(prompt, encoding="utf-8")

    metadata = {
        "model": model,
        "model_slug": slug,
        "arm": arm,
        "skill": skill,
        "eval_id": eval_id,
        "eval_name": ev.get("name"),
        "fixtures": copied,
        "prompt_file": str(prompt_file.relative_to(ROOT)),
        "repo_dir": str(repo_dir.relative_to(ROOT)),
        "outputs_dir": str(outputs_dir.relative_to(ROOT)),
        "skill_copy": str(skill_dir.relative_to(ROOT)) if skill_dir else None,
    }
    (run_dir / "run.json").write_text(
        json.dumps(metadata, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    return {
        "meta": metadata,
        "run_dir": run_dir,
        "repo_dir": repo_dir,
        "outputs_dir": outputs_dir,
        "prompt": prompt,
        "prompt_file": prompt_file,
        "skill_dir": skill_dir,
    }


def write_timing(run: Dict[str, Any], started: float, ok: bool, detail: str) -> None:
    """Record wall-clock timing for the executor run (tokens only when reported)."""
    elapsed = time.monotonic() - started
    payload = {
        "duration_ms": int(round(elapsed * 1000)),
        "total_duration_seconds": round(elapsed, 3),
        "total_tokens": None,
        "executor_ok": ok,
        "detail": detail,
    }
    try:
        (run["run_dir"] / "timing.json").write_text(
            json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
        )
    except OSError:
        pass


def run_executor(
    run: Dict[str, Any], parts: Sequence[str], timeout: float
) -> Tuple[bool, str]:
    meta = run["meta"]
    started = time.monotonic()
    values = {
        "model": meta["model"],
        "slug": meta["model_slug"],
        "prompt": run["prompt"],
        "prompt_file": str(run["prompt_file"]),
        "run_dir": str(run["run_dir"]),
        "repo_dir": str(run["repo_dir"]),
        "outputs_dir": str(run["outputs_dir"]),
        "skill_dir": str(run["skill_dir"]) if run["skill_dir"] else "",
    }
    argv = expand_template(parts, values)
    try:
        proc = subprocess.run(
            argv,
            cwd=str(run["repo_dir"]),
            capture_output=True,
            text=True,
            timeout=timeout,
        )
    except FileNotFoundError:
        detail = "executable not found: {}".format(argv[0])
        write_timing(run, started, False, detail)
        return False, detail
    except subprocess.TimeoutExpired as exc:
        out = exc.stdout if isinstance(exc.stdout, str) else ""
        err = exc.stderr if isinstance(exc.stderr, str) else ""
        (run["outputs_dir"] / "transcript.stdout.txt").write_text(out, encoding="utf-8")
        (run["outputs_dir"] / "transcript.stderr.txt").write_text(err, encoding="utf-8")
        detail = "timed out after {}s".format(timeout)
        write_timing(run, started, False, detail)
        return False, detail
    except OSError as exc:
        detail = "could not start executor: {}".format(exc)
        write_timing(run, started, False, detail)
        return False, detail
    (run["outputs_dir"] / "transcript.stdout.txt").write_text(
        proc.stdout, encoding="utf-8"
    )
    (run["outputs_dir"] / "transcript.stderr.txt").write_text(
        proc.stderr, encoding="utf-8"
    )
    if proc.returncode != 0:
        detail = "executor exited with code {}".format(proc.returncode)
        write_timing(run, started, False, detail)
        return False, detail
    write_timing(run, started, True, "ok")
    return True, "ok"


def build_parser() -> HarnessParser:
    parser = HarnessParser(
        description=(
            "Prepare isolated multi-model behavior runs under "
            "evals/runs/model-matrix/ and optionally execute an agent CLI. "
            "Dry-run is the default unless --executor is configured."
        ),
        epilog=(
            "Examples:\n"
            "  python3 evals/run_model_sample.py --list\n"
            "  python3 evals/run_model_sample.py --model opencode-go/claude-haiku-5-5 --dry-run\n"
            "  python3 evals/run_model_sample.py --model M --evals awwwards-taste:13,awwwards-taste:15 "
            "--arms skill --dry-run\n"
            "  python3 evals/run_model_sample.py --model M --evals awwwards-taste:13 "
            "--arms skill --executor 'opencode run --model {model} --auto {prompt}'\n\n"
            "Executor placeholders: " + ", ".join("{" + p + "}" for p in PLACEHOLDERS) + "\n"
            "Executor can also be set with {}.".format(EXECUTOR_ENV) + "\n"
            "Exit codes: 0 ok/dry-run/list, 1 executor failure, 2 usage/validation error."
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument(
        "--list",
        action="store_true",
        help="list available eval ids/names/fixtures and arms, then exit",
    )
    parser.add_argument(
        "--model",
        help="model id passed to the executor and used for the directory slug",
    )
    parser.add_argument(
        "--evals",
        default=DEFAULT_EVALS,
        help=(
            "comma-separated skill:id selections (skill alone selects all its evals; "
            "skill:id+id allows several ids); default: {}".format(DEFAULT_EVALS)
        ),
    )
    parser.add_argument(
        "--arms",
        default=DEFAULT_ARMS,
        help="comma-separated arms from skill,baseline; default: {}".format(DEFAULT_ARMS),
    )
    parser.add_argument(
        "--executor",
        "--command",
        dest="executor",
        help=(
            "argv template for the model CLI; supports placeholders; if omitted "
            "(or if {} is set, it is used) the script stays in dry-run".format(EXECUTOR_ENV)
        ),
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="prepare runs and print commands/instructions without calling a model",
    )
    parser.add_argument(
        "--timeout",
        type=float,
        default=DEFAULT_TIMEOUT,
        help="per-run executor timeout in seconds (default: {})".format(DEFAULT_TIMEOUT),
    )
    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    if args.timeout <= 0:
        raise HarnessError(
            "--timeout must be positive",
            "Pass a positive number of seconds, e.g. --timeout 300.",
        )
    catalog = load_catalog()
    if args.list:
        print_listing(catalog)
        return 0
    if not args.model or not args.model.strip():
        raise HarnessError(
            "--model is required",
            "Pass a model id (e.g. --model opencode-go/claude-haiku-5-5) and/or --list.",
        )
    model = args.model.strip()
    slug = slugify_model(model)
    selections = parse_evals_selection(args.evals, catalog)
    arms = parse_arms(args.arms)

    executor_template = args.executor
    if executor_template is None:
        executor_template = os.environ.get(EXECUTOR_ENV)
    executor_parts: Optional[List[str]] = None
    if executor_template and executor_template.strip():
        executor_parts = validate_template(executor_template.strip())
    execute = bool(executor_parts) and not args.dry_run

    runs: List[Dict[str, Any]] = []
    for arm in arms:
        for skill, ev in selections:
            runs.append(prepare_run(model, slug, arm, skill, ev))

    mode = "EXECUTE" if execute else "DRY RUN"
    print("{} | model={} slug={}".format(mode, model, slug))
    print(
        "runs={} arms={} evals={}".format(
            len(runs),
            ",".join(arms),
            ",".join(
                "{}:{}".format(skill, ev.get("id")) for skill, ev in selections
            ),
        )
    )
    if not execute and not executor_parts:
        print(
            "No executor configured: runs were prepared only. "
            "Set --executor or {} to call a model.".format(EXECUTOR_ENV)
        )
    print("")

    failures = 0
    for index, run in enumerate(runs, 1):
        meta = run["meta"]
        label = "{}/{} {}-eval-{} ({})".format(
            meta["arm"], slug, meta["skill"], meta["eval_id"], meta["eval_name"]
        )
        print("[{}/{}] {}".format(index, len(runs), label))
        print("  run_dir:  {}".format(run["run_dir"].relative_to(ROOT)))
        print(
            "  prompt:   {} ({} chars)".format(
                run["prompt_file"].relative_to(ROOT), len(run["prompt"])
            )
        )
        print(
            "  fixtures: {}".format(
                ", ".join(meta["fixtures"]) if meta["fixtures"] else "(none)"
            )
        )
        print("  outputs:  {}".format(run["outputs_dir"].relative_to(ROOT)))
        if meta["skill_copy"]:
            print("  skill:    {} (evals/ omitted)".format(meta["skill_copy"]))

        if execute:
            assert executor_parts is not None
            values_preview = {
                "model": meta["model"],
                "slug": meta["model_slug"],
                "prompt": run["prompt"],
                "prompt_file": str(run["prompt_file"]),
                "run_dir": str(run["run_dir"]),
                "repo_dir": str(run["repo_dir"]),
                "outputs_dir": str(run["outputs_dir"]),
                "skill_dir": str(run["skill_dir"]) if run["skill_dir"] else "",
            }
            argv_preview = expand_template(executor_parts, values_preview)
            print("  command:  {}".format(format_command(argv_preview)))
            ok, detail = run_executor(run, executor_parts, args.timeout)
            if ok:
                print("  status:   OK")
            else:
                failures += 1
                print("  status:   FAILED ({})".format(detail))
                print(
                    "  HINT: check the executor command, credentials, timeout and "
                    "outputs/transcript.stderr.txt."
                )
        elif executor_parts:
            values_preview = {
                "model": meta["model"],
                "slug": meta["model_slug"],
                "prompt": run["prompt"],
                "prompt_file": str(run["prompt_file"]),
                "run_dir": str(run["run_dir"]),
                "repo_dir": str(run["repo_dir"]),
                "outputs_dir": str(run["outputs_dir"]),
                "skill_dir": str(run["skill_dir"]) if run["skill_dir"] else "",
            }
            argv_preview = expand_template(executor_parts, values_preview)
            print("  command:  {}".format(format_command(argv_preview)))
        else:
            print(
                "  instructions: with cwd {} give the full text of {} to an agent/CLI "
                "for model {}; save its response under {}. Re-run without --dry-run "
                "and with --executor '<cmd>' to invoke automatically.".format(
                    run["repo_dir"].relative_to(ROOT),
                    run["prompt_file"].relative_to(ROOT),
                    meta["model"],
                    run["outputs_dir"].relative_to(ROOT),
                )
            )
        print("")

    if failures:
        print(
            "HINT: {} of {} run(s) failed. Inspect outputs/transcript.stderr.txt and "
            "re-run only the failing --evals/--arms selection.".format(
                failures, len(runs)
            ),
            file=sys.stderr,
        )
        return 1
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except HarnessError as exc:
        print("ERROR: {}".format(exc), file=sys.stderr)
        print("HINT: {}".format(exc.hint), file=sys.stderr)
        sys.exit(exc.code)
    except KeyboardInterrupt:
        print("ERROR: interrupted", file=sys.stderr)
        print("HINT: re-run the same command; run directories are recreated.", file=sys.stderr)
        sys.exit(130)
