#!/usr/bin/env python3
"""
contact_sheet.py - build labeled contact sheets from a directory of images.

Python 3.9+, Pillow only (no other third-party packages).
Source images are opened read-only; output is written only to --out and --thumbs-dir.

Usage:
    python3 contact_sheet.py --dir shots --out shots/contact-desktop.jpg --cols 4 --width 360
    python3 contact_sheet.py --dir shots --pattern "desktop-*.png" --out contact.jpg --cols 3 --width 420
    python3 contact_sheet.py --dir shots --files a.png,b.png,missing.png --out sheet.png --cols 2 --width 480
    python3 contact_sheet.py --dir shots --pattern "*.png" --out contact.jpg --thumbs-dir thumbs

What it does:
  - Finds images in --dir matching --pattern (comma-separated globs, case-insensitive) or
    listed explicitly in --files (in that order). Missing / unreadable files are skipped with a
    warning; the rest are still laid out.
  - Resizes each image to --width preserving aspect ratio (optional --max-height fits tall
    images inside a width x max-height box, centered) and handles mixed aspect ratios by
    top-aligning cells and sizing each row to its tallest cell.
  - Draws the filename (stem) as a label under each cell (disable with --no-labels).
  - --thumbs-dir DIR additionally writes one resized JPEG thumbnail per source image plus
    legibility-50.jpg: the finished sheet scaled to 50% width (a "half-size legibility" preview
    for checking whether labels/copy still read when the sheet is viewed small).

Output format is inferred from --out extension (.jpg/.jpeg, .png, .webp).

Exit codes:
  0  sheet written
  1  no usable images found (nothing written)
  2  usage / IO / Pillow error
"""
from __future__ import annotations

import argparse
import fnmatch
import os
import sys
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFont, ImageOps, UnidentifiedImageError
except ImportError:  # pragma: no cover
    sys.stderr.write(
        "ERROR: Pillow is required but not installed.\n"
        "HINT: install it with `python3 -m pip install Pillow` "
        "(this script uses Pillow only, no other third-party packages).\n"
    )
    sys.exit(2)

VERSION = "1.0.0"
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".tif", ".tiff"}
FONT_CANDIDATES = [
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "/System/Library/Fonts/Supplemental/Helvetica.ttf",
    "/System/Library/Fonts/Helvetica.ttc",
    "/Library/Fonts/Arial.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf",
    "C:/Windows/Fonts/arial.ttf",
]

HELP_EPILOG = """
Examples:
  python3 contact_sheet.py --dir audit/screenshots --pattern "desktop-*.png" --out audit/contact-desktop.jpg --cols 4 --width 360
  python3 contact_sheet.py --dir audit/screenshots --pattern "mobile-*.png,state-*.png" --out audit/contact-mobile.jpg --cols 5 --width 220 --thumbs-dir audit/thumbs
  python3 contact_sheet.py --dir film-frames --out film-sheet.jpg --cols 7 --width 240

Notes:
  - Labels are filename stems; long names are truncated with an ellipsis to fit the cell.
  - Mixed aspect ratios are supported (each row is as tall as its tallest cell).
  - --thumbs-dir writes <stem>.jpg per source image and legibility-50.jpg (sheet at 50% width).
"""


def parse_hex_color(text: str, flag: str) -> tuple[int, int, int]:
    s = text.strip().lstrip("#")
    if len(s) == 3:
        s = "".join(c * 2 for c in s)
    if len(s) != 6 or any(c not in "0123456789abcdefABCDEF" for c in s):
        raise ValueError(f"{flag} expects a hex color like #e6e1d8, got {text!r}")
    return int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16)


def natural_key(name: str):
    """Sort key so frame-2 comes before frame-10."""
    parts = []
    num = ""
    for ch in name.lower():
        if ch.isdigit():
            num += ch
        else:
            if num:
                parts.append((1, int(num), ""))
                num = ""
            parts.append((0, 0, ch))
    if num:
        parts.append((1, int(num), ""))
    return parts


def find_images(folder: Path, patterns: list[str], explicit: list[str] | None) -> list[Path]:
    """Return existing candidate paths in order; missing explicit entries are returned as-is
    so the caller can warn about them."""
    if explicit is not None:
        return [folder / name for name in explicit]
    try:
        entries = [p for p in folder.iterdir() if p.is_file()]
    except OSError as exc:
        raise OSError(f"cannot list directory {folder}: {exc}") from exc
    matched: list[Path] = []
    seen: set[str] = set()
    for pat in patterns:
        for p in entries:
            if fnmatch.fnmatch(p.name.lower(), pat.lower()) and p.name not in seen:
                seen.add(p.name)
                matched.append(p)
    matched.sort(key=lambda p: natural_key(p.name))
    return matched


