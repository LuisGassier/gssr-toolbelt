#!/usr/bin/env python3
"""
recipes.py - the recipe library and the producibility table (stdlib only, Python 3.9+).

A recipe is the structured plan of one page: genes (family, carrier, driver), acts, the state that moves
everything, the media it needs, the numbers, the acceptance. The library holds worked examples; every
landing or experience project writes its own from the nearest one (step 4 of the workflow) and registers it
with `gate.py recipe`.

Usage:
    python3 recipes.py list                          # library recipes: id, tier, family/carrier/driver, premise
    python3 recipes.py show ember-bun                # print one library recipe (JSON)
    python3 recipes.py new --id my-site --from ember-bun [--out .awwwards/recipe.json]
                                                     # copy a recipe, blank the brand-specific fields to "TODO"
    python3 recipes.py new --id my-site              # start from the template (a static page)
    python3 recipes.py check .awwwards/recipe.json   # validate; --strict also rejects "TODO"
    python3 recipes.py table .awwwards/recipe.json   # producibility rows + the media brief to hand to the user
    python3 recipes.py <cmd> --json                  # machine-readable output

Used by `gate.py recipe` (register + gate) and `gate.py deal` (names the recipe of a dealt card).
Keys starting with "_" are ignored by the checker. Exit codes: 0 ok, 1 invalid, 2 usage / IO error.
"""
from __future__ import annotations

import argparse
import copy
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

LIB = Path(__file__).resolve().parent.parent / "references" / "library" / "recipes"
SCHEMA_FILE = LIB / "schema.json"
TEMPLATE = "_template"

# Organic subjects (food, characters, nature) are where code-built primitives read as toys. When Blender is installed the producible
# route is a modelled GLB, so a code-built organic hero is a downgrade the user did not choose, not a free option.
ORGANIC_WORDS = ("food|comida|burger|hamburguesa|hamburger|bun|patty|meat|carne|lettuce|lechuga|tomato|tomate|cheese|queso|fries|papas|"
                 "fruit|fruta|bread|pizza|sandwich|egg|huevo|pasta|cake|pastel|chocolate|character|personaje|person|persona|human|humano|"
                 "face|cara|rostro|hand|mano|hair|pelo|creature|criatura|animal|mascot|mascota|dog|perro|cat|gato|bird|plant|planta|"
                 "flower|flor|tree|arbol|leaf|hoja|body|cuerpo")
ORGANIC_RE = re.compile(r"\b(?:" + ORGANIC_WORDS + r")(?:s|es)?\b", re.IGNORECASE)


def is_organic(text: str) -> bool:
    return bool(ORGANIC_RE.search(text or ""))


def _runs(binary: str) -> bool:
    """A `blender` on PATH can be a dead launcher (Homebrew leaves one when the app is deleted): only one that prints its version counts."""
    try:
        done = subprocess.run([binary, "--version"], capture_output=True, text=True, timeout=30)
    except (OSError, subprocess.SubprocessError):
        return False
    return done.returncode == 0 and done.stdout.strip().startswith("Blender")


def blender_path():
    """Path of a Blender that runs on this machine, or None. AWWWARDS_BLENDER=none pretends it is absent (tests, other people's machines).
    Same search as awwwards-3d/scripts/blender_probe.py, which can also fetch a portable copy into ./.tools/."""
    env = os.environ.get("AWWWARDS_BLENDER", "").strip()
    if env.lower() in ("none", "off", "0"):
        return None
    mac = "Blender.app/Contents/MacOS/Blender"
    found = [env, os.environ.get("BLENDER_BIN", "").strip(), shutil.which("blender") or "",
             "/Applications/" + mac, "/usr/bin/blender", "/snap/bin/blender",
             str(Path(".tools") / mac), str(Path.home() / ".awwwards" / "blender" / mac)]
    found += [str(p) for p in sorted(Path(".tools").glob("blender-*/blender"))]
    for candidate in dict.fromkeys(c for c in found if c):
        if Path(candidate).is_file() and _runs(candidate):
            return candidate
    return None


