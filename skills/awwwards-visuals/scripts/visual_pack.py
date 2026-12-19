#!/usr/bin/env python3
"""visual_pack.py - validate an awwwards-visuals section pack and build review evidence.

Reads a `visual-pack.json` manifest (Direction Lock + section frames), checks the contract,
inspects the section images, optionally detects repeated / near-duplicate frames, and writes:

    <out>/visual-pack-report.json   machine-readable report
    <out>/visual-pack-report.md     human-readable report
    <out>/contact-sheet.jpg         labelled contact sheet of every section frame
    <out>/legibility-50.jpg         every frame at exactly 50% of its native pixels
    (or the path given to --contact; the legibility sheet always sits next to the report)

Manifest shape (see assets/templates/visual-pack.example.json):
    direction_lock: world, audience_job, palette, typography, material_light,
                    composition_spine, motion_promise, must_never
    sections:       [{id, label, file, status, anchor?, background_mode?, cta?, scale?,
                      grid_break?, aspect?, size?, min_width?, min_height?, source?}]
    optional:       style_anchor, lineage, minimalist, exceptions

Python 3.9+. Image checks, colour share, dHash duplicates and both sheets need Pillow; without
Pillow the manifest contract is still validated and a `pillow_missing` warning is reported.

Exit codes:
    0  manifest valid; no errors (warnings allowed unless --strict)
    1  validation errors found, or warnings present under --strict
    2  usage / IO error (manifest not found, unreadable, output directory not writable)
"""
from __future__ import annotations

import argparse
import json
import math
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

try:  # Pillow is optional at import time so the contract check degrades gracefully.
    from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageStat

    HAS_PIL = True
except Exception:  # pragma: no cover - exercised only when Pillow is absent
    HAS_PIL = False

VERSION = "1.0.0"
SCHEMA = "awwwards-visuals/pack@1"

STATUSES = ("planned", "rendered", "approved", "regenerate", "cut", "fallback-html")
REQUIRED_FILE_STATUSES = ("rendered", "approved")
DIRECTION_REQUIRED = (
    "world",
    "audience_job",
    "palette",
    "typography",
    "material_light",
    "composition_spine",
    "motion_promise",
    "must_never",
)
HEX_RE = re.compile(r"^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$")

# Composition variety vocabulary (references/01-section-pack-and-variety.md).
FULL_BLEED_BG = {"full-bleed-image", "full-bleed-media", "full-bleed"}
OVERSIZED_SCALE = {"giant", "statement", "oversized"}
MINI_SCALE = {"mini", "dense", "small", "dense-small"}

DEFAULT_MIN_WIDTH = 1440
DEFAULT_MIN_HEIGHT = 800
ASPECT_TOLERANCE = 0.025  # 2.5% relative difference between declared and actual aspect
NEAR_DUP_HAMMING = 6
NEAR_DUP_COLOR_DELTA = 24.0
LAYOUT_REPEAT_HAMMING = 4
PAIR_REPORT_HAMMING = 10

SHEET_BG = (17, 18, 20)
CELL_BG = (28, 30, 34)
BORDER = (58, 61, 66)
TEXT = (242, 240, 234)
MUTED = (154, 160, 166)
STATUS_COLORS = {
    "approved": (143, 209, 158),
    "rendered": (156, 199, 240),
    "regenerate": (242, 179, 107),
    "planned": (154, 160, 166),
    "cut": (120, 124, 130),
    "fallback-html": (198, 168, 240),
}


# ---------------------------------------------------------------------------
# Small helpers
# ---------------------------------------------------------------------------
def is_nonempty_str(value) -> bool:
    return isinstance(value, str) and bool(value.strip())


def rgb_to_hex(rgb) -> str:
    r, g, b = (max(0, min(255, int(round(v)))) for v in rgb[:3])
    return f"#{r:02X}{g:02X}{b:02X}"


def parse_aspect(value):
    """Parse '16:10', '16/10', '16x10' or a float into a width/height ratio."""
    if value is None:
        return None
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return float(value) if value > 0 else None
    if not isinstance(value, str):
        return None
    text = value.strip().lower().replace(" ", "")
    try:
        if ":" in text or "/" in text or "x" in text:
            sep = ":" if ":" in text else ("/" if "/" in text else "x")
            parts = text.split(sep)
            if len(parts) != 2:
                return None
            w, h = float(parts[0]), float(parts[1])
            return w / h if w > 0 and h > 0 else None
        number = float(text)
        return number if number > 0 else None
    except (ValueError, ZeroDivisionError):
        return None


def parse_size(value):
    if not isinstance(value, str):
        return None
    parts = re.split(r"[x×,\s]+", value.strip().lower())
    if len(parts) != 2:
        return None
    try:
        w, h = int(float(parts[0])), int(float(parts[1]))
        return (w, h) if w > 0 and h > 0 else None
    except ValueError:
        return None


def max_run(values):
    """Return (longest_run_length, value, start_index, end_index_exclusive)."""
    best = (0, None, 0, 0)
    if not values:
        return best
    start = 0
    for i in range(1, len(values) + 1):
        if i == len(values) or values[i] != values[start]:
            length = i - start
            if length > best[0]:
                best = (length, values[start], start, i)
            start = i
    return best


def load_font(size: int):
    try:
        return ImageFont.load_default(size=size)
    except Exception:
        return ImageFont.load_default()


def text_width(draw, text, font) -> float:
    try:
        return draw.textlength(text, font=font)
    except Exception:
        return len(text) * 6.5


def fit_text(draw, text, font, max_width: int) -> str:
    text = str(text)
    if text_width(draw, text, font) <= max_width:
        return text
    ellipsis = "..."
    while len(text) > 4 and text_width(draw, text + ellipsis, font) > max_width:
        text = text[:-1]
    return text.rstrip() + ellipsis


def resampling():
    try:
        return Image.Resampling.LANCZOS
    except AttributeError:  # older Pillow
        return Image.LANCZOS


# ---------------------------------------------------------------------------
# Manifest reading and contract validation
# ---------------------------------------------------------------------------
def read_manifest(path: Path):
    try:
        raw = path.read_text(encoding="utf-8")
    except OSError as exc:
        raise IOError(f"cannot read manifest {path}: {exc}") from exc
    return json.loads(raw)