def load_font(size: int, explicit_path: str | None = None) -> ImageFont.ImageFont:
    candidates = [explicit_path] if explicit_path else []
    candidates += FONT_CANDIDATES
    for cand in candidates:
        if not cand:
            continue
        try:
            return ImageFont.truetype(cand, size)
        except (OSError, ValueError):
            continue
    try:
        return ImageFont.load_default(size=size)  # Pillow >= 10.1
    except TypeError:
        return ImageFont.load_default()


def flatten_rgb(im: Image.Image, bg: tuple[int, int, int]) -> Image.Image:
    """Convert any mode to RGB, compositing transparency over bg."""
    im = ImageOps.exif_transpose(im)
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        rgba = im.convert("RGBA")
        canvas = Image.new("RGB", rgba.size, bg)
        canvas.paste(rgba, mask=rgba.split()[3])
        return canvas
    return im.convert("RGB")


def fit_label(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.ImageFont, max_w: int) -> str:
    """Truncate text with an ellipsis so it fits within max_w pixels."""
    if max_w <= 0:
        return ""
    if draw.textlength(text, font=font) <= max_w:
        return text
    ell = "…"
    lo, hi = 0, len(text)
    while lo < hi:
        mid = (lo + hi + 1) // 2
        if draw.textlength(text[:mid] + ell, font=font) <= max_w:
            lo = mid
        else:
            hi = mid - 1
    return (text[:lo].rstrip() + ell) if lo > 0 else ell


class HintArgumentParser(argparse.ArgumentParser):
    def error(self, message):
        self.print_usage(sys.stderr)
        self.exit(
            2,
            f"{self.prog}: ERROR: {message}\n"
            f"HINT: run `python3 {self.prog} --help` for usage and examples "
            f"(required: --dir <folder> --out <sheet.jpg|.png|.webp>).\n",
        )


