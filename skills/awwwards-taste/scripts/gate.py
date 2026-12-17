#!/usr/bin/env python3
"""Quality gates for an Awwwards build. State lives in .awwwards/ so a phase cannot be skipped
by forgetting it. Run from the project root. Exit 0 = gate open, 1 = blocked, 2 = usage.

    gate.py init --mode guided|oneshot --boldness sober|expressive|extreme
    gate.py asset --name oak --kind texture --file assets/oak/color.jpg --license CC0 --source URL
    gate.py comp  --id a --file shots/a.png --world "Talavera sign wall" \
                  --form "full-bleed tile wall as menu" --focal "painted phrase made of tiles"
    gate.py jury-pack --round comps                      # anonymises the comps
    gate.py jury-pack --round hero --build hero.png --ref r1.png --ref r2.png --ref r3.png
    gate.py jury-record --round hero --verdict verdict.json --reviewer subagent
    gate.py jury-pack --round journey --build strip.png --ref s1.png --ref s2.png --ref s3.png
    gate.py evidence --name nojs --file .awwwards/captures/nojs.png      # also: --name reduced
    gate.py approve --comp a --by user --quote "the user's own words"
    gate.py check comps|build|ship
    gate.py status

A verdict belongs to the code it judged: editing any source or asset file closes the gate again.
For the same code the worst verdict counts, and the build has to rank in the top half.
Keep captures in .awwwards/ or shots/ (not counted as code).

Pillow is optional; with it, jury images are normalised and near-duplicate comps are rejected.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import random
import shutil
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:  # pragma: no cover - optional
    Image = None

HOME = Path(".awwwards")
STATE = HOME / "state.json"
FILE_KINDS = ["photo", "screenshot", "render", "model", "texture", "hdri", "illustration"]
CODE_KINDS = ["type", "shader", "geometry"]  # made by the code itself: no file, no licence
MIN_COMPS = 2
MIN_REFERENCES = 3
MAX_ROUNDS = 3  # per hero / journey; more needs the user's words (--reopen)
BOLDNESS = ["sober", "expressive", "extreme"]
CODE_SUFFIXES = {".html", ".htm", ".css", ".scss", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".vue", ".svelte", ".astro",
                 ".glsl", ".vert", ".frag", ".json", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".avif", ".woff", ".woff2",
                 ".hdr", ".glb", ".gltf", ".bin", ".mp4", ".webm"}
NOT_CODE = {"node_modules", "dist", "build", "out", ".next", ".svelte-kit", ".astro", ".git", ".awwwards", "shots", "comps",
            "coverage", ".playwright-mcp", "__pycache__",
            ".claude", ".agents", ".codex", ".cursor", ".impeccable", "venv", ".venv"}
EVIDENCE = {"nojs": "shoot.mjs --no-js --full", "reduced": "shoot.mjs --reduced-motion --frames 12 --wheel auto --sheet"}


def load() -> dict:
    if not STATE.exists():
        raise SystemExit("no .awwwards/state.json here: run `gate.py init` in the project root")
    return json.loads(STATE.read_text())


def save(state: dict) -> None:
    HOME.mkdir(exist_ok=True)
    STATE.write_text(json.dumps(state, indent=2, ensure_ascii=False) + "\n")


def digest(path: str) -> str:
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def dhash(path: str) -> int:
    pixels = list(Image.open(path).convert("L").resize((9, 8)).getdata())
    return sum(1 << i for i, (r, c) in enumerate((r, c) for r in range(8) for c in range(8)) if pixels[r * 9 + c] > pixels[r * 9 + c + 1])


def _words(text: str) -> set[str]:
    import re
    import unicodedata
    norm = unicodedata.normalize("NFKD", (text or "").lower()).encode("ascii", "ignore").decode()
    stop = {"de", "del", "la", "el", "los", "las", "un", "una", "unos", "unas", "y", "o", "en", "con",
            "sobre", "para", "por", "que", "al", "se", "su", "sus", "the", "a", "an", "of", "and", "in",
            "on", "with", "to", "or", "for", "from"}
    return {t for t in re.findall(r"[a-z0-9]+", norm) if len(t) >= 3 and t not in stop}


def _too_close(a: str, b: str) -> bool:
    ta, tb = _words(a), _words(b)
    if not ta or not tb:
        return (a or "").strip().lower() == (b or "").strip().lower()
    return len(ta & tb) / len(ta | tb) >= 0.6


def code_files() -> list[Path]:
    found = []
    for root, dirs, files in os.walk("."):
        dirs[:] = sorted(d for d in dirs if d not in NOT_CODE)
        found += [Path(root) / f for f in sorted(files) if Path(f).suffix.lower() in CODE_SUFFIXES and f != "package-lock.json"]
    return found


def code_hash() -> str:
    total = hashlib.sha256()
    for path in code_files():
        total.update(path.as_posix().encode() + b"\0" + path.read_bytes() + b"\0")
    return total.hexdigest()


def stale(capture: str) -> str | None:
    """The newest source file that is younger than the capture, if any."""
    taken = Path(capture).stat().st_mtime
    newer = [p for p in code_files() if p.stat().st_mtime > taken + 1]
    return max(newer, key=lambda p: p.stat().st_mtime).as_posix() if newer else None


def need_file(path: str) -> str:
    if not Path(path).is_file():
        raise SystemExit(f"file not found: {path}")
    return path


# ---------------------------------------------------------------- gates

def assets_problems(state: dict) -> list[str]:
    problems = []
    if not state["assets"]:
        problems.append("no assets declared: say what carries each image before drawing it (`gate.py asset`)")
    for a in state["assets"]:
        if a["kind"] in CODE_KINDS:
            continue
        if not a.get("file") or not Path(a["file"]).is_file():
            problems.append(f"asset '{a['name']}': file missing ({a.get('file')}); obtain it or change the concept")
        if not a.get("license") or not a.get("source"):
            problems.append(f"asset '{a['name']}': licence and source are required")
    return problems


def comps_problems(state: dict) -> list[str]:
    problems = []
    comps = state["comps"]
    if len(comps) < MIN_COMPS:
        problems.append(f"{len(comps)} comp(s); at least {MIN_COMPS} different worlds are required")
    for c in comps:
        if not Path(c["file"]).is_file():
            problems.append(f"comp '{c['id']}': file missing ({c['file']})")
        elif digest(c["file"]) != c["sha256"]:
            problems.append(f"comp '{c['id']}' changed after it was registered: register it again")
    if not problems:
        seen = {c["sha256"] for c in comps}
        if len(seen) < len(comps):
            problems.append("two comps are the same file")
        elif Image:
            hashes = [(c["id"], dhash(c["file"])) for c in comps]
            for i, (a, ha) in enumerate(hashes):
                for b, hb in hashes[i + 1:]:
                    if bin(ha ^ hb).count("1") <= 6:
                        problems.append(f"comps '{a}' and '{b}' share one layout: make a different world, not a recolour")
    # One idea re-skinned is not three worlds. Opt-in for old states; required by the skill docs:
    # every comp declares its interface form and its focal carrier, and none may repeat.
    if state.get("schema", 1) >= 2 or any(c.get("form") or c.get("focal") for c in comps):
        missing = [c["id"] for c in comps if not (c.get("form") and c.get("focal"))]
        if missing:
            problems.append(f"comp(s) {', '.join(missing)}: declare --form and --focal on every comp "
                            "(what the interface structurally is / what carries the focal image)")
        else:
            for field in ("world", "form", "focal"):
                for i, a in enumerate(comps):
                    for b in comps[i + 1:]:
                        if _too_close(a.get(field, ""), b.get(field, "")):
                            problems.append(
                                f"comps '{a['id']}' and '{b['id']}' share the same {field} "
                                f"('{a.get(field)}'): different worlds need a different structure and "
                                "focal carrier, not one idea re-skinned")
    return problems


def approval_problems(state: dict) -> list[str]:
    approval = state.get("approval")
    if not approval:
        return ["no comp approved: nobody has chosen what to build"]
    if state["mode"] == "guided" and approval["by"] != "user":
        return ["guided mode: only the user approves a comp"]
    comp = next((c for c in state["comps"] if c["id"] == approval["comp"]), None)
    if not comp or comp["sha256"] != approval["sha256"]:
        return ["the approved comp changed after approval: ask again"]
    return []


def required_rounds(state: dict) -> list[str]:
    scrolls = not state.get("static") and state.get("boldness") != "sober"
    return ["hero", "journey"] if scrolls else ["hero"]


def ship_problems(state: dict) -> list[str]:
    code = code_hash()
    problems = [p for name in required_rounds(state) for p in round_problems(state, name, code)]
    for name, how in EVIDENCE.items():
        item = state.get("evidence", {}).get(name)
        if not item:
            problems.append(f"no '{name}' capture: take it with {how}, look at it, then `gate.py evidence --name {name} --file …`")
        elif item["code_sha"] != code:
            problems.append(f"the code changed after the '{name}' capture: take it again")
    return problems


def round_problems(state: dict, name: str, code: str) -> list[str]:
    rounds = [r for r in state["jury"] if r["round"] == name and r.get("ranking") and r["reviewer"] != "self"]
    if not rounds:
        return [f"the {name} has not faced an outside jury (`gate.py jury-pack --round {name}`, then `jury-record`)"]
    current = [r for r in rounds if r.get("code_sha") == code]
    if not current:
        return [f"{name}: the code changed after the last verdict: capture again and run a new round"]
    worst = max(current, key=lambda r: r["position"] / len(r["ranking"]))  # no re-rolling until it passes
    position, total = worst["position"], len(worst["ranking"])
    if position > total // 2:
        advice = "stop and tell the user" if len(rounds) >= MAX_ROUNDS else "rework the idea or the focal image, not the details"
        return [f"jury ranked the {name} {position}/{total}; it needs the top half ({total // 2} or better): {advice}"]
    return []


GATES = {
    "comps": [assets_problems],
    "build": [assets_problems, comps_problems, approval_problems],
    "ship": [assets_problems, comps_problems, approval_problems, ship_problems],
}


def check(state: dict, gate: str) -> int:
    problems = [p for fn in GATES[gate] for p in fn(state)]
    if problems:
        print(f"BLOCKED: {gate}")
        for p in problems:
            print(f"  - {p}")
        return 1
    print(f"OPEN: {gate}")
    return 0


# ---------------------------------------------------------------- jury

def jury_pack(state: dict, round_name: str, build: str | None, refs: list[str], reopen: str | None = None) -> None:
    if round_name == "comps":
        if problems := comps_problems(state):
            raise SystemExit("\n".join(problems))
        entries = [(c["id"], c["file"]) for c in state["comps"]]
    else:
        if not build or len(refs) < MIN_REFERENCES:
            raise SystemExit(f"{round_name} round needs --build and at least {MIN_REFERENCES} --ref captures of awarded sites")
        done = sum(1 for r in state["jury"] if r["round"] == round_name and r.get("ranking"))
        if done >= MAX_ROUNDS and not (reopen or "").strip():
            raise SystemExit(f"{done} {round_name} rounds already. Tell the user; only with their words: --reopen \"…\"")
        need_file(build)
        if younger := stale(build):
            raise SystemExit(f"the capture is older than {younger}: capture the build again")
        entries = [("build", build)] + [(f"ref{i}", need_file(r)) for i, r in enumerate(refs, 1)]
    number = len(state["jury"]) + 1
    pack = HOME / "jury" / f"round-{number}"
    shutil.rmtree(pack, ignore_errors=True)
    pack.mkdir(parents=True)
    if not Image:
        print("WARNING: Pillow is not installed: images are copied as they are and near-duplicate comps are not detected", file=sys.stderr)
    random.SystemRandom().shuffle(entries)
    key = {}
    for letter, (name, path) in zip("ABCDEFGH", entries):
        target = pack / f"{letter}.png"
        if Image:
            image = Image.open(path).convert("RGB")
            image.thumbnail((2400, 2400))  # filmstrip sheets need the room
            image.save(target)  # re-encoding drops metadata and source file names
        else:
            shutil.copyfile(path, target)
        key[letter] = name
    record = {"round": round_name, "number": number, "pack": str(pack), "key": key}
    if round_name != "comps":
        record.update(build=build, build_sha256=digest(build), code_sha=code_hash(), reopen=reopen or "")
    state["jury"].append(record)
    save(state)
    print(f"pack ready: {pack}")
    print("give the reviewer a copy of this folder and only the reviewer prompt from references/15-blind-jury.md")


def jury_record(state: dict, round_name: str, verdict: str, reviewer: str) -> None:
    pending = [r for r in state["jury"] if r["round"] == round_name]
    if not pending:
        raise SystemExit("run jury-pack first")
    record = pending[-1]
    data = json.loads(Path(need_file(verdict)).read_text())
    ranking = data.get("ranking", [])
    if sorted(ranking) != sorted(record["key"]):
        raise SystemExit(f"ranking must order exactly these letters, best first: {', '.join(sorted(record['key']))}")
    record.update(ranking=ranking, reviewer=reviewer, tells=data.get("tells", {}))
    order = [record["key"][letter] for letter in ranking]
    if round_name != "comps":
        record["position"] = order.index("build") + 1
        print(f"build ranked {record['position']} of {len(order)}")
        for tell in data.get("tells", {}).get(ranking[record["position"] - 1], []):
            print(f"  - {tell}")
    else:
        print("comps, best first: " + ", ".join(order))
        if state["mode"] == "oneshot" and reviewer != "self":
            winner = next(c for c in state["comps"] if c["id"] == order[0])
            state["approval"] = {"comp": winner["id"], "sha256": winner["sha256"], "by": "jury", "quote": ""}
            print(f"oneshot: comp '{winner['id']}' approved by the jury")
    save(state)


# ---------------------------------------------------------------- cli

def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="command", required=True)
    i = sub.add_parser("init")
    i.add_argument("--mode", choices=["guided", "oneshot"], default="guided")
    i.add_argument("--boldness", choices=BOLDNESS, required=True, help="ask the user how far to go (SKILL.md, boldness dial)")
    i.add_argument("--static", action="store_true", help="a page that is not meant to be scrolled through: no journey round")
    a = sub.add_parser("asset")
    a.add_argument("--name", required=True)
    a.add_argument("--kind", required=True, choices=FILE_KINDS + CODE_KINDS)
    a.add_argument("--file")
    a.add_argument("--license")
    a.add_argument("--source")
    c = sub.add_parser("comp")
    c.add_argument("--id", required=True)
    c.add_argument("--file", required=True)
    c.add_argument("--world", required=True)
    c.add_argument("--form", default="", help="structural idea: what the interface is and how it works, no style adjectives (e.g. 'live hydraulic cross-section')")
    c.add_argument("--focal", default="", help="what carries the focal image (e.g. 'live canal map', not 'hand-drawn map')")
    p = sub.add_parser("jury-pack")
    p.add_argument("--round", required=True, choices=["comps", "hero", "journey"])
    p.add_argument("--build")
    p.add_argument("--ref", action="append", default=[])
    p.add_argument("--reopen", help="the user's words asking for another round after the limit")
    e = sub.add_parser("evidence")
    e.add_argument("--name", required=True, choices=list(EVIDENCE))
    e.add_argument("--file", required=True)
    r = sub.add_parser("jury-record")
    r.add_argument("--round", required=True, choices=["comps", "hero", "journey"])
    r.add_argument("--verdict", required=True)
    r.add_argument("--reviewer", required=True, choices=["subagent", "human", "self"])
    v = sub.add_parser("approve")
    v.add_argument("--comp", required=True)
    v.add_argument("--by", required=True, choices=["user"])
    v.add_argument("--quote", required=True, help="the user's words, verbatim")
    sub.add_parser("check").add_argument("gate", choices=GATES)
    sub.add_parser("status")
    args = parser.parse_args()

    if args.command == "init":
        if STATE.exists():
            raise SystemExit(".awwwards/state.json already exists")
        save({"schema": 2, "mode": args.mode, "boldness": args.boldness, "static": args.static, "assets": [], "comps": [],
              "jury": [], "evidence": {}, "approval": None})
        (HOME / ".gitignore").write_text("# other people's sites are for comparison only\njury/\nrefs/\n**/*ref-*\n")
        print(f"initialised ({args.mode}, {args.boldness})")
        return 0

    state = load()
    if args.command == "asset":
        if args.kind in FILE_KINDS:
            need_file(args.file or "")
        state["assets"] = [x for x in state["assets"] if x["name"] != args.name]
        state["assets"].append({k: getattr(args, k) for k in ("name", "kind", "file", "license", "source")})
        save(state)
    elif args.command == "comp":
        if problems := assets_problems(state):
            print("BLOCKED: comps\n  - " + "\n  - ".join(problems))
            return 1
        state["comps"] = [x for x in state["comps"] if x["id"] != args.id]
        state["comps"].append({"id": args.id, "file": need_file(args.file), "world": args.world,
                               "form": args.form, "focal": args.focal, "sha256": digest(args.file)})
        save(state)
    elif args.command == "jury-pack":
        jury_pack(state, args.round, args.build, args.ref, args.reopen)
    elif args.command == "evidence":
        need_file(args.file)
        if younger := stale(args.file):
            raise SystemExit(f"the capture is older than {younger}: capture it again")
        state.setdefault("evidence", {})[args.name] = {"file": args.file, "sha256": digest(args.file), "code_sha": code_hash()}
        save(state)
    elif args.command == "jury-record":
        jury_record(state, args.round, args.verdict, args.reviewer)
    elif args.command == "approve":
        comp = next((x for x in state["comps"] if x["id"] == args.comp), None)
        if not comp:
            raise SystemExit(f"unknown comp '{args.comp}'")
        if not args.quote.strip():
            raise SystemExit("--quote must carry the user's words")
        state["approval"] = {"comp": comp["id"], "sha256": comp["sha256"], "by": args.by, "quote": args.quote}
        save(state)
        print(f"comp '{comp['id']}' approved")
    elif args.command == "check":
        return check(state, args.gate)
    elif args.command == "status":
        print(f"mode: {state['mode']} · boldness: {state.get('boldness', '?')} · assets: {len(state['assets'])} · comps: {len(state['comps'])}")
        return max(check(state, gate) for gate in GATES)
    return 0


if __name__ == "__main__":
    sys.exit(main())