# how a recipe medium becomes a producibility row: what carries it, what the user must have, the way down the ladder
MEDIA = {
    "clip": ("a clip (image-to-video or footage)", "a video generator, or footage the user owns",
             "baked 3D frames (`awwwards-webgl/scripts/render_film_frames.js`), then a looping poster", "render"),
    "clip-on-entry": ("a short clip played on entry", "a video generator, or footage the user owns",
                      "an animated still sequence, then a static plate", "render"),
    "still": ("a still image", "an image generator or photographs the user owns", "a type/shape composition made in code", "photo"),
    "cutout": ("transparent cut-outs", "an image generator plus background removal",
               "illustration built in CSS/SVG, or a model built in code", "render"),
    "sprite-sheet": ("one transparent sheet cropped by CSS", "an image generator plus background removal",
                     "illustration built in CSS/SVG", "render"),
    "model": ("a GLB model", "an image-to-3D service, or a CC0 model", "a model built in code (`awwwards-3d`), then a pinned still", "model"),
}


def die(msg: str, hint: str = "", code: int = 2) -> "None":
    sys.stderr.write(f"Error: {msg}\n")
    if hint:
        sys.stderr.write(f"HINT: {hint}\n")
    sys.exit(code)


def load_schema(path: Path = SCHEMA_FILE) -> dict:
    try:
        return json.loads(Path(path).read_text())
    except (OSError, ValueError) as e:
        die(f"cannot read the recipe schema {path}: {e}")


def _todo(obj, path="") -> list:
    """Every string equal to / starting with TODO, as a path."""
    out = []
    if isinstance(obj, str) and obj.strip().upper().startswith("TODO"):
        out.append(path or "(root)")
    elif isinstance(obj, dict):
        for k, v in obj.items():
            if not str(k).startswith("_"):
                out += _todo(v, f"{path}.{k}" if path else str(k))
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            out += _todo(v, f"{path}[{i}]")
    return out


