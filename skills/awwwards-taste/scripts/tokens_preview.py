#!/usr/bin/env python3
"""tokens_preview.py — compile design tokens, compute WCAG contrast, emit CSS + zero-JS preview.

Stdlib only (Python 3.9+). Input is a flat, DTCG-inspired `tokens.json` documented in
`assets/templates/tokens.example.json` and `references/13-persistent-system-and-computed-tokens.md`.

Outputs written into --out:
  tokens.css         CSS custom properties for every valid token (generated header; do not edit)
  preview.html       zero-JS, no-CDN standalone preview with computed contrast badges
  tokens-report.json counts, computed contrasts, CSS usage, errors, warnings

CLI:
  python3 tokens_preview.py --tokens tokens.json --out <dir> [--css path] [--no-fail]

Exit codes:
  0  valid, no errors, all computed contrast pairs pass (and --css has no undefined vars)
  1  validation errors, contrast failures, or undefined CSS vars (suppressed by --no-fail)
  2  CLI usage, missing file, or unparseable JSON (cannot compile)
"""

from __future__ import annotations

import argparse
import html
import json
import math
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

TOOL_NAME = "tokens_preview.py"
SCHEMA_ID = "awwwards-tokens/v1"

TOP_LEVEL_ALLOWED = {
    "$schema",
    "version",
    "name",
    "world",
    "description",
    "notes",
    "updated",
    "color",
    "typography",
    "spacing",
    "radii",
    "motion",
    "contrast_pairs",
}
META_STRING_KEYS = ("$schema", "version", "name", "world", "description", "updated")
TYPO_FIELDS = {
    "family",
    "size",
    "weight",
    "lineHeight",
    "letterSpacing",
    "textTransform",
    "role",
    "usage",
    "note",
    "sample",
}
TYPO_STYLE_FIELDS = ("family", "size", "weight", "lineHeight", "letterSpacing", "textTransform")
TYPO_META_FIELDS = ("role", "usage", "note", "sample")
TYPO_FIELD_KEBAB = {
    "family": "family",
    "size": "size",
    "weight": "weight",
    "lineHeight": "line-height",
    "letterSpacing": "letter-spacing",
    "textTransform": "text-transform",
}
TYPO_CSS_PROP = {
    "family": "font-family",
    "size": "font-size",
    "weight": "font-weight",
    "lineHeight": "line-height",
    "letterSpacing": "letter-spacing",
    "textTransform": "text-transform",
}
TEXT_TRANSFORMS = {"none", "uppercase", "lowercase", "capitalize", "full-width", "full-size-kana"}
CONTRAST_PAIR_KEYS = {"fg", "bg", "label", "min", "large"}
TOKEN_OBJECT_KEYS = {"$value", "$ref", "$description", "$type"}
SCALAR_SECTIONS = (
    ("spacing", "--space-"),
    ("radii", "--radius-"),
    ("motion", "--motion-"),
)

HEX_RE = re.compile(r"^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$")
NAME_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
REF_RE = re.compile(r"\{([^{}]+)\}")
UNSAFE_CSS_RE = re.compile(r"[;{}<\x00-\x1f\x7f]")
CSS_COMMENT_UNSAFE_RE = re.compile(r"\*/")
VAR_USE_RE = re.compile(r"var\(\s*(--[A-Za-z0-9_-]+)")
VAR_DEF_RE = re.compile(r"(?<![A-Za-z0-9_-])(--[A-Za-z0-9_-]+)\s*:")


# --------------------------------------------------------------------------------------
# Small helpers
# --------------------------------------------------------------------------------------


class RefError(Exception):
    """Base class for token reference resolution errors."""


class MissingRef(RefError):
    pass


class RefCycle(RefError):
    pass


class BadRef(RefError):
    pass


def strip_ref(value: str) -> str:
    """Strip whitespace and one layer of `{...}` from a reference string."""
    text = value.strip()
    match = REF_RE.fullmatch(text)
    if match:
        return match.group(1).strip()
    return text


def type_name(value: Any) -> str:
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "boolean"
    if isinstance(value, (int, float)):
        return "number"
    if isinstance(value, str):
        return "string"
    if isinstance(value, list):
        return "array"
    if isinstance(value, dict):
        return "object"
    return type(value).__name__


def css_scalar_text(value: Any) -> Optional[str]:
    """Return a CSS-safe scalar string, or None if the value is not a usable CSS scalar."""
    if isinstance(value, bool) or not isinstance(value, (str, int, float)):
        return None
    if isinstance(value, (int, float)):
        if isinstance(value, float) and not math.isfinite(value):
            return None
        text = ("%g" % value) if isinstance(value, float) else str(value)
    else:
        text = value.strip()
    if not text:
        return None
    if UNSAFE_CSS_RE.search(text):
        return None
    return text


def normalize_hex(raw: str) -> Optional[str]:
    """Validate a hex color and expand it to #RRGGBB or #RRGGBBAA (uppercase)."""
    text = raw.strip()
    if not HEX_RE.match(text):
        return None
    body = text[1:]
    if len(body) in (3, 4):
        body = "".join(ch * 2 for ch in body)
    return "#" + body.upper()


