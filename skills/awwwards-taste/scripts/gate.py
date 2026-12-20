#!/usr/bin/env python3
"""Quality gates for an Awwwards build. State lives in .awwwards/ so a phase cannot be skipped
by forgetting it. Run from the project root. Exit 0 = gate open, 1 = blocked, 2 = usage.

    gate.py init --mode guided|oneshot --user-asked "<user words>"   # also looks for an existing design.md
                                                     # guided is the default; --mode oneshot requires --user-asked with the user's explicit one-shot/no-questions words
    gate.py init --brief-led "<user words that already pin the mechanic and the look>"   # light path: the brief is the direction
                                                     # no studies, deal, direction page or outside jury; one comp the user approves, then build
    gate.py next                                    # the one thing to do now (read this instead of the whole state)
    gate.py deal [--reroll --steer "…"]             # the library assigns the direction to build + two challengers; write directions AFTER it
                                                     # --steer tilts the draw towards what the user asked ("más juguetón, menos de agencia"); it never fixes it
    gate.py brief --field business --value "tostador de café en Coatepec" --from user
    gate.py brief --field surface --value app --from user       # landing|experience|app|flow|component|read
    gate.py brief --field designmd --value reuse --from user    # only when one exists: reuse|replace
    gate.py brief --field reference --value https://… --from user   # "I want it like this": that site is the study; two directions are enough
    gate.py study --strip .awwwards/study/a.png --mechanism "the cards re-form from a cylinder into a wall as you scroll"
    gate.py direction --from-page                   # after `decide.mjs` returned the user's pick (records its axes too)
    gate.py direction --option "Patio: …" --option "Costal: …" --option "Carta: …" --pick Patio --quote "…"
    gate.py brief --field style --value "skeuomorphic, lit by one hard sun" --from direction   # also: realism, layout, motion
    gate.py blender --skip "why code is enough" --quote "<user words>"   # only the user can accept a code-built organic hero when Blender is installed
    gate.py asset --name oak --kind texture --file assets/oak/color.jpg --license CC0 --source URL
    gate.py comp  --id a --file shots/a.png --world "Talavera sign wall" \
                  --form "full-bleed tile wall as menu" --focal "painted phrase made of tiles"
    gate.py jury-pack --round comps                      # anonymises the comps
    gate.py jury-pack --round hero --build hero.png --ref r1.png --ref r2.png --ref r3.png
    gate.py jury-record --round hero --verdict verdict.json --reviewer subagent
    gate.py jury-pack --round journey --build strip.png --ref s1.png --ref s2.png --ref s3.png
    gate.py evidence --name nojs --file .awwwards/captures/nojs.png      # also: --name reduced
    gate.py approve --from-page                     # after `decide.mjs --kind comp`
    gate.py approve --comp a --by user --quote "the user's own words"
    gate.py jury-pack --round states --build strip.png --ref …  # apps and flows: a strip of interaction states
    gate.py check comps|build|ship
    gate.py status
    gate.py doctor                                  # read-only drift/diagnostic checklist (OK/WARN/FAIL)
    gate.py leaks [--json]                          # read-only ship scan for sample/internal markers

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
import re
import secrets
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

try:
    from PIL import Image
except ImportError:  # pragma: no cover - optional
    Image = None

HOME = Path(".awwwards")
STATE = HOME / "state.json"
FILE_KINDS = ["photo", "screenshot", "render", "model", "texture", "hdri", "illustration"]
CODE_KINDS = ["type", "shader", "geometry"]  # made by the code itself: no file, no licence
MIN_COMPS = 2
MIN_COMPS_BRIEF_LED = 1  # the brief is the direction: one comp to approve, not three worlds to choose from
MIN_BRIEF_WORDS = 20  # fewer words than this do not pin a mechanic and a look: use the full path
MIN_REFERENCES = 3
MAX_ROUNDS = 3  # per hero / journey; more needs the user's words (--reopen)
BOLDNESS = ["sober", "expressive", "extreme"]
BRIEF = ["business", "audience", "action", "facts", "material", "boldness"]
SURFACES = ["landing", "experience", "app", "flow", "component", "read"]
AXES = ["style", "realism", "layout", "motion"]  # art direction: derived from the concept, approved with the direction
DESIGNMD_CHOICES = ["reuse", "replace"]
DESIGNMD_PATHS = ["design.md", "DESIGN.md", "docs/design.md", "docs/DESIGN.md"]
ROUNDS = ["comps", "hero", "journey", "states"]
MAY_ASSUME = {"audience"}  # in guided mode everything else comes from the user, the repo, or an explicit "you decide"
SOURCES = ["user", "repo", "assumed", "delegated", "direction"]  # direction: the user picked a card that stated it
MIN_DIRECTIONS = 3
MIN_STUDIES = 3
MIN_STUDY_FRAMES = 6  # a journey, not one screenshot
CODE_SUFFIXES = {".html", ".htm", ".css", ".scss", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".vue", ".svelte", ".astro",
                 ".glsl", ".vert", ".frag", ".json", ".svg", ".png", ".jpg", ".jpeg", ".webp", ".avif", ".woff", ".woff2",
                 ".hdr", ".glb", ".gltf", ".bin", ".mp4", ".webm"}
NOT_CODE = {"node_modules", "dist", "build", "out", ".next", ".svelte-kit", ".astro", ".git", ".awwwards", "shots", "comps",
            "coverage", ".playwright-mcp", "__pycache__",
            ".claude", ".agents", ".codex", ".cursor", ".impeccable", "venv", ".venv"}
EVIDENCE = {"nojs": "shoot.mjs --no-js --full", "reduced": "shoot.mjs --reduced-motion --frames 12 --wheel auto --sheet",
            "comp-match": "one image with the approved comp on the left and the built hero on the right (brief-led runs have no outside jury)"}
SCHEMA = 5
READ_ONLY_COMMANDS = {"doctor", "leaks"}
LEAK_SKIP_DIRS = NOT_CODE | {"docs", "tests", "test", "evals", "examples"}
LEAK_BINARY_SUFFIXES = {".png", ".jpg", ".jpeg", ".webp", ".avif", ".woff", ".woff2", ".glb", ".gltf", ".bin", ".mp4", ".webm", ".hdr"}
# High-signal markers that must not ship. HTML placeholder="…" attributes are legitimate and are not matched.
LEAK_PATTERNS = [
    (re.compile(r"\bSAMPLE\b"), "sample-marker"),
    (re.compile(r"\blorem\s+ipsum\b", re.IGNORECASE), "lorem-ipsum"),
    (re.compile(r"\bplaceholder\s*[:=]\s*true\b", re.IGNORECASE), "placeholder-flag"),
    (re.compile(r"\bdata-(?:brief|awwwards|direction|decision|jury|comp|study|sample|demo|placeholder|mock)\b", re.IGNORECASE), "internal-data-attr"),
    (re.compile(r"\.awwwards\b"), "internal-state-ref"),
    (re.compile(r"\bdir\s*=\s*[\"'](?:guided|oneshot)[\"']", re.IGNORECASE), "internal-direction-attr"),
    (re.compile(r"\b(?:TODO|FIXME)\b"), "todo-marker"),
]
LIBRARY_INDEX = Path(__file__).resolve().parent.parent / "references" / "library" / "INDEX.md"


class Parser(argparse.ArgumentParser):
    def error(self, message: str) -> None:
        self.print_usage(sys.stderr)
        self.exit(2, f"{self.prog}: error: {message}\nHINT: run `{self.prog} --help` to see commands and options\n")


def load() -> dict:
    if not STATE.exists():
        raise SystemExit("no .awwwards/state.json here\nHINT: run `gate.py init` in the project root")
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
        found += [Path(root) / f for f in sorted(files) if Path(f).suffix.lower() in CODE_SUFFIXES and f != "package-lock.json" and not f.endswith(".png.json")]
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
        raise SystemExit(f"file not found: {path}\nHINT: check the path exists (relative to the project root)")
    return path


# ---------------------------------------------------------------- gates

def field(state: dict, name: str) -> str:
    return state.get("brief", {}).get(name, {}).get("value", "")


def surface(state: dict) -> str:
    return field(state, "surface")


def inherits(state: dict) -> bool:
    """The user chose to build inside the design.md that already exists: the world is not up for debate."""
    return field(state, "designmd") == "reuse"


def brief_led(state: dict) -> bool:
    """The user's own words already pin the mechanic and the look: that brief is the direction, so the library
    studies, the deal, the direction page and the outside jury have nothing left to decide."""
    return bool(state.get("brief_led"))


def min_comps(state: dict) -> int:
    return MIN_COMPS_BRIEF_LED if brief_led(state) else MIN_COMPS


def required_fields(state: dict) -> list[str]:
    fields = list(BRIEF)
    if state.get("schema", 1) >= 5:
        fields.append("surface")
        if state.get("designmd", {}).get("found"):
            fields.append("designmd")
    return fields


def brief_problems(state: dict) -> list[str]:
    if state.get("schema", 1) < 3:
        return []
    brief, problems = state.get("brief", {}), []
    missing = [f for f in required_fields(state) if f not in brief]
    if "designmd" in missing:
        found = state["designmd"]["found"]
        missing.remove("designmd")
        problems.append(f"{found} already exists: ask the user whether to reuse it (the new work lives inside that system) "
                        "or replace it (a new world from zero), then `gate.py brief --field designmd --value reuse|replace --from user`")
    if missing:
        problems.append(f"brief incomplete ({', '.join(missing)}): ask the user, then `gate.py brief --field … --value … --from …`")
    if state["mode"] == "guided":
        guessed = [f for f, item in brief.items() if item["from"] == "assumed" and f not in MAY_ASSUME]
        if guessed:
            problems.append(f"guided mode: {', '.join(guessed)} cannot be assumed; ask the user")
        if brief.get("designmd", {}).get("from") == "repo":
            problems.append("designmd: only the user decides whether an existing design.md is reused")
    return problems


def axes_problems(state: dict) -> list[str]:
    """Style, realism, layout and motion come out of the concept and are approved with the direction."""
    if state.get("schema", 1) < 5 or inherits(state):
        return []
    missing = [a for a in AXES if a not in state.get("brief", {})]
    if missing:
        return [f"art direction axes not recorded ({', '.join(missing)}): they come from the direction the user picked "
                "(`gate.py direction --from-page` records them) or from their words (`gate.py brief --field … --from user|delegated`)"]
    return []


def direction_problems(state: dict) -> list[str]:
    if state.get("schema", 1) < 3 or state["mode"] != "guided" or state.get("direction") or inherits(state) or brief_led(state):
        return []
    return [f"the user has not chosen a direction: offer {min_directions(state)} in words on the decision page "
            "(`decide.mjs`), end your turn, then `gate.py direction --from-page`"]


def provenance(image: str) -> dict:
    """Origin of a capture, as written next to it by shoot.mjs for live pages."""
    sidecar = Path(f"{image}.json")
    if not sidecar.is_file():
        raise SystemExit(f"{image} has no origin file\nHINT: capture the live page with shoot.mjs --url (with --sheet for a journey)")
    data = json.loads(sidecar.read_text())
    url = urlparse(data.get("url", ""))
    host = (url.hostname or "").removeprefix("www.")
    if url.scheme not in ("http", "https") or "." not in host or host.startswith(("127.", "192.168.", "10.")) or host.endswith(".local"):
        raise SystemExit(f"{image}: '{data.get('url')}' is not a live public site\nHINT: capture a public http(s) URL, not localhost or a local file")
    if data.get("sha256") != digest(image):
        raise SystemExit(f"{image} changed after it was captured\nHINT: capture it again with shoot.mjs --url …")
    return {**data, "host": host}


def reference(state: dict) -> str:
    """Host of the site the user wants theirs to be like, if they named one."""
    return (urlparse(field(state, "reference")).hostname or "").removeprefix("www.")


def min_studies(state: dict) -> int:
    return 1 if reference(state) else MIN_STUDIES


def min_directions(state: dict) -> int:
    """With a reference the choice is how close to stay to it, not which world: two honest options are enough."""
    return 2 if reference(state) else MIN_DIRECTIONS


def studies_required(state: dict) -> bool:
    return (state.get("schema", 1) >= 4 and not state.get("static") and not state.get("study_skip")
            and state.get("boldness") != "sober" and not inherits(state) and not brief_led(state))


def study_problems(state: dict) -> list[str]:
    if not studies_required(state):
        return []
    studies = state.get("studies", [])
    if len(studies) < min_studies(state):
        return [f"{len(studies)} awarded site(s) studied; {min_studies(state)} needed before proposing or building "
                "(record each scroll with shoot.mjs --sheet, then `gate.py study`)"]
    if reference(state) and not any(x["host"] == reference(state) for x in studies):
        return [f"the reference {reference(state)} has not been studied: `teardown.mjs --url …` records its scroll as strip.png; "
                "then `gate.py study --strip … --mechanism …`"]
    return [f"study of {s['host']}: its filmstrip is missing or changed" for s in studies
            if not Path(s["strip"]).is_file() or digest(s["strip"]) != s["sha256"]]


def record_study(state: dict, strip: str, mechanism: str) -> None:
    origin = provenance(need_file(strip))
    if origin["host"] == "awwwards.com":
        raise SystemExit("study the awarded site itself, not its listing on awwwards.com\nHINT: capture the awarded site's own URL with shoot.mjs --sheet")
    if origin.get("frames", 1) < MIN_STUDY_FRAMES:
        raise SystemExit(f"{strip} has {origin.get('frames', 1)} frame(s)\nHINT: record the scroll with `shoot.mjs --url <site> --frames 16 --wheel auto --sheet {strip}`")
    if len(mechanism.split()) < 8:
        raise SystemExit("--mechanism: a full sentence on what the site does as you use it, not a style word\nHINT: rerun with --mechanism \"…\" describing the interaction in one sentence")
    studies = [s for s in state.get("studies", []) if s["host"] != origin["host"]]
    if any(_too_close(mechanism, s["mechanism"]) for s in studies):
        raise SystemExit("that mechanism repeats another study\nHINT: choose a site that works differently, capture its scroll, and record it")
    studies.append({"host": origin["host"], "url": origin["url"], "captured": origin["captured"], "strip": strip,
                    "sha256": digest(strip), "mechanism": mechanism})
    state["studies"] = studies
    print(f"studied {origin['host']} ({len(studies)}/{min_studies(state)})")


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
    if len(comps) < min_comps(state):
        problems.append(f"{len(comps)} comp(s); at least {min_comps(state)} "
                        + ("comp of the hero, approved by the user, is required" if brief_led(state) else "different worlds are required"))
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
    """What the jury must see. A landing is judged as a journey; an app as its main screen plus a strip of states."""
    kind = surface(state)
    if brief_led(state):
        return []  # the jury compares against awarded sites the build did not study; this path studies none, so the user is the judge
    if kind in ("app", "flow"):
        return ["hero", "states"]
    if kind == "component":
        return ["hero"]
    scrolls = not state.get("static") and state.get("boldness") != "sober"
    return ["hero", "journey"] if scrolls else ["hero"]


def evidence_required(state: dict) -> dict:
    """A no-JS capture of a client-rendered app is a blank page by design; reduced motion still applies."""
    return {k: v for k, v in EVIDENCE.items()
            if not (k == "nojs" and surface(state) in ("app", "flow")) and not (k == "comp-match" and not brief_led(state))}


def ship_problems(state: dict) -> list[str]:
    code = code_hash()
    problems = [p for name in required_rounds(state) for p in round_problems(state, name, code)]
    for name, how in evidence_required(state).items():
        item = state.get("evidence", {}).get(name)
        if not item:
            problems.append(f"no '{name}' capture: take it with {how}, look at it, then `gate.py evidence --name {name} --file …`")
        elif item["code_sha"] != code:
            problems.append(f"the code changed after the '{name}' capture: take it again")
    return problems


def round_problems(state: dict, name: str, code: str) -> list[str]:
    rounds = [r for r in state["jury"] if r["round"] == name and r.get("ranking") and r["reviewer"] != "self"]
    if not rounds:
        return [f"the {name} round has not faced an outside jury (`gate.py jury-pack --round {name}`, then `jury-record`)"]
    current = [r for r in rounds if r.get("code_sha") == code]
    if not current:
        return [f"{name}: the code changed after the last verdict: capture again and run a new round"]
    worst = max(current, key=lambda r: r["position"] / len(r["ranking"]))  # no re-rolling until it passes
    position, total = worst["position"], len(worst["ranking"])
    if position > total // 2:
        advice = "stop and tell the user" if len(rounds) >= MAX_ROUNDS else "rework the idea or the focal image, not the details"
        return [f"jury ranked the {name} {position}/{total}; it needs the top half ({total // 2} or better): {advice}"]
    return []


# ---------------------------------------------------------------- the deal

# The nine layout paradigms of the coverage matrix (INDEX.md). Rows may word the layout freely
# ("One stage", "one stage then sections", "gated virtual-scroll sequence"); the deal compares the paradigm, not the words.
PARADIGMS = [("canvas / map", ("canvas", "map")), ("workbench", ("workbench", "console", "instrument panel")), ("deck", ("deck", "slides")),
             ("split-world", ("split-world", "split world", "split screen")), ("index + detail", ("index", "detail")),
             ("editorial grid", ("editorial", "grid", "spreads")), ("timeline / journey", ("timeline", "journey", "chapter")),
             ("spatial", ("spatial", "camera through", "walk-through")), ("one stage", ("stage", "sequence", "state machine", "one screen"))]


def layout_key(text: str) -> str:
    """Canonical paradigm for a free-form layout phrase; an unknown phrase stays itself (lower-cased)."""
    t = re.sub(r"\s+", " ", text.lower()).strip()
    for key, needles in PARADIGMS:
        if any(n in t for n in needles):
            return key
    return t


def library_cards() -> list[dict]:
    """The cards listed in references/library/INDEX.md: id, file, surface, mechanism, axes (the single source of truth)."""
    if not LIBRARY_INDEX.is_file():
        return []
    cards = []
    for line in LIBRARY_INDEX.read_text().splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        link = re.match(r"\[([\w.-]+)\]\(([^)]+)\)", cells[0]) if len(cells) >= 5 else None
        if not link:
            continue
        axes = [a.strip() for a in cells[4].split("·")]
        cards.append({"id": link.group(1), "file": link.group(2), "kind": cells[1], "surface": cells[2], "mechanism": cells[3],
                      "axes": cells[4], "layout": layout_key(axes[2]) if len(axes) > 2 else ""})
    return cards


def deal_problems(state: dict) -> list[str]:
    if not state.get("deal_on") or state.get("deal") or reference(state) or inherits(state) or brief_led(state) or "surface" not in state.get("brief", {}):
        return []
    return ["no deal yet: `gate.py deal` assigns the direction to build and two challengers from the library; "
            "write the directions after it, each naming its dealt card"]


def deal_check(state: dict, cards: list[str]) -> None:
    """Every direction grows from a dealt card (or is the one 'pick' of your own); the assigned card is among them."""
    deal = state.get("deal")
    if not deal:
        return
    dealt = [deal["assigned"], *deal["challengers"]]
    if deal["assigned"] not in cards:
        raise SystemExit(f"the assigned card {deal['assigned']} is not one of the directions\n"
                         f"HINT: set `card` to {deal['assigned']} on one option and build that direction unless the user picks another")
    stray = [c for c in cards if c not in dealt and c != "pick"]
    if stray or cards.count("pick") > 1:
        raise SystemExit(f"each direction names a dealt card ({', '.join(dealt)}); at most one may be your own, with card \"pick\" (not: {', '.join(stray) or 'two picks'})\n"
                         "HINT: set each option's `card` to one of the dealt ids, or \"pick\" once")


# What a person can ask of the next hand, in their words (Spanish or English) -> the terms that show it in a card.
# The steer biases the draw, it never replaces it: a card that fits the words is likelier, never certain.
STEER_CONCEPTS = {
    "playful": (r"juguet|l[uú]dic|divert|playful|\bfun\b|\bplay|desenfad|infantil|whimsic|cheeky|gamif",
                ("playful", "game", "toy", "pop ", "sticker", "comic", "collage", "taunt", "gesture", "quiz", "cartoon", "scribbl", "pour", "handmade", "fun")),
    "serious / agency": (r"serio|formal|agencia|agency|corporat|institucion|solemn",
                         ("editorial", "agency", "architecture", "corporate", "dossier", "report", "firm", "magazine", "chapters", "portfolio")),
    "dark": (r"oscur|\bdark|noche|night|negro|\bblack", ("dark", "night", "near-black", "black", "cinematic")),
    "light / soft": (r"claro|luminos|pastel|\blight|suave|\bsoft|blanco|crema", ("pastel", "cream", "light", "soft", "white", "paper")),
    "minimal / calm": (r"minimal|limpi|\bclean|calm|tranquil|quiet|simple|sobri", ("minimal", "clean", "quiet", "calm", "flat")),
    "bold / loud": (r"atrevid|audaz|\bbold|\bloud|llamativ|expresiv|extrem|\bwild", ("expressive", "giant", "huge", "bold", "loud", "extreme", "brutal")),
    "warm / handmade": (r"c[aá]lid|artesan|hecho a mano|handmade|\bwarm|cozy|acogedor", ("handmade", "warm", "tile", "ceramic", "paper", "cozy", "craft")),
    "technical / data": (r"t[eé]cnic|tecnol|\btech|futur|\bhud\b|instrument|datos|\bdata\b|panel", ("hud", "instrument", "console", "terminal", "technical", "dashboard", "data", "workbench", "dial")),
    "cinematic / photographic": (r"cinemat|pel[ií]cula|\bfilm|fotogr|photograph|realista", ("cinematic", "photographic", "film", "video", "realism 3", "realism 4")),
    "3D": (r"\b3d|tridimens|webgl", ("3d", "webgl", "three.js", "glb", "model")),
    "immersive / spatial": (r"inmersiv|immersive|explor|\bworld|\bmundo", ("world", "spatial", "camera", "scene", "explor", "immersive")),
    "paper / print / tactile": (r"papel|paper|impres|print|engrav|grabado|archivo|archive|sello|stamp|torn|rasg|revista|magazine|editorial",
                                ("paper", "print", "engraving", "archive", "torn", "ink", "editorial", "poster", "collage", "stamp", "print archive")),
    "field / pointer / paint": (r"campo|\bfield|puntero|pointer|cursor|pincel|brush|pint|paint|tinta|ink|halftone|trama|punt|dot|part[ií]cul|trail|estela",
                                ("field", "pointer", "cursor", "ink", "brush", "paint", "dot", "matrix", "trail", "metaball", "reveal", "mask", "stroke", "tear")),
    "product / commerce": (r"producto|product|tienda|shop|carrito|cart|compra|comprar|botella|bottle|lata|\bcan\b|zapat|sneaker|comida|food|men[uú]|receta|ingrediente|sabor|flavour|flavor",
                           ("product", "shop", "cart", "flavour", "cutout", "bottle", "food", "ingredient", "menu", "checkout", "pricing", "pack", "label", "bar")),
    "flow / builder / config": (r"configurador|builder|construir|armar|pedido|order|checkout|formulario|form|flujo|flow|drag|arrastr|soltar|drop",
                                ("builder", "flow", "order", "checkout", "assembly", "drag", "step", "drop", "guards", "receipt", "quiz", "configurator")),
    "gesture / drag / wheel": (r"arrastr|drag|rueda|wheel|desliz|swipe|gesto|gesture|t[ae]ctil|pintar|dibuj",
                               ("drag", "wheel-step", "gesture", "pointer", "paint", "scrub", "brush", "stamp", "swipe")),
    "scroll / film / video": (r"scroll|desplaz|parallax|scrub|filme?|pel[ií]cula|v[ií]deo|video|secuencia|frame",
                              ("scroll", "film", "video", "scrub", "parallax", "timeline", "sticky", "frame", "decoded")),
}
_NEGATOR = re.compile(r"(?:^|[,;.:]\s*|\s)(?:menos|less|sin|no|nada de|not|without|ni|evita|avoid)\s+([^,;.:]+)", re.I)


def read_steer(steer: str) -> tuple[list[str], list[str]]:
    """The concepts a steer asks for, and the ones it asks to get away from ('menos de agencia', 'no serio')."""
    neg_text = " ".join(m.group(1) for m in _NEGATOR.finditer(steer))
    pos_text = _NEGATOR.sub(" ", steer)
    hit = lambda text: [k for k, (rx, _) in STEER_CONCEPTS.items() if re.search(rx, text, re.I)]
    neg = hit(neg_text)
    return [k for k in hit(pos_text) if k not in neg], neg


def card_profile(card: dict) -> str:
    """The words a card describes itself with: its row, its title and header, and its mechanism paragraph."""
    text = " ".join([card["id"], card["surface"], card["mechanism"], card["axes"]])
    path = LIBRARY_INDEX.parent / card["file"]
    if path.is_file():
        lines = path.read_text().splitlines()
        text += " " + " ".join(lines[:8])
        for i, line in enumerate(lines):
            if line.startswith("## Mechanism"):
                text += " " + " ".join(l for l in lines[i + 1:i + 8] if not l.startswith("## "))
                break
    return text.lower()


def steer_affinity(card: dict, concepts: list[str]) -> float:
    profile = card_profile(card)
    return sum(min(sum(t in profile for t in STEER_CONCEPTS[k][1]), 3) / 3 for k in concepts)


def steer_weights(cards: list[dict], steer: str) -> tuple[dict[str, float], list[str], list[str]]:
    pos, neg = read_steer(steer)
    if not (pos or neg):
        return {c["id"]: 1.0 for c in cards}, pos, neg
    return {c["id"]: min(4.0, max(0.1, 1 + 2.0 * steer_affinity(c, pos) - 1.5 * steer_affinity(c, neg))) for c in cards}, pos, neg


def deal(state: dict, reroll: bool, steer: str) -> None:
    cards = library_cards()
    if len(cards) < 4:
        raise SystemExit(f"the library lists {len(cards)} card(s)\nHINT: a deal needs at least 4; add cards to references/library/INDEX.md (see references/library/README.md)")
    prev = state.get("deal")
    if reroll and not prev:
        raise SystemExit("no hand to re-roll\nHINT: run `gate.py deal` first")
    seed = prev["seed"] if reroll else secrets.token_hex(8)
    n = prev["round"] + 1 if reroll else 0
    history = list(prev["history"]) if reroll else []
    pool = [c for c in cards if c["id"] not in history]
    if len(pool) < 3:
        pool, history = cards, []
        print("note: every card has been dealt once; starting over")
    rng = random.Random(f"{seed}:{n}")
    weights, want, avoid = steer_weights(pool, steer) if steer else ({}, [], [])
    if want or avoid:                                 # the user's words tilt the draw; they never fix it
        assigned = rng.choices(pool, weights=[weights[c["id"]] for c in pool])[0]
        rest = sorted((c for c in pool if c is not assigned), key=lambda c: -(rng.random() ** (1.0 / weights[c["id"]])))
    else:
        assigned = rng.choice(pool)
        rest = [c for c in pool if c is not assigned]
        rng.shuffle(rest)
    chosen, layouts = [], {assigned["layout"]}
    for c in rest:                                    # prefer challengers that organise the interface differently
        if len(chosen) < 2 and c["layout"] not in layouts:
            chosen.append(c)
            layouts.add(c["layout"])
    for c in rest:
        if len(chosen) < 2 and c not in chosen:
            chosen.append(c)
    kind = surface(state)
    if kind and not any(kind in c["surface"] for c in [assigned, *chosen]):   # a hand with nothing for this surface teaches nothing about it
        fits = [c for c in rest if kind in c["surface"] and c not in chosen]
        fits.sort(key=lambda c: (c["layout"] in {assigned["layout"], *(x["layout"] for x in chosen[:-1])}, -weights.get(c["id"], 1.0)))   # another paradigm first, then the one the steer likes
        if fits and chosen:
            chosen[-1] = fits[0]
    state["deal"] = {"seed": seed, "round": n, "assigned": assigned["id"], "challengers": [c["id"] for c in chosen],
                     "history": history + [assigned["id"]] + [c["id"] for c in chosen], "steer": steer, "surface": field(state, "surface")}
    state["direction"] = None if reroll else state.get("direction")   # a new hand makes an old choice stale
    save(state)
    kind = surface(state)
    print(f"DEAL seed:{seed} round:{n}" + (f" steer: {steer}" if steer else ""))
    if steer:
        if want or avoid:
            print("steer read as: " + "; ".join(x for x in [("towards " + ", ".join(want)) if want else "", ("away from " + ", ".join(avoid)) if avoid else ""] if x)
                  + " (the draw is tilted by it, not fixed: judge each card against the user's words yourself)")
        else:
            print("note: the steer matched no concept the deal knows, so the hand is not biased by it; apply the user's words when you write the directions")
    for role, c in [("ASSIGNED (the direction to build)", assigned)] + [("CHALLENGER", c) for c in chosen]:
        fit = "fits this surface" if kind and kind in c["surface"] else f"other surface ({c['surface']}): transplant the mechanism, never the page"
        rec = _recipes()
        has = rec.by_card(c["file"]) if rec else []
        recipe_line = f"\n  recipe: {', '.join(has)} (references/library/recipes/; step 4 starts from the nearest recipe)" if has else ""
        print(f"\n{role}: {c['id']}  [{fit}]\n  mechanism: {c['mechanism']}\n  axes: {c['axes']}\n  read: references/library/{c['file']}{recipe_line}")
    print("""
