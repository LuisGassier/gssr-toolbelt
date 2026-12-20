#!/usr/bin/env python3
"""Lint the awwwards-* skill suite for internal consistency.

Checks (beyond scripts/validate-skills.py):
  - required files + frontmatter metadata + version consistency across the suite
  - dead relative paths and unlisted reference/script files in SKILL.md
  - evals.json validity, trigger coverage (positive + negative), build-evals catalog sync
  - required workflow sections and evidence/status tokens in references
  - cross-skill links (visuals <-> taste, token tooling, QA scripts)
  - trigger-catalog coverage for every awwwards skill
  - rule markers (`<!-- rule:id -->`) vs `rules` in evals.json: no duplicates, no
    unknown/cross-skill rule ids, every marked rule cited by at least one eval

Usage:
    python3 scripts/lint-awwwards-suite.py
    python3 scripts/lint-awwwards-suite.py --json
Exit codes: 0 pass (warnings allowed), 1 errors.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILLS = ROOT / "skills"
PATH_RE = re.compile(r"(?:\(|`)((?:references|scripts|assets)/[^)`\s]+)")
RULE_MARKER_RE = re.compile(r"<!--\s*rule:([^\s>]+)\s*-->")
RULE_ID_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
REQUIRED_SECTIONS = ("non-negotiable", "workflow")
# siblings that ship their own tooling (shoot.mjs, polyhaven.py) and version on their own
INDEPENDENT_SKILLS = {"awwwards-3d"}
CORE_SKILLS = {"awwwards-taste", "awwwards-visuals", "awwwards-ux", "awwwards-motion", "awwwards-webgl", "awwwards-components", "awwwards-audit", "awwwards-fix"}
SKILL_NEEDLES = {
    "awwwards-taste": [
        "design.md", "chrome", "tokens", "Quality gate",
        "teardown", "--explore", "--do", "registries", "superlative", "bounded passes", "decision page",
        "micro-change", "fabricate", "invent", "larger change", "hover", "reference-recombination", "recombination-map", "one host"
    ],
    "awwwards-visuals": ["Direction Lock", "Composition", "Quality gate", "one horizontal frame", "borrowed", "source + licence", "language", "exact language"],
    "awwwards-ux": ["keyboard", "anti-gimmick", "Quality gate", "direct-input", "prefers-reduced-motion", "restyle", "state workbench", "micro-change", "real interaction redesign"],
    "awwwards-motion": ["prefers-reduced-motion", "scroll", "Quality gate", "motion score", "cleanup", "offscreen", "micro-change"],
    "awwwards-webgl": ["fallback", "poster", "Quality gate", "primitives-kit", "aria-hidden", "webglcontextlost"],
    "awwwards-components": ["world-fit", "states", "Quality gate", "semantic tokens", "reduced motion", "vanilla", "lightest"],
    "awwwards-audit": ["Frontier gap", "Fixed, not verified", "Measured", "Quality gate", "read-only", "inferred", "awwwards-fix", "provisional"],
    "awwwards-fix": ["diff-scoped", "Fixed, not verified", "Quality gate", "repair", "left for you", "re-audit", "out-of-scope"],
    "awwwards-3d": ["object-brief", "route", "change the concept", "hdri", "never required", "licence", "Quality gate"],
}


def parse_frontmatter(text: str) -> tuple[dict[str, dict[str, str]], str]:
    """Tiny parser: top-level string keys + one-level nested map (metadata)."""
    out: dict[str, dict[str, str]] = {"_": {}}
    if not text.startswith("---"):
        return out, text
    parts = text.split("---", 2)
    if len(parts) < 3:
        return out, text
    current = "_"
    for raw in parts[1].splitlines():
        if not raw.strip() or raw.lstrip().startswith("#"):
            continue
        indent = len(raw) - len(raw.lstrip(" "))
        line = raw.strip()
        if ":" not in line:
            continue
        k, v = line.split(":", 1)
        k = k.strip(); v = v.strip().strip('"').strip("'")
        if indent == 0:
            if not v:
                current = k
                out.setdefault(current, {})
            else:
                current = "_"
                out["_"][k] = v
        else:
            if current != "_":
                out[current][k] = v
    return out, parts[2]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args()
    skills = sorted(p for p in SKILLS.glob("awwwards-*") if p.is_dir() and not p.name.endswith("-workspace"))
    errors: list[str] = []
    warnings: list[str] = []
    info: dict = {"skills": [], "versions": {}, "evals": {}, "trigger_coverage": {}}
    rules_by_skill: dict[str, set[str]] = {}
    rule_owners: dict[str, list[str]] = {}
    rule_citations: list[tuple[str, str, list[str]]] = []
    unmapped_evals: list[str] = []

    if not skills:
        errors.append("no awwwards-* skills found")
    build_file = ROOT / "evals" / "build-evals.py"
    build_text = build_file.read_text(encoding="utf-8") if build_file.is_file() else ""
    trigger_queries_path = ROOT / "evals" / "trigger-queries.json"
    trigger_catalog = ROOT / "evals" / "trigger-catalog.md"
    try:
        tq = json.loads(trigger_queries_path.read_text(encoding="utf-8")) if trigger_queries_path.is_file() else []
    except Exception as exc:  # noqa: BLE001
        tq = []; errors.append(f"trigger-queries.json unreadable: {exc}")
    tq_catalog = trigger_catalog.read_text(encoding="utf-8") if trigger_catalog.is_file() else ""

    for skill_dir in skills:
        name = skill_dir.name
        entry = {"name": name, "files": 0}
        sk = skill_dir / "SKILL.md"
        if not sk.is_file():
            errors.append(f"{name}: missing SKILL.md")
            continue
        text = sk.read_text(encoding="utf-8")
        fm, body = parse_frontmatter(text)
        top = fm.get("_", {})
        meta = fm.get("metadata", {})
        if top.get("name") != name:
            errors.append(f"{name}: frontmatter name mismatch ({top.get('name')!r})")
        desc = top.get("description", "")
        if not desc:
            errors.append(f"{name}: missing description")
        elif len(desc) > 1024:
            errors.append(f"{name}: description >1024 chars ({len(desc)})")
        if top.get("license") != "MIT":
            warnings.append(f"{name}: license is not MIT")
        ver = meta.get("version", "")
        if not re.match(r"^\d+\.\d+\.\d+$", ver):
            errors.append(f"{name}: invalid/missing metadata.version {ver!r}")
        else:
            info["versions"][name] = ver
        if not meta.get("updated"):
            warnings.append(f"{name}: missing metadata.updated")
        if len(body.splitlines()) > 500:
            errors.append(f"{name}: SKILL.md body >500 lines ({len(body.splitlines())})")

        low = text.lower()
        is_core = name in CORE_SKILLS
        if is_core:
            for sec in REQUIRED_SECTIONS:
                if sec not in low:
                    errors.append(f"{name}: SKILL.md missing required section containing '{sec}'")
        for needle in SKILL_NEEDLES.get(name, []):
            if needle.lower() not in low:
                errors.append(f"{name}: SKILL.md missing required token '{needle}'")

        # inline rule markers (`<!-- rule:id -->`): unique ids, lowercase hyphenated
        seen_rules: dict[str, int] = {}
        for rid in RULE_MARKER_RE.findall(text):
            seen_rules[rid] = seen_rules.get(rid, 0) + 1
        for rid, count in sorted(seen_rules.items()):
            if not RULE_ID_RE.match(rid):
                errors.append(f"{name}: invalid rule id {rid!r} (use lowercase letters, digits and hyphens)")
            if count > 1:
                errors.append(f"{name}: duplicate rule marker '{rid}' ({count}x in SKILL.md)")
            rule_owners.setdefault(rid, []).append(name)
        rules_by_skill[name] = set(seen_rules)

        # path checks in SKILL.md + reference files listed
        mentioned = set()
        for m in PATH_RE.finditer(text):
            rel = m.group(1).rstrip(".,;:")
            if rel.endswith("/"):
                continue
            if any(ch in rel for ch in ("<", ">", "*", "{")):
                continue
            mentioned.add(rel)
            if not (skill_dir / rel).exists():
                errors.append(f"{name}: dead path in SKILL.md -> {rel}")
        refs = sorted((skill_dir / "references").glob("*.md")) if (skill_dir / "references").is_dir() else []
        for ref in refs:
            rel = f"references/{ref.name}"
            if is_core and rel not in mentioned:
                errors.append(f"{name}: reference not listed in SKILL.md -> {rel}")
        for script in sorted((skill_dir / "scripts").glob("*")) if (skill_dir / "scripts").is_dir() else []:
            if script.is_file() and not script.name.startswith("."):
                rel = f"scripts/{script.name}"
                if is_core and rel not in mentioned:
                    errors.append(f"{name}: script not mentioned in SKILL.md -> {rel}")
        entry["files"] = sum(1 for p in skill_dir.rglob("*") if p.is_file())

        # evals json
        ev_path = skill_dir / "evals" / "evals.json"
        if not ev_path.is_file():
            errors.append(f"{name}: missing evals/evals.json")
        else:
            try:
                ev = json.loads(ev_path.read_text(encoding="utf-8"))
                if ev.get("skill_name") != name:
                    errors.append(f"{name}: evals.json skill_name mismatch")
                evals = ev.get("evals", [])
                if not evals:
                    errors.append(f"{name}: evals.json has no evals")
                ids = [e.get("id") for e in evals]
                if len(ids) != len(set(ids)):
                    errors.append(f"{name}: duplicate eval ids")
                for e in evals:
                    loc = f"{name}#eval{e.get('id')}"
                    for field in ("name", "prompt", "expected_output", "assertions"):
                        if not e.get(field):
                            errors.append(f"{loc}: missing {field}")
                    if isinstance(e.get("assertions"), list) and len(e["assertions"]) < 5:
                        warnings.append(f"{loc}: fewer than 5 assertions")
                    names = [x.get("name") for x in evals]
                    if len(names) != len(set(names)):
                        errors.append(f"{name}: duplicate eval names")
                    erules = e.get("rules")
                    if erules is None:
                        unmapped_evals.append(loc)
                    elif not isinstance(erules, list) or not all(isinstance(r, str) for r in erules):
                        errors.append(f"{loc}: rules must be a list of rule ids")
                    else:
                        if len(erules) != len(set(erules)):
                            errors.append(f"{loc}: duplicate rule ids in rules")
                        rule_citations.append((loc, name, erules))
                info["evals"][name] = [{"id": e.get("id"), "name": e.get("name"), "assertions": len(e.get("assertions", [])), "rules": e.get("rules", [])} for e in evals]
            except Exception as exc:  # noqa: BLE001
                errors.append(f"{name}: evals.json invalid: {exc}")

        # build-evals catalog sync
        if build_file.is_file() and f'"{name}"' not in build_text:
            errors.append(f"{name}: not present in evals/build-evals.py EVALS catalog (build would not regenerate it)")

        # trigger coverage
        pos = [q for q in tq if q.get("skill") == name and q.get("should_trigger") is True]
        neg = [q for q in tq if q.get("skill") == name and q.get("should_trigger") is False]
        info["trigger_coverage"][name] = {"positive": len(pos), "negative": len(neg)}
        if not pos:
            errors.append(f"{name}: no positive trigger query in evals/trigger-queries.json")
        if not neg:
            errors.append(f"{name}: no negative trigger query in evals/trigger-queries.json")
        if trigger_catalog.is_file() and f"## {name}" not in tq_catalog:
            warnings.append(f"{name}: no section in evals/trigger-catalog.md")
        entry["version"] = ver
        info["skills"].append(entry)

    # rule markers vs eval citations (within the same skill only)
    rule_hits: dict[tuple[str, str], list[str]] = {
        (skill_name, rid): [] for skill_name, rids in rules_by_skill.items() for rid in rids
    }
    for loc, skill_name, cited in rule_citations:
        own = rules_by_skill.get(skill_name, set())
        for rid in cited:
            if rid in own:
                rule_hits[(skill_name, rid)].append(loc)
            elif rid in rule_owners:
                others = ", ".join(o for o in rule_owners[rid] if o != skill_name)
                errors.append(f"{loc}: rule '{rid}' is marked in {others}, not in {skill_name} (cross-skill rule ids are not allowed)")
            else:
                errors.append(f"{loc}: cites unknown rule '{rid}' (not marked in {skill_name}/SKILL.md)")
    for rid, owners in sorted(rule_owners.items()):
        if len(owners) > 1:
            errors.append(f"duplicate rule id '{rid}' across skills: {', '.join(owners)}")
    for (skill_name, rid), hits in sorted(rule_hits.items()):
        if not hits:
            errors.append(f"{skill_name}: marked rule '{rid}' has no eval citing it")
    rule_total = len(rule_owners)
    covered_rule_ids = {rid for (_, rid), hits in rule_hits.items() if hits}
    covered_total = len(covered_rule_ids)
    rule_info = {
        "total": rule_total,
        "covered": covered_total,
        "markers": {rid: owners for rid, owners in sorted(rule_owners.items())},
        "coverage": {
            rid: sorted({loc for (s, r), hits in rule_hits.items() if r == rid for loc in hits})
            for rid in sorted(rule_owners)
        },
        "unmapped_evals": unmapped_evals,
    }

    # cross-skill consistency (allow siblings to version independently; core must be >=1.3.0)
    for n in CORE_SKILLS:
        if n in info["versions"]:
            try:
                major, minor, _ = (int(x) for x in info["versions"][n].split("."))
                if (major, minor) < (1, 3):
                    errors.append(f"{n}: core suite skill version {info['versions'][n]} < 1.3.0")
            except Exception:
                errors.append(f"{n}: unparsable version {info['versions'][n]}")
    extras = {n: v for n, v in info["versions"].items() if n not in CORE_SKILLS and n not in INDEPENDENT_SKILLS}
    if extras:
        warnings.append(f"sibling skills present with independent versions: {extras}")
    skill_names = {s.name for s in skills}
    if "awwwards-visuals" in skill_names:
        taste = (SKILLS / "awwwards-taste" / "SKILL.md").read_text(encoding="utf-8") if (SKILLS / "awwwards-taste" / "SKILL.md").is_file() else ""
        if "awwwards-visuals" not in taste:
            errors.append("awwwards-taste: does not link sibling awwwards-visuals")
    # evidence status tokens / detection tables for audit
    audit_refs = "\n".join(p.read_text(encoding="utf-8") for p in sorted((SKILLS / "awwwards-audit" / "references").glob("*.md"))) if (SKILLS / "awwwards-audit" / "references").is_dir() else ""
    for tok in ("Fixed, not verified", "Fixed / Left for you / Fixed, not verified", "Measured", "Derived", "Inferred", "What is NOT slop"):
        if tok not in audit_refs:
            warnings.append(f"awwwards-audit references: status/evidence token missing: {tok!r}")
    # conflict check: budget constants in token preview example if present
    ex = SKILLS / "awwwards-taste" / "assets" / "templates" / "tokens.example.json"
    if ex.is_file():
        try:
            json.loads(ex.read_text(encoding="utf-8"))
        except Exception as exc:  # noqa: BLE001
            errors.append(f"tokens.example.json invalid: {exc}")

    # reference library: INDEX.md is what `gate.py deal` reads, so it has to match the cards on disk
    lib = SKILLS / "awwwards-taste" / "references" / "library"
    index = lib / "INDEX.md"
    if index.is_file():
        import importlib.util
        spec = importlib.util.spec_from_file_location("awwwards_gate", SKILLS / "awwwards-taste" / "scripts" / "gate.py")
        gate = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(gate)
        cards = gate.library_cards()
        ids = [c["id"] for c in cards]
        for dup in sorted({i for i in ids if ids.count(i) > 1}):
            errors.append(f"library INDEX: card {dup} listed twice")
        on_disk = {p.stem for p in lib.glob("*.md") if p.stem.split("-")[0] in ("site", "own", "reg")}
        for missing in sorted(on_disk - set(ids)):
            errors.append(f"library: {missing}.md has no row in INDEX.md (the deal cannot deal it)")
        for c in cards:
            if not (lib / c["file"]).is_file():
                errors.append(f"library INDEX: {c['id']} links {c['file']}, which does not exist")
            if len([a for a in c["axes"].split("·") if a.strip()]) < 4:
                warnings.append(f"library INDEX: {c['id']} axes should read `style · realism · layout · motion` (the deal compares the third)")
            elif c["layout"] not in {k for k, _ in gate.PARADIGMS}:
                warnings.append(f"library INDEX: {c['id']} layout {c['layout']!r} is not one of the nine paradigms; the deal will treat it as its own")
        matrix = index.read_text(encoding="utf-8").split("## Coverage matrix", 1)[-1].split("\n## ", 1)[0]
        listed = {i.removeprefix("site-").removeprefix("own-") for i in ids}
        for line in matrix.splitlines():
            if line.startswith("|") and not line.startswith("| ---") and "Layout paradigm" not in line:
                for cell in line.strip("|").split("|")[1:]:
                    for ref in (x.strip() for x in cell.split(",")):
                        if ref and ref != "—" and ref not in listed:
                            errors.append(f"library INDEX: coverage matrix names {ref!r}, which is not a card")
        for c in cards:
            if c["id"].removeprefix("site-").removeprefix("own-") not in matrix and c["kind"] != "reg":
                warnings.append(f"library INDEX: {c['id']} is not in the coverage matrix")

    result = {"ok": not errors, "skills": len(skills), "versions": info["versions"], "eval_count": sum(len(v) for v in info["evals"].values()), "evals": info["evals"], "trigger_coverage": info["trigger_coverage"], "rules": rule_info, "errors": errors, "warnings": warnings}
    if args.json:
        print(json.dumps(result, indent=2, ensure_ascii=False))
    else:
        print(f"awwwards suite lint | skills={len(skills)} versions={sorted(set(info['versions'].values()))} evals={result['eval_count']} errors={len(errors)} warnings={len(warnings)}")
        print(f"rules={rule_total} covered={covered_total}")
        for e in errors:
            print("  ERROR:", e)
        for w in warnings:
            print("  warn:", w)
        if not errors:
            print("  OK: suite internal consistency checks passed")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