def validate_direction_lock(dl, errors, warnings):
    if not isinstance(dl, dict):
        errors.append(
            "[direction_lock] missing or not an object; required fields: "
            + ", ".join(DIRECTION_REQUIRED)
        )
        return
    for key in DIRECTION_REQUIRED:
        value = dl.get(key)
        if value is None or (isinstance(value, str) and not value.strip()) or (
            isinstance(value, list) and len(value) == 0
        ):
            errors.append(f"[direction_lock] missing required field '{key}'")

    for key in ("world", "audience_job", "typography", "material_light", "composition_spine", "motion_promise"):
        value = dl.get(key)
        if value is not None and not isinstance(value, str):
            errors.append(f"[direction_lock] '{key}' must be a single string")

    palette = dl.get("palette")
    if palette is not None:
        if not isinstance(palette, list):
            errors.append("[direction_lock] 'palette' must be a list of hex strings or {hex, role, share} objects")
        else:
            if len(palette) > 6:
                warnings.append(
                    f"[direction_lock] palette lists {len(palette)} colours; keep to about 5 role tokens"
                )
            shares = []
            all_numeric = True
            for idx, entry in enumerate(palette):
                if isinstance(entry, str):
                    if not entry.strip():
                        errors.append(f"[direction_lock] palette entry {idx} is empty")
                    all_numeric = False
                elif isinstance(entry, dict):
                    hex_value = entry.get("hex")
                    if not isinstance(hex_value, str) or not HEX_RE.match(hex_value.strip()):
                        errors.append(
                            f"[direction_lock] palette entry {idx} needs a valid 'hex' value (#RGB or #RRGGBB)"
                        )
                    share = entry.get("share")
                    if isinstance(share, (int, float)) and not isinstance(share, bool):
                        shares.append(float(share))
                    else:
                        all_numeric = False
                else:
                    errors.append(f"[direction_lock] palette entry {idx} must be a string or an object")
                    all_numeric = False
            if palette and all_numeric and shares:
                total = sum(shares)
                if total < 90 or total > 110:
                    warnings.append(
                        f"[palette_share_sum] palette shares sum to {total:g}%; target about 100%"
                    )

    must_never = dl.get("must_never")
    if must_never is not None:
        if not isinstance(must_never, list) or not all(is_nonempty_str(x) for x in must_never):
            errors.append("[direction_lock] 'must_never' must be a list of non-empty strings")
        elif 0 < len(must_never) < 5:
            warnings.append(
                f"[direction_lock] 'must_never' has {len(must_never)} item(s); aim for about 10 concrete bans"
            )


def validate_style_anchor(manifest, warnings):
    anchor = manifest.get("style_anchor")
    if anchor is None:
        warnings.append(
            "[style_anchor] missing; the pack should carry a reusable Style Anchor "
            "(invariants / allowed_variation / forbidden_drift)"
        )
        return
    if not isinstance(anchor, dict):
        warnings.append("[style_anchor] must be an object with invariants, allowed_variation, forbidden_drift")
        return
    for key in ("invariants", "allowed_variation", "forbidden_drift"):
        value = anchor.get(key)
        if not isinstance(value, list) or not value or not all(is_nonempty_str(x) for x in value):
            warnings.append(f"[style_anchor] field '{key}' is missing or not a non-empty list of strings")


def validate_lineage(manifest, warnings):
    lineage = manifest.get("lineage")
    if lineage is None:
        warnings.append(
            "[lineage] missing; record establishing frame, seed and reference method so frame consistency is reproducible"
        )
    elif not isinstance(lineage, dict):
        warnings.append("[lineage] must be an object")


def normalize_exceptions(raw, frame_ids, warnings):
    exceptions = {}
    if raw is None:
        return exceptions
    if isinstance(raw, dict):
        raw = [dict(item, rule=key) if isinstance(item, dict) else {"rule": key, "reason": item}
               for key, item in raw.items()]
    if not isinstance(raw, list):
        warnings.append("[exception_invalid] 'exceptions' must be a list of {rule, frames, reason}")
        return exceptions
    for idx, item in enumerate(raw):
        if not isinstance(item, dict) or not is_nonempty_str(item.get("rule")):
            warnings.append(f"[exception_invalid] exceptions[{idx}] needs a 'rule' key")
            continue
        rule = item["rule"].strip()
        reason = item.get("reason")
        if not is_nonempty_str(reason):
            warnings.append(
                f"[exception_missing_reason] exception for '{rule}' has no reason and will not be applied"
            )
            continue
        frames = item.get("frames") or []
        if isinstance(frames, str):
            frames = [frames]
        unknown = [f for f in frames if f not in frame_ids]
        if unknown:
            warnings.append(
                f"[exception_unknown_frame] exception for '{rule}' names unknown frame(s): {', '.join(map(str, unknown))}"
            )
        exceptions.setdefault(rule, []).append(
            {"rule": rule, "frames": list(frames), "reason": reason.strip()}
        )
    return exceptions


