#!/usr/bin/env python3
"""
probe_media.py - measure the numbers a build spec needs from the real media files.

Python 3.9+, Pillow; ffmpeg + ffprobe for video. No other packages.

Why: pages built to an exact spec (stage colour, alpha boxes, crop boxes, where the subject sits
in a clip's last frame, how far a chained clip drifts) get those numbers by measuring the media,
not by eye. Run this once the media exist and paste the result into the spec's `media[].measure`.

Usage:
    python3 probe_media.py clipA.mp4 clipB.mp4 clipC.mp4 --chain          # video + seam drift
    python3 probe_media.py clipB.mp4 --series 12                          # subject area over time
    python3 probe_media.py shoe.png                                       # cutout: alpha box, palette
    python3 probe_media.py sheet.png --sheet                              # crop boxes (XY-cut)
    python3 probe_media.py sheet.png --sheet --grid 4x3                   # force an even grid
    python3 probe_media.py plate.png                                      # still: stage colour, subject box
    python3 probe_media.py a.mp4 b.png --json --out probe.json

What it reports (all box values are fractions of the frame unless named px):
  video : size, fps, frames, duration, codec, keyframe count, stage colour (border pixels) at the
          first / middle / last frame, subject box / centre / width / base-y of each, how long the
          clip holds still at its end (`hold_from_s`), optional subject-area series, and with --chain
          the drift between each clip's last frame and the next clip's first frame.
  image : with transparency -> alpha box, aspect of that box, dominant palette;
          with --sheet -> crop boxes {x,y,w,h in px} in reading order and the grid they form;
          opaque -> stage colour and subject box against it.
  `recipe_fill` : the same numbers keyed as the recipe schema expects (stage_colour, subject_*, crops...).

Limits (honest): the stage colour is the commonest colour on the border, so a vignette or gradient
reports `flat: false` and the spread; the subject box includes any floor shadow or glow that differs
from the stage by more than --tol; sheet splitting needs a clear gap between items (use --grid when
shadows touch). Video colours use the exact BT.709/601 conversion a browser applies (checked against
Chrome); a lossy encode can still move a very dark stage colour by a few levels from the colour it was
authored with, and that decoded colour is the one the page background must match.

Exit codes: 0 ok, 2 usage / IO / missing tool.
"""
from __future__ import annotations

import argparse
import json
import math
import shutil
import subprocess
import sys
import tempfile
from collections import Counter
from pathlib import Path

try:
    from PIL import Image, ImageChops, ImageFilter
except ImportError:  # pragma: no cover
    sys.stderr.write("Error: Pillow is required (python3 -m pip install Pillow).\n")
    sys.exit(2)

VIDEO_EXT = {".mp4", ".mov", ".webm", ".m4v", ".mkv"}
IMAGE_EXT = {".png", ".webp", ".jpg", ".jpeg", ".avif"}


def die(msg: str, hint: str = "") -> None:
    sys.stderr.write(f"Error: {msg}\n")
    if hint:
        sys.stderr.write(f"HINT: {hint}\n")
    sys.exit(2)


def hexs(rgb) -> str:
    return "#%02X%02X%02X" % tuple(int(round(v)) for v in rgb[:3])


def r4(v: float) -> float:
    return round(float(v), 4)


# ---------- colour and subject ----------

def small(img: Image.Image, max_side: int = 480) -> Image.Image:
    w, h = img.size
    k = max(1, int(math.ceil(max(w, h) / max_side)))
    return img.reduce(k) if k > 1 else img