def check(data: dict, schema: dict, stem: str = "", strict: bool = False) -> list:
    """Problems of one recipe. `stem` (library files) must equal the id; `strict` rejects unfilled TODO fields."""
    errs = []
    en = schema["enums"]

    def one(path, val, enum):
        if val not in en[enum]:
            errs.append(f"{path}: {val!r} is not one of {en[enum]}")

    if not isinstance(data, dict):
        return ["the recipe must be a JSON object"]
    for k in schema["required_top"]:
        if k not in data:
            errs.append(f"missing top-level key {k!r}")
    if stem and data.get("id") != stem:
        errs.append(f"id {data.get('id')!r} does not match the file name {stem!r}")
    if "tier" in data:
        one("tier", data["tier"], "tier")
    g = data.get("genes")
    if isinstance(g, dict):
        sc = g.get("stage_colour") or {}
        if "mode" in sc:
            one("genes.stage_colour.mode", sc["mode"], "stage_mode")
        else:
            errs.append("genes.stage_colour.mode missing")
        if "origin" in sc:
            one("genes.stage_colour.origin", sc["origin"], "stage_origin")
        if "finale" in g:
            one("genes.finale", g["finale"], "finale")
        else:
            errs.append("genes.finale missing")
    elif "genes" in data:
        errs.append("genes must be an object")
    acts = data.get("acts")
    if not isinstance(acts, list) or not acts:
        errs.append("acts must be a non-empty list")
        acts = []
    for i, a in enumerate(acts):
        p = f"acts[{i}]({a.get('id', '?')})"
        for k in schema["required_act"]:
            if k not in a:
                errs.append(f"{p}: missing {k!r}")
        if "family" in a:
            one(p + ".family", a["family"], "family")
        if "carrier" in a:
            one(p + ".carrier", a["carrier"], "carrier")
        drv = a.get("driver", [])
        if not isinstance(drv, list) or not drv:
            errs.append(f"{p}.driver must be a non-empty list")
        else:
            for d in drv:
                one(p + ".driver", d, "driver")
        for opt in ("render", "placement"):
            if opt in a:
                one(f"{p}.{opt}", a[opt], opt)
        st = a.get("state")
        if isinstance(st, dict):
            if "primary" not in st or "secondary" not in st:
                errs.append(f"{p}.state needs both 'primary' and 'secondary'")
            elif st["primary"] is None and not st["secondary"] and a.get("family") != "static":
                errs.append(f"{p}.state: a non-static act with no primary and no secondary state")
            if not isinstance(st.get("secondary", []), list):
                errs.append(f"{p}.state.secondary must be a list")
        elif "state" in a:
            errs.append(f"{p}.state must be an object")
        fam = a.get("family")
        if fam == "timeline":
            tm = a.get("time_map")
            if not isinstance(tm, dict):
                errs.append(f"{p}: a timeline act needs time_map")
            else:
                one(p + ".time_map.kind", tm.get("kind"), "time_map_kind")
                if tm.get("kind") in ("segments", "keyframes", "anchors", "lut") and tm["kind"] not in tm:
                    errs.append(f"{p}.time_map: kind {tm['kind']!r} but no {tm['kind']!r} block")
                if tm.get("kind") == "anchors":
                    one(p + ".time_map.anchors.source", (tm.get("anchors") or {}).get("source"), "anchor_source")
        if fam == "set":
            it = a.get("items")
            if not isinstance(it, dict) or "count" not in it:
                errs.append(f"{p}: a set act needs items with a count")
        if fam == "field":
            fd = a.get("field")
            if not isinstance(fd, dict):
                errs.append(f"{p}: a field act needs a field block (source, decay, effect)")
            else:
                one(p + ".field.source", fd.get("source"), "field_source")
                if not isinstance(fd.get("effect"), str) or not fd.get("effect").strip():
                    errs.append(f"{p}.field.effect must be a non-empty string")
        if "controls" in a and not isinstance(a["controls"], list):
            errs.append(f"{p}.controls must be a list")
        if "fallbacks" in a and not isinstance(a["fallbacks"], list):
            errs.append(f"{p}.fallbacks must be a list")
    media = data.get("media")
    if not isinstance(media, list):
        errs.append("media must be a list")
    else:
        for m in media:
            if "id" not in m:
                errs.append("a media entry has no id")
            one(f"media[{m.get('id', '?')}].kind", m.get("kind"), "media_kind")
    if "acceptance" in data:
        one("acceptance", data["acceptance"], "acceptance")
    if "qa_hook" in data and not isinstance(data["qa_hook"], str):
        errs.append("qa_hook must be a string (empty if none)")
    nu = data.get("numbers")
    if isinstance(nu, dict):
        for k in schema["numbers_keys"]:
            if not isinstance(nu.get(k), list):
                errs.append(f"numbers.{k} must be a list")
    elif "numbers" in data:
        errs.append("numbers must be an object")
    if not isinstance(data.get("signature", []), list):
        errs.append("signature must be a list")
    if strict:
        for path in _todo(data):
            errs.append(f"{path}: still says TODO; fill it for this project")
    return errs


def library() -> list:
    """[(id, path, data)] for every library recipe, template excluded."""
    out = []
    for f in sorted(LIB.glob("*.recipe.json")):
        stem = f.name[: -len(".recipe.json")]
        if stem.startswith("_"):
            continue
        try:
            out.append((stem, f, json.loads(f.read_text())))
        except (OSError, ValueError):
            continue
    return out


def by_card(card_file: str) -> list:
    """Library recipes whose source.card is this library card file (e.g. 'site-motionsites-ember-bun.md')."""
    return [rid for rid, _, d in library() if (d.get("source") or {}).get("card") == card_file]


def summary(rid: str, d: dict) -> dict:
    acts = d.get("acts", [])
    return {"id": rid, "tier": d.get("tier"), "acts": len(acts),
            "genes": [f"{a.get('family')}/{a.get('carrier')}/{'+'.join(a.get('driver', []))}" for a in acts],
            "premise": d.get("premise", "")}