def validate_sections(manifest, pack_dir, errors, warnings):
    """Validate section contracts and return normalized section dicts (without image data)."""
    raw_sections = manifest.get("sections")
    normalized = []
    if not isinstance(raw_sections, list) or not raw_sections:
        errors.append("[sections] manifest needs a non-empty 'sections' array")
        return normalized

    seen_ids = set()
    for idx, raw in enumerate(raw_sections):
        label_prefix = f"sections[{idx}]"
        if not isinstance(raw, dict):
            errors.append(f"[{label_prefix}] must be an object")
            continue
        sid = raw.get("id")
        sid_str = sid.strip() if isinstance(sid, str) else ""
        if not sid_str:
            errors.append(f"[{label_prefix}] missing 'id'")
            sid_str = f"__invalid_{idx}"
        elif sid_str in seen_ids:
            errors.append(f"[sections] duplicate id '{sid_str}'")
        seen_ids.add(sid_str)

        label = raw.get("label")
        if not is_nonempty_str(label):
            errors.append(f"[section:{sid_str}] missing 'label'")

        file_value = raw.get("file")
        if not is_nonempty_str(file_value):
            errors.append(f"[section:{sid_str}] missing 'file'")

        status = raw.get("status")
        if status not in STATUSES:
            errors.append(
                f"[section:{sid_str}] invalid status {status!r}; expected one of: {', '.join(STATUSES)}"
            )
            status = "planned" if status is None else str(status)

        resolved_file = None
        file_error = None
        if is_nonempty_str(file_value):
            candidate = Path(file_value)
            if candidate.is_absolute():
                file_error = "must be a path relative to the manifest directory"
            else:
                try:
                    base = pack_dir.resolve()
                    resolved_file = (pack_dir / candidate).resolve()
                    resolved_file.relative_to(base)
                except (ValueError, OSError):
                    file_error = "escapes the pack directory"
                    resolved_file = None
            if file_error:
                errors.append(f"[section:{sid_str}] file '{file_value}' {file_error}")
                resolved_file = None

        source = raw.get("source")
        if source is not None and source not in ("image", "static_frame"):
            warnings.append(f"[section:{sid_str}] source {source!r} should be 'image' or 'static_frame'")

        section = {
            "id": sid_str,
            "label": label.strip() if isinstance(label, str) else "",
            "job": raw.get("job") if isinstance(raw.get("job"), str) else "",
            "status": status,
            "source": source if isinstance(source, str) else "image",
            "file": file_value if isinstance(file_value, str) else "",
            "resolved_file": resolved_file,
            "placeholder": bool(raw.get("placeholder") is True),
            "anchor": raw.get("anchor") if isinstance(raw.get("anchor"), str) else None,
            "background_mode": raw.get("background_mode") if isinstance(raw.get("background_mode"), str) else None,
            "cta": raw.get("cta") if isinstance(raw.get("cta"), str) else None,
            "scale": raw.get("scale") if isinstance(raw.get("scale"), str) else None,
            "grid_break": raw.get("grid_break") is True,
            "aspect": raw.get("aspect") if isinstance(raw.get("aspect"), str) else None,
            "size": raw.get("size") if isinstance(raw.get("size"), str) else None,
            "min_width": raw.get("min_width") if isinstance(raw.get("min_width"), (int, float)) else None,
            "min_height": raw.get("min_height") if isinstance(raw.get("min_height"), (int, float)) else None,
        }
        normalized.append(section)
    return normalized


# ---------------------------------------------------------------------------
# Image checks
# ---------------------------------------------------------------------------
def to_rgb(img):
    if img.mode == "RGB":
        return img
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        rgba = img.convert("RGBA")
        background = Image.new("RGB", rgba.size, (255, 255, 255))
        background.paste(rgba, mask=rgba.split()[-1])
        return background
    return img.convert("RGB")


def compute_dhash(rgb_img) -> int:
    gray = rgb_img.convert("L").resize((9, 8), resampling())
    px = list(gray.getdata())
    bits = 0
    for row in range(8):
        for col in range(8):
            left = px[row * 9 + col]
            right = px[row * 9 + col + 1]
            bits = (bits << 1) | (1 if left > right else 0)
    return bits


def analyze_pixels(img):
    rgb = to_rgb(img)
    small = rgb.resize((96, 96), resampling())
    mean = ImageStat.Stat(small).mean
    avg = tuple(int(round(v)) for v in mean[:3])

    method = getattr(getattr(Image, "Quantize", None), "MEDIANCUT", None)
    if method is None:
        method = getattr(Image, "MEDIANCUT", 0)
    quant = small.quantize(colors=5, method=method)
    palette_raw = quant.getpalette() or []
    counts = quant.getcolors() or []
    total = float(sum(c for c, _ in counts)) or 1.0
    palette = []
    for count, index in sorted(counts, key=lambda pair: -pair[0]):
        base = index * 3
        if base + 2 < len(palette_raw):
            r, g, b = palette_raw[base : base + 3]
            palette.append({"hex": rgb_to_hex((r, g, b)), "share": round(count / total, 3)})
    return avg, palette, compute_dhash(rgb)


def inspect_sections(sections, manifest, errors, warnings):
    rules = manifest.get("rules") if isinstance(manifest.get("rules"), dict) else {}
    default_min_w = rules.get("min_width", DEFAULT_MIN_WIDTH)
    default_min_h = rules.get("min_height", DEFAULT_MIN_HEIGHT)
    if not isinstance(default_min_w, (int, float)):
        default_min_w = DEFAULT_MIN_WIDTH
    if not isinstance(default_min_h, (int, float)):
        default_min_h = DEFAULT_MIN_HEIGHT

    for sec in sections:
        sid = sec["id"]
        status = sec["status"]
        sec["exists"] = False
        sec["analyzed"] = False
        sec["_img"] = None
        sec["issues"] = []

        path = sec.get("resolved_file")
        if status == "cut" or path is None:
            continue

        exists = path.is_file()
        sec["exists"] = exists
        if not exists:
            if status in REQUIRED_FILE_STATUSES:
                msg = f"file not found: {sec['file']}"
                sec["issues"].append(msg)
                errors.append(f"[missing_file] section '{sid}' is '{status}' but {msg}")
            elif status == "regenerate":
                warnings.append(
                    f"[regenerate_missing_file] section '{sid}' is marked regenerate and has no file yet"
                )
            continue

        if not HAS_PIL:
            continue

        try:
            with Image.open(path) as img:
                img.load()
                width, height = img.size
                fmt = img.format or path.suffix.lstrip(".").upper()
                avg, palette, dhash = analyze_pixels(img)
                sec["_img"] = to_rgb(img).copy()
        except Exception as exc:
            msg = f"unreadable image ({exc})"
            sec["issues"].append(msg)
            if status in REQUIRED_FILE_STATUSES:
                errors.append(f"[image_unreadable] section '{sid}': {msg}")
            else:
                warnings.append(f"[image_unreadable] section '{sid}' ({status}): {msg}")
            continue

        sec["analyzed"] = True
        sec["format"] = fmt
        sec["width"] = width
        sec["height"] = height
        ratio = width / float(height) if height else 0.0
        sec["aspect_ratio"] = round(ratio, 4)
        sec["horizontal"] = ratio >= 1.2
        sec["avg_rgb"] = list(avg)
        sec["avg_hex"] = rgb_to_hex(avg)
        sec["palette"] = palette
        sec["dhash"] = f"{dhash:016x}"
        sec["_dhash_int"] = dhash

        if not sec["horizontal"]:
            msg = f"not horizontal: {width}x{height} (ratio {ratio:.2f}; expected at least 1.20)"
            sec["issues"].append(msg)
            warnings.append(f"[not_horizontal] section '{sid}': {msg}")

        declared = parse_aspect(sec["aspect"])
        sec["declared_aspect"] = sec["aspect"]
        if sec["aspect"] and declared is None:
            warnings.append(f"[aspect_invalid] section '{sid}': cannot parse aspect {sec['aspect']!r}")
        elif declared is not None:
            delta = abs(ratio - declared) / declared
            sec["aspect_matches_declared"] = delta <= ASPECT_TOLERANCE
            if not sec["aspect_matches_declared"]:
                msg = (
                    f"aspect {ratio:.3f} differs from declared {sec['aspect']} ({declared:.3f}) "
                    f"by {delta * 100:.1f}%"
                )
                sec["issues"].append(msg)
                warnings.append(f"[aspect_mismatch] section '{sid}': {msg}")
        else:
            sec["aspect_matches_declared"] = None

        min_w = sec["min_width"] if isinstance(sec["min_width"], (int, float)) else default_min_w
        min_h = sec["min_height"] if isinstance(sec["min_height"], (int, float)) else default_min_h
        sec["min_width_applied"] = min_w
        sec["min_height_applied"] = min_h
        sec["min_size_ok"] = width >= min_w and height >= min_h
        if not sec["min_size_ok"]:
            msg = f"{width}x{height} is below minimum {int(min_w)}x{int(min_h)}"
            sec["issues"].append(msg)
            warnings.append(f"[below_min_resolution] section '{sid}': {msg}")

        declared_size = parse_size(sec.get("size"))
        if declared_size and declared_size != (width, height):
            msg = f"actual size {width}x{height} differs from declared size {sec['size']}"
            sec["issues"].append(msg)
            warnings.append(f"[size_mismatch] section '{sid}': {msg}")

    if not HAS_PIL:
        warnings.append(
            "[pillow_missing] Pillow is not installed: image analysis, duplicate detection and sheets were skipped"
        )