def stage_colour(img: Image.Image, tol: int) -> dict:
    """Commonest colour on the border, with how flat the border is."""
    rgb = small(img.convert("RGB"), 320)
    w, h = rgb.size
    band = max(2, min(w, h) // 60)
    strips = [rgb.crop((0, 0, w, band)), rgb.crop((0, h - band, w, h)),
              rgb.crop((0, 0, band, h)), rgb.crop((w - band, 0, w, h))]
    px = [p for s in strips for p in s.getdata()]
    bins = Counter((p[0] // 8, p[1] // 8, p[2] // 8) for p in px)
    (br, bg, bb), _ = bins.most_common(1)[0]
    centre = (br * 8 + 4, bg * 8 + 4, bb * 8 + 4)
    near = [p for p in px if max(abs(p[0] - centre[0]), abs(p[1] - centre[1]), abs(p[2] - centre[2])) <= tol]
    n = max(1, len(near))
    mean = tuple(sum(p[i] for p in near) / n for i in range(3))
    coverage = len(near) / len(px)
    spread = max(max(p[i] for p in px) - min(p[i] for p in px) for i in range(3))
    return {"hex": hexs(mean), "rgb": [int(round(v)) for v in mean], "border_coverage": r4(coverage),
            "flat": coverage >= 0.9, "border_spread": int(spread)}


def subject_box(img: Image.Image, stage_rgb, tol: int):
    """Box of everything that differs from the stage colour by more than tol."""
    rgb = img.convert("RGB")
    diff = ImageChops.difference(rgb, Image.new("RGB", rgb.size, tuple(stage_rgb)))
    r, g, b = diff.split()
    m = ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v > tol else 0)
    m = m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))  # drop speckle, keep shape
    box = m.getbbox()
    if not box:
        return None
    w, h = rgb.size
    x0, y0, x1, y1 = box
    return {"box": [r4(x0 / w), r4(y0 / h), r4(x1 / w), r4(y1 / h)],
            "centre": [r4((x0 + x1) / 2 / w), r4((y0 + y1) / 2 / h)],
            "width": r4((x1 - x0) / w), "height": r4((y1 - y0) / h), "base_y": r4(y1 / h),
            "area": r4(sum(1 for v in m.getdata() if v) / (w * h))}


# ---------- transparency ----------

def has_alpha(img: Image.Image) -> bool:
    if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
        a = img.convert("RGBA").getchannel("A")
        return a.getextrema()[0] < 250
    return False


def alpha_mask(img: Image.Image, thr: int = 16) -> Image.Image:
    return img.convert("RGBA").getchannel("A").point(lambda v: 255 if v > thr else 0)


def palette(img: Image.Image, n: int = 5):
    rgba = img.convert("RGBA")
    rgba = small(rgba, 256)
    px = [p[:3] for p in rgba.getdata() if p[3] > 200]
    if not px:
        return []
    tmp = Image.new("RGB", (len(px), 1))
    tmp.putdata(px)
    q = tmp.quantize(colors=n, method=Image.MEDIANCUT)
    pal = q.getpalette()[: n * 3]
    counts = sorted(q.getcolors(), reverse=True)
    total = float(sum(c for c, _ in counts))
    return [{"hex": hexs(pal[i * 3:i * 3 + 3]), "share": r4(c / total)} for c, i in counts[:n]]


def runs(profile, min_gap: int):
    """Runs of non-empty positions separated by at least min_gap empty ones."""
    out, start, gap = [], None, 0
    for i, v in enumerate(profile):
        if v:
            if start is None:
                start = i
            gap = 0
            end = i
        else:
            if start is not None:
                gap += 1
                if gap >= min_gap:
                    out.append((start, end + 1))
                    start = None
    if start is not None:
        out.append((start, end + 1))
    return out


def xycut(mask: Image.Image, box, min_gap: int, axis: int, depth: int = 0):
    """Recursive XY-cut on a binary mask. axis 1 splits rows first, 0 splits columns."""
    x0, y0, x1, y1 = box
    crop = mask.crop(box)
    tight = crop.getbbox()
    if not tight:
        return []
    box = (x0 + tight[0], y0 + tight[1], x0 + tight[2], y0 + tight[3])
    x0, y0, x1, y1 = box
    crop = mask.crop(box)
    w, h = crop.size
    if axis == 1:
        prof = [1 if v > 2 else 0 for v in crop.resize((1, h), Image.BOX).getdata()]
    else:
        prof = [1 if v > 2 else 0 for v in crop.resize((w, 1), Image.BOX).getdata()]
    parts = runs(prof, min_gap)
    if len(parts) <= 1:
        if depth >= 1:  # already tried one axis without a split: try the other once, else leaf
            other = [1 if v > 2 else 0 for v in
                     (crop.resize((w, 1), Image.BOX) if axis == 1 else crop.resize((1, h), Image.BOX)).getdata()]
            if len(runs(other, min_gap)) <= 1:
                return [box]
            return xycut(mask, box, min_gap, 1 - axis, depth + 1) if depth < 6 else [box]
        return xycut(mask, box, min_gap, 1 - axis, depth + 1)
    out = []
    for a, b in parts:
        sub = (x0, y0 + a, x1, y0 + b) if axis == 1 else (x0 + a, y0, x0 + b, y1)
        out += xycut(mask, sub, min_gap, 1 - axis, depth + 1) if depth < 6 else [sub]
    return out


