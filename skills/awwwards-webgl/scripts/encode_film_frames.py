#!/usr/bin/env python3
"""
encode_film_frames.py - encode captured scroll-cinema frames for scrubbing + budget report.

Python 3.9+, Pillow for WebP and resizing; ffmpeg with libsvtav1 is used for --format avif
when available (falls back to Pillow's AVIF writer if built with AVIF support). No other
third-party Python packages.

Usage:
    python3 encode_film_frames.py --in film-raw --out film-assets --width 1120 --height 700 --quality 56
    python3 encode_film_frames.py --in film-raw --out film-assets --format avif --quality 56
    python3 encode_film_frames.py --in film-raw --out film-assets --max-total-kb 1800

What it does:
  - Reads PNG/JPG frames from --in (sorted naturally: frame-2 before frame-10). By default all
    *.png/*.jpg/*.jpeg files are used (film-poster.* excluded); pass --pattern to filter.
  - Resizes each frame to --width x --height with LANCZOS. --fit exact (default) resizes to the
    exact dimensions; cover center-crops; contain letterboxes on --bg.
  - Encodes each frame to WebP (quality --quality, default 56; method --method, default 6) or
    AVIF (--format avif; quality mapped to libsvtav1 CRF, or Pillow AVIF quality).
  - Writes film-poster.webp from frame 0 at --poster-quality (default 80).
  - Writes film-budget.json with count, totalKB, avgKB, posterKB, estimatedDecodeMB
    (width * height * 4 * count / 1e6) and per-frame sizes.
  - Warns and exits 1 when totalKB > --max-total-kb (default 2400 KB), after writing outputs.

Exit codes:
  0  encoded and within budget
  1  encoded but total bytes exceed --max-total-kb
  2  fatal / usage / IO / encoder error
"""
from __future__ import annotations

import argparse
import fnmatch
import json
import math
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

try:
    from PIL import Image, ImageOps, UnidentifiedImageError, features
except ImportError:  # pragma: no cover
    sys.stderr.write(
        "Error: Pillow is required (python3 -m pip install Pillow). "
        "This script uses Python stdlib + Pillow only.\n"
        "HINT: install Pillow with `python3 -m pip install Pillow` and rerun.\n"
    )
    sys.exit(2)

TOOL = "encode_film_frames.py"
VERSION = "1.0.0"
INPUT_EXTS = {".png", ".jpg", ".jpeg"}

HELP_EPILOG = """
Examples:
  # WebP q56 at 1120x700 with a 2.4 MB default budget
  python3 encode_film_frames.py --in film-raw --out film-assets --width 1120 --height 700 --quality 56

  # AVIF via ffmpeg libsvtav1 (falls back to Pillow AVIF if available)
  python3 encode_film_frames.py --in film-raw --out film-avif --format avif --quality 56

  # Hard budget check (exit 1 when exceeded; outputs + film-budget.json still written)
  python3 encode_film_frames.py --in film-raw --out film-assets --max-total-kb 1800

Notes:
  - AVIF CRF is derived from --quality: crf = round((100 - quality) * 0.63), clamped 0..63
    (quality 56 -> crf 28). Lower CRF = larger/higher quality.
  - film-poster.webp is always WebP from frame 0, resized with the same --width/--height/--fit.
  - estimatedDecodeMB is raw RGBA memory for all frames (width*height*4*count/1e6); it is a
    budget proxy, not measured browser memory.
"""


def natural_key(name: str):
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


def parse_hex_color(text: str, flag: str) -> tuple[int, int, int]:
    s = text.strip().lstrip("#")
    if len(s) == 3:
        s = "".join(c * 2 for c in s)
    if len(s) != 6 or any(c not in "0123456789abcdefABCDEF" for c in s):
        raise ValueError(f"{flag} expects a hex color like #000000, got {text!r}")
    return int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16)


def find_frames(folder: Path, patterns: list[str] | None) -> list[Path]:
    entries = [p for p in folder.iterdir() if p.is_file()]
    matched: list[Path] = []
    for p in entries:
        low = p.name.lower()
        if low.startswith("film-poster."):
            continue
        if patterns:
            if any(fnmatch.fnmatch(low, pat.lower()) for pat in patterns):
                matched.append(p)
        elif p.suffix.lower() in INPUT_EXTS:
            matched.append(p)
    matched.sort(key=lambda p: natural_key(p.name))
    return matched


def flatten_rgb(im: Image.Image, bg: tuple[int, int, int]) -> Image.Image:
    im = ImageOps.exif_transpose(im)
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        rgba = im.convert("RGBA")
        canvas = Image.new("RGB", rgba.size, bg)
        canvas.paste(rgba, mask=rgba.split()[3])
        return canvas
    return im.convert("RGB")