def find_duplicates(sections, enabled, warnings):
    result = {
        "enabled": bool(enabled),
        "hamming_near_duplicate": NEAR_DUP_HAMMING,
        "color_delta_near_duplicate": NEAR_DUP_COLOR_DELTA,
        "hamming_layout_repeat": LAYOUT_REPEAT_HAMMING,
        "pairs": [],
    }
    if not enabled:
        return result
    if not HAS_PIL:
        result["skipped_reason"] = "Pillow not available"
        return result
    frames = [s for s in sections if s.get("analyzed")]
    result["frames_checked"] = len(frames)
    for i in range(len(frames)):
        for j in range(i + 1, len(frames)):
            a, b = frames[i], frames[j]
            hamming = bin(a["_dhash_int"] ^ b["_dhash_int"]).count("1")
            delta = sum(abs(x - y) for x, y in zip(a["avg_rgb"], b["avg_rgb"])) / 3.0
            if hamming > PAIR_REPORT_HAMMING:
                continue
            if hamming <= NEAR_DUP_HAMMING and delta <= NEAR_DUP_COLOR_DELTA:
                verdict = "near_duplicate"
            elif hamming <= LAYOUT_REPEAT_HAMMING:
                verdict = "layout_repeat"
            else:
                verdict = "similar"
            pair = {
                "a": a["id"],
                "b": b["id"],
                "hamming": hamming,
                "color_delta": round(delta, 1),
                "verdict": verdict,
            }
            result["pairs"].append(pair)
            if verdict == "near_duplicate":
                warnings.append(
                    f"[duplicate_frames] sections '{a['id']}' and '{b['id']}' look like near-duplicates "
                    f"(dHash distance {hamming}, colour delta {delta:.1f}); regenerate one of them fresh"
                )
    return result


# ---------------------------------------------------------------------------
# Composition Variety Check (deterministic, from manifest fields)
# ---------------------------------------------------------------------------
def run_variety_check(manifest, sections, warnings):
    result = {
        "checked": False,
        "minimalist": bool(manifest.get("minimalist") is True),
        "rules": {
            "anchor_consecutive_max": 2,
            "background_consecutive_max": 3,
            "min_distinct_anchors": 3,
            "min_layout_families_for_8plus": 4,
            "cta_distinct_min": 2,
        },
        "violations": [],
        "exceptions_applied": [],
    }
    frames = [s for s in sections if s.get("status") != "cut"]
    frame_ids = {s["id"] for s in sections}
    exceptions = normalize_exceptions(manifest.get("exceptions"), frame_ids, warnings)
    result["frames_counted"] = len(frames)
    if len(frames) < 3:
        result["skipped_reason"] = "fewer than 3 non-cut frames"
        return result

    missing = [s["id"] for s in frames if not s.get("anchor") or not s.get("background_mode")]
    if missing:
        result["skipped_reason"] = "anchor/background_mode missing on: " + ", ".join(missing)
        warnings.append(
            "[variety_metadata_incomplete] anchor and background_mode are required on every non-cut "
            "section to evaluate the Composition Variety Check; missing on: " + ", ".join(missing)
        )
        return result

    result["checked"] = True
    violations = []

    def violate(rule, message, frames_involved=None):
        entry = {"rule": rule, "message": message}
        if frames_involved:
            entry["frames"] = frames_involved
        if exceptions.get(rule):
            for exc in exceptions[rule]:
                result["exceptions_applied"].append(
                    {"rule": rule, "declared_frames": exc["frames"], "reason": exc["reason"], "message": message}
                )
            return
        violations.append(entry)
        warnings.append(f"[{rule}] {message}")

    anchors = [s["anchor"] for s in frames]
    bgs = [s["background_mode"] for s in frames]

    a_len, a_val, a_start, a_end = max_run(anchors)
    result["anchor_runs_max"] = a_len
    if a_len > 2:
        violate(
            "anchor_consecutive_max",
            f"Composition Anchor '{a_val}' repeats {a_len} frames in a row (max 2): "
            + ", ".join(s["id"] for s in frames[a_start:a_end]),
            [s["id"] for s in frames[a_start:a_end]],
        )

    b_len, b_val, b_start, b_end = max_run(bgs)
    result["background_runs_max"] = b_len
    if b_len > 3:
        violate(
            "background_consecutive_max",
            f"Background Mode '{b_val}' repeats {b_len} frames in a row (max 3): "
            + ", ".join(s["id"] for s in frames[b_start:b_end]),
            [s["id"] for s in frames[b_start:b_end]],
        )

    distinct_anchors = sorted(set(anchors))
    result["distinct_anchors"] = distinct_anchors
    if len(distinct_anchors) < 3:
        violate(
            "min_distinct_anchors",
            f"only {len(distinct_anchors)} distinct Composition Anchor(s) across {len(frames)} frames (min 3)",
        )

    families = sorted({(s["anchor"], s["background_mode"]) for s in frames})
    result["layout_families"] = [f"{a} + {b}" for a, b in families]
    if len(frames) >= 8 and len(families) < 4:
        violate(
            "min_layout_families",
            f"only {len(families)} layout family(ies) (anchor + background_mode) across {len(frames)} frames (min 4)",
        )

    minimalist = result["minimalist"]
    has_full = any(
        (s.get("background_mode") in FULL_BLEED_BG) or (s.get("scale") in OVERSIZED_SCALE) for s in frames
    )
    result["full_bleed_or_oversized"] = has_full
    if not has_full and not minimalist:
        violate(
            "full_bleed_or_oversized",
            "no full-bleed or oversized frame; need at least 1 unless the brief is explicitly minimalist",
        )

    has_mini = any(s.get("scale") in MINI_SCALE for s in frames)
    result["mini_frame"] = has_mini
    if not has_mini and not minimalist:
        violate(
            "mini_frame",
            "no mini/dense frame; need at least 1 unless the brief is explicitly minimalist",
        )

    has_break = any(s.get("grid_break") is True or s.get("anchor") == "off-grid-collage" for s in frames)
    result["grid_break"] = has_break
    if not has_break:
        violate(
            "grid_break",
            "no intentional grid break; set grid_break: true (or use off-grid-collage) on at least one frame",
        )

    ctas = [s["cta"] for s in frames if s.get("cta")]
    result["cta_distinct"] = sorted(set(ctas))
    if len(ctas) >= 4 and len(set(ctas)) < 2:
        violate(
            "cta_variety",
            f"only 1 distinct CTA treatment across {len(ctas)} frames (min 2 distinct when 4+ frames)",
        )

    result["violations"] = violations
    result["pass"] = len(violations) == 0
    return result


