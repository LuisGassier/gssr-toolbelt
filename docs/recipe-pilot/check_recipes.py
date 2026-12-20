#!/usr/bin/env python3
"""
check_recipes.py - validate recipe JSON files against schema-v2.json (stdlib only).

Usage:
    python3 check_recipes.py                       # every *.recipe.json next to this file
    python3 check_recipes.py a.recipe.json b.recipe.json
    python3 check_recipes.py --schema other.json --json some/dir/*.recipe.json

Checks: required top-level and per-act keys; every enum value; a timeline act has a time_map whose kind matches its
sub-key; a set act has items; state has primary and secondary (primary may be null only with secondaries or a
static act); media kinds; `numbers` classes; id equals the file name. Keys starting with "_" are ignored.
Exit codes: 0 valid, 1 invalid recipes, 2 usage or IO error.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def check(data: dict, schema: dict, stem: str) -> list:
    errs = []
    en = schema["enums"]

    def one(path, val, enum):
        if val not in en[enum]:
            errs.append(f"{path}: {val!r} is not one of {en[enum]}")

    for k in schema["required_top"]:
        if k not in data:
            errs.append(f"missing top-level key {k!r}")
    if data.get("id") != stem:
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
        for opt, enum in (("render", "render"), ("placement", "placement")):
            if opt in a:
                one(f"{p}.{opt}", a[opt], enum)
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
                if tm.get("kind") in ("segments", "keyframes", "anchors") and tm["kind"] not in tm:
                    errs.append(f"{p}.time_map: kind {tm['kind']!r} but no {tm['kind']!r} block")
                if tm.get("kind") == "anchors":
                    src = (tm.get("anchors") or {}).get("source")
                    one(p + ".time_map.anchors.source", src, "anchor_source")
        if fam == "set":
            it = a.get("items")
            if not isinstance(it, dict) or "count" not in it:
                errs.append(f"{p}: a set act needs items with a count")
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
    return errs


def main() -> int:
    ap = argparse.ArgumentParser(description="Validate recipe JSON files against schema-v2.json.")
    ap.add_argument("files", nargs="*")
    ap.add_argument("--schema", default=str(HERE / "schema-v2.json"))
    ap.add_argument("--json", action="store_true", help="print a JSON report")
    args = ap.parse_args()
    try:
        schema = json.loads(Path(args.schema).read_text())
    except (OSError, ValueError) as e:
        sys.stderr.write(f"Error: cannot read schema {args.schema}: {e}\n")
        return 2
    files = [Path(f) for f in args.files] or sorted(HERE.glob("*.recipe.json"))
    if not files:
        sys.stderr.write("Error: no recipe files found\nHINT: pass files or run next to *.recipe.json\n")
        return 2
    report, total_acts, bad = [], 0, 0
    for f in files:
        try:
            data = json.loads(f.read_text())
        except (OSError, ValueError) as e:
            report.append({"file": f.name, "errors": [f"cannot read: {e}"], "acts": 0})
            bad += 1
            continue
        stem = f.name[: -len(".recipe.json")] if f.name.endswith(".recipe.json") else f.stem
        errs = check(data, schema, stem)
        n = len(data.get("acts", [])) if isinstance(data.get("acts"), list) else 0
        total_acts += n
        bad += 1 if errs else 0
        report.append({"file": f.name, "errors": errs, "acts": n})
    if args.json:
        print(json.dumps({"schema": schema["version"], "recipes": len(files), "acts": total_acts, "invalid": bad, "files": report}, indent=2))
    else:
        for r in report:
            print(f"{'FAIL' if r['errors'] else 'ok  '} {r['file']} ({r['acts']} act(s))")
            for e in r["errors"]:
                print(f"       - {e}")
        print(f"schema {schema['version']}: {len(files)} recipe(s), {total_acts} act(s), {bad} invalid")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