def build_parser() -> argparse.ArgumentParser:
    p = HintArgumentParser(
        prog="contact_sheet.py",
        description="Build a labeled contact sheet from a directory of images (Pillow only).",
        epilog=HELP_EPILOG,
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    p.add_argument("--dir", required=True, help="Directory containing source images")
    p.add_argument("--pattern", default="*.png",
                   help="Comma-separated glob patterns, case-insensitive (default: *.png)")
    p.add_argument("--files", default=None,
                   help="Comma-separated filenames relative to --dir, in desired order; "
                        "missing files are skipped with a warning (overrides --pattern)")
    p.add_argument("--out", required=True, help="Output sheet path (.jpg/.jpeg/.png/.webp)")
    p.add_argument("--cols", type=int, default=4, help="Columns in the grid (default: 4)")
    p.add_argument("--width", type=int, default=360, help="Cell width in px (default: 360)")
    p.add_argument("--max-height", type=int, default=None,
                   help="Optional max image height per cell; taller images are scaled to fit "
                        "inside width x max-height and centered")
    p.add_argument("--thumbs-dir", default=None,
                   help="Also write resized <stem>.jpg thumbnails here plus legibility-50.jpg "
                        "(the sheet scaled to 50%% width)")
    p.add_argument("--bg", default="#e6e1d8", help="Sheet background hex color (default: #e6e1d8)")
    p.add_argument("--label-bg", default="#1c1b18", help="Label strip color (default: #1c1b18)")
    p.add_argument("--label-fg", default="#f2ede2", help="Label text color (default: #f2ede2)")
    p.add_argument("--no-labels", action="store_true", help="Do not draw filename labels")
    p.add_argument("--font", default=None, help="Optional path to a .ttf font for labels")
    p.add_argument("--version", action="version", version=f"contact_sheet.py {VERSION}")
    return p


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    try:
        bg = parse_hex_color(args.bg, "--bg")
        label_bg = parse_hex_color(args.label_bg, "--label-bg")
        label_fg = parse_hex_color(args.label_fg, "--label-fg")
    except ValueError as exc:
        sys.stderr.write(
            f"ERROR: {exc}\n"
            "HINT: pass 3- or 6-digit hex colors for --bg, --label-bg and --label-fg "
            "(e.g. --bg '#e6e1d8').\n"
        )
        return 2
    if args.cols < 1 or args.cols > 20:
        sys.stderr.write(
            "ERROR: --cols must be between 1 and 20\n"
            "HINT: pass --cols with a value from 1 to 20 (default: 4), e.g. --cols 4.\n"
        )
        return 2
    if args.width < 40 or args.width > 4000:
        sys.stderr.write(
            "ERROR: --width must be between 40 and 4000\n"
            "HINT: pass --width in pixels from 40 to 4000 (default: 360), e.g. --width 360.\n"
        )
        return 2
    if args.max_height is not None and args.max_height < 40:
        sys.stderr.write(
            "ERROR: --max-height must be at least 40 px\n"
            "HINT: pass --max-height 40 or greater, or omit it to keep original aspect ratios.\n"
        )
        return 2

    folder = Path(args.dir).expanduser()
    if not folder.exists():
        sys.stderr.write(
            f"ERROR: source directory not found: {folder}\n"
            "HINT: check the --dir path exists and contains PNG/JPG/WEBP images "
            "(e.g. --dir audit/screenshots).\n"
        )
        return 2
    if not folder.is_dir():
        sys.stderr.write(
            f"ERROR: --dir is not a directory: {folder}\n"
            "HINT: pass a directory (not a file) to --dir, e.g. --dir audit/screenshots.\n"
        )
        return 2

    patterns = [s.strip() for s in args.pattern.split(",") if s.strip()]
    if not patterns and args.files is None:
        sys.stderr.write(
            "ERROR: --pattern is empty and no --files were given\n"
            "HINT: pass --pattern with comma-separated globs (e.g. --pattern '*.png') "
            "or list files with --files a.png,b.png.\n"
        )
        return 2
    explicit = None
    if args.files is not None:
        explicit = [s.strip() for s in args.files.split(",") if s.strip()]
        if not explicit:
            sys.stderr.write(
                "ERROR: --files was given but lists no filenames\n"
                "HINT: pass comma-separated filenames relative to --dir, "
                "e.g. --files desktop-01.png,mobile-01.png.\n"
            )
            return 2

    try:
        candidates = find_images(folder, patterns, explicit)
    except OSError as exc:
        sys.stderr.write(
            f"ERROR: {exc}\n"
            "HINT: check that --dir is readable and points to a folder containing images, "
            "then re-run with --dir <folder>.\n"
        )
        return 2

    if not candidates:
        sys.stderr.write(
            f"ERROR: no images matched in {folder} (pattern: {', '.join(patterns)})\n"
            "HINT: check --dir contents and --pattern globs (e.g. --pattern '*.png' or '*.jpg'); "
            "use --files a.png,b.png to name images explicitly.\n"
        )
        return 1

    out_path = Path(args.out).expanduser()
    ext = out_path.suffix.lower()
    if ext not in (".jpg", ".jpeg", ".png", ".webp"):
        sys.stderr.write(
            f"ERROR: --out extension must be .jpg, .jpeg, .png or .webp (got {out_path.suffix!r})\n"
            "HINT: pass --out with a .jpg, .jpeg, .png or .webp extension, "
            "e.g. --out shots/contact-desktop.jpg.\n"
        )
        return 2

    # Load and prepare items (skip missing / unreadable gracefully).
    items = []
    skipped = []
    for p in candidates:
        if not p.exists():
            skipped.append((p.name, "missing"))
            sys.stderr.write(f"Warning: skipping missing file: {p}\n")
            continue
        if not p.is_file():
            skipped.append((p.name, "not a file"))
            sys.stderr.write(f"Warning: skipping non-file: {p}\n")
            continue
        try:
            with Image.open(p) as src:
                if getattr(src, "is_animated", False):
                    src.seek(0)
                rgb = flatten_rgb(src, bg)
        except (UnidentifiedImageError, OSError, ValueError) as exc:
            skipped.append((p.name, str(exc)))
            sys.stderr.write(f"Warning: skipping unreadable image {p}: {exc}\n")
            continue

        sw, sh = rgb.size
        if sw <= 0 or sh <= 0:
            skipped.append((p.name, "empty dimensions"))
            sys.stderr.write(f"Warning: skipping image with zero size: {p}\n")
            continue
        natural_h = max(1, round(sh * args.width / sw))
        if args.max_height is not None and natural_h > args.max_height:
            scale = args.max_height / sh
            disp_w = max(1, round(sw * scale))
            disp_h = args.max_height
            box_h = args.max_height
        else:
            disp_w = args.width
            disp_h = natural_h
            box_h = natural_h
        resized = rgb.resize((disp_w, disp_h), Image.LANCZOS)
        items.append({
            "path": p,
            "label": p.stem,
            "image": resized,
            "disp_w": disp_w,
            "disp_h": disp_h,
            "box_h": box_h,
        })

    if not items:
        sys.stderr.write(
            f"ERROR: no usable images found in {folder} (all candidates missing or unreadable)\n"
            "HINT: check --dir, --pattern and --files point to readable PNG/JPG/WEBP/GIF images; "
            "run without --files to auto-match by --pattern.\n"
        )
        return 1

    labels_on = not args.no_labels
    label_h = 30 if labels_on else 0
    margin = 10
    gap = 8
    cols = min(args.cols, len(items))
    rows = (len(items) + cols - 1) // cols
    font = load_font(14, args.font)

    sheet_w = margin * 2 + cols * args.width + (cols - 1) * gap
    row_heights = []
    for r in range(rows):
        row_items = items[r * cols:(r + 1) * cols]
        row_heights.append(max(it["box_h"] + label_h for it in row_items))
    sheet_h = margin * 2 + sum(row_heights) + (rows - 1) * gap

    sheet = Image.new("RGB", (sheet_w, sheet_h), bg)
    draw = ImageDraw.Draw(sheet)

    y = margin
    for r in range(rows):
        row_items = items[r * cols:(r + 1) * cols]
        for c, it in enumerate(row_items):
            x = margin + c * (args.width + gap)
            img_x = x + (args.width - it["disp_w"]) // 2
            sheet.paste(it["image"], (img_x, y))
            if labels_on:
                ly = y + it["box_h"]
                draw.rectangle([x, ly, x + args.width - 1, ly + label_h - 1], fill=label_bg)
                idx = r * cols + c + 1
                raw_label = f"{idx:02d}  {it['label']}"
                text = fit_label(draw, raw_label, font, args.width - 16)
                try:
                    bbox = draw.textbbox((0, 0), text, font=font)
                    th = bbox[3] - bbox[1]
                except Exception:
                    th = 14
                ty = ly + max(1, (label_h - th) // 2 - 1)
                draw.text((x + 8, ty), text, fill=label_fg, font=font)
        y += row_heights[r] + gap

    try:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        if ext in (".jpg", ".jpeg"):
            sheet.save(out_path, "JPEG", quality=86, optimize=True)
        elif ext == ".png":
            sheet.save(out_path, "PNG", optimize=True)
        else:
            sheet.save(out_path, "WEBP", quality=86, method=4)
    except OSError as exc:
        sys.stderr.write(
            f"ERROR: could not write sheet {out_path}: {exc}\n"
            "HINT: check the --out parent directory is writable and the path is valid "
            "(e.g. --out shots/contact-desktop.jpg).\n"
        )
        return 2

    print(f"images: {len(items)} (skipped {len(skipped)})")
    print(f"output: {out_path.resolve()} ({sheet_w}x{sheet_h})")

    if args.thumbs_dir:
        thumbs_dir = Path(args.thumbs_dir).expanduser()
        try:
            thumbs_dir.mkdir(parents=True, exist_ok=True)
            for it in items:
                thumb_path = thumbs_dir / f"{it['path'].stem}.jpg"
                it["image"].save(thumb_path, "JPEG", quality=85, optimize=True)
            leg_w = max(1, round(sheet_w * 0.5))
            leg_h = max(1, round(sheet_h * 0.5))
            leg = sheet.resize((leg_w, leg_h), Image.LANCZOS)
            leg_path = thumbs_dir / "legibility-50.jpg"
            leg.save(leg_path, "JPEG", quality=80, optimize=True)
        except OSError as exc:
            sys.stderr.write(
                f"ERROR: could not write thumbnails to {thumbs_dir}: {exc}\n"
                "HINT: check --thumbs-dir is writable and has free space, "
                "or omit --thumbs-dir to keep only the contact sheet.\n"
            )
            return 2
        print(f"thumbs: {len(items)} -> {thumbs_dir.resolve()}")
        print(f"legibility-50: {leg_path.resolve()} ({leg_w}x{leg_h})")

    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.stderr.write(
            "ERROR: interrupted\n"
            "HINT: re-run the command; any outputs already written may be partial.\n"
        )
        sys.exit(130)