# ---------------------------------------------------------------------------
# Sheets
# ---------------------------------------------------------------------------
def draw_placeholder(draw, box, status):
    x0, y0, x1, y1 = box
    draw.rectangle(box, fill=(25, 27, 31), outline=BORDER, width=1)
    font_big = load_font(20)
    font_small = load_font(13)
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2
    title = "NO IMAGE"
    draw.text((cx - text_width(draw, title, font_big) / 2, cy - 22), title, font=font_big, fill=MUTED)
    sub = f"status: {status}"
    draw.text((cx - text_width(draw, sub, font_small) / 2, cy + 8), sub, font=font_small, fill=MUTED)


def build_contact_sheet(sections, title, out_path: Path, cols: int):
    cell_w, img_h, label_h, gap, margin, header_h = 560, 350, 58, 20, 24, 86
    cols = max(1, int(cols))
    rows = max(1, math.ceil(len(sections) / cols))
    width = margin * 2 + cols * cell_w + (cols - 1) * gap
    height = header_h + rows * (img_h + label_h) + (rows - 1) * gap + margin

    sheet = Image.new("RGB", (width, height), SHEET_BG)
    draw = ImageDraw.Draw(sheet)
    font_title = load_font(26)
    font_sub = load_font(14)
    font_label = load_font(16)
    font_meta = load_font(13)

    draw.text((margin, 20), fit_text(draw, title, font_title, width - margin * 2), font=font_title, fill=TEXT)
    counts = {}
    for sec in sections:
        counts[sec["status"]] = counts.get(sec["status"], 0) + 1
    summary = "  ·  ".join(f"{k} {v}" for k, v in sorted(counts.items()))
    stamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    draw.text(
        (margin, 54),
        fit_text(draw, f"{len(sections)} frames  ·  {summary}  ·  {stamp}", font_sub, width - margin * 2),
        font=font_sub,
        fill=MUTED,
    )

    for idx, sec in enumerate(sections):
        row, col = divmod(idx, cols)
        x0 = margin + col * (cell_w + gap)
        y0 = header_h + row * (img_h + label_h + gap)
        box = (x0, y0, x0 + cell_w, y0 + img_h)
        img = sec.get("_img")
        if img is not None:
            draw.rectangle(box, fill=CELL_BG)
            thumb = ImageOps.contain(img, (cell_w, img_h), resampling())
            tx = x0 + (cell_w - thumb.width) // 2
            ty = y0 + (img_h - thumb.height) // 2
            sheet.paste(thumb, (tx, ty))
            draw.rectangle(box, outline=BORDER, width=1)
        else:
            draw_placeholder(draw, box, sec["status"])

        status_color = STATUS_COLORS.get(sec["status"], TEXT)
        line1 = f"{sec['id']}  ·  {sec['label']}"
        draw.text((x0 + 2, y0 + img_h + 8), fit_text(draw, line1, font_label, cell_w - 4), font=font_label, fill=TEXT)
        dims = f"{sec.get('width', '?')}x{sec.get('height', '?')}" if sec.get("analyzed") else "no image"
        plan_bits = " / ".join(x for x in (sec.get("anchor"), sec.get("background_mode"), sec.get("scale")) if x)
        line2 = f"{sec['status']}  ·  {dims}" + (f"  ·  {plan_bits}" if plan_bits else "")
        draw.text((x0 + 2, y0 + img_h + 32), fit_text(draw, line2, font_meta, cell_w - 4), font=font_meta, fill=status_color)

    save_sheet(sheet, out_path)
    return sheet