def relative_luminance(hex_color: str) -> float:
    """WCAG 2.x relative luminance for an opaque #RRGGBB color."""
    body = hex_color.lstrip("#")
    channels = [int(body[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]

    def linear(channel: float) -> float:
        if channel <= 0.03928:
            return channel / 12.92
        return ((channel + 0.055) / 1.055) ** 2.4

    red, green, blue = (linear(c) for c in channels)
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue


def contrast_ratio(hex_a: str, hex_b: str) -> float:
    """WCAG 2.x contrast ratio for two opaque #RRGGBB colors."""
    lum_a = relative_luminance(hex_a)
    lum_b = relative_luminance(hex_b)
    lighter, darker = max(lum_a, lum_b), min(lum_a, lum_b)
    return (lighter + 0.05) / (darker + 0.05)


def hex_span(hex6: str) -> int:
    body = hex6.lstrip("#")
    red, green, blue = (int(body[i : i + 2], 16) for i in (0, 2, 4))
    return max(red, green, blue) - min(red, green, blue)


def safe_comment(text: Any) -> str:
    """Make arbitrary metadata safe for a single-line CSS comment."""
    return CSS_COMMENT_UNSAFE_RE.sub("* /", str(text)).replace("\n", " ").replace("\r", " ").strip()


def summary_list(names: Sequence[str], limit: int = 12) -> str:
    shown = ", ".join(names[:limit])
    if len(names) > limit:
        shown += ", ... (+%d more)" % (len(names) - limit)
    return shown


def format_min(value: float) -> str:
    """Format a contrast minimum without losing a custom precision (4.5 -> 4.5, 7.0 -> 7, 4.25 -> 4.25)."""
    return ("%.2f" % value).rstrip("0").rstrip(".")


class DuplicateKeyTracker:
    """object_pairs_hook that keeps the last value and records duplicate keys."""

    def __init__(self) -> None:
        self.keys: List[str] = []

    def hook(self, pairs: List[Tuple[str, Any]]) -> Dict[str, Any]:
        result: Dict[str, Any] = {}
        for key, value in pairs:
            if key in result:
                self.keys.append(key)
            result[key] = value
        return result


# --------------------------------------------------------------------------------------
# Compiler
# --------------------------------------------------------------------------------------


class TokenCompiler:
    def __init__(self, doc: Dict[str, Any], duplicate_keys: Optional[Sequence[str]] = None) -> None:
        self.doc = doc
        self.duplicate_keys = list(duplicate_keys or [])
        self.errors: List[str] = []
        self.warnings: List[str] = []
        self.colors: Dict[str, Dict[str, Any]] = {}
        self.typography: Dict[str, Dict[str, Any]] = {}
        self.spacing: Dict[str, Dict[str, Any]] = {}
        self.radii: Dict[str, Dict[str, Any]] = {}
        self.motion: Dict[str, Dict[str, Any]] = {}
        self.css_vars: Dict[str, str] = {}
        self.contrasts: List[Dict[str, Any]] = []

    # -- diagnostics ---------------------------------------------------------------

    def error(self, message: str) -> None:
        self.errors.append(message)

    def warning(self, message: str) -> None:
        self.warnings.append(message)

    # -- reference resolution ------------------------------------------------------

    def lookup(self, path: str) -> Tuple[Any, str]:
        parts = path.split(".")
        if any(not part for part in parts):
            raise MissingRef("invalid reference path %r" % path)
        section = parts[0]
        if section in ("color", "spacing", "radii", "motion"):
            if len(parts) != 2:
                raise MissingRef("cannot resolve reference %r" % path)
            group = self.doc.get(section)
            if not isinstance(group, dict) or parts[1] not in group:
                raise MissingRef("unresolved reference %r" % path)
            return group[parts[1]], "token"
        if section == "typography":
            roles = self.doc.get("typography")
            if not isinstance(roles, dict) or len(parts) not in (2, 3):
                raise MissingRef("unresolved reference %r" % path)
            if parts[1] not in roles:
                raise MissingRef("unresolved reference %r" % path)
            role = roles[parts[1]]
            if len(parts) == 2:
                return role, "typography-role"
            if not isinstance(role, dict) or parts[2] not in role:
                raise MissingRef("unresolved reference %r" % path)
            return role[parts[2]], "typography-field"
        raise MissingRef("unresolved reference %r" % path)

    def resolve_path(self, path: str, stack: Tuple[str, ...] = ()) -> Any:
        path = strip_ref(path)
        if not path:
            raise BadRef("empty reference")
        if path in stack:
            chain = " -> ".join(stack[stack.index(path) :] + (path,))
            raise RefCycle("circular reference: %s" % chain)
        entry, kind = self.lookup(path)
        return self.resolve_entry(entry, kind, path, stack + (path,))

    def resolve_entry(self, entry: Any, kind: str, path: str, stack: Tuple[str, ...]) -> Any:
        if isinstance(entry, dict):
            if "$ref" in entry:
                if "$value" in entry:
                    raise BadRef("%s declares both $ref and $value" % path)
                ref = entry["$ref"]
                if not isinstance(ref, str) or not strip_ref(ref):
                    raise BadRef("%s has an invalid $ref" % path)
                return self.resolve_path(ref, stack)
            if "$value" in entry:
                return self.resolve_scalar(entry["$value"], path, stack)
            if kind == "typography-role":
                resolved: Dict[str, Any] = {}
                for key, value in entry.items():
                    if key in TYPO_META_FIELDS:
                        resolved[key] = value
                    elif key.startswith("$"):
                        resolved[key] = value
                    else:
                        resolved[key] = self.resolve_scalar(value, "%s.%s" % (path, key), stack)
                return resolved
            raise BadRef("%s: object must declare $value or $ref" % path)
        return self.resolve_scalar(entry, path, stack)

    def resolve_scalar(self, value: Any, path: str, stack: Tuple[str, ...]) -> Any:
        if isinstance(value, str):
            stripped = value.strip()
            full = REF_RE.fullmatch(stripped)
            if full:
                target = full.group(1).strip()
                return self.resolve_path(target, stack)
            if "{" in value or "}" in value:
                def replace(match: re.Match) -> str:
                    target = match.group(1).strip()
                    resolved = self.resolve_path(target, stack)
                    if isinstance(resolved, (dict, list)) or resolved is None:
                        raise BadRef("%s: reference {%s} must resolve to a scalar" % (path, target))
                    if isinstance(resolved, bool):
                        raise BadRef("%s: reference {%s} resolved to a boolean" % (path, target))
                    if isinstance(resolved, float):
                        return "%g" % resolved
                    return str(resolved)

                return REF_RE.sub(replace, value)
            return value
        if isinstance(value, bool):
            raise BadRef("%s: boolean is not a token value" % path)
        if isinstance(value, (int, float)):
            if isinstance(value, float) and not math.isfinite(value):
                raise BadRef("%s: number must be finite" % path)
            return value
        raise BadRef("%s: expected a scalar or reference, got %s" % (path, type_name(value)))

    def resolve_color_ref(self, raw_ref: Any) -> Tuple[str, Dict[str, Any]]:
        if not isinstance(raw_ref, str) or not raw_ref.strip():
            raise BadRef("color reference must be a non-empty string")
        ref = strip_ref(raw_ref)
        if ref.startswith("--"):
            base = ref[2:]
            if base.startswith("color-"):
                path = "color." + base[len("color-") :]
            else:
                path = "color." + base
        elif ref.startswith("color."):
            path = ref
        elif "." in ref:
            path = ref
        else:
            path = "color." + ref
        if not path.startswith("color.") or path.count(".") != 1:
            raise BadRef("%r must reference a color token (for example color.ink)" % raw_ref)
        name = path.split(".", 1)[1]
        record = self.colors.get(name)
        if record is None:
            raise MissingRef("unknown color token %r" % path)
        if record["value"] is None:
            raise BadRef("color token %r did not validate" % path)
        return path, record

    # -- compile passes ------------------------------------------------------------

    def validate_top_level(self) -> None:
        for key in self.duplicate_keys:
            self.error("duplicate JSON key %r (last value kept; fix the manifest)" % key)
        for key in self.doc:
            if key not in TOP_LEVEL_ALLOWED:
                self.error(
                    "unknown top-level key %r (allowed: %s)"
                    % (key, ", ".join(sorted(TOP_LEVEL_ALLOWED)))
                )
        for key in META_STRING_KEYS:
            if key in self.doc and not isinstance(self.doc[key], str):
                self.error("top-level %r must be a string, got %s" % (key, type_name(self.doc[key])))
        if "notes" in self.doc and not isinstance(self.doc["notes"], (str, list)):
            self.warning("top-level 'notes' should be a string or list of strings; ignored by the compiler")
        if "$schema" in self.doc and isinstance(self.doc["$schema"], str):
            if self.doc["$schema"] != SCHEMA_ID:
                self.warning(
                    "$schema is %r; this tool implements %r; continuing with the documented flat schema"
                    % (self.doc["$schema"], SCHEMA_ID)
                )

    def compile_colors(self) -> None:
        section = self.doc.get("color")
        if not isinstance(section, dict) or not section:
            self.error("missing or empty 'color' section (expected an object of named hex tokens)")
            return
        for name, raw in section.items():
            where = "color.%s" % name
            if not NAME_RE.match(name):
                self.error("%s: token names must be lower kebab-case (a-z, 0-9, single hyphens)" % where)
                continue

            alias_target: Optional[str] = None
            fatal = False
            if isinstance(raw, dict):
                unknown = sorted(set(raw) - TOKEN_OBJECT_KEYS)
                if unknown:
                    self.error("%s: unknown token object key(s): %s" % (where, ", ".join(unknown)))
                if "$type" in raw and raw["$type"] != "color":
                    self.error("%s: $type must be 'color', got %r" % (where, raw["$type"]))
                if "$description" in raw and not isinstance(raw["$description"], str):
                    self.warning("%s: $description should be a string; ignored" % where)
                has_ref, has_value = "$ref" in raw, "$value" in raw
                if has_ref and has_value:
                    self.error("%s: token object cannot declare both $ref and $value" % where)
                    fatal = True
                elif not has_ref and not has_value:
                    self.error("%s: token object must declare $value or $ref" % where)
                    fatal = True
                elif has_ref:
                    ref_value = raw["$ref"]
                    if not isinstance(ref_value, str) or not strip_ref(ref_value):
                        self.error("%s: $ref must be a non-empty string" % where)
                        fatal = True
                    else:
                        alias_target = strip_ref(ref_value)
                else:
                    value = raw["$value"]
                    if isinstance(value, str):
                        for target in REF_RE.findall(value):
                            if not target.strip().startswith("color."):
                                self.error(
                                    "%s: color references must target color.*, got {%s}" % (where, target.strip())
                                )
                                fatal = True
            elif isinstance(raw, str):
                stripped = raw.strip()
                full = REF_RE.fullmatch(stripped)
                if full:
                    alias_target = strip_ref(stripped)
                elif "{" in raw or "}" in raw:
                    for target in REF_RE.findall(raw):
                        if not target.strip().startswith("color."):
                            self.error(
                                "%s: color references must target color.*, got {%s}" % (where, target.strip())
                            )
                            fatal = True
            else:
                self.error("%s: expected a hex string, a reference, or a token object" % where)
                continue

            if alias_target is not None and not alias_target.startswith("color."):
                self.error("%s: alias must target a color token, got %r" % (where, alias_target))
                continue
            if fatal:
                self.colors[name] = {
                    "name": name,
                    "css_var": "--color-%s" % name,
                    "value": None,
                    "alias": alias_target,
                    "is_alias": alias_target is not None,
                    "opaque": False,
                }
                continue

            try:
                resolved = self.resolve_path(where)
            except RefError as exc:
                self.error("%s: %s" % (where, exc))
                self.colors[name] = {
                    "name": name,
                    "css_var": "--color-%s" % name,
                    "value": None,
                    "alias": alias_target,
                    "is_alias": alias_target is not None,
                    "opaque": False,
                }
                continue

            if not isinstance(resolved, str):
                self.error("%s: color must resolve to a hex string, got %s" % (where, type_name(resolved)))
                self.colors[name] = {
                    "name": name,
                    "css_var": "--color-%s" % name,
                    "value": None,
                    "alias": alias_target,
                    "is_alias": alias_target is not None,
                    "opaque": False,
                }
                continue

            normalized = normalize_hex(resolved)
            if normalized is None:
                self.error(
                    "%s: malformed hex color %r (expected #RGB, #RGBA, #RRGGBB or #RRGGBBAA)"
                    % (where, resolved)
                )
                self.colors[name] = {
                    "name": name,
                    "css_var": "--color-%s" % name,
                    "value": None,
                    "alias": alias_target,
                    "is_alias": alias_target is not None,
                    "opaque": False,
                }
                continue

            css_var = "--color-%s" % name
            if alias_target is not None:
                target_name = alias_target[len("color.") :]
                css_value = "var(--color-%s)" % target_name
            else:
                target_name = None
                css_value = normalized

            self.css_vars[css_var] = css_value
            self.colors[name] = {
                "name": name,
                "css_var": css_var,
                "value": normalized,
                "alias": alias_target,
                "alias_name": target_name,
                "is_alias": alias_target is not None,
                "opaque": len(normalized) == 7,
                "css_value": css_value,
            }

    def compile_typography(self) -> None:
        section = self.doc.get("typography")
        if section is None:
            self.warning("no 'typography' tokens declared")
            return
        if not isinstance(section, dict):
            self.error("'typography' must be an object of role objects")
            return
        if not section:
            self.warning("'typography' section is empty")
            return

        for role_name, raw in section.items():
            where = "typography.%s" % role_name
            if not NAME_RE.match(role_name):
                self.error("%s: role names must be lower kebab-case" % where)
                continue

            alias = False
            fatal = False
            if isinstance(raw, str):
                if REF_RE.fullmatch(raw.strip()):
                    alias = True
                else:
                    self.error("%s: role must be an object of fields or a {typography.role} alias" % where)
                    continue
            elif isinstance(raw, dict):
                if "$ref" in raw:
                    alias = True
                    extra = sorted(set(raw) - {"$ref", "$description"})
                    if extra:
                        self.error("%s: alias role has unexpected key(s): %s" % (where, ", ".join(extra)))
                    if not isinstance(raw["$ref"], str) or not strip_ref(raw["$ref"]):
                        self.error("%s: alias role $ref must be a non-empty string" % where)
                        fatal = True
                elif "$value" in raw:
                    self.error("%s: role must be an object of fields, not $value" % where)
                    continue
            else:
                self.error("%s: role must be an object of fields" % where)
                continue
            if fatal:
                continue

            try:
                resolved = self.resolve_path(where)
            except RefError as exc:
                self.error("%s: %s" % (where, exc))
                continue
            if not isinstance(resolved, dict):
                self.error("%s: typography role must resolve to an object of fields" % where)
                continue

            unknown = sorted(set(resolved) - TYPO_FIELDS)
            if unknown:
                self.error(
                    "%s: unknown typography field(s): %s (allowed: %s)"
                    % (where, ", ".join(unknown), ", ".join(sorted(TYPO_FIELDS)))
                )

            style: Dict[str, str] = {}
            meta: Dict[str, str] = {}
            for field in TYPO_META_FIELDS:
                if field in resolved:
                    if isinstance(resolved[field], str):
                        meta[field] = resolved[field]
                    else:
                        self.warning("%s.%s should be a string; ignored" % (where, field))
            if "role" not in meta and "usage" in meta:
                meta["role"] = meta["usage"]

            for field in TYPO_STYLE_FIELDS:
                if field not in resolved:
                    continue
                value = resolved[field]
                field_where = "%s.%s" % (where, field)
                if field == "family":
                    if not isinstance(value, str):
                        self.error("%s: font family must be a string" % field_where)
                        continue
                    if not value.strip():
                        self.error("%s: font family is empty" % field_where)
                        continue
                    if UNSAFE_CSS_RE.search(value.strip()):
                        self.error("%s: font family contains characters unsafe for CSS/HTML" % field_where)
                        continue
                    style["family"] = value.strip()
                elif field == "size":
                    if not isinstance(value, str):
                        self.error("%s: font size must be a CSS length string (for example 1rem or clamp(...))" % field_where)
                        continue
                    text = css_scalar_text(value)
                    if text is None:
                        self.error("%s: invalid or unsafe font size %r" % (field_where, value))
                        continue
                    if re.fullmatch(r"\d+(?:\.\d+)?", text):
                        self.warning("%s: %r has no CSS unit" % (field_where, text))
                    style["size"] = text
                elif field == "weight":
                    if isinstance(value, bool):
                        self.error("%s: weight cannot be a boolean" % field_where)
                        continue
                    if isinstance(value, (int, float)):
                        if not math.isfinite(value) or value < 1 or value > 1000 or (isinstance(value, float) and not value.is_integer()):
                            self.error("%s: weight must be an integer 1-1000 or a keyword" % field_where)
                            continue
                        style["weight"] = str(int(value))
                    elif isinstance(value, str):
                        text = value.strip()
                        if text in ("normal", "bold", "bolder", "lighter"):
                            style["weight"] = text
                        elif re.fullmatch(r"\d+(?:\.\d+)?", text) and 1 <= float(text) <= 1000:
                            style["weight"] = text
                        else:
                            self.error("%s: invalid CSS font-weight %r" % (field_where, value))
                    else:
                        self.error("%s: weight must be a number or keyword" % field_where)
                elif field == "lineHeight":
                    if isinstance(value, bool):
                        self.error("%s: lineHeight cannot be a boolean" % field_where)
                        continue
                    if isinstance(value, (int, float)):
                        if not math.isfinite(value) or value <= 0:
                            self.error("%s: lineHeight must be positive" % field_where)
                            continue
                        style["lineHeight"] = "%g" % value
                    elif isinstance(value, str):
                        text = css_scalar_text(value)
                        if text is None:
                            self.error("%s: invalid or unsafe lineHeight %r" % (field_where, value))
                            continue
                        style["lineHeight"] = text
                    else:
                        self.error("%s: lineHeight must be a number or CSS string" % field_where)
                elif field == "letterSpacing":
                    if isinstance(value, bool):
                        self.error("%s: letterSpacing cannot be a boolean" % field_where)
                        continue
                    if isinstance(value, (int, float)):
                        if not math.isfinite(value) or value != 0:
                            self.error("%s: numeric letterSpacing may only be 0; use a string with a unit" % field_where)
                            continue
                        style["letterSpacing"] = "0"
                    elif isinstance(value, str):
                        text = css_scalar_text(value)
                        if text is None:
                            self.error("%s: invalid or unsafe letterSpacing %r" % (field_where, value))
                            continue
                        style["letterSpacing"] = text
                    else:
                        self.error("%s: letterSpacing must be a string or 0" % field_where)
                elif field == "textTransform":
                    if isinstance(value, str) and value.strip() in TEXT_TRANSFORMS:
                        style["textTransform"] = value.strip()
                    else:
                        self.error("%s: textTransform must be one of %s" % (field_where, ", ".join(sorted(TEXT_TRANSFORMS))))

            if not any(k in resolved for k in ("family",)):
                self.error("%s: missing required field 'family'" % where)
            if not any(k in resolved for k in ("size",)):
                self.error("%s: missing required field 'size'" % where)


            role_vars: Dict[str, str] = {}
            for field in TYPO_STYLE_FIELDS:
                if field in style:
                    var_name = "--type-%s-%s" % (role_name, TYPO_FIELD_KEBAB[field])
                    self.css_vars[var_name] = style[field]
                    role_vars[field] = var_name

            self.typography[role_name] = {
                "name": role_name,
                "style": style,
                "meta": meta,
                "alias": alias,
                "vars": role_vars,
            }

    def compile_scalars(self, section: str, prefix: str) -> Dict[str, Dict[str, Any]]:
        target: Dict[str, Dict[str, Any]] = {}
        raw_section = self.doc.get(section)
        if raw_section is None:
            self.warning("no '%s' tokens declared" % section)
            return target
        if not isinstance(raw_section, dict):
            self.error("'%s' must be an object of named values" % section)
            return target
        if not raw_section:
            self.warning("'%s' section is empty" % section)
            return target

        for name, raw in raw_section.items():
            where = "%s.%s" % (section, name)
            if not NAME_RE.match(name):
                self.error("%s: token names must be lower kebab-case (a-z, 0-9, single hyphens)" % where)
                continue

            alias_target: Optional[str] = None
            fatal = False
            if isinstance(raw, dict):
                unknown = sorted(set(raw) - TOKEN_OBJECT_KEYS)
                if unknown:
                    self.error("%s: unknown token object key(s): %s" % (where, ", ".join(unknown)))
                if "$description" in raw and not isinstance(raw["$description"], str):
                    self.warning("%s: $description should be a string; ignored" % where)
                has_ref, has_value = "$ref" in raw, "$value" in raw
                if has_ref and has_value:
                    self.error("%s: token object cannot declare both $ref and $value" % where)
                    fatal = True
                elif not has_ref and not has_value:
                    self.error("%s: token object must declare $value or $ref" % where)
                    fatal = True
                elif has_ref:
                    ref_value = raw["$ref"]
                    if not isinstance(ref_value, str) or not strip_ref(ref_value):
                        self.error("%s: $ref must be a non-empty string" % where)
                        fatal = True
                    else:
                        alias_target = strip_ref(ref_value)
            elif isinstance(raw, str):
                if REF_RE.fullmatch(raw.strip()):
                    alias_target = strip_ref(raw)
            elif isinstance(raw, bool) or not isinstance(raw, (int, float)):
                self.error("%s: expected a string, number or reference" % where)
                continue
            if fatal:
                continue

            try:
                resolved = self.resolve_path(where)
            except RefError as exc:
                self.error("%s: %s" % (where, exc))
                continue

            if isinstance(resolved, str):
                text = css_scalar_text(resolved)
                if text is None:
                    if not resolved.strip():
                        self.error("%s: value is empty" % where)
                    else:
                        self.error("%s: value contains characters unsafe for CSS/HTML" % where)
                    continue
            else:
                text = css_scalar_text(resolved)
                if text is None:
                    self.error("%s: expected a scalar CSS value, got %s" % (where, type_name(resolved)))
                    continue
                if isinstance(resolved, (int, float)) and resolved != 0:
                    self.warning("%s: numeric value %s is emitted without a CSS unit" % (where, text))

            css_var = "%s%s" % (prefix, name)
            is_alias = False
            css_value = text
            if alias_target is not None:
                parts = alias_target.split(".")
                if len(parts) == 2 and parts[0] == section and NAME_RE.match(parts[1]):
                    css_value = "var(%s%s)" % (prefix, parts[1])
                    is_alias = True

            self.css_vars[css_var] = css_value
            target[name] = {
                "name": name,
                "css_var": css_var,
                "value": text,
                "alias": alias_target,
                "is_alias": is_alias,
                "css_value": css_value,
            }
        return target

    def check_contrast_pairs(self) -> None:
        pairs = self.doc.get("contrast_pairs")
        if pairs is None:
            self.warning("no 'contrast_pairs' declared; no contrast was computed")
            return
        if not isinstance(pairs, list):
            self.error("'contrast_pairs' must be a list of {fg, bg, label?, min?, large?} objects")
            return
        if not pairs:
            self.warning("'contrast_pairs' is empty; no contrast was computed")
            return

        for index, item in enumerate(pairs, 1):
            prefix = "contrast_pairs[%d]" % index
            if not isinstance(item, dict):
                message = "%s: pair must be an object, got %s" % (prefix, type_name(item))
                self.error(message)
                self.contrasts.append(
                    {
                        "label": prefix,
                        "fg": None,
                        "bg": None,
                        "fgHex": None,
                        "bgHex": None,
                        "ratio": None,
                        "required": None,
                        "large": False,
                        "pass": False,
                        "level": None,
                        "error": message,
                    }
                )
                continue

            unknown = sorted(set(item) - CONTRAST_PAIR_KEYS)
            if unknown:
                self.error("%s: unknown key(s): %s (allowed: fg, bg, label, min, large)" % (prefix, ", ".join(unknown)))

            label = item.get("label")
            if label is not None and not isinstance(label, str):
                self.error("%s: 'label' must be a string" % prefix)
                label = str(label)

            raw_fg = item.get("fg")
            raw_bg = item.get("bg")
            pair_label = label.strip() if isinstance(label, str) and label.strip() else None
            if not pair_label:
                if isinstance(raw_fg, str) and isinstance(raw_bg, str):
                    pair_label = "%s on %s" % (raw_fg.strip(), raw_bg.strip())
                else:
                    pair_label = prefix

            large = item.get("large", False)
            fatal_fields = False
            if not isinstance(large, bool):
                self.error("%s: 'large' must be true or false" % prefix)
                large = False
                fatal_fields = True

            custom_min = item.get("min")
            if custom_min is not None:
                if isinstance(custom_min, bool) or not isinstance(custom_min, (int, float)) or not math.isfinite(custom_min):
                    self.error("%s: 'min' must be a number between 0 and 21" % prefix)
                    fatal_fields = True
                    custom_min = None
                elif custom_min <= 0 or custom_min > 21:
                    self.error("%s: 'min' must be greater than 0 and at most 21" % prefix)
                    fatal_fields = True
                    custom_min = None

            fg_res = None
            bg_res = None
            for role, raw_ref in (("fg", raw_fg), ("bg", raw_bg)):
                if not isinstance(raw_ref, str) or not raw_ref.strip():
                    self.error("%s: missing or invalid '%s' color reference" % (prefix, role))
                    fatal_fields = True
                    continue
                try:
                    result = self.resolve_color_ref(raw_ref)
                except RefError as exc:
                    self.error("%s: %s" % (prefix, exc))
                    fatal_fields = True
                    continue
                if role == "fg":
                    fg_res = result
                else:
                    bg_res = result

            required = float(custom_min) if custom_min is not None else (3.0 if large else 4.5)
            base_entry: Dict[str, Any] = {
                "label": pair_label,
                "fg": fg_res[0] if fg_res else None,
                "bg": bg_res[0] if bg_res else None,
                "fgHex": fg_res[1]["value"] if fg_res else None,
                "bgHex": bg_res[1]["value"] if bg_res else None,
                "ratio": None,
                "required": required,
                "large": large,
                "pass": False,
                "level": None,
            }

            if fatal_fields or fg_res is None or bg_res is None:
                base_entry["error"] = "could not evaluate pair (see validation errors)"
                self.contrasts.append(base_entry)
                continue

            translucent = [path for path, rec in (fg_res, bg_res) if not rec["opaque"]]
            if translucent:
                message = "%s: translucent color(s) %s cannot be evaluated for contrast; use opaque tokens" % (
                    prefix,
                    ", ".join(translucent),
                )
                self.error(message)
                base_entry["error"] = message
                self.contrasts.append(base_entry)
                continue

            fg_hex = fg_res[1]["value"]
            bg_hex = bg_res[1]["value"]
            ratio = contrast_ratio(fg_hex, bg_hex)
            passed = ratio + 1e-9 >= required
            aa_threshold = 3.0 if large else 4.5
            aaa_threshold = 4.5 if large else 7.0
            if ratio + 1e-9 >= aaa_threshold:
                level = "AAA"
            elif ratio + 1e-9 >= aa_threshold:
                level = "AA"
            else:
                level = "Fail"

            entry = dict(base_entry)
            entry.update(
                {
                    "ratio": round(ratio, 2),
                    "pass": passed,
                    "level": level,
                }
            )
            self.contrasts.append(entry)

            if not passed:
                self.error(
                    "contrast FAIL: %s (%s on %s) = %.2f:1 < required %.2f:1 [WCAG tier: %s]"
                    % (pair_label, fg_res[0], bg_res[0], ratio, required, level)
                )

    # -- driver --------------------------------------------------------------------

    def compile(self) -> None:
        self.validate_top_level()
        self.compile_colors()
        self.compile_typography()
        self.spacing = self.compile_scalars("spacing", "--space-")
        self.radii = self.compile_scalars("radii", "--radius-")
        self.motion = self.compile_scalars("motion", "--motion-")
        self.check_contrast_pairs()

    def contrast_summary(self) -> Dict[str, int]:
        total = len(self.contrasts)
        errored = sum(1 for item in self.contrasts if item.get("error"))
        failed = sum(1 for item in self.contrasts if not item.get("error") and not item["pass"])
        return {
            "total": total,
            "passed": total - errored - failed,
            "failed": failed,
            "errors": errored,
        }

    def counts(self) -> Dict[str, int]:
        return {
            "color": len(self.colors),
            "colorAliases": sum(1 for item in self.colors.values() if item.get("is_alias")),
            "typographyRoles": len(self.typography),
            "spacing": len(self.spacing),
            "radii": len(self.radii),
            "motion": len(self.motion),
            "contrastPairs": len(self.contrasts),
            "cssVariables": len(self.css_vars),
        }

    # -- preview palette -----------------------------------------------------------

    def preview_palette(self) -> Optional[Dict[str, str]]:
        """Pick token names for preview roles. Returns None when no valid color exists."""
        valid = {name: rec for name, rec in self.colors.items() if rec.get("value")}
        if not valid:
            return None
        opaque = {name: rec for name, rec in valid.items() if rec.get("opaque")}

        def pick(candidates: Sequence[str]) -> Optional[str]:
            for candidate in candidates:
                if candidate in valid:
                    return candidate
            return None

        def best_against(bg_hex: str) -> Optional[str]:
            best_name: Optional[str] = None
            best_ratio = -1.0
            for name, rec in opaque.items():
                ratio = contrast_ratio(rec["value"], bg_hex)
                if ratio > best_ratio:
                    best_ratio, best_name = ratio, name
            return best_name

        field = pick(["paper", "field", "bg", "background", "surface-light", "cream", "canvas"])
        if field is None:
            if opaque:
                field = max(opaque, key=lambda n: relative_luminance(opaque[n]["value"]))
            else:
                field = next(iter(valid))

        ink = pick(["ink", "text", "fg", "foreground", "on-light"])
        if ink is None:
            if opaque:
                ink = min(opaque, key=lambda n: relative_luminance(opaque[n]["value"]))
            else:
                ink = field

        surface = pick(["surface", "paper-2", "paper-alt", "panel", "card", "surface-raised", "sheet"]) or field
        muted = pick(["ink-soft", "muted", "text-muted", "ink-muted", "subdued", "secondary", "on-light-soft"]) or ink
        line = pick(["line", "rule", "border", "hairline", "stroke"]) or ink
        accent = pick(["accent", "brand", "primary", "signal", "highlight"])
        if accent is None:
            candidates = [name for name in opaque if name not in (field, ink)]
            if candidates:
                accent = max(candidates, key=lambda n: hex_span(opaque[n]["value"]))
            else:
                accent = ink

        on_accent = pick(["accent-ink", "on-accent", "on-primary", "ink-on-accent"])
        if on_accent is None:
            if accent in opaque:
                on_accent = best_against(opaque[accent]["value"]) or field
            else:
                on_accent = field

        accent_deep = (
            pick(["accent-deep", "accent-hover", "accent-strong", "accent-pressed"]) or accent
        )
        danger = pick(["danger", "error", "critical", "destructive", "negative"]) or accent
        focus = pick(["focus", "focus-ring", "ring"])
        if focus is None:
            best_focus: Optional[str] = None
            best_score = -1.0
            for name, rec in opaque.items():
                score_against = []
                for bg_name in (field, surface, accent):
                    bg_rec = valid.get(bg_name)
                    if bg_rec is None or not bg_rec.get("opaque"):
                        continue
                    score_against.append(contrast_ratio(rec["value"], bg_rec["value"]))
                score = min(score_against) if score_against else 0.0
                if score > best_score:
                    best_score, best_focus = score, name
            focus = best_focus or ink

        return {
            "field": field,
            "ink": ink,
            "surface": surface,
            "muted": muted,
            "line": line,
            "accent": accent,
            "on_accent": on_accent,
            "accent_deep": accent_deep,
            "danger": danger,
            "focus": focus,
        }


# --------------------------------------------------------------------------------------
# CSS + HTML rendering
# --------------------------------------------------------------------------------------


def css_group_label(var_name: str) -> str:
    if var_name.startswith("--color-"):
        return "/* color tokens → --color-* */"
    if var_name.startswith("--type-"):
        return "/* typography roles → --type-<role>-<field> */"
    if var_name.startswith("--space-"):
        return "/* spacing tokens → --space-* */"
    if var_name.startswith("--radius-"):
        return "/* radii tokens → --radius-* */"
    return "/* motion tokens → --motion-* */"


def css_group_key(var_name: str) -> str:
    for prefix in ("--color-", "--type-", "--space-", "--radius-", "--motion-"):
        if var_name.startswith(prefix):
            return prefix
    return "--other-"


def render_root_block(css_vars: Dict[str, str]) -> str:
    lines: List[str] = [":root {"]
    current_group: Optional[str] = None
    for var_name, value in css_vars.items():
        group = css_group_key(var_name)
        if group != current_group:
            if current_group is not None:
                lines.append("")
            lines.append("  " + css_group_label(var_name))
            current_group = group
        lines.append("  %s: %s;" % (var_name, value))
    lines.append("}")
    return "\n".join(lines)


def render_tokens_css(compiler: TokenCompiler) -> str:
    doc = compiler.doc
    name = doc.get("name") if isinstance(doc.get("name"), str) else "untitled design system"
    world = doc.get("world") if isinstance(doc.get("world"), str) else None
    header = [
        "/* Generated by %s from tokens.json — DO NOT EDIT BY HAND." % TOOL_NAME,
        "   Regenerate: python3 %s --tokens tokens.json --out <dir>" % TOOL_NAME,
        "   Source: %s%s" % (safe_comment(name), (" · " + safe_comment(world)) if world else ""),
        "   Prefixes: color → --color-*, typography → --type-<role>-<field>, spacing → --space-*,",
        "             radii → --radius-*, motion → --motion-*",
        "   Contrast checks are computed in tokens-report.json and preview.html, not in this file. */",
        "",
    ]
    body = render_root_block(compiler.css_vars) if compiler.css_vars else ":root {\n  /* no valid tokens compiled */\n}"
    return "\n".join(header) + body + "\n"


def var_value(token_name: Optional[str], fallback: str, palette_available: bool) -> str:
    if palette_available and token_name:
        return "var(--color-%s)" % token_name
    return fallback


def build_preview_palette_block(palette: Optional[Dict[str, str]]) -> str:
    fallback = {
        "field": "#F4F0E8",
        "ink": "#1B1714",
        "surface": "#E9E1D2",
        "muted": "#51483E",
        "line": "#C9BBA6",
        "accent": "#B5351F",
        "on_accent": "#FFF7EC",
        "accent_deep": "#8C2716",
        "danger": "#9B2C1F",
        "focus": "#1D4E89",
    }
    lines: List[str] = []
    if palette is None:
        lines.append(":root {")
        lines.append("  /* Preview-only neutral fallback: tokens.json compiled no valid color tokens. */")
    else:
        lines.append(":root {")
        lines.append("  /* Preview roles mapped from compiled color tokens; no ad-hoc palette. */")
    role_order = [
        ("field", "field"),
        ("ink", "ink"),
        ("surface", "surface"),
        ("muted", "muted"),
        ("line", "line"),
        ("accent", "accent"),
        ("on_accent", "on-accent"),
        ("accent_deep", "accent-deep"),
        ("danger", "danger"),
        ("focus", "focus"),
    ]
    for role, css_suffix in role_order:
        value = var_value(palette[role] if palette else None, fallback[role], palette is not None)
        lines.append("  --pv-%s: %s;" % (css_suffix, value))
    lines.append("}")
    return "\n".join(lines)


def pick_scale_var(
    tokens: Dict[str, Dict[str, Any]],
    fallback: str,
    candidates: Sequence[str],
) -> str:
    for name in candidates:
        if name in tokens:
            return "var(%s)" % tokens[name]["css_var"]
    return fallback


def build_preview_scale_block(compiler: TokenCompiler) -> str:
    spacing = compiler.spacing
    radii = compiler.radii
    motion = compiler.motion
    lines: List[str] = []
    lines.append(":root {")
    lines.append("  /* Preview spacing/radius/motion roles use declared tokens when present; fallbacks are preview scaffolding. */")
    space_roles = [
        ("2xs", ["2xs", "xs"], "0.25rem"),
        ("xs", ["xs", "sm"], "0.5rem"),
        ("sm", ["sm", "md"], "0.75rem"),
        ("md", ["md", "base", "sm", "lg"], "1rem"),
        ("lg", ["lg", "xl", "md"], "1.5rem"),
        ("xl", ["xl", "2xl", "lg"], "2.5rem"),
        ("2xl", ["2xl", "3xl", "xl"], "4rem"),
    ]
    for role, names, fallback in space_roles:
        lines.append("  --pv-space-%s: %s;" % (role, pick_scale_var(spacing, fallback, names)))
    radius_roles = [
        ("none", ["none", "sharp"], "0px"),
        ("sm", ["sm", "xs", "md"], "2px"),
        ("md", ["md", "sm", "lg"], "6px"),
        ("lg", ["lg", "md", "xl"], "14px"),
        ("pill", ["pill", "full", "round"], "999px"),
    ]
    for role, names, fallback in radius_roles:
        lines.append("  --pv-radius-%s: %s;" % (role, pick_scale_var(radii, fallback, names)))
    lines.append(
        "  --pv-motion-fast: %s;"
        % pick_scale_var(motion, "120ms", ["duration-fast", "fast", "duration-micro", "micro"])
    )
    lines.append(
        "  --pv-motion-base: %s;"
        % pick_scale_var(motion, "220ms", ["duration-base", "base", "duration-medium", "medium", "duration-normal"])
    )
    lines.append(
        "  --pv-motion-ease: %s;"
        % pick_scale_var(motion, "cubic-bezier(0.22, 1, 0.36, 1)", ["ease-out", "ease", "standard"])
    )
    lines.append("}")
    return "\n".join(lines)


PREVIEW_STYLES = r"""
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
  margin: 0;
  background: var(--pv-field);
  color: var(--pv-ink);
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  font-size: 16px;
  line-height: 1.5;
}
::selection { background: var(--pv-accent); color: var(--pv-on-accent); }
:focus-visible { outline: 2px solid var(--pv-focus); outline-offset: 3px; }
a { color: var(--pv-accent); text-underline-offset: 0.18em; }
code, pre, .pv-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
.skip-link {
  position: absolute; left: -9999px; top: 0; z-index: 20;
  background: var(--pv-field); color: var(--pv-ink);
  padding: var(--pv-space-sm) var(--pv-space-md); border: 1px solid var(--pv-ink);
}
.skip-link:focus { left: var(--pv-space-sm); top: var(--pv-space-sm); }
.pv-shell {
  max-width: 76rem; margin: 0 auto;
  padding: var(--pv-space-xl) var(--pv-space-md) var(--pv-space-2xl);
}
.pv-head { border-bottom: 1px solid var(--pv-line); padding-bottom: var(--pv-space-lg); margin-bottom: var(--pv-space-xl); }
.pv-head h1 {
  margin: 0 0 var(--pv-space-sm);
  font-size: clamp(1.75rem, 4vw, 2.75rem); line-height: 1.05; letter-spacing: -0.02em;
  text-wrap: balance; overflow-wrap: anywhere;
}
.pv-world { max-width: 62ch; margin: 0 0 var(--pv-space-md); color: var(--pv-muted); font-size: 1.0625rem; overflow-wrap: anywhere; }
.pv-meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--pv-space-xs) var(--pv-space-md); margin: 0; font-size: 0.8125rem; color: var(--pv-muted); }
.pv-status { display: inline-flex; align-items: center; gap: 0.35em; padding: 0.15em 0.6em; border-radius: var(--pv-radius-pill); border: 1px solid currentColor; font-weight: 700; }
.pv-status--ok { color: var(--pv-ink); }
.pv-status--fail { color: var(--pv-danger); }
.pv-section { margin: 0 0 var(--pv-space-2xl); }
.pv-section > h2 { margin: 0 0 var(--pv-space-sm); font-size: 1.3rem; line-height: 1.2; letter-spacing: -0.01em; text-wrap: balance; }
.pv-demo > h3 { margin: 0 0 var(--pv-space-sm); font-size: 1rem; line-height: 1.25; }
.pv-note { max-width: 74ch; margin: 0 0 var(--pv-space-md); color: var(--pv-muted); font-size: 0.875rem; overflow-wrap: anywhere; }
.pv-list { margin: 0 0 var(--pv-space-md); padding-left: 1.25rem; }
.pv-list li { margin-bottom: var(--pv-space-2xs); overflow-wrap: anywhere; }
.pv-problems { border: 1px solid var(--pv-danger); border-radius: var(--pv-radius-md); background: var(--pv-surface); padding: var(--pv-space-md); margin: 0 0 var(--pv-space-xl); }
.pv-problems h2 { margin: 0 0 var(--pv-space-xs); font-size: 1.1rem; }
.pv-problems h3 { margin: var(--pv-space-sm) 0 var(--pv-space-2xs); font-size: 0.9rem; }
.pv-problems .is-error { color: var(--pv-danger); }
.pv-problems .is-warn { color: var(--pv-muted); }

.pv-swatches { display: grid; grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr)); gap: var(--pv-space-sm); margin: 0; padding: 0; list-style: none; }
.swatch { min-width: 0; border: 1px solid var(--pv-line); border-radius: var(--pv-radius-md); overflow: hidden; background: var(--pv-surface); }
.swatch__chip { display: block; height: 4.25rem; border-bottom: 1px solid var(--pv-line); }
.swatch__body { display: block; padding: var(--pv-space-xs); }
.swatch__name { display: block; font-size: 0.75rem; overflow-wrap: anywhere; }
.swatch__val { display: block; margin-top: 0.15rem; font-size: 0.75rem; color: var(--pv-muted); overflow-wrap: anywhere; }

.pv-type-list { display: grid; gap: var(--pv-space-md); }
.type-card { min-width: 0; border: 1px solid var(--pv-line); border-radius: var(--pv-radius-md); background: var(--pv-surface); padding: var(--pv-space-md); }
.type-card__meta { display: flex; flex-wrap: wrap; gap: 0.3em 0.85em; margin: 0 0 var(--pv-space-sm); font-size: 0.75rem; color: var(--pv-muted); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; overflow-wrap: anywhere; }
.type-card__sample { margin: 0; overflow-wrap: anywhere; }

.pv-components { display: grid; gap: var(--pv-space-lg); grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr)); align-items: start; }
.pv-demo { min-width: 0; }
.pv-row { display: flex; flex-wrap: wrap; gap: var(--pv-space-sm); align-items: center; }
.pv-stack { display: grid; gap: var(--pv-space-md); }

.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 0.5em;
  min-height: 44px; padding: 0.65rem 1.1rem;
  border: 1px solid transparent; border-radius: var(--pv-radius-sm);
  background: transparent; color: var(--pv-ink);
  font: inherit; font-weight: 700; line-height: 1.1; text-decoration: none; cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.btn:disabled { cursor: not-allowed; }
@media (hover: hover) and (pointer: fine) {
  .btn--primary:not(:disabled):hover { background: var(--pv-accent-deep); border-color: var(--pv-accent-deep); }
  .btn--secondary:not(:disabled):hover { background: var(--pv-surface); }
  .btn--ghost:not(:disabled):hover { text-decoration-thickness: 2px; }
}
@media (prefers-reduced-motion: no-preference) {
  .btn {
    transition:
      background-color var(--pv-motion-fast) var(--pv-motion-ease),
      border-color var(--pv-motion-fast) var(--pv-motion-ease),
      color var(--pv-motion-fast) var(--pv-motion-ease),
      transform var(--pv-motion-fast) var(--pv-motion-ease);
  }
}
.btn:active:not(:disabled) { transform: translateY(1px); }
.btn--primary { background: var(--pv-accent); border-color: var(--pv-accent); color: var(--pv-on-accent); }
.btn--secondary { background: transparent; border-color: var(--pv-ink); color: var(--pv-ink); }
.btn--ghost { border-color: transparent; color: var(--pv-accent); text-decoration: underline; }
.btn--primary:disabled { background: var(--pv-field); border-color: var(--pv-line); border-style: dashed; color: var(--pv-muted); transform: none; }

.tabs { min-width: 0; margin: 0; padding: var(--pv-space-md); border: 1px solid var(--pv-line); border-radius: var(--pv-radius-md); background: var(--pv-surface); }
.tabs legend { padding: 0 0.35em; font-size: 0.8125rem; font-weight: 700; }
.tabs__input { position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0; }
.tabs__labels { display: flex; flex-wrap: wrap; gap: 0.25rem; align-items: flex-end; border-bottom: 1px solid var(--pv-line); margin-bottom: var(--pv-space-md); }
.tabs__tab { display: inline-flex; align-items: center; min-height: 44px; padding: 0.5rem 0.9rem; margin-bottom: -1px; border: 1px solid transparent; border-bottom: 0; border-radius: var(--pv-radius-sm) var(--pv-radius-sm) 0 0; color: var(--pv-muted); font-size: 0.875rem; font-weight: 700; cursor: pointer; }
.tabs__panel { display: none; }
.tabs__panel h3 { margin: 0 0 var(--pv-space-xs); font-size: 1rem; line-height: 1.25; }
.tabs__panel p { margin: 0; max-width: 64ch; color: var(--pv-muted); overflow-wrap: anywhere; }
#pv-tab-1:checked ~ .tabs__labels label[for="pv-tab-1"],
#pv-tab-2:checked ~ .tabs__labels label[for="pv-tab-2"],
#pv-tab-3:checked ~ .tabs__labels label[for="pv-tab-3"] { background: var(--pv-field); border-color: var(--pv-line); color: var(--pv-ink); }
#pv-tab-1:checked ~ .tabs__panel--1,
#pv-tab-2:checked ~ .tabs__panel--2,
#pv-tab-3:checked ~ .tabs__panel--3 { display: block; }
#pv-tab-1:focus-visible ~ .tabs__labels label[for="pv-tab-1"],
#pv-tab-2:focus-visible ~ .tabs__labels label[for="pv-tab-2"],
#pv-tab-3:focus-visible ~ .tabs__labels label[for="pv-tab-3"] { outline: 2px solid var(--pv-focus); outline-offset: 2px; }

.field { display: grid; gap: 0.35rem; max-width: 27rem; margin: 0 0 var(--pv-space-md); }
.field label { font-size: 0.875rem; font-weight: 700; }
.field input[type="email"], .field input[type="text"] {
  width: 100%; min-height: 44px; padding: 0.65rem 0.75rem;
  border: 1px solid var(--pv-line); border-radius: var(--pv-radius-sm);
  background: var(--pv-field); color: var(--pv-ink); font: inherit; font-size: 1rem;
  caret-color: var(--pv-accent);
}
.field input::placeholder { color: var(--pv-muted); opacity: 1; }
.field input[aria-invalid="true"] { border-color: var(--pv-danger); border-width: 2px; padding: calc(0.65rem - 1px) calc(0.75rem - 1px); }
.field input:focus-visible { outline: 2px solid var(--pv-focus); outline-offset: 2px; border-color: var(--pv-focus); }
.field__help { margin: 0; font-size: 0.8125rem; color: var(--pv-muted); }
.field__error { margin: 0; font-size: 0.8125rem; font-weight: 600; color: var(--pv-danger); }
.check { display: flex; align-items: center; gap: 0.6rem; min-height: 44px; font-size: 0.9375rem; }
.check input { width: 1.15rem; height: 1.15rem; accent-color: var(--pv-accent); }

.card { max-width: 36rem; border: 1px solid var(--pv-line); border-top: 4px solid var(--pv-accent); border-radius: var(--pv-radius-md); background: var(--pv-surface); padding: var(--pv-space-md); }
.card h3 { margin: 0 0 var(--pv-space-xs); font-size: 1.125rem; line-height: 1.2; overflow-wrap: anywhere; }
.card p { margin: 0 0 var(--pv-space-sm); color: var(--pv-muted); overflow-wrap: anywhere; }
.card a { font-weight: 700; }

.ticket { position: relative; display: flex; flex-wrap: wrap; max-width: 36rem; background: var(--pv-accent); color: var(--pv-on-accent); border-radius: var(--pv-radius-sm); }
.ticket__body { flex: 1 1 15rem; min-width: 0; padding: var(--pv-space-md); }
.ticket__stub { flex: 0 1 8.5rem; min-width: 0; padding: var(--pv-space-md); border-left: 2px dashed currentColor; display: grid; align-content: center; gap: 0.2rem; }
.ticket::before, .ticket::after { content: ""; position: absolute; top: 50%; width: 1.2rem; height: 1.2rem; border-radius: 50%; background: var(--pv-field); transform: translateY(-50%); }
.ticket::before { left: -0.6rem; }
.ticket::after { right: -0.6rem; }
.ticket__title { margin: 0 0 var(--pv-space-2xs); font-size: 1.25rem; line-height: 1.15; overflow-wrap: anywhere; }
.ticket__meta { margin: 0 0 var(--pv-space-xs); font-size: 0.8425rem; overflow-wrap: anywhere; }
.ticket a { color: inherit; font-weight: 700; }
.ticket__stub span, .ticket__stub strong { overflow-wrap: anywhere; }

.pv-table-wrap { overflow-x: auto; border: 1px solid var(--pv-line); border-radius: var(--pv-radius-md); background: var(--pv-surface); }
.pv-table { width: 100%; min-width: 46rem; border-collapse: collapse; font-size: 0.875rem; }
.pv-table th, .pv-table td { padding: var(--pv-space-xs) var(--pv-space-sm); text-align: left; vertical-align: top; border-bottom: 1px solid var(--pv-line); }
.pv-table tbody tr:last-child td { border-bottom: 0; }
.pv-table th { font-size: 0.72rem; letter-spacing: 0.05em; text-transform: uppercase; white-space: nowrap; }
.pv-pair { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem 0.55rem; }
.pv-chip { width: 1.4rem; height: 1.4rem; flex: none; border-radius: 50%; border: 1px solid var(--pv-line); }
.pv-badge { display: inline-block; padding: 0.1em 0.55em; border: 1px solid currentColor; border-radius: var(--pv-radius-pill); font-size: 0.72rem; font-weight: 700; white-space: nowrap; }
.pv-badge--pass { color: var(--pv-ink); }
.pv-badge--fail { color: var(--pv-danger); }
.pv-badge--tier { color: var(--pv-muted); }
.pv-error { display: block; margin-top: 0.25rem; color: var(--pv-danger); font-size: 0.78rem; }

.pv-foot { margin-top: var(--pv-space-2xl); padding-top: var(--pv-space-md); border-top: 1px solid var(--pv-line); color: var(--pv-muted); font-size: 0.8125rem; }
.pv-foot p { margin: 0; max-width: 80ch; }
@media (prefers-reduced-motion: reduce) {
  .btn { transition: none; }
  .btn:active:not(:disabled) { transform: none; }
}
"""


def html_escape(value: Any) -> str:
    return html.escape(str(value), quote=True)


def build_preview(compiler: TokenCompiler, report: Dict[str, Any]) -> str:
    doc = compiler.doc
    name = doc.get("name") if isinstance(doc.get("name"), str) and doc.get("name").strip() else "Token Preview"
    world = doc.get("world") if isinstance(doc.get("world"), str) and doc.get("world").strip() else None
    description = (
        doc.get("description") if isinstance(doc.get("description"), str) and doc.get("description").strip() else None
    )
    palette = compiler.preview_palette()
    color_scheme = "light"
    if palette is not None:
        field_rec = compiler.colors.get(palette["field"], {})
        if field_rec.get("opaque") and field_rec.get("value"):
            if relative_luminance(field_rec["value"]) < 0.4:
                color_scheme = "dark"
    counts = report["counts"]
    csum = report["contrastSummary"]
    errors = report["errors"]
    warnings = report["warnings"]
    css_usage = report.get("cssUsage")

    parts: List[str] = []
    add = parts.append

    add("<!DOCTYPE html>\n")
    add('<html lang="en">\n<head>\n<meta charset="utf-8">\n')
    add('<meta name="viewport" content="width=device-width, initial-scale=1">\n')
    add('<meta name="color-scheme" content="%s">\n' % html_escape(color_scheme))
    add("<meta name=\"generator\" content=\"tokens_preview.py (zero-JS standalone preview)\">\n")
    add("<title>%s — Token Preview</title>\n" % html_escape(name))
    add("<style>\n")
    add("/* Generated by %s — DO NOT EDIT. Edit tokens.json and regenerate. */\n" % TOOL_NAME)
    add("/* 1. Inline compiled tokens (same values as tokens.css). */\n")
    add(render_root_block(compiler.css_vars) if compiler.css_vars else ":root {\n  /* no valid tokens compiled */\n}")
    add("\n\n/* 2. Preview roles mapped to compiled tokens. */\n")
    add(build_preview_palette_block(palette))
    add("\n\n/* 3. Preview spacing / radius / motion roles. */\n")
    add(build_preview_scale_block(compiler))
    add("\n\n/* 4. Preview chrome and component specimens. */\n")
    add(PREVIEW_STYLES)
    add("\n/* 5. Typography role specimens (declared values only; no web fonts are fetched). */\n")
    for role in compiler.typography.values():
        declarations = []
        for field in TYPO_STYLE_FIELDS:
            if field in role["style"]:
                declarations.append("  %s: %s;" % (TYPO_CSS_PROP[field], role["style"][field]))
        add(".type-%s {\n%s\n}\n" % (role["name"], "\n".join(declarations)))
    add("</style>\n</head>\n<body>\n")
    add('<a class="skip-link" href="#pv-main">Skip to preview content</a>\n')
    add('<main id="pv-main" class="pv-shell">\n')

    # Header ---------------------------------------------------------------------------
    status_ok = not errors
    status_text = "PASS — 0 errors" if status_ok else "FAILED — %d error%s" % (len(errors), "" if len(errors) == 1 else "s")
    if warnings:
        status_text += ", %d warning%s" % (len(warnings), "" if len(warnings) == 1 else "s")
    add('<header class="pv-head">\n')
    add("  <h1>%s</h1>\n" % html_escape(name))
    if world:
        add('  <p class="pv-world">%s</p>\n' % html_escape(world))
    if description:
        add('  <p class="pv-note">%s</p>\n' % html_escape(description))
    meta_bits = [
        "%d colour%s (%d alias%s)"
        % (
            counts["color"],
            "" if counts["color"] == 1 else "s",
            counts["colorAliases"],
            "" if counts["colorAliases"] == 1 else "es",
        ),
        "%d typography role%s" % (counts["typographyRoles"], "" if counts["typographyRoles"] == 1 else "s"),
        "%d spacing" % counts["spacing"],
        "%d radii" % counts["radii"],
        "%d motion" % counts["motion"],
        "%d contrast pair%s" % (counts["contrastPairs"], "" if counts["contrastPairs"] == 1 else "s"),
        "%d CSS variable%s" % (counts["cssVariables"], "" if counts["cssVariables"] == 1 else "s"),
    ]
    add('  <p class="pv-meta">\n')
    add('    <span class="pv-status %s">%s</span>\n' % ("pv-status--ok" if status_ok else "pv-status--fail", html_escape(status_text)))
    add("    <span>%s</span>\n" % html_escape(" · ".join(meta_bits)))
    add("    <span>Generated %s</span>\n" % html_escape(report["generatedAt"]))
    add("    <span>Zero JS · inline tokens · no external requests</span>\n")
    add("  </p>\n</header>\n")

    # Validation report ----------------------------------------------------------------
    if errors or warnings:
        add('<section class="pv-section pv-problems" aria-labelledby="pv-validation">\n')
        add('  <h2 id="pv-validation">Validation report</h2>\n')
        if errors:
            add('  <h3 class="is-error">%d error%s — exit code 1 unless --no-fail</h3>\n' % (len(errors), "" if len(errors) == 1 else "s"))
            add('  <ul class="pv-list is-error">\n')
            for message in errors:
                add("    <li>%s</li>\n" % html_escape(message))
            add("  </ul>\n")
        if warnings:
            add('  <h3 class="is-warn">%d warning%s — do not fail the run</h3>\n' % (len(warnings), "" if len(warnings) == 1 else "s"))
            add('  <ul class="pv-list is-warn">\n')
            for message in warnings:
                add("    <li>%s</li>\n" % html_escape(message))
            add("  </ul>\n")
        add("</section>\n")

    # Colour tokens --------------------------------------------------------------------
    valid_colors = [rec for rec in compiler.colors.values() if rec.get("value")]
    add('<section class="pv-section" aria-labelledby="pv-colors">\n')
    add('  <h2 id="pv-colors">Colour tokens</h2>\n')
    if valid_colors:
        add('  <p class="pv-note">Every compiled color token with its resolved hex value. Aliases compile to <code>var(--color-…)</code> and show the resolved target. Swatches consume the inline token variables; no value is typed into this page.</p>\n')
        add('  <ul class="pv-swatches">\n')
        for rec in valid_colors:
            alias_note = ""
            if rec.get("is_alias") and rec.get("alias_name"):
                alias_note = " · alias of %s" % rec["alias_name"]
            add('    <li class="swatch">\n')
            add('      <span class="swatch__chip" style="background: var(--color-%s)" aria-hidden="true"></span>\n' % html_escape(rec["name"]))
            add('      <span class="swatch__body">\n')
            add('        <code class="swatch__name">--color-%s</code>\n' % html_escape(rec["name"]))
            add('        <span class="swatch__val">%s%s</span>\n' % (html_escape(rec["value"]), html_escape(alias_note)))
            add("      </span>\n    </li>\n")
        add("  </ul>\n")
    else:
        add('  <p class="pv-note">No valid color tokens were compiled — see the validation report above.</p>\n')
    add("</section>\n")

    # Typography -----------------------------------------------------------------------
    add('<section class="pv-section" aria-labelledby="pv-type">\n')
    add('  <h2 id="pv-type">Typography roles</h2>\n')
    if compiler.typography:
        add('  <p class="pv-note">Each specimen uses only the declared role values (family, size, weight, leading, tracking, transform). No web fonts are fetched: a declared family renders only if it is installed locally, otherwise the declared fallback stack applies. Sizes are shown as declared, not scaled to this page.</p>\n')
        add('  <div class="pv-type-list">\n')
        for role in compiler.typography.values():
            sample = role["meta"].get("sample") or "Type specimen — The quick brown fox jumps over the lazy dog. 0123456789"
            add('    <div class="type-card">\n')
            add('      <p class="type-card__meta">\n')
            add("        <span>role: %s</span>\n" % html_escape(role["name"]))
            for field in TYPO_STYLE_FIELDS:
                if field in role["style"]:
                    add("        <span>%s: %s</span>\n" % (html_escape(TYPO_CSS_PROP[field]), html_escape(role["style"][field])))
            if role["meta"].get("role"):
                add("        <span>use: %s</span>\n" % html_escape(role["meta"]["role"]))
            add("      </p>\n")
            add('      <p class="type-card__sample type-%s">%s</p>\n' % (role["name"], html_escape(sample)))
            add("    </div>\n")
        add("  </div>\n")
    else:
        add('  <p class="pv-note">No typography roles were compiled.</p>\n')
    add("</section>\n")

    # Components -----------------------------------------------------------------------
    add('<section class="pv-section" aria-labelledby="pv-components">\n')
    add('  <h2 id="pv-components">Component specimens</h2>\n')
    add('  <p class="pv-note">Specimens consume the inline token variables only. Hover, focus-visible, active and disabled states are live on native controls with zero JavaScript. The radio tabs are a CSS-only state demo; production tabs and menus still need the component accessibility contract. Sample copy is demonstration text, not your brand voice.</p>\n')
    add('  <div class="pv-components">\n')

    # Buttons
    add('    <div class="pv-demo">\n')
    add("      <h3>Buttons &amp; states</h3>\n")
    add('      <div class="pv-row">\n')
    add('        <button type="button" class="btn btn--primary">Reserve a seat</button>\n')
    add('        <button type="button" class="btn btn--secondary">Read programme</button>\n')
    add('        <a class="btn btn--ghost" href="#pv-contrast">See contrast table</a>\n')
    add('        <button type="button" class="btn btn--primary" disabled>Box office closed</button>\n')
    add("      </div>\n")
    add('      <p class="pv-note" style="margin-top: var(--pv-space-sm); margin-bottom: 0">Tab through the controls to see the focus ring; hover and press are live. The disabled button swaps to token colors instead of fading the whole control; hover variants sit behind <code>@media (hover: hover)</code> and transitions behind <code>prefers-reduced-motion: no-preference</code>.</p>\n')
    add("    </div>\n")

    # Inputs
    add('    <div class="pv-demo">\n')
    add("      <h3>Input, help &amp; error states</h3>\n")
    add('      <div class="field">\n')
    add('        <label for="pv-email">Email for the playbill</label>\n')
    add('        <input id="pv-email" name="pv-email" type="email" autocomplete="email" placeholder="name@example.com" aria-describedby="pv-email-help">\n')
    add('        <p class="field__help" id="pv-email-help">One programme note per premiere; nothing else is sent.</p>\n')
    add("      </div>\n")
    add('      <div class="field">\n')
    add('        <label for="pv-email-error">Email for the playbill</label>\n')
    add('        <input id="pv-email-error" name="pv-email-error" type="email" value="not-an-email" aria-invalid="true" aria-describedby="pv-email-error-msg">\n')
    add('        <p class="field__error" id="pv-email-error-msg">Enter an email address with an @ so the programme reaches you.</p>\n')
    add("      </div>\n")
    add('      <label class="check" for="pv-notes"><input id="pv-notes" type="checkbox" checked> Send opening-night notes too</label>\n')
    add("    </div>\n")

    # Tabs
    add('    <div class="pv-demo">\n')
    add('      <fieldset class="tabs">\n')
    add("        <legend>Radio tabs — CSS-only state demo</legend>\n")
    add('        <input class="tabs__input" type="radio" name="pv-tabs" id="pv-tab-1" checked>\n')
    add('        <input class="tabs__input" type="radio" name="pv-tabs" id="pv-tab-2">\n')
    add('        <input class="tabs__input" type="radio" name="pv-tabs" id="pv-tab-3">\n')
    add('        <div class="tabs__labels">\n')
    add('          <label class="tabs__tab" for="pv-tab-1">Overview</label>\n')
    add('          <label class="tabs__tab" for="pv-tab-2">Tokens</label>\n')
    add('          <label class="tabs__tab" for="pv-tab-3">States</label>\n')
    add("        </div>\n")
    add('        <div class="tabs__panel tabs__panel--1">\n')
    add("          <h3>Selected tab</h3>\n")
    add("          <p>The active tab switches to the field token and a full border; inactive tabs stay muted until hovered, focused or selected. Arrow keys move between radio options natively.</p>\n")
    add("        </div>\n")
    add('        <div class="tabs__panel tabs__panel--2">\n')
    add("          <h3>Token-driven surface</h3>\n")
    add("          <p>The panel uses the surface token, a line token border and radius tokens. Change <code>tokens.json</code> and every state follows after regeneration.</p>\n")
    add("        </div>\n")
    add('        <div class="tabs__panel tabs__panel--3">\n')
    add("          <h3>Focus stays visible</h3>\n")
    add("          <p>The focus ring is painted with the focus token and offset so it stays legible on the panel and the tab bar.</p>\n")
    add("        </div>\n")
    add("      </fieldset>\n")
    add("    </div>\n")

    # Card
    add('    <div class="pv-demo">\n')
    add("      <h3>Surface card</h3>\n")
    add('      <article class="card">\n')
    add("        <h3>A sheet pinned to the board</h3>\n")
    add("        <p>Surface, rule, accent and text colors all come from token variables. The accent top rule is one deliberate move, not a decorative gradient.</p>\n")
    add('        <a href="#pv-contrast">Check the computed contrast</a>\n')
    add("      </article>\n")
    add("    </div>\n")

    # Ticket
    add('    <div class="pv-demo">\n')
    add("      <h3>Ticket with stub</h3>\n")
    add('      <div class="ticket">\n')
    add('        <div class="ticket__body">\n')
    add('          <p class="ticket__title">Box-office ticket</p>\n')
    add('          <p class="ticket__meta">Accent field, on-accent text, notch cut-outs painted with the field token.</p>\n')
    add('          <a href="#pv-contrast">Reserve this seat</a>\n')
    add("        </div>\n")
    add('        <div class="ticket__stub">\n')
    add("          <span>Admit one</span>\n")
    add("          <strong>Row F · 12</strong>\n")
    add("        </div>\n")
    add("      </div>\n")
    add("    </div>\n")

    add("  </div>\n</section>\n")

    # Contrast table -------------------------------------------------------------------
    add('<section class="pv-section" aria-labelledby="pv-contrast">\n')
    add('  <h2 id="pv-contrast">Contrast checks (computed)</h2>\n')
    if compiler.contrasts:
        add('  <p class="pv-note">%d of %d pairs pass%s. Ratios are computed by <code>%s</code> from resolved opaque sRGB hex values using the WCAG 2.x relative-luminance formula; nothing in this table is estimated. <strong>Required</strong> is the pair\'s <code>min</code>, or 4.5:1 normally and 3.0:1 when <code>large</code> is true. <strong>Result</strong> compares the unrounded ratio with that requirement. <strong>WCAG tier</strong> is the size-based text tier reached (AA 4.5 / large 3.0; AAA 7 / large 4.5) and is independent of a custom <code>min</code>. Translucent colors, gradients and text over media are not evaluated here.</p>\n' % (
            csum["passed"],
            csum["total"],
            "" if csum["failed"] == 0 and csum["errors"] == 0 else (" (%d failing, %d error%s)" % (csum["failed"], csum["errors"], "" if csum["errors"] == 1 else "s")),
            TOOL_NAME,
        ))
        add('  <div class="pv-table-wrap" role="region" aria-label="Computed contrast checks" tabindex="0">\n')
        add('    <table class="pv-table">\n')
        add("      <thead>\n        <tr><th scope=\"col\">Pair</th><th scope=\"col\">Colours</th><th scope=\"col\">Ratio</th><th scope=\"col\">Required</th><th scope=\"col\">Result</th><th scope=\"col\">WCAG tier</th></tr>\n      </thead>\n")
        add("      <tbody>\n")
        for item in compiler.contrasts:
            add("        <tr>\n")
            if item.get("error"):
                add('          <td><span class="pv-pair">%s</span><span class="pv-error">%s</span></td>\n' % (html_escape(item["label"]), html_escape(item["error"])))
                colors_cell = "—"
                add("          <td>%s</td>\n" % colors_cell)
                add("          <td>—</td>\n")
                req = item.get("required")
                add("          <td>%s</td>\n" % (("%.1f:1" % req) if isinstance(req, (int, float)) else "—"))
                add('          <td><span class="pv-badge pv-badge--fail">ERROR</span></td>\n')
                add("          <td>—</td>\n")
            else:
                fg_name = item["fg"].split(".", 1)[1] if isinstance(item.get("fg"), str) else ""
                bg_name = item["bg"].split(".", 1)[1] if isinstance(item.get("bg"), str) else ""
                add('          <td><span class="pv-pair">%s</span></td>\n' % html_escape(item["label"]))
                add('          <td><span class="pv-pair"><span class="pv-chip" style="background: var(--color-%s)" aria-hidden="true"></span><span class="pv-mono">%s</span><span class="pv-chip" style="background: var(--color-%s)" aria-hidden="true"></span><span class="pv-mono">%s</span></span></td>\n' % (html_escape(fg_name), html_escape(item["fgHex"] or ""), html_escape(bg_name), html_escape(item["bgHex"] or "")))
                add('          <td class="pv-mono">%s:1</td>\n' % ("%.2f" % item["ratio"]))
                req = item["required"]
                req_text = "%s:1" % format_min(req)
                large_note = " · large" if item.get("large") else ""
                add('          <td class="pv-mono">%s%s</td>\n' % (html_escape(req_text), large_note))
                result_class = "pv-badge--pass" if item["pass"] else "pv-badge--fail"
                result_text = "PASS" if item["pass"] else "FAIL"
                add('          <td><span class="pv-badge %s">%s</span></td>\n' % (result_class, result_text))
                level = item.get("level") or "Fail"
                if level in ("AAA", "AA"):
                    add('          <td><span class="pv-badge pv-badge--tier">%s</span></td>\n' % html_escape(level))
                else:
                    add('          <td><span class="pv-badge pv-badge--tier">Below AA</span></td>\n')
            add("        </tr>\n")
        add("      </tbody>\n    </table>\n  </div>\n")
    else:
        add('  <p class="pv-note">No <code>contrast_pairs</code> were declared, so no contrast was computed and no AA/AAA claim is made on this page.</p>\n')
    add("</section>\n")

    # CSS usage ------------------------------------------------------------------------
    if isinstance(css_usage, dict) and css_usage.get("checked"):
        add('<section class="pv-section" aria-labelledby="pv-css">\n')
        add('  <h2 id="pv-css">CSS consumption check</h2>\n')
        add('  <p class="pv-note">Checked <code>%s</code>: %d token variables defined, %d custom properties referenced, %d unused defined token variables, %d undefined references%s.</p>\n' % (
            html_escape(css_usage.get("cssFile", "")),
            css_usage.get("definedCount", 0),
            css_usage.get("usedCount", 0),
            len(css_usage.get("unusedDefined", [])),
            len(css_usage.get("undefinedUsed", [])),
            ("; %d locally declared custom properties accepted" % len(css_usage.get("locallyDefined", []))) if css_usage.get("locallyDefined") else "",
        ))
        if css_usage.get("undefinedUsedDetail"):
            add('  <h3>Undefined references <span class="pv-badge pv-badge--fail">FAIL</span></h3>\n')
            add('  <ul class="pv-list">\n')
            for detail in css_usage["undefinedUsedDetail"]:
                lines = ", ".join(str(n) for n in detail.get("lines", []))
                add('    <li><code>%s</code> — line%s %s</li>\n' % (html_escape(detail["name"]), "" if len(detail.get("lines", [])) == 1 else "s", html_escape(lines)))
            add("  </ul>\n")
        if css_usage.get("unusedDefined"):
            add("  <h3>Defined token variables not used in this file</h3>\n")
            add('  <ul class="pv-list pv-mono">\n')
            for var_name in css_usage["unusedDefined"]:
                add("    <li>%s</li>\n" % html_escape(var_name))
            add("  </ul>\n")
        if not css_usage.get("undefinedUsed") and not css_usage.get("unusedDefined"):
            add('  <p class="pv-note">Every defined token variable is consumed and no undefined variable is referenced.</p>\n')
        add("</section>\n")

    # Footer ---------------------------------------------------------------------------
    add('<footer class="pv-foot">\n')
    add("  <p>Generated by <code>%s</code> at %s. Zero JavaScript, inline tokens, no external requests and no web fonts fetched. Ratios and badges above come from the same run as <code>tokens.css</code> and <code>tokens-report.json</code>.</p>\n" % (TOOL_NAME, html_escape(report["generatedAt"])))
    add("</footer>\n</main>\n</body>\n</html>\n")
    return "".join(parts)


# --------------------------------------------------------------------------------------
# CSS usage check
# --------------------------------------------------------------------------------------


def strip_css_comments_keep_lines(css_text: str) -> str:
    return re.sub(r"/\*.*?\*/", lambda match: "\n" * match.group(0).count("\n"), css_text, flags=re.S)


def analyze_css_usage(css_text: str, defined_vars: Sequence[str]) -> Dict[str, Any]:
    cleaned = strip_css_comments_keep_lines(css_text)
    used_map: Dict[str, set] = {}
    local_defs = set()
    for lineno, line in enumerate(cleaned.splitlines(), 1):
        for match in VAR_USE_RE.finditer(line):
            used_map.setdefault(match.group(1), set()).add(lineno)
        for match in VAR_DEF_RE.finditer(line):
            local_defs.add(match.group(1))

    defined = set(defined_vars)
    used = set(used_map)
    allowed = defined | local_defs
    unused = sorted(defined - used)
    undefined = sorted(used - allowed)
    detail = [{"name": name, "lines": sorted(used_map[name])} for name in undefined]
    return {
        "definedCount": len(defined),
        "usedCount": len(used),
        "used": sorted(used),
        "unusedDefined": unused,
        "undefinedUsed": undefined,
        "undefinedUsedDetail": detail,
        "locallyDefined": sorted(local_defs - defined),
    }


# --------------------------------------------------------------------------------------
# CLI
# --------------------------------------------------------------------------------------


class Parser(argparse.ArgumentParser):
    def error(self, message: str) -> None:
        self.print_usage(sys.stderr)
        self.exit(2, f"{self.prog}: error: {message}\nHINT: run `{self.prog} --help` to see valid options\n")


def parse_args(argv: Optional[Sequence[str]] = None) -> argparse.Namespace:
    parser = Parser(
        prog=TOOL_NAME,
        description="Validate design tokens, compute WCAG contrast, and emit tokens.css + a zero-JS preview.html.",
        epilog=(
            "Exit codes: 0 valid; 1 validation errors, contrast failures or undefined CSS vars "
            "(suppressed by --no-fail); 2 CLI, IO or JSON parse error."
        ),
    )
    parser.add_argument("--tokens", required=True, metavar="tokens.json", help="path to the token manifest (JSON)")
    parser.add_argument("--out", required=True, metavar="DIR", help="directory for tokens.css, preview.html and tokens-report.json")
    parser.add_argument("--css", metavar="PATH", help="optional CSS file whose var(--token) usage is checked against defined tokens")
    parser.add_argument("--no-fail", action="store_true", help="always exit 0 after writing artifacts when validation or contrast fails")
    return parser.parse_args(argv)


def main(argv: Optional[Sequence[str]] = None) -> int:
    args = parse_args(argv)
    tokens_path = Path(args.tokens)
    out_dir = Path(args.out)

    if not tokens_path.is_file():
        print("error: tokens file not found: %s" % tokens_path, file=sys.stderr)
        print("HINT: pass --tokens <path/to/tokens.json> or check the file exists", file=sys.stderr)
        return 2
    try:
        raw_text = tokens_path.read_text(encoding="utf-8-sig")
    except OSError as exc:
        print("error: cannot read tokens file %s: %s" % (tokens_path, exc), file=sys.stderr)
        print("HINT: check the tokens file permissions and path", file=sys.stderr)
        return 2

    tracker = DuplicateKeyTracker()
    try:
        doc = json.loads(raw_text, object_pairs_hook=tracker.hook)
    except json.JSONDecodeError as exc:
        print("error: invalid JSON in %s: %s (line %d, column %d)" % (tokens_path, exc.msg, exc.lineno, exc.colno), file=sys.stderr)
        print("HINT: fix the JSON syntax at line %d, column %d and rerun" % (exc.lineno, exc.colno), file=sys.stderr)
        return 2
    if not isinstance(doc, dict):
        print("error: tokens root must be a JSON object, got %s" % type_name(doc), file=sys.stderr)
        print("HINT: wrap the tokens in a top-level JSON object", file=sys.stderr)
        return 2

    css_text: Optional[str] = None
    if args.css:
        css_path = Path(args.css)
        if not css_path.is_file():
            print("error: CSS file not found: %s" % css_path, file=sys.stderr)
            print("HINT: pass --css <path/to/styles.css> or drop --css", file=sys.stderr)
            return 2
        try:
            css_text = css_path.read_text(encoding="utf-8-sig")
        except OSError as exc:
            print("error: cannot read CSS file %s: %s" % (css_path, exc), file=sys.stderr)
            print("HINT: check the CSS file permissions and path", file=sys.stderr)
            return 2

    compiler = TokenCompiler(doc, tracker.keys)
    compiler.compile()

    css_usage: Dict[str, Any] = {"checked": False}
    if css_text is not None:
        analysis = analyze_css_usage(css_text, list(compiler.css_vars.keys()))
        css_usage = {"checked": True, "cssFile": args.css}
        css_usage.update(analysis)
        if analysis["undefinedUsed"]:
            details = []
            for detail in analysis["undefinedUsedDetail"]:
                lines = ", ".join("line %d" % n for n in detail["lines"])
                details.append("%s (%s)" % (detail["name"], lines))
            compiler.error("CSS uses undefined custom propert%s: %s" % ("y" if len(details) == 1 else "ies", summary_list(details)))
        if analysis["unusedDefined"]:
            compiler.warning(
                "CSS does not use %d defined token variable%s: %s"
                % (
                    len(analysis["unusedDefined"]),
                    "" if len(analysis["unusedDefined"]) == 1 else "s",
                    summary_list(analysis["unusedDefined"]),
                )
            )

    generated_at = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    counts = compiler.counts()
    contrast_summary = compiler.contrast_summary()
    report: Dict[str, Any] = {
        "generatedAt": generated_at,
        "tool": TOOL_NAME,
        "schema": SCHEMA_ID,
        "name": doc.get("name") if isinstance(doc.get("name"), str) else None,
        "world": doc.get("world") if isinstance(doc.get("world"), str) else None,
        "tokensFile": args.tokens,
        "outputDir": str(out_dir),
        "files": ["tokens.css", "preview.html", "tokens-report.json"],
        "counts": counts,
        "contrasts": compiler.contrasts,
        "contrastSummary": contrast_summary,
        "cssUsage": css_usage,
        "errors": list(compiler.errors),
        "warnings": list(compiler.warnings),
        "ok": len(compiler.errors) == 0,
    }

    css_output = render_tokens_css(compiler)
    html_output = build_preview(compiler, report)
    try:
        out_dir.mkdir(parents=True, exist_ok=True)
        (out_dir / "tokens.css").write_text(css_output, encoding="utf-8")
        (out_dir / "preview.html").write_text(html_output, encoding="utf-8")
        (out_dir / "tokens-report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    except OSError as exc:
        print("error: cannot write output to %s: %s" % (out_dir, exc), file=sys.stderr)
        print("HINT: pass a writable --out directory (for example a path inside the project)", file=sys.stderr)
        return 2

    # Human-readable summary -----------------------------------------------------------
    title = report["name"] or str(tokens_path)
    print("tokens_preview: %s" % title)
    print(
        "counts: %d colors (%d aliases), %d typography roles, %d spacing, %d radii, %d motion, %d contrast pairs, %d CSS variables"
        % (
            counts["color"],
            counts["colorAliases"],
            counts["typographyRoles"],
            counts["spacing"],
            counts["radii"],
            counts["motion"],
            counts["contrastPairs"],
            counts["cssVariables"],
        )
    )
    if compiler.contrasts:
        print("contrast checks (computed, WCAG 2.x):")
        for item in compiler.contrasts:
            if item.get("error"):
                print("  ERROR  %-6s  %s" % ("—", item["label"]))
                continue
            required_text = format_min(item["required"])
            level = item.get("level") or "Fail"
            print(
                "  %-5s  %-4s  %6.2f:1  required %s:1  %s  [%s on %s]%s"
                % (
                    "PASS" if item["pass"] else "FAIL",
                    level,
                    item["ratio"],
                    required_text,
                    item["label"],
                    item["fg"],
                    item["bg"],
                    " (large)" if item.get("large") else "",
                )
            )
        print(
            "contrast summary: %d passed, %d failed, %d error(s) of %d"
            % (contrast_summary["passed"], contrast_summary["failed"], contrast_summary["errors"], contrast_summary["total"])
        )
    else:
        print("contrast checks: none declared or computed")

    if css_usage.get("checked"):
        print(
            "css usage: %s — %d defined, %d used, %d unused defined, %d undefined"
            % (
                args.css,
                css_usage["definedCount"],
                css_usage["usedCount"],
                len(css_usage["unusedDefined"]),
                len(css_usage["undefinedUsed"]),
            )
        )
        for var_name in css_usage["unusedDefined"]:
            print("  unused defined token: %s" % var_name)
        for detail in css_usage["undefinedUsedDetail"]:
            print(
                "  undefined used: %s (line%s %s)"
                % (detail["name"], "" if len(detail["lines"]) == 1 else "s", ", ".join(str(n) for n in detail["lines"]))
            )

    if compiler.warnings:
        print("warnings (%d):" % len(compiler.warnings))
        for message in compiler.warnings:
            print("  warn: %s" % message)
    if compiler.errors:
        print("errors (%d):" % len(compiler.errors))
        for message in compiler.errors:
            print("  error: %s" % message)

    print("wrote: %s" % ", ".join(str(out_dir / name) for name in ("tokens.css", "preview.html", "tokens-report.json")))
    if report["ok"]:
        print("result: PASS")
        return 0
    if args.no_fail:
        print("result: FAILED (%d error(s)) — exit 0 because --no-fail" % len(compiler.errors))
        return 0
    print("result: FAILED (%d error(s))" % len(compiler.errors))
    print(
        "HINT: fix the errors listed above in %s, then rerun (or pass --no-fail to write artifacts anyway)" % tokens_path,
        file=sys.stderr,
    )
    return 1


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.exit(130)