def blank_for_project(d: dict, new_id: str, from_id: str) -> dict:
    """A copy of a recipe with the brand-specific fields set to TODO, so a mechanism is reused and a page is not cloned."""
    r = copy.deepcopy(d)
    r["id"] = new_id
    r["source"] = {"prompt": "", "card": "", "from_recipe": from_id}
    r["premise"] = "TODO one sentence, no style words: what the visitor does and what the interface does back"
    r.setdefault("genes", {})["subject"] = "TODO"
    sc = r["genes"].setdefault("stage_colour", {"mode": "flat-dark", "value": "", "origin": "chosen"})
    sc["value"] = "TODO"
    sc["origin"] = "chosen"
    r["tokens"] = {"stage": "TODO this project's stage colour", "ink": "TODO", "accent": "TODO",
                   "easing": "TODO an easing family different from the source's"}
    r["type"] = [{"role": "TODO", "family": "TODO"}]
    r["chrome"] = ["TODO"]
    for m in r.get("media", []):
        m["brief_inferred"] = "TODO the media brief for this subject (what to generate or shoot)"
    nu = r.setdefault("numbers", {"measurable": [], "chosen_on_feature": [], "design": []})
    nu["measurable"] = ["TODO what you will measure on this project's media with probe_media.py (the source's measurements are not yours)"]
    nu["chosen_on_feature"] = ["TODO anchors you place on features of this project's media"]
    for k in [k for k in r if k.startswith("_")]:
        del r[k]
    r["_derived_from"] = from_id
    r["_adapt"] = ["acts[].time_map and acts[].ui_beats still describe the source's subject: rewrite them for this project's beats",
                   "intro, ambient and signature[].params are the source's numbers: keep only what you reuse, and re-measure it",
                   "the mechanism (family, carrier, driver, state) is what you are reusing: change it only on purpose"]
    r["qa_hook"] = r.get("qa_hook", "")
    return r


def rows(d: dict) -> list:
    """One producibility row per medium."""
    out = []
    for m in d.get("media", []):
        kind = m.get("kind")
        carried, needs, ladder, gate_kind = MEDIA.get(kind, ("?", "?", "?", "render"))
        code_built = kind == "model" and str(m.get("format", "")).lower().startswith("code-built")
        blender = ""
        if code_built:
            carried, needs, ladder, gate_kind = "a model built in code (geometry)", "nothing: made here", "-", "geometry"
            if is_organic(f"{m.get('id', '')} {m.get('brief_inferred', '')}"):
                path = blender_path()
                blender = (f"Blender is installed ({path}): model it as a GLB (`awwwards-3d`, route blender); code primitives read as a toy for an organic subject"
                           if path else
                           "no Blender runs here: say so, then offer a portable one (`awwwards-3d/scripts/blender_probe.py --install`, about 350 MB into .tools/), a real or CC0 asset, or a change of concept, before shipping code primitives")
        out.append({"id": m.get("id", "?"), "kind": kind, "carried_by": carried, "user_needs": needs, "if_not": ladder,
                    "achievable": ("NO: use Blender" if blender.startswith("Blender is installed") else "yes, made here") if code_built else "ASK THE USER",
                    "blender": blender,
                    "brief": m.get("brief_inferred", ""), "measure_after": m.get("measure", []), "gate_kind": gate_kind,
                    "count": m.get("count", 1)})
    return out


def table_text(d: dict) -> str:
    rs = rows(d)
    if not rs:
        return "This recipe lists no media: nothing to obtain (fonts and code-built shapes need no declaration).\n"
    lines = ["| Medium | Carried by | The user needs | Achievable here? | If not |", "| --- | --- | --- | --- | --- |"]
    for r in rs:
        lines.append(f"| {r['id']} ({r['kind']}) | {r['carried_by']} | {r['user_needs']} | {r['achievable']} | {r['if_not']} |")
    lines.append("")
    for r in rs:
        lines.append(f"- **{r['id']}** brief: {r['brief'] or '(none written)'}")
        if r["blender"]:
            lines.append(f"  BLENDER: {r['blender']}")
        if r["measure_after"]:
            lines.append(f"  measure once it exists (`probe_media.py`): {', '.join(map(str, r['measure_after']))}")
        blender_route = r["blender"].startswith("Blender is installed")
        kind = "model" if blender_route else r["gate_kind"]
        lines.append(f"  declare: `gate.py asset --name {r['id']} --kind {kind}"
                     + ("" if kind in ("geometry", "type", "shader") else " --file <path> --license <terms> --source " + ("Blender" if blender_route else "<tool or author>")) + "`")
    lines.append("")
    lines.append("Ask the user which of these they can produce **before** the comps. A medium they cannot make takes the "
                 "'If not' rung or drops the direction; never build against media nobody has.")
    return "\n".join(lines) + "\n"