How to use the hand (this is the whole procedure):
  1. Read only these cards. The card supplies the mechanism and its grammar; the product supplies every fact. Fuse, do not copy.
  2. Weigh each fused challenger against the assigned direction on two things only: does the audience recognise itself, is the product clear.
     A challenger that loses still donates one discipline (a commitment, a rhythm), never its clothes.
  3. Write the directions now, not before: the assigned one first, each option with `card` set to its dealt id.
     You may add one more option with card "pick" (your own strongest grounded idea) and its honest risk.
  4. Offer them on the decision page. If the user says "none", `gate.py deal --reroll --steer "…"`; never average two hands.""")


# ---------------------------------------------------------------- recipe (step 4: the page's structured plan)

def _recipes():
    """scripts/recipes.py; None if it is missing, so a partial install does not break the other gates."""
    try:
        import recipes
        return recipes
    except ImportError:
        return None


def recipe_required(state: dict) -> bool:
    """Landing and experience projects started with the recipe step need a registered recipe; the user may waive it."""
    return bool(state.get("recipe_required")) and surface(state) in ("landing", "experience") and not state.get("recipe_skip") and _recipes() is not None


def recipe_problems(state: dict) -> list[str]:
    if not recipe_required(state):
        return []
    r = state.get("recipe")
    if not r:
        return ["no recipe registered: write the page's recipe from the nearest library one (`python3 scripts/recipes.py list`, then "
                "`recipes.py new --id <name> --from <id>`), fill every TODO, then `gate.py recipe --file .awwwards/recipe.json`"]
    if not Path(r["file"]).is_file():
        return [f"recipe file missing ({r['file']}): restore it and register it again with `gate.py recipe --file {r['file']}`"]
    if digest(r["file"]) != r["sha256"]:
        return [f"the recipe changed after it was registered: `gate.py recipe --file {r['file']}` again"]
    return []


def recipe_media_problems(state: dict) -> list[str]:
    """Every medium the recipe lists must be declared as an asset (name = the medium's id) before building."""
    if not recipe_required(state) or not state.get("recipe") or recipe_problems(state):
        return []
    try:
        media = json.loads(Path(state["recipe"]["file"]).read_text()).get("media", [])
    except (OSError, ValueError):
        return []
    declared = {a["name"] for a in state["assets"]}
    return [f"recipe medium '{m['id']}' ({m.get('kind')}) has no `gate.py asset --name {m['id']}`: obtain it, or change the recipe and register it again"
            for m in media if m.get("id") and m["id"] not in declared]


def blender_problems(state: dict) -> list[str]:
    """An organic hero (food, character, nature) built from code geometry is a downgrade nobody chose: primitives read as toys and the
    user asked for realism. With a Blender that runs, model it there; without one, fetch a portable copy, use a real asset, or change the
    concept. Only the user can accept code primitives."""
    rec = _recipes()
    if rec is None or state.get("blender_skip"):
        return []
    candidates = [a["name"] for a in state.get("assets", []) if a.get("kind") == "geometry" and rec.is_organic(f"{a['name']} {a.get('source', '')}")]
    if state.get("recipe") and Path(state["recipe"]["file"]).is_file():
        try:
            media = json.loads(Path(state["recipe"]["file"]).read_text()).get("media", [])
        except (OSError, ValueError):
            media = []
        declared = {a["name"]: a for a in state.get("assets", [])}
        candidates += [m["id"] for m in media
                       if m.get("id") and m.get("kind") == "model" and str(m.get("format", "")).lower().startswith("code-built")
                       and rec.is_organic(f"{m['id']} {m.get('brief_inferred', '')}") and declared.get(m["id"], {}).get("kind") != "model"
                       and m["id"] not in candidates]
    if not candidates:
        return []
    path = rec.blender_path()
    waive = "or have the user accept code primitives: `gate.py blender --skip \"<reason>\" --quote \"<their words>\"`"
    if path:
        how = (f"Blender runs here ({path}): model it as a GLB (`awwwards-3d`, route blender), then "
               "`gate.py asset --name {name} --kind model --file <glb> --license <terms> --source Blender`; ")
    else:
        how = ("no Blender runs here: guided, ask the user once to let you fetch a portable one (`python3 <awwwards-3d>/scripts/blender_probe.py --install`, "
               "about 350 MB into .tools/, no admin rights); one-shot, fetch it and say so in the handoff. Or use a real/CC0 asset, or change the concept; ")
    return [f"'{name}' is an organic subject built from code geometry: " + how.replace("{name}", name) + waive for name in candidates]


def blender_command(state: dict, args) -> int:
    if not args.quote.strip():
        raise SystemExit("--quote must carry the user's words: only the user can accept code-built organic models\n"
                         "HINT: ask the user, then pass their words in --quote")
    state["blender_skip"] = {"reason": args.skip, "quote": args.quote}
    save(state)
    print("Blender rule waived by the user; code-built organic models no longer block the gates")
    return 0


def recipe_command(state: dict, args) -> int:
    if args.skip:
        if not args.quote.strip():
            raise SystemExit("--skip needs --quote: only the user can waive the recipe\nHINT: pass --quote \"<the user's words>\" or register a recipe")
        state["recipe_skip"] = {"reason": args.skip, "quote": args.quote}
        save(state)
        print("recipe waived by the user; the gates no longer ask for one")
        return 0
    if not args.file:
        raise SystemExit("pass --file <recipe.json> (or --skip \"<reason>\" --quote \"<the user's words>\")\nHINT: `python3 scripts/recipes.py new --id <name> --from <id>` writes .awwwards/recipe.json to fill")
    rec = _recipes()
    if rec is None:
        raise SystemExit("scripts/recipes.py is missing\nHINT: reinstall the awwwards-taste skill")
    need_file(args.file)
    try:
        data = json.loads(Path(args.file).read_text())
    except (OSError, ValueError) as exc:
        raise SystemExit(f"cannot read {args.file}: {exc}\nHINT: write valid JSON (see references/library/recipes/SCHEMA.md)")
    problems = rec.check(data, rec.load_schema(), "", strict=True)
    if problems:
        print("BLOCKED: recipe\n  - " + "\n  - ".join(problems))
        print("HINT: fix these, then run `gate.py recipe --file " + args.file + "` again")
        return 1
    state["recipe"] = {"file": args.file, "sha256": digest(args.file), "id": data["id"], "tier": data["tier"],
                       "genes": [f"{a['family']}/{a['carrier']}/{'+'.join(a['driver'])}" for a in data["acts"]]}
    state.pop("recipe_skip", None)
    save(state)
    print(f"recipe '{data['id']}' registered ({data['tier']}; " + ", ".join(state['recipe']['genes']) + ")\n")
    print(rec.table_text(data))
    return 0


GATES = {
    "comps": [brief_problems, study_problems, deal_problems, direction_problems, axes_problems, recipe_problems, assets_problems, blender_problems],
    "build": [brief_problems, study_problems, deal_problems, direction_problems, axes_problems, recipe_problems, assets_problems, blender_problems, recipe_media_problems, comps_problems, approval_problems],
    "ship": [brief_problems, study_problems, deal_problems, direction_problems, axes_problems, recipe_problems, assets_problems, blender_problems, recipe_media_problems, comps_problems, approval_problems, ship_problems],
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


# ---------------------------------------------------------------- doctor and ship leak check

def _public_url_ok(link: str) -> bool:
    parsed = urlparse(link or "")
    host = parsed.hostname or ""
    return (parsed.scheme in ("http", "https") and "." in host and not host.startswith(("127.", "192.168.", "10."))
            and not host.endswith(".local"))


def leak_files() -> list[Path]:
    """Project files a visitor could receive; state, docs, tests, examples and build output are excluded."""
    found = []
    for root, dirs, files in os.walk("."):
        dirs[:] = sorted(d for d in dirs if d not in LEAK_SKIP_DIRS)
        for f in sorted(files):
            path = Path(root) / f
            suffix = path.suffix.lower()
            if (suffix in CODE_SUFFIXES and suffix not in LEAK_BINARY_SUFFIXES
                    and f != "package-lock.json" and not f.endswith(".png.json")):
                found.append(path)
    return found


def leak_findings() -> tuple[list[Path], list[dict]]:
    files, found = leak_files(), []
    for path in files:
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        for lineno, line in enumerate(text.splitlines(), 1):
            for rx, label in LEAK_PATTERNS:
                if rx.search(line):
                    found.append({"file": path.as_posix().removeprefix("./"), "line": lineno,
                                  "pattern": label, "text": line.strip()[:200]})
    return files, found


def leaks(as_json: bool = False) -> int:
    """Heuristic, read-only scan of shipped files for sample content and internal process markers."""
    files, findings = leak_findings()
    clean = not findings
    hint = None if clean else ("replace sample/placeholder copy with real content and remove internal markers before shipping")
    if as_json:
        print(json.dumps({"ok": clean, "scanned": len(files), "findings": findings, "hint": hint}, indent=2, ensure_ascii=False))
        return 0 if clean else 1
    for f in findings:
        print(f"LEAK {f['file']}:{f['line']}: [{f['pattern']}] {f['text']}")
    if findings:
        print(f"leaks: {len(findings)} finding(s) in {len({f['file'] for f in findings})} of {len(files)} file(s) scanned")
        print(f"HINT: {hint}")
        return 1
    print(f"leaks: clean ({len(files)} file(s) scanned)")
    return 0


def doctor() -> int:
    """Read-only diagnostic: reports OK/WARN/FAIL drift lines and never writes state, design or code."""
    rows: list[tuple[str, str, str, str]] = []

    def add(level: str, area: str, message: str, hint: str = "") -> None:
        rows.append((level, area, message, hint))

    def finish() -> int:
        for level, area, message, hint in rows:
            print(f"{level:<5} {area}: {message}")
            if hint and level in ("WARN", "FAIL"):
                print(f"      HINT: {hint}")
        fails = sum(1 for r in rows if r[0] == "FAIL")
        warns = sum(1 for r in rows if r[0] == "WARN")
        oks = sum(1 for r in rows if r[0] == "OK")
        print(f"doctor: {fails} fail, {warns} warn, {oks} ok | state: {STATE.as_posix()} | current schema: {SCHEMA}")
        return 1 if fails else 0

    if not STATE.is_file():
        add("FAIL", "state", "no .awwwards/state.json here", "run `gate.py init` in the project root")
        return finish()
    try:
        state = json.loads(STATE.read_text(encoding="utf-8"))
    except (OSError, UnicodeDecodeError, json.JSONDecodeError) as exc:
        add("FAIL", "state", f"cannot read .awwwards/state.json: {exc}",
            "restore valid JSON from backup; doctor never edits the file")
        return finish()
    if not isinstance(state, dict):
        add("FAIL", "state", "state.json is not a JSON object", "restore a state written by `gate.py init`")
        return finish()

    schema = state.get("schema")
    if isinstance(schema, bool) or not isinstance(schema, int) or schema < 1:
        add("FAIL", "schema", f"missing or invalid schema ({schema!r})",
            "state.json must carry the integer schema written by `gate.py init`")
    elif schema > SCHEMA:
        add("FAIL", "schema", f"state schema {schema} is newer than this gate.py (supports {SCHEMA})",
            "use the gate.py version that wrote this state or newer")
    elif schema < SCHEMA:
        add("WARN", "schema", f"state schema {schema} is older than current {SCHEMA}; gates still read it",
            "no migration needed unless a gate asks for a newer field")
    else:
        add("OK", "schema", f"version {schema} matches current gate.py")

    core_ok = True
    for key, kind in (("mode", str), ("brief", dict), ("assets", list), ("comps", list), ("jury", list)):
        if key not in state:
            add("FAIL", "state", f"missing required key '{key}'", "restore state written by `gate.py init`")
            core_ok = False
        elif not isinstance(state[key], kind):
            add("FAIL", "state", f"key '{key}' has invalid type {type(state[key]).__name__}", "restore valid state JSON")
            core_ok = False
    if core_ok and state["mode"] not in ("guided", "oneshot"):
        add("FAIL", "state", f"invalid mode {state['mode']!r}",
            "mode must be guided or oneshot; restore state written by `gate.py init`")
        core_ok = False
    if not core_ok:
        return finish()

    view = dict(state)
    # --- recorded design.md
    raw_designmd = state.get("designmd")
    designmd = raw_designmd if isinstance(raw_designmd, dict) else None
    found = None
    if "designmd" in state and not isinstance(raw_designmd, dict):
        add("FAIL", "design.md", f"designmd is not an object ({type(raw_designmd).__name__})",
            "restore state written by `gate.py init`")
        view.pop("designmd", None)
    elif isinstance(raw_designmd, dict):
        found = raw_designmd.get("found")
        if found is not None and not isinstance(found, str):
            add("FAIL", "design.md", f"designmd.found has invalid type {type(found).__name__}", "restore valid state JSON")
            found = None
    field_design = (state["brief"].get("designmd") or {}).get("value", "") if isinstance(state["brief"].get("designmd"), dict) else ""
    if found:
        if not Path(found).is_file():
            add("FAIL", "design.md", f"state records '{found}' but that file no longer exists",
                f"restore {found} where the state expects it, or re-init from a clean state")
        else:
            add("OK", "design.md", f"recorded file exists ({found})")
    else:
        later = next((c for c in DESIGNMD_PATHS if Path(c).is_file()), None)
        if later:
            add("WARN", "design.md", f"'{later}' exists but state records none",
                "state was initialised before it existed; ask the user whether to reuse or replace it")
    if field_design and not found and not next((c for c in DESIGNMD_PATHS if Path(c).is_file()), None):
        add("FAIL", "design.md", f"designmd='{field_design}' recorded but no design.md exists",
            "restore design.md or remove the stale brief decision")
    if field_design == "reuse" and not next((c for c in DESIGNMD_PATHS if Path(c).is_file()), None):
        add("FAIL", "design.md", "reuse was chosen but no design.md exists",
            "restore the existing design.md the build inherits from")

    # --- brief entries and mode/surface rules
    brief = state["brief"]
    known_fields = set(BRIEF + AXES + ["surface", "designmd", "reference"])
    brief_bad = False
    for name, item in brief.items():
        area = f"brief.{name}"
        if name not in known_fields:
            add("WARN", area, "unknown brief field", "remove it or record it through `gate.py brief`")
        if not isinstance(item, dict):
            add("FAIL", area, "entry is not an object", "restore valid state JSON")
            brief_bad = True
            continue
        value, source, quote = item.get("value"), item.get("from"), item.get("quote", "")
        if not isinstance(value, str) or not value.strip() or re.fullmatch(r"\[.*\]", value.strip()):
            add("FAIL", area, f"value {value!r} is empty or a placeholder",
                f"ask the user for the {name}, then run `gate.py brief --field {name} --value \"…\" --from …`")
            brief_bad = True
        if source not in SOURCES:
            add("FAIL", area, f"source {source!r} is not one of {', '.join(SOURCES)}", "restore the recorded source")
            brief_bad = True
        if source == "delegated" and not (isinstance(quote, str) and quote.strip()):
            add("FAIL", area, "delegated answer has no quote of the user's words", "record the user's actual words")
            brief_bad = True
        if name == "boldness" and isinstance(value, str) and value not in BOLDNESS:
            add("FAIL", area, f"boldness {value!r} is not one of {', '.join(BOLDNESS)}", "use sober, expressive or extreme")
            brief_bad = True
        if name == "surface" and isinstance(value, str) and value not in SURFACES:
            add("FAIL", area, f"surface {value!r} is not one of {', '.join(SURFACES)}", "record a valid surface")
            brief_bad = True
        if name == "reference" and isinstance(value, str) and not _public_url_ok(value):
            add("FAIL", area, f"reference {value!r} is not a public http(s) URL", "record the live public URL")
            brief_bad = True
    state_bold = state.get("boldness")
    if state_bold is not None and state_bold not in BOLDNESS:
        add("FAIL", "boldness", f"state boldness {state_bold!r} is not one of {', '.join(BOLDNESS)}", "restore valid state JSON")
    brief_bold = brief.get("boldness", {}).get("value") if isinstance(brief.get("boldness"), dict) else None
    if state_bold and brief_bold and state_bold != brief_bold:
        add("WARN", "boldness", f"state says {state_bold!r} but brief says {brief_bold!r}",
            "record boldness through `gate.py brief --field boldness` so both agree")
    if designmd is None or isinstance(designmd, dict):
        try:
            problems = brief_problems(view)
        except Exception as exc:  # malformed optional fields
            add("FAIL", "brief", f"could not evaluate brief rules: {exc}", "restore valid state JSON")
            problems = []
        for p in problems:
            if p.startswith("brief incomplete") or "already exists: ask the user" in p:
                add("WARN", "brief", p, "record the remaining field(s) through `gate.py brief` when the user answers")
            else:
                add("FAIL", "brief", p, "guided mode: only the user decides these; re-ask and record their words")
                brief_bad = True
        if not problems and not brief_bad:
            add("OK", "brief", f"required fields recorded ({', '.join(required_fields(view))})")
        if schema >= 5:
            try:
                axes_missing = axes_problems(view)
            except Exception as exc:
                add("FAIL", "axes", f"could not evaluate art axes: {exc}", "restore valid state JSON")
                axes_missing = []
            for p in axes_missing:
                add("WARN", "axes", p, "record the axes from the chosen direction or the user's words")

    # --- assets
    assets = state["assets"]
    asset_fail = False
    names = set()
    for i, a in enumerate(assets):
        if not isinstance(a, dict):
            add("FAIL", "assets", f"entry {i + 1} is not an object", "restore valid state JSON")
            asset_fail = True
            continue
        name, kind = a.get("name"), a.get("kind")
        if not isinstance(name, str) or not name:
            add("FAIL", "assets", f"entry {i + 1} has no name", "restore valid state JSON")
            asset_fail = True
            continue
        if name in names:
            add("FAIL", "assets", f"asset '{name}' is declared twice", "keep one entry per asset name")
            asset_fail = True
        names.add(name)
        if kind not in FILE_KINDS + CODE_KINDS:
            add("FAIL", "assets", f"asset '{name}': unknown kind {kind!r}", "use one of: " + ", ".join(FILE_KINDS + CODE_KINDS))
            asset_fail = True
            continue
        if kind in CODE_KINDS:
            continue
        file = a.get("file")
        if not isinstance(file, str) or not file or not Path(file).is_file():
            add("FAIL", "assets", f"asset '{name}': file missing ({file!r})",
                "restore the file or register another asset with `gate.py asset`")
            asset_fail = True
        if not a.get("license") or not a.get("source"):
            add("FAIL", "assets", f"asset '{name}': licence and source are required", "record both with `gate.py asset`")
            asset_fail = True
    if assets and not asset_fail:
        add("OK", "assets", f"{len(assets)} declared asset(s) exist with licence and source")
    elif not assets:
        add("WARN", "assets", "no assets declared yet", "declare each image carrier with `gate.py asset` before drawing")

    # --- studies
    studies = state.get("studies", [])
    view_studies_ok = isinstance(studies, list)
    if not isinstance(studies, list):
        add("FAIL", "studies", "studies is not a list", "restore valid state JSON")
    if not isinstance(state.get("study_skip"), (dict, type(None))):
        add("FAIL", "studies", "study_skip is not an object or null", "restore valid state JSON")
    elif isinstance(state.get("study_skip"), dict):
        skip = state["study_skip"]
        if not skip.get("reason") or not isinstance(skip.get("quote"), str) or not skip["quote"].strip():
            add("FAIL", "studies", "study_skip needs a reason and the user's quote", "record the user's words with `gate.py study --skip … --quote …`")
    study_fail = False
    if isinstance(studies, list):
        seen_hosts = set()
        for s in studies:
            if not isinstance(s, dict) or not s.get("host") or not s.get("strip"):
                add("FAIL", "studies", "study entry is missing host or strip", "restore valid state JSON")
                study_fail = True
                continue
            host, strip = str(s["host"]), str(s["strip"])
            if host in seen_hosts:
                add("FAIL", "studies", f"study of {host} is recorded twice", "keep one study per host")
                study_fail = True
            seen_hosts.add(host)
            if not Path(strip).is_file():
                add("FAIL", "studies", f"study of {host}: strip missing ({strip})", "restore the strip or record the study again")
                study_fail = True
            elif s.get("sha256") != digest(strip):
                add("FAIL", "studies", f"study of {host}: strip changed since it was recorded ({strip})",
                    "record the study again from the captured strip")
                study_fail = True
            if not s.get("mechanism") or len(str(s.get("mechanism", "")).split()) < 8:
                add("WARN", "studies", f"study of {host}: mechanism sentence is missing or too short",
                    "write what the site does as you use it in a full sentence")
        if studies and not study_fail:
            add("OK", "studies", f"{len(studies)} studied strip(s) exist and match their hashes")
        if not studies and studies_required(view):
            add("WARN", "studies", f"no awarded site studied yet ({min_studies(view)} needed before proposing)",
                "record each scroll with `shoot.mjs --sheet`, then `gate.py study`")
    if isinstance(studies, list) and studies:
        try:
            ref_host = reference(view)
            if ref_host and studies_required(view) and not any(isinstance(s, dict) and s.get("host") == ref_host for s in studies):
                add("WARN", "studies", f"the reference {ref_host} has not been studied",
                    "capture its scroll with `teardown.mjs --url …` and record it with `gate.py study`")
        except Exception:
            pass

    # --- comps and approval
    comps = state["comps"]
    comp_fail = False
    comp_ids, comp_shas = set(), {}
    for i, c in enumerate(comps):
        if not isinstance(c, dict):
            add("FAIL", "comps", f"entry {i + 1} is not an object", "restore valid state JSON")
            comp_fail = True
            continue
        cid = c.get("id")
        if not isinstance(cid, str) or not cid:
            add("FAIL", "comps", f"entry {i + 1} has no id", "restore valid state JSON")
            comp_fail = True
            continue
        if cid in comp_ids:
            add("FAIL", "comps", f"comp '{cid}' is registered twice", "keep one entry per comp id")
            comp_fail = True
        comp_ids.add(cid)
        file = c.get("file")
        if not isinstance(file, str) or not file or not Path(file).is_file():
            add("FAIL", "comps", f"comp '{cid}': file missing ({file!r})", "restore the comp or register it again with `gate.py comp`")
            comp_fail = True
        elif c.get("sha256") != digest(file):
            add("FAIL", "comps", f"comp '{cid}' changed after it was registered: register it again",
                "re-run `gate.py comp` for this file so the hash matches")
            comp_fail = True
        sha = c.get("sha256")
        if isinstance(sha, str):
            if sha in comp_shas:
                add("FAIL", "comps", f"comps '{comp_shas[sha]}' and '{cid}' are the same file",
                    "make a different comp, not a duplicate")
                comp_fail = True
            else:
                comp_shas[sha] = cid
        if schema >= 2 and not (c.get("world") and c.get("form") and c.get("focal")):
            add("WARN", "comps", f"comp '{cid}': world/form/focal not all recorded",
                "register it again with --world, --form and --focal")
    if len(comps) < min_comps(state):
        add("WARN", "comps", f"{len(comps)} comp(s); at least {min_comps(state)} required",
            "register more comps with `gate.py comp`")
    if comps and not comp_fail:
        add("OK", "comps", f"{len(comps)} comp(s) exist and match their hashes")

    approval = state.get("approval")
    if approval is not None and not isinstance(approval, dict):
        add("FAIL", "approval", "approval is not an object", "restore valid state JSON")
    elif isinstance(approval, dict):
        cid = approval.get("comp")
        comp = next((c for c in comps if isinstance(c, dict) and c.get("id") == cid), None)
        approval_bad = False
        if not comp:
            add("FAIL", "approval", f"approval names comp {cid!r}, which is not registered",
                "restore the comp or approve a registered comp")
            approval_bad = True
        elif approval.get("sha256") != comp.get("sha256"):
            add("FAIL", "approval", "the approved comp changed after approval: ask again",
                "re-approve the current comp")
            approval_bad = True
        by = approval.get("by")
        if by not in ("user", "jury"):
            add("FAIL", "approval", f"approval by {by!r} is not user or jury", "guided comps are approved by the user")
            approval_bad = True
        elif state["mode"] == "guided" and by != "user":
            add("FAIL", "approval", "guided mode: only the user approves a comp", "ask the user to pick on the decision page")
            approval_bad = True
        elif by == "jury" and state["mode"] != "oneshot":
            add("FAIL", "approval", "jury approval only belongs to oneshot mode", "guided comps are approved by the user")
            approval_bad = True
        if not approval_bad:
            add("OK", "approval", f"comp '{cid}' approved by {by} and still matches its hash")
    elif not comps:
        pass
    else:
        add("WARN", "approval", "no comp approved yet", "ask the user to approve a comp")

    # --- jury
    jury = state["jury"]
    jury_fail = False
    comp_round_winner = None
    for i, r in enumerate(jury):
        if not isinstance(r, dict):
            add("FAIL", "jury", f"entry {i + 1} is not an object", "restore valid state JSON")
            jury_fail = True
            continue
        rnd = r.get("round")
        if rnd not in ROUNDS:
            add("FAIL", "jury", f"entry {i + 1}: unknown round {rnd!r}", "rounds are: " + ", ".join(ROUNDS))
            jury_fail = True
            continue
        key = r.get("key")
        if not isinstance(key, dict) or not key:
            add("FAIL", "jury", f"{rnd} round: pack key is missing or invalid", "restore valid state JSON")
            jury_fail = True
            key = {}
        ranking = r.get("ranking")
        if ranking is None:
            add("WARN", "jury", f"{rnd} round packed but not judged yet", "run the blind jury, then `gate.py jury-record`")
            continue
        if not isinstance(ranking, list) or sorted(map(str, ranking)) != sorted(key):
            add("FAIL", "jury", f"{rnd} round: ranking does not order exactly the pack letters ({', '.join(sorted(key))})",
                "record the verdict with `gate.py jury-record`")
            jury_fail = True
            continue
        reviewer = r.get("reviewer")
        if reviewer not in ("subagent", "human", "self"):
            add("FAIL", "jury", f"{rnd} round: invalid reviewer {reviewer!r}", "record the verdict with a valid reviewer")
            jury_fail = True
        order = [key[letter] for letter in ranking if letter in key]
        if rnd != "comps":
            if "build" not in order:
                add("FAIL", "jury", f"{rnd} round: ranking key has no 'build'", "restore valid state JSON")
                jury_fail = True
                continue
            computed = order.index("build") + 1
            if "position" in r and r.get("position") != computed:
                add("FAIL", "jury", f"{rnd} round: recorded position {r.get('position')} disagrees with ranking ({computed})",
                    "restore the position from the verdict")
                jury_fail = True
            if computed > len(order) // 2:
                add("WARN", "jury", f"jury ranked the {rnd} {computed}/{len(order)}; ship needs the top half",
                    "rework the idea or focal image, capture a new round")
        else:
            if state["mode"] == "oneshot" and reviewer != "self" and order:
                comp_round_winner = order[0]
        pack = r.get("pack")
        if isinstance(pack, str) and pack and not Path(pack).is_dir():
            add("WARN", "jury", f"{rnd} round: pack folder missing ({pack})",
                "the verdict is still recorded; restore the pack if a reviewer needs it")
    if jury and not jury_fail and not any(isinstance(r, dict) and r.get("ranking") is None for r in jury):
        add("OK", "jury", f"{len(jury)} round(s) recorded with consistent rankings")
    if comp_round_winner and isinstance(approval, dict) and approval.get("by") == "jury" and approval.get("comp") != comp_round_winner:
        add("FAIL", "approval", f"jury chose '{comp_round_winner}' but approval names '{approval.get('comp')}'",
            "restore the approval to the jury's winner")
    if not jury:
        add("WARN", "jury", "no jury rounds recorded yet", "run `gate.py jury-pack` when a round is ready")

    # --- evidence and code drift
    evidence = state.get("evidence", {})
    evidence_bad = False
    if not isinstance(evidence, dict):
        add("FAIL", "evidence", "evidence is not an object", "restore valid state JSON")
        evidence = {}
        evidence_bad = True
        view["evidence"] = {}
    if not isinstance(view.get("studies", []), list):
        view["studies"] = []
    if not isinstance(view.get("approval"), (dict, type(None))):
        view["approval"] = None
    if not isinstance(view.get("deal"), (dict, type(None))):
        view["deal"] = None
    current_code = None
    if evidence:
        try:
            current_code = code_hash()
        except OSError as exc:
            add("FAIL", "code", f"could not hash project code: {exc}", "check readable project files")
            current_code = None
    for name, item in evidence.items():
        if name not in EVIDENCE:
            add("FAIL", "evidence", f"unknown capture name {name!r}", "captures are: " + ", ".join(EVIDENCE))
            evidence_bad = True
            continue
        if not isinstance(item, dict):
            add("FAIL", "evidence", f"'{name}': entry is not an object", "restore valid state JSON")
            evidence_bad = True
            continue
        file = item.get("file")
        if not isinstance(file, str) or not file or not Path(file).is_file():
            add("FAIL", "evidence", f"'{name}': capture file missing ({file!r})",
                f"take it again with {EVIDENCE[name]}, then `gate.py evidence --name {name} --file …`")
            evidence_bad = True
        elif item.get("sha256") != digest(file):
            add("FAIL", "evidence", f"'{name}': capture changed since it was recorded",
                "register the capture again with `gate.py evidence`")
            evidence_bad = True
        if item.get("code_sha") and current_code and item["code_sha"] != current_code:
            add("FAIL", "evidence", f"'{name}': code changed after the capture: it is stale",
                "capture it again after the current build settles, then `gate.py evidence`")
            evidence_bad = True
        elif item.get("code_sha") and not current_code:
            pass
        elif not item.get("code_sha"):
            add("WARN", "evidence", f"'{name}': no code_sha recorded", "record it again with `gate.py evidence`")
    try:
        required_ev = evidence_required(view)
    except Exception:
        required_ev = {}
    for name in required_ev:
        if name not in evidence:
            add("WARN", "evidence", f"'{name}' capture not taken yet", f"take it with {EVIDENCE[name]}, then `gate.py evidence`")
    if evidence and not evidence_bad:
        add("OK", "evidence", f"{len(evidence)} capture(s) exist, match their hashes and current code")

    # --- orphans under .awwwards
    if HOME.is_dir():
        referenced = {STATE.as_posix(), (HOME / ".gitignore").as_posix(), (HOME / "commands.log").as_posix(),
                      (HOME / "state.md").as_posix()}
        for path_list, key in ((state["assets"], "file"), (state["comps"], "file")):
            for item in path_list:
                if isinstance(item, dict) and isinstance(item.get(key), str):
                    p = item[key]
                    referenced.update({Path(p).as_posix(), Path(p + ".json").as_posix()})
        for s in studies if isinstance(studies, list) else []:
            if isinstance(s, dict) and isinstance(s.get("strip"), str):
                referenced.update({Path(s["strip"]).as_posix(), Path(s["strip"] + ".json").as_posix()})
        for item in evidence.values() if isinstance(evidence, dict) else []:
            if isinstance(item, dict) and isinstance(item.get("file"), str):
                referenced.add(Path(item["file"]).as_posix())
        pack_dirs = [Path(r["pack"]).as_posix().rstrip("/") for r in jury
                     if isinstance(r, dict) and isinstance(r.get("pack"), str) and r.get("pack")]
        orphans = []
        for root, dirs, files in os.walk(HOME):
            dirs[:] = sorted(dirs)
            for f in sorted(files):
                p = Path(root) / f
                rel = p.as_posix()
                if rel in referenced or (f.startswith(".") and f != ".gitignore"):
                    continue
                if f.startswith("decision-") and f.endswith(".json"):
                    continue
                if any(rel == d or rel.startswith(d + "/") for d in pack_dirs):
                    continue
                orphans.append(rel)
        if orphans:
            shown = ", ".join(orphans[:6]) + (f" (+{len(orphans) - 6} more)" if len(orphans) > 6 else "")
            add("WARN", "orphans", f"{len(orphans)} unreferenced file(s) under .awwwards: {shown}",
                "needed files should be recorded through gate.py; leftovers are safe to remove (doctor never deletes)")

    # --- ship readiness summary (missing design.md when ship would open is already caught above)
    if designmd is None or isinstance(designmd, dict):
        try:
            ship_left = [p for fn in GATES["ship"] for p in fn(view)]
        except Exception as exc:
            add("FAIL", "ship", f"could not evaluate ship gate: {exc}", "restore valid state JSON")
            ship_left = None
        if ship_left == []:
            if found and not Path(found).is_file():
                pass  # already FAIL above
            add("OK", "ship", "all ship checks pass on the current state and code")
        elif ship_left:
            add("WARN", "ship", f"ship gate not open yet ({len(ship_left)} blocking item(s))",
                "run `gate.py check ship` for the full list, then `gate.py next`")
    return finish()


# ---------------------------------------------------------------- decisions made on the page

def read_decision(kind: str) -> dict:
    """The answer a person gave on the decision page (decide.mjs writes it; nothing else should)."""
    path = HOME / f"decision-{kind}.json"
    if not path.is_file():
        raise SystemExit(f"no {kind} decision\nHINT: run `node scripts/decide.mjs --kind {kind} --payload …` and wait for the user's answer")
    data = json.loads(path.read_text())
    if data.get("by") != "page" or data.get("kind") != kind or not data.get("options"):
        raise SystemExit(f"{path} is not an answer from the decision page\nHINT: rerun `decide.mjs --kind {kind}` and let the user answer on the page")
    if data.get("choice") == "reroll":
        raise SystemExit(f"the user wants a new hand, not one of these. Their steer: {data.get('steer') or '(none)'}\n"
                         "HINT: run `gate.py deal --reroll --steer \"…\"` with their steer")
    if data.get("choice") == "own" and len(str(data.get("own", "")).strip()) < 20:
        raise SystemExit(f"{path} says the user proposed their own direction but holds no text for it\n"
                         "HINT: rerun `decide.mjs --kind direction` and ask the user to write their direction on the page")
    return data


def option_text(option: dict) -> str:
    return " — ".join(x for x in (option.get("label"), option.get("thesis"), option.get("mechanism"), f"card {option['card']}" if option.get("card") else "",
                                  f"grows from {option['from']}" if option.get("from") else "") if x)


def pick_from_page(state: dict) -> None:
    data = read_decision("direction")
    options, steer = data["options"], (data.get("steer") or "").strip()
    delegated = data["choice"] == "delegate"
    own = str(data.get("own", "")).strip() if data["choice"] == "own" else ""
    pick = ({"label": "The user's own direction", "thesis": own, "axes": {}} if own
            else next((o for o in options if o.get("recommended")), options[0]) if delegated
            else next((o for o in options if o["id"] == data["choice"]), None))
    if not pick:
        raise SystemExit(f"the answer names '{data['choice']}', which is not one of the options\n"
                         "HINT: rerun `decide.mjs --kind direction` so the user picks one of the offered options")
    texts = [option_text(o) for o in options]
    if problems := deal_problems(state):
        raise SystemExit("BLOCKED: direction\n  - " + "\n  - ".join(problems) + "\nHINT: run `gate.py deal`, offer the directions, then rerun this command")
    deal_check(state, [o.get("card") for o in options])
    if len(options) < min_directions(state):
        raise SystemExit(f"offer at least {min_directions(state)} directions\nHINT: add more options to the decision page payload and rerun decide.mjs")
    if problems := study_problems(state):
        raise SystemExit("BLOCKED: direction\n  - " + "\n  - ".join(problems) + "\nHINT: fix the study problems above, then rerun this command")
    if studies_required(state):
        hosts = [s["host"] for s in state["studies"]]
        blind = [t for t in texts if not any(h in t.lower() for h in hosts)]
        if blind:
            raise SystemExit(f"every direction names the studied site its idea comes from ({', '.join(hosts)}); missing in: {blind[0][:60]}\n"
                             "HINT: fill `from` in every option with the studied host")
    quote = (f'proposed their own direction on the decision page: "{own}"' if own
             else f'left it to the model on the decision page: "{steer}"' if delegated else f'chose "{pick["label"]}" on the decision page'
             + (f' and asked: "{steer}"' if steer else ""))
    state["direction"] = {"offered": texts, "pick": pick["label"], "quote": quote, "steer": steer, "by": "page", **({"own": own} if own else {})}
    for axis in AXES:
        if str(pick.get("axes", {}).get(axis, "")).strip():
            state.setdefault("brief", {})[axis] = {"value": pick["axes"][axis].strip(), "from": "delegated" if delegated else "direction", "quote": quote}
    save(state)
    print(f"direction: {pick['label']} ({'delegated' if delegated else 'written by the user' if own else 'chosen by the user'})")
    if own:
        print(f'THE USER\'S OWN DIRECTION, in their words: "{own}"\n'
              "  Build this, not one of the dealt cards: the cards were offered, they chose to write their own. Do not average it with an offered\n"
              "  direction and do not replace their concept with yours. Name the world it implies, derive the four axes from their text and record\n"
              "  them with their quote (`gate.py brief --field style|realism|layout|motion --value … --from user --quote \"…\"`). If the text is too\n"
              "  thin to name a world, ask one question; do not guess. Then go on to the comps.")
    if steer:
        print(f"the user's change to apply when building it: {steer}")
    if missing := [a for a in AXES if a not in state["brief"]]:
        print(f"axes still to record: {', '.join(missing)} (the picked card did not state them)")


def approve_from_page(state: dict) -> None:
    data = read_decision("comp")
    if data["choice"] == "delegate":
        raise SystemExit("approving a comp needs the user's click; a comp is not delegated\n"
                         "HINT: ask the user to pick a comp on the decision page; do not delegate")
    comp = next((x for x in state["comps"] if x["id"] == data["choice"]), None)
    if not comp:
        raise SystemExit(f"the answer names '{data['choice']}', which is not a registered comp\n"
                         "HINT: register the comp first or rerun decide.mjs with the registered comp ids")
    steer = (data.get("steer") or "").strip()
    quote = f'approved comp "{comp["id"]}" on the decision page' + (f' and asked: "{steer}"' if steer else "")
    state["approval"] = {"comp": comp["id"], "sha256": comp["sha256"], "by": "user", "quote": quote}
    save(state)
    print(f"comp '{comp['id']}' approved by the user" + (f"; apply their change: {steer}" if steer else ""))


def next_step(state: dict) -> int:
    """The first unmet requirement, in the order the work happens. Cheaper than reading the state."""
    for gate in ("comps", "build", "ship"):
        problems = [p for fn in GATES[gate] for p in fn(state)]
        if problems:
            print(f"NEXT (gate '{gate}' is blocked):")
            for p in problems[:3]:
                print(f"  - {p}")
            if len(problems) > 3:
                print(f"  (+{len(problems) - 3} more after these)")
            return 1
    print("NEXT: every gate is open. Report what was verified and what was not.")
    return 0


# ---------------------------------------------------------------- jury

def jury_pack(state: dict, round_name: str, build: str | None, refs: list[str], reopen: str | None = None) -> None:
    if round_name == "comps":
        if problems := comps_problems(state):
            raise SystemExit("\n".join(problems) + "\nHINT: fix the comp problems above; `gate.py next` shows the next step")
        entries = [(c["id"], c["file"]) for c in state["comps"]]
    else:
        if not build or len(refs) < MIN_REFERENCES:
            raise SystemExit(f"{round_name} round needs --build and at least {MIN_REFERENCES} --ref captures of awarded sites\n"
                             f"HINT: pass --build <capture> and at least {MIN_REFERENCES} --ref <capture> files")
        done = sum(1 for r in state["jury"] if r["round"] == round_name and r.get("ranking"))
        if done >= MAX_ROUNDS and not (reopen or "").strip():
            raise SystemExit(f"{done} {round_name} rounds already\n"
                             "HINT: tell the user; only with their words rerun with --reopen \"…\"")
        need_file(build)
        if younger := stale(build):
            raise SystemExit(f"the capture is older than {younger}\nHINT: capture the build again, then rerun jury-pack")
        if state.get("schema", 1) >= 4:  # references are live sites, and not the ones the build learned from
            studied = {s["host"] for s in state.get("studies", [])}
            for r in refs:
                if (host := provenance(need_file(r))["host"]) in studied:
                    raise SystemExit(f"{host} was studied for this build\nHINT: pass --ref captures of awarded sites this build did not study")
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
    print("give the reviewer a copy of this folder and only the reviewer prompt from references/blind-jury.md")


def jury_record(state: dict, round_name: str, verdict: str, reviewer: str) -> None:
    pending = [r for r in state["jury"] if r["round"] == round_name]
    if not pending:
        raise SystemExit("run jury-pack first\nHINT: run `gate.py jury-pack --round " + round_name + "` first")
    record = pending[-1]
    data = json.loads(Path(need_file(verdict)).read_text())
    ranking = data.get("ranking", [])
    if sorted(ranking) != sorted(record["key"]):
        raise SystemExit(f"ranking must order exactly these letters, best first: {', '.join(sorted(record['key']))}\n"
                         "HINT: write --verdict JSON with a `ranking` list containing all letters, best first")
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
    parser = Parser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="command", required=True)
    i = sub.add_parser("init")
    i.add_argument("--mode", choices=["guided", "oneshot"], default="guided")
    i.add_argument("--user-asked", default="", help="the user's own words asking for oneshot; required with --mode oneshot (guided is the default)")
    i.add_argument("--boldness", choices=BOLDNESS, help="normally set with `brief --field boldness`, which records who chose it")
    i.add_argument("--brief-led", default="", metavar="USER_WORDS",
                   help="light path: the user's own words (>=%d) already pin the mechanic and the look, so that brief is the direction" % MIN_BRIEF_WORDS)
    i.add_argument("--static", action="store_true", help="a page that is not meant to be scrolled through: no journey round")
    b = sub.add_parser("brief")
    b.add_argument("--field", required=True, choices=BRIEF + ["surface", "designmd", "reference"] + AXES)
    b.add_argument("--value", required=True)
    b.add_argument("--from", dest="source", required=True, choices=SOURCES)
    b.add_argument("--quote", default="", help="required with --from delegated: the user's words")
    s = sub.add_parser("study")
    s.add_argument("--strip", help="filmstrip made by shoot.mjs --sheet from the live site")
    s.add_argument("--mechanism", default="", help="what the site does as you use it")
    s.add_argument("--skip", help="why there is no study (no internet, ...)")
    s.add_argument("--quote", default="", help="with --skip: the user's words accepting it")
    d = sub.add_parser("direction")
    d.add_argument("--option", action="append", default=[], help="one per direction offered, as shown to the user")
    d.add_argument("--from-page", action="store_true", help="take the user's pick (and its axes) from the decision page answer")
    d.add_argument("--pick")
    d.add_argument("--quote", help="the user's words, verbatim")
    rc = sub.add_parser("recipe", help="step 4: register the page's recipe (validates it and prints the producibility table)")
    rc.add_argument("--file", help="the filled recipe, normally .awwwards/recipe.json (see scripts/recipes.py new)")
    rc.add_argument("--skip", help="why there is no recipe; only the user can waive it")
    rc.add_argument("--quote", default="", help="with --skip: the user's words accepting it")
    bl = sub.add_parser("blender", help="the user accepts code-built organic models although Blender is installed")
    bl.add_argument("--skip", required=True, help="why code primitives are acceptable for the organic subject")
    bl.add_argument("--quote", default="", help="the user's words accepting it")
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
    p.add_argument("--round", required=True, choices=ROUNDS)
    p.add_argument("--build")
    p.add_argument("--ref", action="append", default=[])
    p.add_argument("--reopen", help="the user's words asking for another round after the limit")
    e = sub.add_parser("evidence")
    e.add_argument("--name", required=True, choices=list(EVIDENCE))
    e.add_argument("--file", required=True)
    r = sub.add_parser("jury-record")
    r.add_argument("--round", required=True, choices=ROUNDS)
    r.add_argument("--verdict", required=True)
    r.add_argument("--reviewer", required=True, choices=["subagent", "human", "self"])
    v = sub.add_parser("approve")
    v.add_argument("--from-page", action="store_true", help="take the user's click from the decision page answer")
    v.add_argument("--comp")
    v.add_argument("--by", choices=["user"])
    v.add_argument("--quote", help="the user's words, verbatim")
    sub.add_parser("check").add_argument("gate", choices=GATES)
    sub.add_parser("status")
    sub.add_parser("next")
    sub.add_parser("doctor")
    lk = sub.add_parser("leaks")
    lk.add_argument("--json", action="store_true", help="print machine-readable findings")
    dl = sub.add_parser("deal")
    dl.add_argument("--reroll", action="store_true", help="the user rejected this hand: deal another (same seed, cards already dealt are excluded)")
    dl.add_argument("--steer", default="", help="the user's words about what the next hand should change")
    args = parser.parse_args()

    if args.command not in READ_ONLY_COMMANDS | {"init"} and HOME.is_dir():       # one line per call, so a slow run can be timed phase by phase
        try:
            with (HOME / "commands.log").open("a", encoding="utf-8") as log:
                log.write(f"{datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')} gate.py {args.command}\n")
        except OSError:
            pass

    if args.command == "doctor":
        return doctor()
    if args.command == "leaks":
        return leaks(args.json)

    if args.command == "init":
        user_asked = (args.user_asked or "").strip()
        if args.mode == "oneshot" and not user_asked:
            print("gate.py init: --mode oneshot requires --user-asked \"<the user's own words>\"\n"
                  "HINT: guided is the default; use --mode guided unless the user explicitly asked for a one-shot/no-questions run, "
                  "then pass their words again: `gate.py init --mode oneshot --user-asked \"hazlo directo sin preguntar\"`",
                  file=sys.stderr)
            return 2
        led = (args.brief_led or "").strip()
        if led and args.mode == "oneshot":
            print("gate.py init: --brief-led is the guided light path; it cannot be combined with --mode oneshot", file=sys.stderr)
            return 2
        if led and len(led.split()) < MIN_BRIEF_WORDS:
            print(f"gate.py init: --brief-led needs the user's own words, at least {MIN_BRIEF_WORDS}\n"
                  "HINT: a short brief leaves the mechanic or the look open; run `gate.py init` (guided) and let the studies, deal and decision page decide it",
                  file=sys.stderr)
            return 2
        if STATE.exists():
            raise SystemExit(".awwwards/state.json already exists\nHINT: use the existing state, or remove .awwwards/state.json to start over")
        found = next((c for c in DESIGNMD_PATHS if Path(c).is_file()), None)
        state = {"schema": SCHEMA, "brief": {}, "designmd": {"found": found}, "deal_on": LIBRARY_INDEX.is_file(), "deal": None, "studies": [], "study_skip": None, "direction": None, "mode": args.mode,
                 "boldness": args.boldness, "static": args.static, "assets": [], "comps": [], "jury": [], "evidence": {}, "approval": None,
                 "recipe": None, "recipe_required": True}
        if args.mode == "oneshot":
            state["oneshot_quote"] = user_asked
        if led:
            state["brief_led"] = {"quote": led}
        save(state)
        (HOME / ".gitignore").write_text("# other people's sites are for comparison only\njury/\nrefs/\nstudy/\ncommands.log\n**/*ref-*\n")
        print(f"initialised ({args.mode}{', brief-led' if led else ''}).")
        if led:
            print("brief-led: the user's words are the direction. Ask only what the files and those words cannot answer, derive the four axes from "
                  "their words (`brief --field style|realism|layout|motion --from user --quote \"…\"`), skip studies, deal and decision page, "
                  "register one comp of the hero and ask the user to approve it")
        if found:
            print(f"{found} already exists: before anything else ask the user whether to reuse it or replace it with a new one")
        print("Next: `gate.py next`")
        return 0

    state = load()
    if args.command == "brief":
        value = args.value.strip()
        if not value or (value.startswith("[") and value.endswith("]")):
            raise SystemExit(f"'{value}' is a placeholder, not an answer\nHINT: ask the user for the {args.field}, then rerun with --value \"…\"")
        if args.source == "delegated" and not args.quote.strip():
            raise SystemExit("--from delegated needs --quote\nHINT: add --quote \"<the user's words>\"")
        if args.field == "boldness":
            if value not in BOLDNESS:
                raise SystemExit(f"boldness is one of: {', '.join(BOLDNESS)}\nHINT: pass --value with one of: {', '.join(BOLDNESS)}")
            state["boldness"] = value
        if args.field == "reference":
            link = urlparse(value)
            if link.scheme not in ("http", "https") or "." not in (link.hostname or "") or link.hostname.endswith(".local") or link.hostname.startswith(("127.", "192.168.", "10.")):
                raise SystemExit("reference is a live public URL (https://…)\nHINT: pass a public https:// URL, e.g. --value https://example.com")
            if args.source not in ("user", "repo"):
                raise SystemExit("the reference comes from the user's words or the repo, not from you\nHINT: use --from user or --from repo")
        if args.field == "surface" and value not in SURFACES:
            raise SystemExit(f"surface is one of: {', '.join(SURFACES)}\nHINT: pass --value with one of: {', '.join(SURFACES)}")
        if args.field == "designmd":
            if value not in DESIGNMD_CHOICES:
                raise SystemExit(f"designmd is one of: {', '.join(DESIGNMD_CHOICES)}\nHINT: pass --value reuse or --value replace")
            if not state.get("designmd", {}).get("found"):
                raise SystemExit("there is no design.md here: nothing to reuse or replace\nHINT: skip --field designmd when there is no design.md")
        if args.source == "direction":
            if args.field not in AXES:
                raise SystemExit("--from direction only fits the art direction axes (style, realism, layout, motion)\nHINT: use --from direction with --field style|realism|layout|motion")
            if not state.get("direction"):
                raise SystemExit("--from direction needs a direction the user has picked\nHINT: have the user pick a direction, then run `gate.py direction --from-page`")
        state.setdefault("brief", {})[args.field] = {"value": value, "from": args.source, "quote": args.quote}
        save(state)
    elif args.command == "direction" and args.from_page:
        pick_from_page(state)
    elif args.command == "direction":
        if not args.pick or not args.quote:
            raise SystemExit("--pick and --quote are required (or --from-page)\nHINT: pass --pick <option> --quote \"<user's words>\", or use --from-page")
        if problems := deal_problems(state):
            raise SystemExit("BLOCKED: direction\n  - " + "\n  - ".join(problems) + "\nHINT: run `gate.py deal`, then offer directions each naming its dealt card")
        if state.get("deal") and state["deal"]["assigned"] not in " ".join(args.option):
            raise SystemExit(f"name the assigned card {state['deal']['assigned']} in one of the options\nHINT: include {state['deal']['assigned']} in one of the --option strings")
        if len(args.option) < min_directions(state):
            raise SystemExit(f"offer at least {min_directions(state)} directions (--option each)\nHINT: add more --option entries")
        if not args.quote.strip():
            raise SystemExit("--quote must carry the user's words\nHINT: pass the user's actual words in --quote")
        if problems := study_problems(state):
            print("BLOCKED: direction\n  - " + "\n  - ".join(problems))
            print("HINT: fix the study problems above, then rerun this command")
            return 1
        if studies_required(state):
            hosts = [s["host"] for s in state["studies"]]
            blind = [o for o in args.option if not any(h in o.lower() for h in hosts)]
            if blind:
                raise SystemExit(f"every direction names the studied site its idea comes from ({', '.join(hosts)}); missing in: {blind[0]}\nHINT: name one of these studied hosts in every --option: {', '.join(hosts)}")
        state["direction"] = {"offered": args.option, "pick": args.pick, "quote": args.quote}
        save(state)
    elif args.command == "study":
        if args.skip:
            if not args.quote.strip():
                raise SystemExit("--skip needs --quote: only the user can waive the study\nHINT: pass --quote \"<the user's words>\" or record a study instead")
            state["study_skip"] = {"reason": args.skip, "quote": args.quote}
        else:
            record_study(state, args.strip or "", args.mechanism.strip())
        save(state)
    elif args.command == "recipe":
        return recipe_command(state, args)
    elif args.command == "blender":
        return blender_command(state, args)
    elif args.command == "asset":
        if args.kind in FILE_KINDS:
            need_file(args.file or "")
        state["assets"] = [x for x in state["assets"] if x["name"] != args.name]
        state["assets"].append({k: getattr(args, k) for k in ("name", "kind", "file", "license", "source")})
        save(state)
    elif args.command == "comp":
        if problems := brief_problems(state) + study_problems(state) + deal_problems(state) + direction_problems(state) + axes_problems(state) + recipe_problems(state) + assets_problems(state):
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
            raise SystemExit(f"the capture is older than {younger}\nHINT: capture the evidence again, then rerun `gate.py evidence --name {args.name} --file {args.file}`")
        state.setdefault("evidence", {})[args.name] = {"file": args.file, "sha256": digest(args.file), "code_sha": code_hash()}
        save(state)
    elif args.command == "jury-record":
        jury_record(state, args.round, args.verdict, args.reviewer)
    elif args.command == "approve" and args.from_page:
        approve_from_page(state)
    elif args.command == "approve":
        if not args.comp or not args.by or not args.quote:
            raise SystemExit("--comp, --by and --quote are required (or --from-page)\nHINT: pass --comp <id> --by user --quote \"<user's words>\", or use --from-page")
        comp = next((x for x in state["comps"] if x["id"] == args.comp), None)
        if not comp:
            raise SystemExit(f"unknown comp '{args.comp}'\nHINT: use one of the registered comp ids from `gate.py status`")
        if not args.quote.strip():
            raise SystemExit("--quote must carry the user's words\nHINT: pass the user's actual words in --quote")
        state["approval"] = {"comp": comp["id"], "sha256": comp["sha256"], "by": args.by, "quote": args.quote}
        save(state)
        print(f"comp '{comp['id']}' approved")
    elif args.command == "check":
        return check(state, args.gate)
    elif args.command == "deal":
        if problems := brief_problems(state):
            print("BLOCKED: the deal needs the brief first\n  - " + "\n  - ".join(problems))
            return 1
        if reference(state) or inherits(state) or brief_led(state):
            raise SystemExit("no deal: the direction is already pinned (a reference URL, a reused design.md or a brief-led run)\nHINT: skip `gate.py deal`; continue with the pinned direction")
        deal(state, args.reroll, args.steer.strip())
    elif args.command == "next":
        return next_step(state)
    elif args.command == "status":
        axes = ", ".join(f"{a}={state.get('brief', {}).get(a, {}).get('value', '?')[:28]}" for a in AXES) if state.get("schema", 1) >= 5 else ""
        print(f"mode: {state['mode']}{' (brief-led)' if brief_led(state) else ''} · surface: {surface(state) or '?'} · boldness: {state.get('boldness', '?')} · "
              f"design.md: {field(state, 'designmd') or ('none' if not state.get('designmd', {}).get('found') else '?')} · "
              f"assets: {len(state['assets'])} · comps: {len(state['comps'])} · recipe: {(state.get('recipe') or {}).get('id') or ('waived' if state.get('recipe_skip') else 'none')}")
        if axes:
            print(f"axes: {axes}")
        if state.get("deal"):
            d = state["deal"]
            print(f"deal: seed {d['seed']} round {d['round']} · assigned {d['assigned']} · challengers {', '.join(d['challengers'])}")
        return max(check(state, gate) for gate in GATES)
    return 0


if __name__ == "__main__":
    sys.exit(main())