def build_legibility_sheet(sections, title, out_path: Path):
    scale = 0.5
    frames = []
    for sec in sections:
        img = sec.get("_img")
        if img is None:
            continue
        w, h = img.size
        hw, hh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
        frames.append((sec, img.resize((hw, hh), resampling()), w, h))
    if not frames:
        return None

    max_half_w = max(f[1].width for f in frames)
    cols = 2 if max_half_w <= 800 else 1
    gap, margin, header_h, label_h = 20, 24, 88, 34
    sheet_w = margin * 2 + cols * max_half_w + (cols - 1) * gap

    rows = [frames[i : i + cols] for i in range(0, len(frames), cols)]
    row_heights = [label_h + max(f[1].height for f in row) for row in rows]
    sheet_h = header_h + sum(row_heights) + gap * max(0, len(rows) - 1) + margin

    sheet = Image.new("RGB", (sheet_w, sheet_h), SHEET_BG)
    draw = ImageDraw.Draw(sheet)
    font_title = load_font(24)
    font_sub = load_font(13)
    font_label = load_font(14)

    draw.text(
        (margin, 20),
        fit_text(draw, f"{title} - 50% legibility sheet", font_title, sheet_w - margin * 2),
        font=font_title,
        fill=TEXT,
    )
    sub = "Each frame is shown at exactly 50% of its native pixels. Headline, supporting line and CTA must read without zooming."
    draw.text((margin, 54), fit_text(draw, sub, font_sub, sheet_w - margin * 2), font=font_sub, fill=MUTED)

    y = header_h
    scaled_meta = []
    for row, row_h in zip(rows, row_heights):
        for col, (sec, half, w, h) in enumerate(row):
            x0 = margin + col * (max_half_w + gap)
            label = f"{sec['id']} · {sec['label']} - {w}x{h} -> {half.width}x{half.height} ({sec['status']})"
            draw.text((x0, y + 6), fit_text(draw, label, font_label, max_half_w), font=font_label, fill=TEXT)
            iy = y + label_h
            sheet.paste(half, (x0, iy))
            draw.rectangle((x0 - 1, iy - 1, x0 + half.width, iy + half.height), outline=BORDER, width=1)
            scaled_meta.append(
                {"id": sec["id"], "source": [w, h], "sheet": [half.width, half.height]}
            )
        y += row_h + gap

    save_sheet(sheet, out_path)
    return scaled_meta


