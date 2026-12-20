#!/usr/bin/env python3
"""
corpus.py - keep the ms-prompt corpus, its manifest and its recipes in step. Additive: it never deletes,
moves or edits a prompt, a recipe or a library card. Python 3.9+, stdlib only.

Why: every new `ms-prompt-*.md` should be counted and triaged automatically, whether or not anybody has distilled
it into a recipe yet. The manifest has one row per prompt (all of them); the recipes are the distilled subset.

Usage:
    python3 scripts/corpus.py sync                    # scan every prompt, update the manifest, print the report
    python3 scripts/corpus.py report [--json]         # the same report, writes nothing
    python3 scripts/corpus.py draft <id>              # a draft recipe skeleton with the mechanical facts filled in
    python3 scripts/corpus.py set <id> --fit FITS|+PARAM|BREAKS --read full|key|skim [--note "..."]
    python3 scripts/corpus.py check                   # integrity: exit 1 on errors, warnings never fail

`<id>` is the prompt's name without `ms-prompt-` and `.md` (e.g. `emberbun`).
Raw prompts live in `docs/library-prompts/` (outside the distributable skill); recipes and cards ship in `skills/awwwards-taste/references/library/`.
Paths (override for tests): --prompts DIR  --recipes DIR  --manifest FILE  --fit-test FILE

Automatic: words, headings, libraries, media counts (never the URLs), driver words, flags (reduced motion, acceptance,
QA hook, poster/fallback, noscript) and a GUESS of tier / family / carrier / driver from those signals.
Human or model: the distilled recipe, the fit verdict and read depth (`set`), notes. A sync keeps those.
The guess is a heuristic; `report` prints how often it agrees with the recipes that exist, so you can see how far to trust it.
Exit codes: 0 ok, 1 integrity errors (check), 2 usage / IO error.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

ROOT = Path(__file__).resolve().parent.parent
LIB = ROOT / "skills/awwwards-taste/references/library"
PROMPTS_DIR = ROOT / "docs/library-prompts"
RECIPE_DIRS = [LIB / "recipes", ROOT / "docs/recipe-pilot"]
MANIFEST = ROOT / "docs/recipe-pilot/corpus.json"
FIT_TEST = ROOT / "docs/recipe-pilot/fit-test.md"
PREFIXES, SUFFIX = ("ms-prompt-", "ms-prompts-"), ".md"
CURATED = ("fit", "fit_schema", "read", "note")
CURRENT_SCHEMA = "v2"   # a verdict against an older schema no longer counts as "breaks the schema"

LIBS = {"lenis": r"lenis", "gsap": r"\bgsap\b",
        "three": r"three\.js|three@|three\.module|from ['\"]three|import \* as three|\bthree\.(?:webglrenderer|scene|perspectivecamera|mesh)",
        "webgl": r"webgl", "mp4box": r"mp4box|videodecoder", "react": r"\breact\b", "tailwind": r"tailwind", "motion": r"framer|motion/react"}
DRIVERS = {"scroll": r"scroll", "wheel": r"\bwheel\b", "drag": r"\bdrag|pointer ?capture|\bswipe", "pointer": r"mousemove|pointermove|pointer position",
           "hover": r"\bhover", "click": r"\bclick", "autoplay": r"autoplay", "keys": r"\bkeydown|arrow keys|\bwasd\b|keyboard"}
FLAGS = {"reduced_motion": r"reduced.?motion", "acceptance": r"acceptance", "qa_hook": r"\?rec=|\?still|__rectime",
         "poster_or_fallback": r"poster|fallback|until .{0,30}(decoded|loaded)", "noscript": r"noscript|no-js|without javascript",
         "loop": r"\bloop", "video_tag": r"<video", "current_time": r"currenttime"}
URL = re.compile(r"https?://[^\s)`\"'|>\]]+")
MEDIA_EXT = (("clip", r"\.(mp4|webm|mov)\b"), ("model", r"\.(glb|gltf)\b"), ("image", r"\.(png|webp|jpe?g|avif)\b"),
             ("font", r"woff2?\b|fonts\.(googleapis|gstatic)"))
FRAME = re.compile(r"min\(\s*(?:calc\()?\s*100vw\s*/\s*(\d{3,4})\s*\)?\s*,\s*(?:calc\()?\s*100(?:d|s|l)?vh\s*/\s*(\d{3,4})", re.I)


def die(msg: str, hint: str = "") -> None:
    sys.stderr.write(f"Error: {msg}\n")
    if hint:
        sys.stderr.write(f"HINT: {hint}\n")
    sys.exit(2)


def jdump(o) -> str:
    return json.dumps(o, indent=1, ensure_ascii=False) + "\n"


# ---------------------------------------------------------------- signals and guess

def signals(text: str) -> dict:
    low = text.lower()
    keys = {}
    for u in URL.findall(text):
        inner = unquote(parse_qs(urlparse(u).query).get("url", [u])[0]) if "images.higgs.ai" in u else u
        keys[inner] = next((k for k, rx in MEDIA_EXT if re.search(rx, inner, re.I)), "other")
    media = Counter(keys.values())
    fr = FRAME.search(text)
    return {
        "headings": len(re.findall(r"^#{1,3} ", text, re.M)),
        "libs": sorted(k for k, rx in LIBS.items() if re.search(rx, low)),
        "drivers": {k: len(re.findall(rx, low)) for k, rx in DRIVERS.items()},
        "flags": {k: bool(re.search(rx, low)) for k, rx in FLAGS.items()},
        "media": {k: media.get(k, 0) for k in ("clip", "image", "model")},
        "hosts": len({urlparse(u).netloc for u in keys}),
        "frame": [int(fr.group(1)), int(fr.group(2))] if fr else None,
    }


def guess(sig: dict, words: int) -> dict:
    d, libs, fl = sig["drivers"], set(sig["libs"]), sig["flags"]
    state_words = d["scroll"] + d["wheel"] + d["drag"] + d["pointer"] + d["autoplay"]
    if state_words <= 2:
        tier = "static"
    elif words >= 4000 or ("three" in libs and d["scroll"] >= 6) or ("webgl" in libs and "mp4box" in libs):
        tier = "composed"
    else:
        tier = "interactive"
    if "mp4box" in libs and "webgl" in libs and "three" not in libs:
        carrier = "shader-composite"
    elif "mp4box" in libs:
        carrier = "decoded-film"
    elif "three" in libs:
        carrier = "pinned-model"
    elif fl["video_tag"] and fl["current_time"] and tier != "static":
        carrier = "video-seek"
    elif fl["loop"] and fl["video_tag"] and tier == "static":
        carrier = "looping-video"
    else:
        carrier = "unknown"
    drivers = []
    if d["scroll"] >= 3:
        drivers.append("scroll")
    if d["wheel"] >= 3:
        drivers.append("wheel-step")
    if d["drag"] >= 3:
        drivers.append("drag-spring")
    if d["autoplay"] >= 3:
        drivers.append("autoplay")
    if d["keys"] >= 3 and d["wheel"] >= 1 and d["scroll"] < 3:
        drivers.append("walk")
    if d["hover"] >= 3 and not drivers:
        drivers.append("hover")
    drivers = drivers or ["none"]
    if tier == "static":
        family = "static"
    elif "scroll" in drivers and d["scroll"] >= 6:
        family = "timeline"
    elif {"wheel-step", "drag-spring", "autoplay"} & set(drivers):
        family = "set"
    else:
        family = "timeline" if "scroll" in drivers else "unknown"
    return {"tier": tier, "family": family, "carrier": carrier, "driver": drivers, "confidence": "heuristic"}


# ---------------------------------------------------------------- corpus, recipes, manifest

def prompt_files(pdir: Path) -> list:
    seen, out = set(), []
    for prefix in PREFIXES:
        for f in sorted(pdir.glob(prefix + "*" + SUFFIX)):
            if f.name not in seen:
                seen.add(f.name)
                out.append(f)
    return sorted(out, key=lambda p: p.name)


def prompts(pdir: Path) -> list:
    out = []
    for f in prompt_files(pdir):
        text = f.read_text(encoding="utf-8", errors="ignore")
        sig, words = signals(text), len(text.split())
        prefix = next(p for p in PREFIXES if f.name.startswith(p))
        out.append({"id": f.name[len(prefix):-len(SUFFIX)], "file": f.name, "sha256": hashlib.sha256(f.read_bytes()).hexdigest(),
                    "words": words, "signals": sig, "guess": guess(sig, words), "_text": text})
    return out


def load_recipes(dirs) -> list:
    seen, out = set(), []
    for d in dirs:
        for f in sorted(Path(d).glob("*.recipe.json")):
            if f.name.startswith("_") or f.name in seen:
                continue
            try:
                data = json.loads(f.read_text())
            except (OSError, ValueError):
                continue
            seen.add(f.name)
            out.append((f.name[: -len(".recipe.json")], f, data))
    return out


def load_manifest(path: Path) -> dict:
    if not path.is_file():
        return {"version": 1, "prompts": []}
    try:
        m = json.loads(path.read_text())
    except ValueError as e:
        die(f"cannot read the manifest {path}: {e}", "restore it from git or delete it to rebuild")
    m.setdefault("prompts", [])
    return m


def seed_from_fit_test(path: Path) -> dict:
    """{prompt id: {fit, fit_schema, read}} parsed from the markdown tables of fit-test.md (never overwrites a curated value)."""
    out, header = {}, None
    if not path.is_file():
        return out
    for line in path.read_text().splitlines():
        if not line.startswith("|"):
            header = None
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if cells and cells[0].lower() == "prompt":
            header = [c.lower() for c in cells]
            continue
        if header is None or set("".join(cells)) <= set("-: "):
            continue
        row = dict(zip(header, cells))
        pid = re.split(r"[\s(]", row.get("prompt", "").strip("` "))[0]
        col = next((h for h in header if h.startswith("v1.1") or h == "v2"), None)
        m = re.match(r"(\+PARAM|FITS|BREAKS)", row.get(col, "") if col else "")
        if pid and m:
            out[pid] = {"fit": m.group(1), "read": row.get("read", ""), "fit_schema": "v1.1" if col.startswith("v1.1") else "v2"}
    return out


def alias(pid: str) -> str:
    return {"Kumo": "matcha-latte"}.get(pid, pid)


def merge(manifest: dict, found: list, recipes: list, seeds: dict) -> tuple:
    old = {e["id"]: e for e in manifest["prompts"]}
    by_prompt = {}
    for rid, _, d in recipes:
        src = (d.get("source") or {}).get("prompt")
        if src:
            by_prompt.setdefault(src, []).append((rid, (d.get("source") or {}).get("card")))
    new_ids, changed_ids, rows = [], [], []
    for p in found:
        prev = old.get(p["id"], {})
        row = {"id": p["id"], "file": p["file"], "sha256": p["sha256"], "words": p["words"], "signals": p["signals"], "guess": p["guess"]}
        link = by_prompt.get(p["file"], [])
        row["status"] = "recipe" if link else "raw-only"
        if link:
            row["recipe"] = link[0][0]
            if link[0][1]:
                row["card"] = link[0][1]
        for k in CURATED:
            if prev.get(k):
                row[k] = prev[k]
            elif k in ("fit", "fit_schema", "read") and seeds.get(p["id"], {}).get(k):
                row[k] = seeds[p["id"]][k]
        if not prev:
            new_ids.append(p["id"])
        elif prev.get("sha256") != p["sha256"]:
            changed_ids.append(p["id"])
            row["stale_curation"] = any(prev.get(k) for k in CURATED)
            row["prev_sha256"] = prev.get("sha256")
        rows.append(row)
    here, missing_ids = {r["id"] for r in rows}, []
    for pid, e in old.items():
        if pid not in here:   # the file is gone: keep the row, say so, never delete knowledge
            rows.append(dict(e, missing=True))
            missing_ids.append(pid)
    rows.sort(key=lambda r: r["id"].lower())
    return {"version": 1, "prompts": rows}, new_ids, changed_ids, missing_ids


# ---------------------------------------------------------------- report

def pair(g: dict) -> tuple:
    return (g.get("carrier"), (g.get("driver") or ["none"])[0])


def recipe_pairs(recipes) -> set:
    return {(a.get("carrier"), (a.get("driver") or ["none"])[0]) for _, _, d in recipes for a in d.get("acts", [])}


def calibration(manifest: dict, recipes) -> dict:
    """How often the guess agrees with the distilled recipes that exist (the recipe is the truth)."""
    rows = {r["file"]: r for r in manifest["prompts"] if r.get("status") == "recipe"}
    tot = {"tier": 0, "family": 0, "carrier": 0, "driver": 0, "n": 0}
    for _, _, d in recipes:
        r = rows.get((d.get("source") or {}).get("prompt"))
        if not r or not d.get("acts"):
            continue
        g, a = r["guess"], d["acts"][0]
        tot["n"] += 1
        tot["tier"] += g["tier"] == d.get("tier")
        tot["family"] += g["family"] == a.get("family")
        tot["carrier"] += g["carrier"] == a.get("carrier")
        tot["driver"] += bool(set(g["driver"]) & set(a.get("driver", [])))
    return tot


def backlog(manifest: dict, recipes) -> list:
    have, out = recipe_pairs(recipes), []
    for r in manifest["prompts"]:
        if r.get("status") == "recipe" or r.get("missing"):
            continue
        g, why, score = r["guess"], [], 0
        if pair(g) not in have and g["carrier"] != "unknown":
            why.append("no recipe has this carrier x driver"); score += 3
        if r.get("fit") == "BREAKS" and r.get("fit_schema") == CURRENT_SCHEMA:
            why.append("breaks the current schema: most informative"); score += 3
        elif r.get("fit") == "BREAKS":
            why.append(f"broke an older schema ({r.get('fit_schema', '?')}): re-check against v2"); score += 1
        if g["tier"] == "composed":
            why.append("composed"); score += 2
        if g["tier"] == "static":
            why.append("static: polish, not mechanism"); score -= 2
        if g["carrier"] == "unknown":
            why.append("carrier not guessed: read it"); score += 1
        if r.get("stale_curation"):
            why.append("changed since it was read"); score += 2
        out.append((score, r, why))
    out.sort(key=lambda t: (-t[0], -t[1]["words"], t[1]["id"].lower()))
    return out


def report(manifest: dict, recipes, new_ids, changed_ids, missing_ids, as_json=False) -> str:
    live = [r for r in manifest["prompts"] if not r.get("missing")]
    with_recipe = [r for r in live if r.get("status") == "recipe"]
    bl, cal, have = backlog(manifest, recipes), calibration(manifest, recipes), recipe_pairs(recipes)
    gaps = sorted((p, n) for p, n in Counter(pair(r["guess"]) for r in live).items() if p not in have and p[0] != "unknown")
    if as_json:
        return json.dumps({"prompts": len(live), "with_recipe": len(with_recipe), "new": new_ids, "changed": changed_ids, "missing": missing_ids,
                           "tiers": Counter(r["guess"]["tier"] for r in live), "fit": Counter(r.get("fit", "untested") for r in live),
                           "backlog": [{"id": r["id"], "score": s, "why": w} for s, r, w in bl],
                           "gaps": [{"carrier": p[0], "driver": p[1], "prompts": n} for p, n in gaps], "calibration": cal}, indent=1, ensure_ascii=False)
    L = [f"corpus: {len(live)} prompts | {len(with_recipe)} with a recipe | {len(live) - len(with_recipe)} raw-only"]
    if new_ids or changed_ids or missing_ids:
        L.append(f"  new: {len(new_ids)} ({', '.join(new_ids[:6])}{'...' if len(new_ids) > 6 else ''}) | changed: {', '.join(changed_ids) or '-'} | file missing: {', '.join(missing_ids) or '-'}")
    L.append("  tier (guess): " + ", ".join(f"{k} {v}" for k, v in sorted(Counter(r["guess"]["tier"] for r in live).items())))
    L.append("  fit (read by a person or model): " + ", ".join(f"{k} {v}" for k, v in sorted(Counter(r.get("fit", "untested") for r in live).items())))
    L += ["", "backlog (no recipe yet), best first:"]
    for i, (s, r, why) in enumerate(bl[:12], 1):
        g = r["guess"]
        L.append(f"  {i:>2}. {r['id']:<22} {r['words']:>5}w  {g['tier']:<11} {g['family']}/{g['carrier']}/{'+'.join(g['driver'])}  [{s:+d}] {'; '.join(why)}")
    if len(bl) > 12:
        L.append(f"      (+{len(bl) - 12} more; `report --json` lists all)")
    L += ["", "carrier x driver present in the corpus (by guess) but in no recipe:",
          "  " + ("; ".join(f"{p[0]} x {p[1]} ({n})" for p, n in gaps) if gaps else "none")]
    if cal["n"]:
        L += ["", f"guess vs the {cal['n']} distilled recipes: tier {cal['tier']}/{cal['n']}, family {cal['family']}/{cal['n']}, "
                  f"carrier {cal['carrier']}/{cal['n']}, driver {cal['driver']}/{cal['n']}  (heuristic: read the prompt before trusting a guess)"]
    return "\n".join(L)


# ---------------------------------------------------------------- draft, check

def draft(row: dict, text: str) -> dict:
    s, g = row["signals"], row["guess"]
    media = []
    if s["media"]["clip"]:
        media.append({"id": "clips", "kind": "clip", "count": s["media"]["clip"], "format": "TODO", "measure": ["fps", "frames", "stage colour"], "brief_inferred": "TODO"})
    if s["media"]["image"]:
        media.append({"id": "images", "kind": "TODO still|cutout|sprite-sheet", "count": s["media"]["image"], "format": "TODO", "measure": ["TODO"], "brief_inferred": "TODO"})
    if s["media"]["model"]:
        media.append({"id": "model", "kind": "model", "format": "TODO glb or code-built", "measure": ["TODO"], "brief_inferred": "TODO"})
    act = {"id": "TODO", "family": g["family"] if g["family"] != "unknown" else "TODO", "carrier": g["carrier"] if g["carrier"] != "unknown" else "TODO",
           "driver": g["driver"], "state": {"primary": None if g["tier"] == "static" else "TODO", "secondary": []}}
    if g["family"] == "timeline":
        act["time_map"] = {"kind": "TODO segments|keyframes|anchors"}
    if g["family"] == "set":
        act["items"] = {"count": "TODO", "fields": [], "transition": {}}
    return {
        "id": row["id"], "source": {"prompt": row["file"], "card": ""}, "tier": g["tier"], "premise": "TODO one sentence, no style words",
        "genes": {"subject": "TODO", "stage_colour": {"mode": "TODO", "value": "TODO", "origin": "TODO measured|chosen"}, "finale": "TODO"},
        "acts": [act], "media": media,
        "frame": {"design": s["frame"], "unit": "TODO", "phones": {"max_width": "TODO", "layout": "TODO"}},
        "tokens": {}, "type": [], "chrome": [], "intro": {}, "ambient": [], "signature": [], "motion_rules": [],
        "reduced_motion": "TODO" if s["flags"]["reduced_motion"] else "TODO the prompt has no reduced-motion section: write what stays and what stops",
        "acceptance": "present" if s["flags"]["acceptance"] else "absent",
        "numbers": {"measurable": [], "chosen_on_feature": [], "design": []},
        "qa_hook": "TODO" if s["flags"]["qa_hook"] else "",
        "_draft": "Mechanical facts only (frame, flags, media counts, a guess of the genes). Distil the rest by reading the prompt; no URLs, copy or brand in a recipe.",
        "_media_inventory": {k: v for k, v in s["media"].items() if v}, "_libs": s["libs"],
        "_outline": [l.strip("# ").strip() for l in text.splitlines() if re.match(r"^#{1,3} ", l)][:40],
    }


def check(manifest: dict, found: list, recipes) -> tuple:
    errs, warns = [], []
    files, rows = {p["file"]: p for p in found}, {r["file"]: r for r in manifest["prompts"]}
    for f, p in files.items():
        if f not in rows:
            warns.append(f"{f} is not in the manifest: run `corpus.py sync`")
        elif rows[f]["sha256"] != p["sha256"]:
            warns.append(f"{f} changed since the manifest was written: run `corpus.py sync`")
    for f, r in rows.items():
        if r.get("missing") or f not in files:
            warns.append(f"{f} is in the manifest but the file is not here (the row is kept)")
    for rid, path, d in recipes:
        src = (d.get("source") or {}).get("prompt")
        if src and src not in files and src not in rows:
            errs.append(f"recipe {rid}: source.prompt {src!r} is neither a prompt file here nor a manifest row")
        if re.search(r"https?://", path.read_text()):
            errs.append(f"recipe {rid}: contains a URL (recipes keep structure and numbers only, never the source's links)")
    return errs, warns


# ---------------------------------------------------------------- cli

def main() -> int:
    ap = argparse.ArgumentParser(description="Keep the ms-prompt corpus, its manifest and its recipes in step.")
    ap.add_argument("cmd", choices=["sync", "report", "draft", "set", "check"])
    ap.add_argument("id", nargs="?")
    ap.add_argument("--prompts", default=str(PROMPTS_DIR))
    ap.add_argument("--recipes", action="append", help="recipe directory (repeatable); default: the skill library, then docs/recipe-pilot")
    ap.add_argument("--manifest", default=str(MANIFEST))
    ap.add_argument("--fit-test", default=str(FIT_TEST))
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--fit", choices=["FITS", "+PARAM", "BREAKS"])
    ap.add_argument("--read", choices=["full", "key", "skim"])
    ap.add_argument("--note")
    ap.add_argument("--out", help="draft: output file (default: drafts/<id>.draft.json next to the manifest)")
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    pdir, mpath = Path(args.prompts), Path(args.manifest)
    if not pdir.is_dir():
        die(f"no prompt folder at {pdir}")
    found = prompts(pdir)
    recipes = load_recipes([Path(d) for d in (args.recipes or RECIPE_DIRS)])
    manifest = load_manifest(mpath)

    if args.cmd == "check":
        errs, warns = check(manifest, found, recipes)
        for w in warns:
            print(f"WARN  {w}")
        for e in errs:
            print(f"ERROR {e}")
        print(f"corpus check: {len(found)} prompt file(s), {len(manifest['prompts'])} manifest row(s), {len(recipes)} recipe(s): {len(errs)} error(s), {len(warns)} warning(s)")
        return 1 if errs else 0

    seeds = {alias(k): v for k, v in seed_from_fit_test(Path(args.fit_test)).items()}
    merged, new_ids, changed_ids, missing_ids = merge(manifest, found, recipes, seeds)

    if args.cmd == "report":
        print(report(merged, recipes, new_ids, changed_ids, missing_ids, args.json))
        return 0
    if args.cmd == "sync":
        mpath.parent.mkdir(parents=True, exist_ok=True)
        mpath.write_text(jdump(merged))
        print(report(merged, recipes, new_ids, changed_ids, missing_ids, args.json))
        print(f"\nmanifest written: {mpath}")
        return 0

    if not args.id:
        die(f"`{args.cmd}` needs a prompt id", "ids are the file names without ms-prompt- and .md")
    row = next((r for r in merged["prompts"] if r["id"] == args.id and not r.get("missing")), None)
    if row is None:
        die(f"no prompt {args.id!r} here", "run `corpus.py report --json` for the ids")
    if args.cmd == "set":
        for k, v in (("fit", args.fit), ("read", args.read), ("note", args.note)):
            if v:
                row[k] = v
        if args.fit:
            row["fit_schema"] = CURRENT_SCHEMA
        row.pop("stale_curation", None)
        mpath.parent.mkdir(parents=True, exist_ok=True)
        mpath.write_text(jdump(merged))
        print(f"{args.id}: fit={row.get('fit', '-')} ({row.get('fit_schema', '-')}) read={row.get('read', '-')}" + (f" note={row['note']}" if row.get("note") else ""))
        return 0
    text = next(p["_text"] for p in found if p["id"] == args.id)
    out = Path(args.out) if args.out else mpath.parent / "drafts" / f"{args.id}.draft.json"
    if out.exists() and not args.force:
        die(f"{out} already exists", "pass --force to overwrite or --out another path")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(jdump(draft(row, text)))
    print(f"wrote {out}: mechanical facts only. Distil the recipe by reading ms-prompt-{args.id}.md; every TODO must go.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
