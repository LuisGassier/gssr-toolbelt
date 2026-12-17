#!/usr/bin/env python3
"""Quality gates for an Awwwards build. State lives in .awwwards/ so a phase cannot be skipped
by forgetting it. Run from the project root. Exit 0 = gate open, 1 = blocked, 2 = usage.

    gate.py init --mode guided|oneshot
    gate.py asset --name oak --kind texture --file assets/oak/color.jpg --license CC0 --source URL
    gate.py comp  --id a --file shots/a.png --world "Talavera sign wall"
    gate.py jury-pack --round comps                      # anonymises the comps
    gate.py jury-pack --round hero --build hero.png --ref r1.png --ref r2.png --ref r3.png
    gate.py jury-record --round hero --verdict verdict.json --reviewer subagent
    gate.py jury-pack --round journey --build sheet.png --ref s1.png --ref s2.png --ref s3.png   # filmstrips
    gate.py approve --comp a --by user --quote "the user's own words"
    gate.py check comps|build|ship
    gate.py status

Pillow is optional; with it, jury images are normalised and near-duplicate comps are rejected.
"""

from __future__ import annotations

import argparse
import hashlib
import json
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
MAX_HERO_ROUNDS = 3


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


def ship_problems(state: dict) -> list[str]:
    required = ["hero"] if state.get("static") else ["hero", "journey"]
    return [p for name in required for p in round_problems(state, name)]


def round_problems(state: dict, name: str) -> list[str]:
    rounds = [r for r in state["jury"] if r["round"] == name and r.get("ranking")]
    if not rounds:
        return [f"the {name} has not faced the jury (`gate.py jury-pack --round {name}`, then `jury-record`)"]
    last = rounds[-1]
    problems = []
    if not Path(last["build"]).is_file() or digest(last["build"]) != last["build_sha256"]:
        problems.append(f"the {name} capture changed after the verdict: run the jury again")
    if last["reviewer"] == "self":
        problems.append(f"{name}: a self-review does not count: use a fresh reviewer or a person")
    position, total = last["position"], len(last["ranking"])
    if position == total:
        advice = "stop and tell the user" if len(rounds) >= MAX_HERO_ROUNDS else "rework the idea or the focal image, not the details"
        problems.append(f"jury ranked the {name} last ({position}/{total}), round {len(rounds)}: {advice}")
    return problems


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

def jury_pack(state: dict, round_name: str, build: str | None, refs: list[str]) -> None:
    if round_name == "comps":
        if problems := comps_problems(state):
            raise SystemExit("\n".join(problems))
        entries = [(c["id"], c["file"]) for c in state["comps"]]
    else:
        if not build or len(refs) < MIN_REFERENCES:
            raise SystemExit(f"{round_name} round needs --build and at least {MIN_REFERENCES} --ref captures of awarded sites")
        entries = [("build", need_file(build))] + [(f"ref{i}", need_file(r)) for i, r in enumerate(refs, 1)]
    number = len(state["jury"]) + 1
    pack = HOME / "jury" / f"round-{number}"
    shutil.rmtree(pack, ignore_errors=True)
    pack.mkdir(parents=True)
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
        record.update(build=build, build_sha256=digest(build))
    state["jury"].append(record)
    save(state)
    print(f"give the reviewer only this folder and references/15-blind-jury.md: {pack}")
    print("do not show them .awwwards/state.json, design.md or your reasoning")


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
    p = sub.add_parser("jury-pack")
    p.add_argument("--round", required=True, choices=["comps", "hero", "journey"])
    p.add_argument("--build")
    p.add_argument("--ref", action="append", default=[])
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
        save({"mode": args.mode, "static": args.static, "assets": [], "comps": [], "jury": [], "approval": None})
        print(f"initialised ({args.mode})")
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
        state["comps"].append({"id": args.id, "file": need_file(args.file), "world": args.world, "sha256": digest(args.file)})
        save(state)
    elif args.command == "jury-pack":
        jury_pack(state, args.round, args.build, args.ref)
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
        print(f"mode: {state['mode']} · assets: {len(state['assets'])} · comps: {len(state['comps'])}")
        return max(check(state, gate) for gate in GATES)
    return 0


if __name__ == "__main__":
    sys.exit(main())