def resize_fit(im: Image.Image, w: int, h: int, fit: str, bg: tuple[int, int, int]) -> Image.Image:
    """Resize an RGB image to w x h using LANCZOS with exact / cover / contain fit."""
    sw, sh = im.size
    if fit == "exact":
        return im.resize((w, h), Image.LANCZOS)
    if fit == "cover":
        scale = max(w / sw, h / sh)
        nw, nh = max(w, math.ceil(sw * scale)), max(h, math.ceil(sh * scale))
        resized = im.resize((nw, nh), Image.LANCZOS)
        left = (nw - w) // 2
        top = (nh - h) // 2
        return resized.crop((left, top, left + w, top + h))
    if fit == "contain":
        scale = min(w / sw, h / sh)
        nw, nh = max(1, round(sw * scale)), max(1, round(sh * scale))
        resized = im.resize((nw, nh), Image.LANCZOS)
        canvas = Image.new("RGB", (w, h), bg)
        canvas.paste(resized, ((w - nw) // 2, (h - nh) // 2))
        return canvas
    raise ValueError(f"unknown fit: {fit}")


def avif_encoder_available() -> tuple[str | None, str | None]:
    """Return (mode, detail): ('ffmpeg-libsvtav1', path), ('pillow-avif', None), or (None, None)."""
    ffmpeg = shutil.which("ffmpeg")
    if ffmpeg:
        try:
            proc = subprocess.run(
                [ffmpeg, "-hide_banner", "-encoders"],
                capture_output=True, text=True, timeout=15, check=False,
            )
            if proc.returncode == 0 and "libsvtav1" in (proc.stdout or ""):
                return "ffmpeg-libsvtav1", ffmpeg
        except (OSError, subprocess.SubprocessError):
            pass
    try:
        if features.check("avif"):
            return "pillow-avif", None
    except Exception:
        pass
    return None, None


def avif_filter(w: int, h: int, fit: str, bg: tuple[int, int, int]) -> str:
    if fit == "exact":
        return f"scale={w}:{h}:flags=lanczos"
    if fit == "cover":
        return f"scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,crop={w}:{h}"
    color = "0x{:02x}{:02x}{:02x}".format(*bg)
    return (
        f"scale={w}:{h}:force_original_aspect_ratio=decrease:flags=lanczos,"
        f"pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:color={color}"
    )


def encode_avif(src: Path, dst: Path, w: int, h: int, fit: str, quality: int,
                bg: tuple[int, int, int], avif_mode: str, ffmpeg_path: str | None) -> None:
    if avif_mode == "ffmpeg-libsvtav1" and ffmpeg_path:
        crf = max(0, min(63, round((100 - quality) * 0.63)))
        cmd = [
            ffmpeg_path, "-y", "-hide_banner", "-loglevel", "error",
            "-i", str(src),
            "-vf", avif_filter(w, h, fit, bg),
            "-frames:v", "1",
            "-c:v", "libsvtav1", "-crf", str(crf), "-preset", "6",
            "-pix_fmt", "yuv420p",
            str(dst),
        ]
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=180, check=False)
        if proc.returncode != 0 or not dst.exists() or dst.stat().st_size == 0:
            detail = (proc.stderr or proc.stdout or "").strip().splitlines()
            tail = " | ".join(detail[-3:]) if detail else f"exit code {proc.returncode}"
            raise RuntimeError(f"ffmpeg AVIF encode failed for {src.name}: {tail}")
        return
    if avif_mode == "pillow-avif":
        with Image.open(src) as im:
            rgb = resize_fit(flatten_rgb(im, bg), w, h, fit, bg)
        rgb.save(dst, "AVIF", quality=quality)
        return
    raise RuntimeError("AVIF encoder unavailable\nHINT: install ffmpeg with libsvtav1 or rerun with --format webp")


class Parser(argparse.ArgumentParser):
    def error(self, message: str) -> None:
        self.print_usage(sys.stderr)
        self.exit(2, f"{self.prog}: error: {message}\nHINT: run `{self.prog} --help` to see valid options\n")


def build_parser() -> argparse.ArgumentParser:
    p = Parser(
        prog=TOOL,
        description="Encode scroll-cinema frames to WebP/AVIF, write film-poster.webp and film-budget.json.",
        epilog=HELP_EPILOG,
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    p.add_argument("--in", dest="in_dir", required=True, help="Directory with captured PNG/JPG frames")
    p.add_argument("--out", dest="out_dir", default=None,
                   help="Output directory (default: <in>/encoded)")
    p.add_argument("--width", type=int, default=1120, help="Target width in px (default: 1120)")
    p.add_argument("--height", type=int, default=700, help="Target height in px (default: 700)")
    p.add_argument("--format", dest="fmt", choices=["webp", "avif"], default="webp",
                   help="Output frame format (default: webp)")
    p.add_argument("--quality", type=int, default=56, help="Encoder quality 0..100 (default: 56)")
    p.add_argument("--fit", choices=["exact", "cover", "contain"], default="exact",
                   help="Resize fit: exact (default), cover center-crop, contain letterbox")
    p.add_argument("--method", type=int, default=6, help="WebP method 0..6 (default: 6)")
    p.add_argument("--poster-quality", type=int, default=80, help="WebP quality for film-poster.webp (default: 80)")
    p.add_argument("--max-total-kb", type=float, default=2400.0,
                   help="Budget for total frame KB; exit 1 when exceeded (default: 2400)")
    p.add_argument("--pattern", default=None,
                   help="Optional comma-separated glob filter (case-insensitive) for input frames")
    p.add_argument("--bg", default="#000000", help="Background hex color for alpha/contain padding (default: #000000)")
    p.add_argument("--version", action="version", version=f"{TOOL} {VERSION}")
    return p


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    if args.width < 16 or args.width > 8000 or args.height < 16 or args.height > 8000:
        sys.stderr.write("Error: --width/--height must be between 16 and 8000 px\n")
        sys.stderr.write("HINT: pass --width and --height between 16 and 8000 (default 1120x700)\n")
        return 2
    if not 0 <= args.quality <= 100:
        sys.stderr.write("Error: --quality must be 0..100\n")
        sys.stderr.write("HINT: pass --quality between 0 and 100 (default 56)\n")
        return 2
    if not 0 <= args.poster_quality <= 100:
        sys.stderr.write("Error: --poster-quality must be 0..100\n")
        sys.stderr.write("HINT: pass --poster-quality between 0 and 100 (default 80)\n")
        return 2
    if not 0 <= args.method <= 6:
        sys.stderr.write("Error: --method must be 0..6\n")
        sys.stderr.write("HINT: pass --method between 0 and 6 (default 6)\n")
        return 2
    if not (args.max_total_kb > 0):
        sys.stderr.write("Error: --max-total-kb must be > 0\n")
        sys.stderr.write("HINT: pass --max-total-kb greater than 0 (default 2400)\n")
        return 2
    try:
        bg = parse_hex_color(args.bg, "--bg")
    except ValueError as exc:
        sys.stderr.write(f"Error: {exc}\n")
        sys.stderr.write("HINT: pass --bg as a hex colour like #000000\n")
        return 2

    in_dir = Path(args.in_dir).expanduser()
    if not in_dir.exists() or not in_dir.is_dir():
        sys.stderr.write(f"Error: input directory not found: {in_dir}\n")
        sys.stderr.write("HINT: pass --in <directory with captured frames> or check the path exists\n")
        return 2
    out_dir = Path(args.out_dir).expanduser() if args.out_dir else in_dir / "encoded"

    patterns = None
    if args.pattern:
        patterns = [s.strip() for s in args.pattern.split(",") if s.strip()]
        if not patterns:
            sys.stderr.write("Error: --pattern is empty\n")
            sys.stderr.write("HINT: pass --pattern as comma-separated globs like '*.png', or omit --pattern\n")
            return 2

    try:
        frames = find_frames(in_dir, patterns)
    except OSError as exc:
        sys.stderr.write(f"Error: cannot list {in_dir}: {exc}\n")
        sys.stderr.write("HINT: check permissions on the input directory and rerun\n")
        return 2
    if not frames:
        sys.stderr.write(
            f"Error: no PNG/JPG frames found in {in_dir}"
            + (f" matching {', '.join(patterns)}" if patterns else "")
            + "\n"
        )
        sys.stderr.write("HINT: add PNG/JPG frames to the directory or adjust/omit --pattern\n")
        return 2

    avif_mode = None
    ffmpeg_path = None
    if args.fmt == "avif":
        avif_mode, ffmpeg_path = avif_encoder_available()
        if avif_mode is None:
            sys.stderr.write(
                "Error: --format avif requested but no AVIF encoder is available: ffmpeg with "
                "libsvtav1 was not found and Pillow was not built with AVIF support. "
                "Install ffmpeg with libsvtav1 or use --format webp.\n"
                "HINT: install ffmpeg with libsvtav1, or rerun with --format webp\n"
            )
            return 2

    try:
        out_dir.mkdir(parents=True, exist_ok=True)
    except OSError as exc:
        sys.stderr.write(f"Error: cannot create output directory {out_dir}: {exc}\n")
        sys.stderr.write("HINT: pass a writable --out directory or check permissions\n")
        return 2

    ext = ".webp" if args.fmt == "webp" else ".avif"
    encoded = []
    total_bytes = 0
    poster_bytes = 0
    poster_file = "film-poster.webp"
    pillow_version = getattr(Image, "__version__", "unknown")

    for idx, src in enumerate(frames):
        dst = out_dir / f"{src.stem}{ext}"
        try:
            if args.fmt == "webp":
                with Image.open(src) as im:
                    rgb = resize_fit(flatten_rgb(im, bg), args.width, args.height, args.fit, bg)
                rgb.save(dst, "WEBP", quality=args.quality, method=args.method)
            else:
                encode_avif(src, dst, args.width, args.height, args.fit, args.quality,
                            bg, avif_mode, ffmpeg_path)
            size = dst.stat().st_size
            if size == 0:
                raise RuntimeError("encoder produced an empty file")
            encoded.append({"file": dst.name, "source": src.name, "bytes": size, "kb": round(size / 1024, 1)})
            total_bytes += size
            if idx == 0:
                # Poster is always WebP from frame 0, same resize treatment.
                with Image.open(src) as im:
                    poster_img = resize_fit(flatten_rgb(im, bg), args.width, args.height, args.fit, bg)
                poster_path = out_dir / poster_file
                poster_img.save(poster_path, "WEBP", quality=args.poster_quality, method=args.method)
                poster_bytes = poster_path.stat().st_size
        except (UnidentifiedImageError, OSError, ValueError, RuntimeError, subprocess.SubprocessError) as exc:
            sys.stderr.write(f"Error: failed to encode {src}: {exc}\n")
            sys.stderr.write("HINT: check the source frame is a valid PNG/JPG and the output directory is writable\n")
            return 2

    count = len(encoded)
    total_kb = total_bytes / 1024
    avg_kb = total_kb / count
    poster_kb = poster_bytes / 1024
    estimated_decode_mb = args.width * args.height * 4 * count / 1e6
    within_budget = total_kb <= args.max_total_kb

    budget = {
        "tool": TOOL,
        "version": VERSION,
        "timestamp": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "format": args.fmt,
        "quality": args.quality,
        "method": args.method if args.fmt == "webp" else None,
        "fit": args.fit,
        "resize": {"width": args.width, "height": args.height},
        "count": count,
        "totalBytes": total_bytes,
        "totalKB": round(total_kb, 1),
        "avgKB": round(avg_kb, 1),
        "poster": {"file": poster_file, "bytes": poster_bytes, "kb": round(poster_kb, 1)},
        "posterKB": round(poster_kb, 1),
        "estimatedDecodeMB": round(estimated_decode_mb, 1),
        "decodeFormula": "width * height * 4 * count / 1e6",
        "maxTotalKB": args.max_total_kb,
        "withinBudget": within_budget,
        "frames": encoded,
        "encoder": {
            "pillow": pillow_version,
            "avifEncoder": (f"{avif_mode}" if avif_mode else None),
            "ffmpeg": ffmpeg_path if avif_mode == "ffmpeg-libsvtav1" else None,
            "avifCrf": (max(0, min(63, round((100 - args.quality) * 0.63))) if args.fmt == "avif" and avif_mode == "ffmpeg-libsvtav1" else None),
        },
    }

    budget_path = out_dir / "film-budget.json"
    try:
        budget_path.write_text(json.dumps(budget, indent=2) + "\n", encoding="utf-8")
    except OSError as exc:
        sys.stderr.write(f"Error: cannot write {budget_path}: {exc}\n")
        sys.stderr.write("HINT: check the output directory is writable and has free space\n")
        return 2

    enc_note = f"{args.fmt} q{args.quality}" if args.fmt == "webp" else f"avif (q{args.quality} via {avif_mode})"
    print(f"encoded: {count} frame(s) -> {out_dir.resolve()} ({enc_note}, {args.width}x{args.height} {args.fit})")
    print(f"total: {total_kb:.1f} KB · avg: {avg_kb:.1f} KB/frame · poster: {poster_kb:.1f} KB · estimated decode: {estimated_decode_mb:.1f} MB")
    print(f"budget: {total_kb:.1f} / {args.max_total_kb:g} KB -> {'OK' if within_budget else 'OVER BUDGET'}")
    print(f"budget json: {budget_path.resolve()}")
    print(f"poster: {(out_dir / poster_file).resolve()}")

    if not within_budget:
        sys.stderr.write(
            f"Warning: total {total_kb:.1f} KB exceeds --max-total-kb {args.max_total_kb:g} KB "
            f"by {total_kb - args.max_total_kb:.1f} KB (reduce --quality, --width/--height, or frame count).\n"
            "HINT: lower --quality or --width/--height, use fewer frames, or raise --max-total-kb\n"
        )
        return 1
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.stderr.write("Interrupted\n")
        sys.exit(130)