def save_sheet(img, path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.suffix.lower() == ".png":
        img.save(path, format="PNG", optimize=True)
    else:
        img.convert("RGB").save(path, format="JPEG", quality=88, optimize=True)


# ---------------------------------------------------------------------------
# Reports
# ---------------------------------------------------------------------------
def section_report(sec):
    return {
        "id": sec["id"],
        "label": sec["label"],
        "job": sec["job"],
        "status": sec["status"],
        "source": sec["source"],
        "file": sec["file"],
        "exists": sec["exists"],
        "analyzed": sec["analyzed"],
        "placeholder": sec["placeholder"],
        "format": sec.get("format"),
        "width": sec.get("width"),
        "height": sec.get("height"),
        "aspect_ratio": sec.get("aspect_ratio"),
        "declared_aspect": sec.get("declared_aspect"),
        "aspect_matches_declared": sec.get("aspect_matches_declared"),
        "horizontal": sec.get("horizontal"),
        "min_size_ok": sec.get("min_size_ok"),
        "avg_hex": sec.get("avg_hex"),
        "avg_rgb": sec.get("avg_rgb"),
        "palette": sec.get("palette", []),
        "dhash": sec.get("dhash"),
        "anchor": sec["anchor"],
        "background_mode": sec["background_mode"],
        "cta": sec["cta"],
        "scale": sec["scale"],
        "grid_break": sec["grid_break"],
        "issues": sec["issues"],
    }


def write_markdown(report, path: Path):
    lines = []
    lines.append(f"# Visual Pack Report — {report['title']}")
    lines.append("")
    lines.append(f"- **Generated:** {report['generated_at']} (visual_pack.py {report['tool_version']})")
    lines.append(f"- **Manifest:** `{report['manifest']}`")
    lines.append(f"- **Schema:** {report['schema']}")
    verdict = "VALID" if report["valid"] else "ERRORS FOUND"
    if report["valid"] and report["summary"]["warnings"]:
        verdict += " (with warnings)"
    lines.append(f"- **Verdict:** **{verdict}** — {report['summary']['errors']} error(s), {report['summary']['warnings']} warning(s)")
    lines.append("")

    s = report["summary"]
    lines.append("## 1. Summary")
    lines.append("")
    lines.append("| Frames | With image | approved | rendered | regenerate | planned | fallback-html | cut |")
    lines.append("| --- | --- | --- | --- | --- | --- | --- | --- |")
    lines.append(
        f"| {s['sections']} | {s['with_images']} | {s['approved']} | {s['rendered']} | {s['regenerate']} | "
        f"{s['planned']} | {s['fallback_html']} | {s['cut']} |"
    )
    lines.append("")

    dl = report.get("direction_lock") or {}
    lines.append("## 2. Direction Lock")
    lines.append("")
    if dl.get("world"):
        lines.append(f"- **World:** {dl['world']}")
        lines.append(f"- **Audience/job:** {dl.get('audience_job', '—')}")
        lines.append(f"- **Typography:** {dl.get('typography', '—')}")
        lines.append(f"- **Material & light:** {dl.get('material_light', '—')}")
        lines.append(f"- **Composition spine:** {dl.get('composition_spine', '—')}")
        lines.append(f"- **Motion promise:** {dl.get('motion_promise', '—')}")
        palette = dl.get("palette")
        if isinstance(palette, list):
            parts = []
            for entry in palette:
                if isinstance(entry, dict):
                    share = entry.get("share")
                    role = entry.get("role", "")
                    parts.append(
                        f"`{entry.get('hex', '?')}` {role}".strip()
                        + (f" {share}%" if isinstance(share, (int, float)) else "")
                    )
                else:
                    parts.append(str(entry))
            lines.append("- **Palette:** " + " · ".join(parts))
        must = dl.get("must_never")
        if isinstance(must, list):
            lines.append(f"- **Must never include:** {len(must)} item(s)")
    else:
        lines.append("Direction Lock missing or invalid.")
    lines.append("")

    lines.append("## 3. Sections")
    lines.append("")
    lines.append("| id | label | status | file | dims | ratio | avg colour | issues |")
    lines.append("| --- | --- | --- | --- | --- | --- | --- | --- |")
    for sec in report["sections"]:
        dims = f"{sec['width']}x{sec['height']}" if sec["analyzed"] else ("missing" if not sec["exists"] else "not analyzed")
        ratio = f"{sec['aspect_ratio']:.2f}" if sec.get("aspect_ratio") else "—"
        avg = f"`{sec['avg_hex']}`" if sec.get("avg_hex") else "—"
        issues = "; ".join(sec["issues"]) if sec["issues"] else "—"
        lines.append(
            f"| `{sec['id']}` | {sec['label']} | {sec['status']} | `{sec['file']}` | {dims} | {ratio} | {avg} | {issues} |"
        )
    lines.append("")

    colour_rows = [sec for sec in report["sections"] if sec.get("palette")]
    if colour_rows:
        lines.append("### Colour share (approximate, quantized)")
        lines.append("")
        for sec in colour_rows:
            shares = " · ".join(f"`{p['hex']}` {round(p['share'] * 100)}%" for p in sec["palette"])
            lines.append(f"- `{sec['id']}` — avg `{sec['avg_hex']}` · {shares}")
        lines.append("")

    v = report["variety"]
    lines.append("## 4. Composition Variety Check")
    lines.append("")
    if not v.get("checked"):
        lines.append(f"Not evaluated: {v.get('skipped_reason', 'unknown reason')}.")
    else:
        lines.append(
            f"- Longest anchor run: **{v.get('anchor_runs_max')}** (max 2)"
            f" · longest background-mode run: **{v.get('background_runs_max')}** (max 3)"
        )
        lines.append(
            f"- Distinct anchors: **{len(v.get('distinct_anchors', []))}** (min 3) — "
            + ", ".join(f"`{a}`" for a in v.get("distinct_anchors", []))
        )
        families = v.get("layout_families", [])
        lines.append(f"- Layout families: **{len(families)}**" + (" (min 4 for 8+ frames)" if v.get("frames_counted", 0) >= 8 else ""))
        lines.append(
            f"- Full-bleed/oversized frame: **{'yes' if v.get('full_bleed_or_oversized') else 'no'}**"
            f" · mini/dense frame: **{'yes' if v.get('mini_frame') else 'no'}**"
            f" · grid break: **{'yes' if v.get('grid_break') else 'no'}**"
            + (" · minimalist brief: rules 6–7 skipped" if v.get("minimalist") else "")
        )
        ctas = v.get("cta_distinct") or []
        lines.append(f"- CTA treatments declared: **{len(ctas)}**" + (f" — {', '.join(f'`{c}`' for c in ctas)}" if ctas else ""))
        if v.get("exceptions_applied"):
            lines.append("- Exceptions applied: " + "; ".join(f"`{e['rule']}` ({e['reason']})" for e in v["exceptions_applied"]))
        if v.get("violations"):
            lines.append("- **Violations:**")
            for vio in v["violations"]:
                lines.append(f"  - `{vio['rule']}` — {vio['message']}")
        else:
            lines.append("- **Result: PASS** — no variety violation detected from manifest fields.")
        lines.append("")
        lines.append("Reviewer still checks visually: one section per frame, ≤1 filled primary per frame, hero not a reflexive split.")
    lines.append("")

    d = report["duplicates"]
    lines.append("## 5. Duplicate frames (dHash)")
    lines.append("")
    if not d.get("enabled"):
        lines.append("Disabled — pass `--check-duplicates` to compare frames (64-bit dHash + mean colour).")
    elif d.get("skipped_reason"):
        lines.append(f"Skipped: {d['skipped_reason']}.")
    else:
        lines.append(
            f"Compared {d.get('frames_checked', 0)} frames. Near-duplicate = dHash Hamming ≤ {d['hamming_near_duplicate']} "
            f"and mean colour delta ≤ {d['color_delta_near_duplicate']}; layout repeat = Hamming ≤ {d['hamming_layout_repeat']} with different palette."
        )
        if d["pairs"]:
            lines.append("")
            lines.append("| a | b | Hamming | colour Δ | verdict |")
            lines.append("| --- | --- | --- | --- | --- |")
            for pair in d["pairs"]:
                lines.append(
                    f"| `{pair['a']}` | `{pair['b']}` | {pair['hamming']} | {pair['color_delta']} | {pair['verdict']} |"
                )
        else:
            lines.append("")
            lines.append("No repeated or near-duplicate frame detected.")
    lines.append("")

    lines.append("## 6. Legibility sheet (50%)")
    lines.append("")
    leg = report["legibility"]
    if leg.get("sheet"):
        lines.append(f"- Sheet: `{leg['sheet']}` (scale {int(leg['scale'] * 100)}%)")
        for item in leg.get("frames", []):
            lines.append(f"  - `{item['id']}`: {item['source'][0]}x{item['source'][1]} → {item['sheet'][0]}x{item['sheet'][1]}")
        lines.append("- Gate: headline, supporting line and CTA must read without zooming. Any failure → regenerate the frame fresh (never crop).")
    else:
        lines.append(f"- Not generated: {leg.get('skipped_reason', 'no analyzed images')}")
    lines.append("")

    lines.append("## 7. Errors and warnings")
    lines.append("")
    if report["errors"]:
        lines.append("**Errors**")
        for item in report["errors"]:
            lines.append(f"- {item}")
        lines.append("")
    if report["warnings"]:
        lines.append("**Warnings**")
        for item in report["warnings"]:
            lines.append(f"- {item}")
        lines.append("")
    if not report["errors"] and not report["warnings"]:
        lines.append("None.")
        lines.append("")

    lines.append("## 8. Outputs")
    lines.append("")
    for key in ("report_json", "report_md", "contact_sheet", "legibility_sheet"):
        if report["outputs"].get(key):
            lines.append(f"- {key.replace('_', ' ')}: `{report['outputs'][key]}`")
    lines.append("")
    path.write_text("\n".join(lines), encoding="utf-8")


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def run(args) -> int:
    manifest_path = Path(args.manifest)
    if not manifest_path.is_file():
        print(f"error: manifest not found: {manifest_path}", file=sys.stderr)
        print("HINT: pass --manifest <path/to/visual-pack.json> or check the file exists", file=sys.stderr)
        return 2
    try:
        manifest_path = manifest_path.resolve()
    except OSError as exc:
        print(f"error: cannot resolve manifest path: {exc}", file=sys.stderr)
        print("HINT: check the manifest path and permissions", file=sys.stderr)
        return 2
    pack_dir = manifest_path.parent
    out_dir = Path(args.out) if args.out else pack_dir / "visual-pack-out"
    try:
        out_dir.mkdir(parents=True, exist_ok=True)
    except OSError as exc:
        print(f"error: cannot create output directory {out_dir}: {exc}", file=sys.stderr)
        print("HINT: pass a writable --out directory or check permissions", file=sys.stderr)
        return 2

    errors = []
    warnings = []
    sections = []
    manifest = {}
    title = manifest_path.parent.name
    manifest_error = None

    try:
        manifest = read_manifest(manifest_path)
    except IOError as exc:
        print(f"error: {exc}", file=sys.stderr)
        print("HINT: check the manifest file permissions and path", file=sys.stderr)
        return 2
    except json.JSONDecodeError as exc:
        manifest_error = f"[manifest_json] invalid JSON: {exc}"
        errors.append(manifest_error)
        manifest = {}

    if not isinstance(manifest, dict):
        errors.append("[manifest] top-level JSON must be an object")
        manifest = {}

    if manifest and not manifest_error:
        title = manifest.get("title") if is_nonempty_str(manifest.get("title")) else title
        validate_direction_lock(manifest.get("direction_lock"), errors, warnings)
        validate_style_anchor(manifest, warnings)
        validate_lineage(manifest, warnings)
        sections = validate_sections(manifest, pack_dir, errors, warnings)

    inspect_sections(sections, manifest, errors, warnings)
    duplicates = find_duplicates(sections, args.check_duplicates, warnings)
    variety = run_variety_check(manifest, sections, warnings)

    contact_path = Path(args.contact) if args.contact else out_dir / "contact-sheet.jpg"
    legibility_path = out_dir / "legibility-50.jpg"
    report_json_path = out_dir / "visual-pack-report.json"
    report_md_path = out_dir / "visual-pack-report.md"

    sheet_error = None
    legibility_meta = {"sheet": None, "scale": 0.5, "frames": []}
    if HAS_PIL and sections and not manifest_error:
        try:
            build_contact_sheet(sections, title, contact_path, args.cols)
        except Exception as exc:  # keep reports writable even if a sheet fails
            sheet_error = f"contact sheet failed: {exc}"
            warnings.append(f"[contact_sheet_failed] {sheet_error}")
        try:
            frames_meta = build_legibility_sheet(sections, title, legibility_path)
            if frames_meta:
                legibility_meta = {"sheet": str(legibility_path), "scale": 0.5, "frames": frames_meta}
            else:
                legibility_meta["skipped_reason"] = "no analyzed images with readable size"
        except Exception as exc:
            legibility_meta["skipped_reason"] = f"generation failed: {exc}"
            warnings.append(f"[legibility_sheet_failed] {exc}")
    else:
        reason = "manifest could not be read" if manifest_error else (
            "Pillow not available" if not HAS_PIL else "no sections"
        )
        legibility_meta["skipped_reason"] = reason

    counts = {status: 0 for status in STATUSES}
    for sec in sections:
        counts[sec["status"]] = counts.get(sec["status"], 0) + 1
    summary = {
        "sections": len(sections),
        "with_images": sum(1 for s in sections if s.get("analyzed")),
        "approved": counts.get("approved", 0),
        "rendered": counts.get("rendered", 0),
        "regenerate": counts.get("regenerate", 0),
        "planned": counts.get("planned", 0),
        "fallback_html": counts.get("fallback-html", 0),
        "cut": counts.get("cut", 0),
        "errors": len(errors),
        "warnings": len(warnings),
    }
    valid = len(errors) == 0

    report = {
        "schema": SCHEMA,
        "tool_version": VERSION,
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "manifest": str(manifest_path),
        "title": title,
        "valid": valid,
        "strict": bool(args.strict),
        "summary": summary,
        "direction_lock": manifest.get("direction_lock") if isinstance(manifest.get("direction_lock"), dict) else {},
        "style_anchor_present": isinstance(manifest.get("style_anchor"), dict),
        "lineage_present": isinstance(manifest.get("lineage"), dict),
        "errors": errors,
        "warnings": warnings,
        "variety": variety,
        "duplicates": duplicates,
        "legibility": legibility_meta,
        "sections": [section_report(s) for s in sections],
        "outputs": {
            "report_json": str(report_json_path),
            "report_md": str(report_md_path),
            "contact_sheet": str(contact_path) if (HAS_PIL and sections and not manifest_error and not sheet_error) else None,
            "legibility_sheet": legibility_meta.get("sheet"),
        },
    }

    try:
        report_json_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        write_markdown(report, report_md_path)
    except OSError as exc:
        print(f"error: cannot write report: {exc}", file=sys.stderr)
        print("HINT: pass a writable --out directory or check permissions", file=sys.stderr)
        return 2

    print(f"visual_pack: {title}")
    print(
        f"  frames: {summary['sections']} · with image: {summary['with_images']} · "
        f"approved: {summary['approved']} · rendered: {summary['rendered']} · "
        f"regenerate: {summary['regenerate']} · planned: {summary['planned']}"
    )
    print(f"  errors: {len(errors)} · warnings: {len(warnings)}")
    for item in errors:
        print(f"  error: {item}")
    for item in warnings:
        print(f"  warn:  {item}")
    if duplicates.get("enabled"):
        dups = [p for p in duplicates.get("pairs", []) if p["verdict"] == "near_duplicate"]
        print(f"  duplicates: {len(dups)} near-duplicate pair(s)")
    print(f"  report: {report_md_path}")
    if report["outputs"]["contact_sheet"]:
        print(f"  contact sheet: {report['outputs']['contact_sheet']}")
    if legibility_meta.get("sheet"):
        print(f"  legibility 50%: {legibility_meta['sheet']}")

    if errors or (args.strict and warnings):
        print("HINT: fix the errors listed above (or drop --strict if only warnings), then rerun", file=sys.stderr)
        return 1
    return 0


class Parser(argparse.ArgumentParser):
    def error(self, message: str) -> None:
        self.print_usage(sys.stderr)
        self.exit(2, f"{self.prog}: error: {message}\nHINT: run `{self.prog} --help` to see valid options\n")


def main() -> int:
    parser = Parser(
        description="Validate an awwwards-visuals section pack and build review sheets/reports.",
        epilog="Exit codes: 0 valid · 1 validation errors (or warnings with --strict) · 2 usage/IO error.",
    )
    parser.add_argument("--manifest", required=True, help="path to visual-pack.json")
    parser.add_argument("--out", default=None, help="output directory (default: <manifest dir>/visual-pack-out)")
    parser.add_argument(
        "--contact",
        default=None,
        help="contact sheet path (default: <out>/contact-sheet.jpg; also written inside --out)",
    )
    parser.add_argument(
        "--check-duplicates",
        action="store_true",
        help="compare frames with a 64-bit dHash + mean colour and warn on near-duplicates",
    )
    parser.add_argument("--cols", type=int, default=2, help="columns on the contact sheet (default 2)")
    parser.add_argument("--strict", action="store_true", help="treat warnings as failures (exit 1)")
    parser.add_argument("--version", action="version", version=f"visual_pack.py {VERSION}")
    args = parser.parse_args()

    if args.cols < 1 or args.cols > 6:
        print("error: --cols must be between 1 and 6", file=sys.stderr)
        print("HINT: pass --cols with a number from 1 to 6", file=sys.stderr)
        return 2
    return run(args)


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.exit(130)