def cmd_list(args) -> int:
    items = [summary(rid, d) for rid, _, d in library()]
    if args.json:
        print(json.dumps(items, indent=2, ensure_ascii=False))
        return 0
    for s in items:
        print(f"{s['id']:<14} {s['tier']:<11} {', '.join(s['genes'])}\n    {s['premise'][:150]}")
    return 0


def _find(rid: str):
    for i, p, d in library():
        if i == rid:
            return p, d
    die(f"no library recipe {rid!r}", "run `recipes.py list` for the ids")


def cmd_show(args) -> int:
    print(json.dumps(_find(args.id)[1], indent=2, ensure_ascii=False))
    return 0


def cmd_new(args) -> int:
    if args.from_id:
        base = _find(args.from_id)[1]
        r = blank_for_project(base, args.id, args.from_id)
    else:
        p = LIB / f"{TEMPLATE}.recipe.json"
        try:
            r = json.loads(p.read_text())
        except (OSError, ValueError) as e:
            die(f"cannot read the template {p}: {e}")
        r["id"] = args.id
    out = Path(args.out)
    if out.exists() and not args.force:
        die(f"{out} already exists", "pass --force to overwrite, or --out another path")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(r, indent=2, ensure_ascii=False) + "\n")
    print(f"wrote {out}: replace every TODO, keep the mechanism, change the skin; then `python3 recipes.py check {out} --strict`")
    return 0


def cmd_check(args) -> int:
    schema = load_schema()
    bad = 0
    for f in args.files:
        p = Path(f)
        try:
            data = json.loads(p.read_text())
        except (OSError, ValueError) as e:
            print(f"FAIL {p.name}\n       - cannot read: {e}")
            bad += 1
            continue
        stem = p.name[: -len(".recipe.json")] if (args.library and p.name.endswith(".recipe.json")) else ""
        errs = check(data, schema, stem, args.strict)
        bad += 1 if errs else 0
        print(f"{'FAIL' if errs else 'ok  '} {p.name}")
        for e in errs:
            print(f"       - {e}")
    return 1 if bad else 0


def cmd_table(args) -> int:
    try:
        data = json.loads(Path(args.file).read_text())
    except (OSError, ValueError) as e:
        die(f"cannot read {args.file}: {e}")
    if args.json:
        print(json.dumps(rows(data), indent=2, ensure_ascii=False))
    else:
        print(table_text(data), end="")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Recipe library: list, copy, validate, producibility table.")
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("list"); s.add_argument("--json", action="store_true")
    s = sub.add_parser("show"); s.add_argument("id")
    s = sub.add_parser("new")
    s.add_argument("--id", required=True)
    s.add_argument("--from", dest="from_id")
    s.add_argument("--out", default=".awwwards/recipe.json")
    s.add_argument("--force", action="store_true")
    s = sub.add_parser("check"); s.add_argument("files", nargs="+")
    s.add_argument("--strict", action="store_true", help="also reject fields that still say TODO")
    s.add_argument("--library", action="store_true", help="library files: the id must equal the file name")
    s = sub.add_parser("table"); s.add_argument("file"); s.add_argument("--json", action="store_true")
    args = ap.parse_args()
    return {"list": cmd_list, "show": cmd_show, "new": cmd_new, "check": cmd_check, "table": cmd_table}[args.cmd](args)


if __name__ == "__main__":
    sys.exit(main())