def sheet_boxes(img: Image.Image, grid, min_gap_frac: float, thr: int = 16):
    mask_full = alpha_mask(img, thr)
    W, H = mask_full.size
    k = max(1, int(math.ceil(max(W, H) / 700)))
    mask = mask_full.reduce(k) if k > 1 else mask_full
    sw, sh = mask.size
    if grid:
        cols, rows = grid
        cells = [(c * W // cols, r * H // rows, (c + 1) * W // cols, (r + 1) * H // rows)
                 for r in range(rows) for c in range(cols)]
        boxes = []
        for cx0, cy0, cx1, cy1 in cells:
            t = mask_full.crop((cx0, cy0, cx1, cy1)).getbbox()
            if t:
                boxes.append((cx0 + t[0], cy0 + t[1], cx0 + t[2], cy0 + t[3]))
        return boxes
    min_gap = max(1, int(round(min(sw, sh) * min_gap_frac)))
    coarse = xycut(mask, (0, 0, sw, sh), min_gap, 1)
    boxes = []
    for bx0, by0, bx1, by1 in coarse:
        region = (max(0, bx0 * k - k), max(0, by0 * k - k), min(W, bx1 * k + k), min(H, by1 * k + k))
        t = mask_full.crop(region).getbbox()
        if t:
            boxes.append((region[0] + t[0], region[1] + t[1], region[0] + t[2], region[1] + t[3]))
    return boxes


def reading_order(boxes):
    if not boxes:
        return []
    hs = sorted(b[3] - b[1] for b in boxes)
    row_tol = hs[len(hs) // 2] * 0.5
    ordered = sorted(boxes, key=lambda b: (b[1] + b[3]) / 2)
    rows, cur = [], [ordered[0]]
    for b in ordered[1:]:
        if abs((b[1] + b[3]) / 2 - sum((c[1] + c[3]) / 2 for c in cur) / len(cur)) <= row_tol:
            cur.append(b)
        else:
            rows.append(cur)
            cur = [b]
    rows.append(cur)
    return [sorted(r, key=lambda b: b[0]) for r in rows]


# ---------- per-kind probes ----------

def probe_image(path: Path, args) -> dict:
    img = Image.open(path)
    img.load()
    W, H = img.size
    out = {"path": str(path), "kind": "image", "size": [W, H], "format": img.format}
    if has_alpha(img):
        m = alpha_mask(img)
        box = m.getbbox()
        out["alpha"] = True
        if box:
            bw, bh = (box[2] - box[0]) / W, (box[3] - box[1]) / H
            out["alpha_box"] = [r4(box[0] / W), r4(box[1] / H), r4(box[2] / W), r4(box[3] / H)]
            out["alpha_box_aspect"] = r4((box[2] - box[0]) / (box[3] - box[1]))
        out["palette"] = palette(img)
        if args.sheet or args.grid:
            used, warnings = 16, []
            boxes = sheet_boxes(img, args.grid, args.min_gap, used)
            if not args.grid:
                for thr in (64, 128, 192):  # faint shadows can join objects: retry without them
                    if len(boxes) >= 2:
                        break
                    used = thr
                    boxes = sheet_boxes(img, None, args.min_gap, thr)
                if used != 16 and len(boxes) >= 2:
                    warnings.append(f"objects were joined by faint pixels (alpha < {used}); boxes are tight to alpha >= {used}")
                if len(boxes) < 2:
                    warnings.append("no empty band separates the objects: pass --grid COLSxROWS")
            rows = reading_order(boxes)
            flat = [b for r in rows for b in r]
            out["crops"] = [{"i": i, "x": b[0], "y": b[1], "w": b[2] - b[0], "h": b[3] - b[1]} for i, b in enumerate(flat)]
            out["grid"] = {"rows": len(rows), "cols_per_row": [len(r) for r in rows],
                           "regular": len({len(r) for r in rows}) == 1, "alpha_threshold_used": used}
            if warnings:
                out["warnings"] = warnings
            if not out["grid"]["regular"]:
                out.setdefault("warnings", []).append("rows are uneven (staggered layout?): the count is reliable, the row grouping is not")
        out["recipe_fill"] = {"alpha_bbox": out.get("alpha_box"), "aspect": out.get("alpha_box_aspect"),
                              "crops": [[c["x"], c["y"], c["w"], c["h"]] for c in out.get("crops", [])] or None}
    else:
        out["alpha"] = False
        st = stage_colour(img, args.tol)
        sub = subject_box(img, st["rgb"], args.tol)
        out["stage"] = st
        out["subject"] = sub
        out["recipe_fill"] = {"stage_colour": {"value": st["hex"], "origin": "measured", "flat": st["flat"]},
                              "subject": sub}
    return out


def need_tool(name: str) -> str:
    p = shutil.which(name)
    if not p:
        die(f"{name} not found", "install ffmpeg (brew install ffmpeg) to probe video")
    return p


def ffprobe_info(path: Path) -> dict:
    ff = need_tool("ffprobe")
    r = subprocess.run([ff, "-v", "error", "-select_streams", "v:0", "-count_frames",
                        "-show_entries", "stream=codec_name,profile,width,height,avg_frame_rate,r_frame_rate,nb_read_frames,duration,pix_fmt,color_space,color_range:format=duration",
                        "-of", "json", str(path)], capture_output=True, text=True)
    if r.returncode != 0:
        die(f"ffprobe failed on {path}: {r.stderr.strip()[:200]}")
    j = json.loads(r.stdout)
    s = j["streams"][0]
    num, den = (s.get("avg_frame_rate") or s["r_frame_rate"]).split("/")
    fps = float(num) / float(den) if float(den) else 0.0
    frames = int(s.get("nb_read_frames") or 0)
    dur = float(s.get("duration") or j.get("format", {}).get("duration") or (frames / fps if fps else 0))
    kf = subprocess.run([ff, "-v", "error", "-select_streams", "v:0", "-show_entries", "packet=flags", "-of", "csv=p=0", str(path)],
                        capture_output=True, text=True)
    keyframes = sum(1 for line in kf.stdout.splitlines() if "K" in line)
    return {"codec": s.get("codec_name"), "profile": s.get("profile"), "pix_fmt": s.get("pix_fmt"),
            "color_space": s.get("color_space"), "color_range": s.get("color_range"),
            "size": [int(s["width"]), int(s["height"])], "fps": r4(fps), "frames": frames,
            "duration_s": r4(dur), "keyframes": keyframes}


def colour_filter(info: dict) -> str:
    """Exact yuv->rgb like a browser (ffmpeg's default swscale path reads near-black 2-4 levels low).
    Untagged HD is BT.709, untagged SD is BT.601; untagged range is limited (tv)."""
    pix = info.get("pix_fmt") or ""
    if not pix.startswith(("yuv420p", "yuv422p", "yuv444p")) or pix.startswith("yuvj"):
        return "format=rgb24"  # full-range or non-yuv sources: let ffmpeg convert plainly
    cs = (info.get("color_space") or "").lower()
    if cs in ("bt709", "bt2020nc"):
        std = "bt709"
    elif cs in ("smpte170m", "bt470bg"):
        std = cs
    else:
        std = "bt709" if info["size"][1] >= 720 else "smpte170m"
    rng = "pc" if (info.get("color_range") or "").lower() in ("pc", "jpeg", "full") else "tv"
    return f"colorspace=all=bt709:iall={std}:irange={rng}:range=pc,format=rgb24"


def grab(path: Path, t: float, out: Path, width: int, conv: str = "format=rgb24") -> Image.Image:
    ff = need_tool("ffmpeg")
    r = subprocess.run([ff, "-v", "error", "-y", "-ss", f"{max(0.0, t):.4f}", "-i", str(path), "-frames:v", "1",
                        "-vf", f"scale={width}:-2,{conv}", str(out)], capture_output=True, text=True)
    if r.returncode != 0 or not out.exists():
        die(f"ffmpeg could not read a frame at {t:.2f}s from {path}", r.stderr.strip()[:200])
    im = Image.open(out)
    im.load()
    return im


def mean_diff(a: Image.Image, b: Image.Image) -> float:
    a, b = small(a.convert("L"), 160), small(b.convert("L"), 160)
    if a.size != b.size:
        b = b.resize(a.size)
    d = ImageChops.difference(a, b)
    hist = d.histogram()
    return sum(i * c for i, c in enumerate(hist)) / float(sum(hist))


def frame_report(im: Image.Image, t: float, tol: int) -> dict:
    st = stage_colour(im, tol)
    return {"t": r4(t), "stage": st, "subject": subject_box(im, st["rgb"], tol)}


def probe_video(path: Path, args, tmp: Path) -> dict:
    info = ffprobe_info(path)
    dur, fps = info["duration_s"], info["fps"] or 25.0
    last_t = max(0.0, dur - 1.5 / fps)
    times = [0.0, dur / 2, last_t]
    w = args.width
    conv = colour_filter(info)
    frames = [grab(path, t, tmp / f"{path.stem}_{i}.png", w, conv) for i, t in enumerate(times)]
    reps = [frame_report(f, t, args.tol) for f, t in zip(frames, times)]
    stages = [r["stage"]["rgb"] for r in reps]
    stable = max(max(abs(a[i] - b[i]) for i in range(3)) for a in stages for b in stages) <= 3
    # how long does the end hold still?
    hold_from, prev = None, frames[2]
    steps = 12
    step = 1.0 / fps * 3
    for k in range(1, steps + 1):
        tt = last_t - k * step
        if tt < 0:
            break
        cur = grab(path, tt, tmp / f"{path.stem}_h{k}.png", min(w, 320), conv)
        if mean_diff(cur, prev) > 0.35:
            break
        hold_from, prev = tt, cur
    out = {"path": str(path), "kind": "video", **info, "frames_at": reps, "stage_stable": stable,
           "hold_from_s": r4(hold_from) if hold_from is not None else r4(last_t)}
    if args.series:
        n = args.series
        rows = []
        for k in range(n):
            t = dur * k / max(1, n - 1) if n > 1 else 0
            t = min(t, last_t)
            im = grab(path, t, tmp / f"{path.stem}_s{k}.png", min(w, 320), conv)
            sb = subject_box(im, reps[0]["stage"]["rgb"], args.tol)
            rows.append({"t": r4(t), "area": sb["area"] if sb else 0.0, "centre": sb["centre"] if sb else None})
        out["series"] = rows
    first_stage = reps[0]["stage"]
    out["recipe_fill"] = {
        "stage_colour": {"value": first_stage["hex"], "origin": "measured", "flat": first_stage["flat"], "stable_across_clip": stable},
        "fps": info["fps"], "frames": info["frames"], "duration_s": info["duration_s"], "keyframes": info["keyframes"],
        "last_frame_subject": reps[2]["subject"], "first_frame_subject": reps[0]["subject"],
        "hold_from_s": out["hold_from_s"],
    }
    out["_frames"] = (frames[0], frames[2])
    return out


def chain_report(videos) -> list:
    out = []
    for a, b in zip(videos, videos[1:]):
        last_a, first_b = a["_frames"][1], b["_frames"][0]
        d = mean_diff(last_a, first_b)
        sa, sb = a["frames_at"][2]["subject"], b["frames_at"][0]["subject"]
        shift = None
        if sa and sb:
            shift = [r4(sb["centre"][0] - sa["centre"][0]), r4(sb["centre"][1] - sa["centre"][1])]
        px = None
        if shift:
            W, H = a["size"]
            px = [round(shift[0] * W, 1), round(shift[1] * H, 1)]
        rec = "no dissolve needed" if d < 1.0 and (not px or max(abs(px[0]), abs(px[1])) < 2) else \
              ("a 0.3-0.5 s dissolve will hide it" if d < 6.0 else "clips do not chain: regenerate with the previous last frame as the start frame")
        out.append({"from": a["path"], "to": b["path"], "mean_abs_diff_0_255": r4(d), "subject_centre_shift": shift,
                    "subject_centre_shift_px": px, "advice": rec})
    return out


# ---------- main ----------

def parse_grid(s):
    if not s:
        return None
    try:
        c, r = s.lower().split("x")
        return int(c), int(r)
    except Exception:
        die(f"--grid must look like 4x3 (columns x rows), got {s!r}")


def main() -> int:
    ap = argparse.ArgumentParser(description="Measure media for a build spec (stage colour, boxes, crops, clip drift).")
    ap.add_argument("files", nargs="+")
    ap.add_argument("--json", action="store_true", help="print JSON only")
    ap.add_argument("--out", help="also write the JSON report here")
    ap.add_argument("--chain", action="store_true", help="compare each video's last frame with the next video's first frame (order as given)")
    ap.add_argument("--series", type=int, default=0, help="video: sample N frames and report subject area over time")
    ap.add_argument("--sheet", action="store_true", help="image with alpha: split into crop boxes")
    ap.add_argument("--grid", help="with --sheet: force COLSxROWS instead of auto-splitting (e.g. 4x3)")
    ap.add_argument("--min-gap", type=float, default=0.006, help="sheet auto-split: smallest empty band as a fraction of the shorter side (default .006)")
    ap.add_argument("--tol", type=int, default=18, help="colour distance counted as 'not the stage' (default 18)")
    ap.add_argument("--width", type=int, default=640, help="video: width frames are measured at (default 640)")
    args = ap.parse_args()
    args.grid = parse_grid(args.grid)

    results, videos = [], []
    with tempfile.TemporaryDirectory(prefix="probe-media-") as td:
        tmp = Path(td)
        for f in args.files:
            p = Path(f)
            if not p.exists():
                die(f"file not found: {f}")
            ext = p.suffix.lower()
            if ext in VIDEO_EXT:
                r = probe_video(p, args, tmp)
                videos.append(r)
            elif ext in IMAGE_EXT:
                r = probe_image(p, args)
            else:
                die(f"unsupported file type: {f}", "use mp4/mov/webm or png/webp/jpg")
            results.append(r)
        chain = chain_report(videos) if args.chain and len(videos) > 1 else []
        for r in results:
            r.pop("_frames", None)
    report = {"tool": "probe_media", "version": 1, "files": results}
    if chain:
        report["chain"] = chain
    text = json.dumps(report, indent=2, ensure_ascii=False)
    if args.out:
        Path(args.out).write_text(text + "\n")
    if args.json:
        print(text)
        return 0
    for r in results:
        print(f"{r['path']}  [{r['kind']}]")
        if r["kind"] == "video":
            print(f"  {r['size'][0]}x{r['size'][1]} {r['fps']} fps, {r['frames']} frames, {r['duration_s']} s, {r['codec']}, {r['keyframes']} keyframe(s)")
            rf = r["recipe_fill"]
            print(f"  stage {rf['stage_colour']['value']} flat={rf['stage_colour']['flat']} stable={r['stage_stable']}; holds still from {r['hold_from_s']} s")
            for k, name in ((0, "first"), (2, "last")):
                s = r["frames_at"][k]["subject"]
                if s:
                    print(f"  {name} frame subject: centre {s['centre']} width {s['width']} base_y {s['base_y']}")
            if "series" in r:
                print("  subject area over time: " + ", ".join(f"{x['t']}s={x['area']}" for x in r["series"]))
        else:
            if r.get("alpha"):
                print(f"  {r['size'][0]}x{r['size'][1]} alpha box {r.get('alpha_box')} aspect {r.get('alpha_box_aspect')}")
                print("  palette " + " ".join(f"{c['hex']}({c['share']})" for c in r.get("palette", [])))
                if "crops" in r:
                    print(f"  {len(r['crops'])} crops, grid rows {r['grid']['cols_per_row']}")
                    for c in r["crops"]:
                        print(f"    {c['i']:>2}: x={c['x']} y={c['y']} w={c['w']} h={c['h']}")
                for wmsg in r.get("warnings", []):
                    print(f"  WARNING: {wmsg}")
            else:
                print(f"  {r['size'][0]}x{r['size'][1]} stage {r['stage']['hex']} flat={r['stage']['flat']}; subject {r['subject']}")
    for c in chain:
        print(f"chain {Path(c['from']).name} -> {Path(c['to']).name}: diff {c['mean_abs_diff_0_255']}, centre shift {c['subject_centre_shift_px']} px: {c['advice']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
