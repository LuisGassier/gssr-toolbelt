#!/usr/bin/env python3
"""Search and download CC0 HDRIs, PBR textures and models from Poly Haven (no key, no Blender).

    python3 polyhaven.py search texture linen
    python3 polyhaven.py get hdri studio_small_08 --out public/assets --res 1k
    python3 polyhaven.py get texture hessian_230 --out public/assets --res 2k
    python3 polyhaven.py get model <id> --out public/assets --res 1k

Every download is recorded in <out>/LICENSES.json. Assets are CC0; the API asks for a
tool-specific User-Agent (https://github.com/Poly-Haven/Public-API). Standard library only.
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://api.polyhaven.com"
UA = "awwwards-3d-fetch/1.0"
KINDS = {"hdri": "hdris", "texture": "textures", "model": "models"}
# Poly Haven map name -> file suffix we save. nor_gl is the OpenGL normal three.js expects.
TEXTURE_MAPS = {"Diffuse": "color", "nor_gl": "normal", "arm": "arm"}


def fetch(url: str) -> bytes:
    if urllib.parse.urlparse(url).scheme != "https":
        raise SystemExit(f"refusing non-https URL: {url}\nHINT: use an https:// Poly Haven URL")
    request = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(request, timeout=120) as response:
        return response.read()


def fetch_json(path: str):
    return json.loads(fetch(f"{API}{path}"))


def safe_target(root: Path, relative: str) -> Path:
    """Model manifests carry relative paths chosen by the server: keep them inside root."""
    target = (root / relative).resolve()
    if root.resolve() not in target.parents:
        raise SystemExit(f"refusing path outside output directory: {relative}\nHINT: run `get` again with --out set to the asset directory you intend")
    return target


def save(url: str, target: Path) -> int:
    target.parent.mkdir(parents=True, exist_ok=True)
    data = fetch(url)
    target.write_bytes(data)
    return len(data)


def search(kind: str, words: list[str], limit: int) -> None:
    assets = fetch_json(f"/assets?t={KINDS[kind]}")
    hits = []
    for asset_id, meta in assets.items():
        hay = " ".join([asset_id, meta.get("name", ""), *meta.get("categories", []), *meta.get("tags", [])]).lower()
        if all(word.lower() in hay for word in words):
            hits.append((meta.get("download_count", 0), asset_id, meta.get("categories", [])))
    for _, asset_id, categories in sorted(hits, reverse=True)[:limit]:
        print(f"{asset_id:40s} {', '.join(categories)}")
    if not hits:
        print("no matches\nHINT: try fewer or broader words (or list ids without --limit)", file=sys.stderr)


def get(kind: str, asset_id: str, out: Path, res: str) -> None:
    files = fetch_json(f"/files/{urllib.parse.quote(asset_id)}")
    root = out / asset_id
    written: list[tuple[str, int]] = []
    if kind == "hdri":
        entry = files["hdri"][res]["hdr"]
        target = root / f"{asset_id}_{res}.hdr"
        written.append((str(target), save(entry["url"], target)))
    elif kind == "texture":
        for source, suffix in TEXTURE_MAPS.items():
            if source not in files or res not in files[source]:
                print(f"warning: {asset_id} has no {source} at {res}", file=sys.stderr)
                continue
            formats = files[source][res]
            ext = "jpg" if "jpg" in formats else next(iter(formats))
            target = root / f"{suffix}.{ext}"
            written.append((str(target), save(formats[ext]["url"], target)))
    else:
        entry = files["gltf"][res]["gltf"]
        root.mkdir(parents=True, exist_ok=True)
        main = safe_target(root, f"{asset_id}.gltf")
        written.append((str(main), save(entry["url"], main)))
        for relative, extra in entry.get("include", {}).items():
            target = safe_target(root, relative)
            written.append((str(target), save(extra["url"], target)))
    if not written:
        raise SystemExit(f"nothing downloaded for {asset_id}\nHINT: run `python3 polyhaven.py search {kind} <words>` to find an available asset or try another --res (1k|2k|4k)")

    ledger = out / "LICENSES.json"
    records = json.loads(ledger.read_text()) if ledger.exists() else {}
    records[asset_id] = {
        "kind": kind,
        "resolution": res,
        "license": "CC0-1.0",
        "source": f"https://polyhaven.com/a/{asset_id}",
        "files": [str(Path(p).resolve().relative_to(out.resolve())) for p, _ in written],
    }
    ledger.write_text(json.dumps(records, indent=2) + "\n")
    for path, size in written:
        print(f"{size / 1024:8.0f} KB  {path}")
    total = sum(size for _, size in written)
    print(f"total {total / 1_048_576:.1f} MB · CC0 · recorded in {ledger}")


class Parser(argparse.ArgumentParser):
    def error(self, message: str) -> None:
        self.print_usage(sys.stderr)
        self.exit(2, f"{self.prog}: error: {message}\nHINT: run `{self.prog} --help` to see valid options\n")


def main() -> None:
    parser = Parser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="command", required=True)
    s = sub.add_parser("search")
    s.add_argument("kind", choices=KINDS)
    s.add_argument("words", nargs="*")
    s.add_argument("--limit", type=int, default=25)
    g = sub.add_parser("get")
    g.add_argument("kind", choices=KINDS)
    g.add_argument("asset_id")
    g.add_argument("--out", type=Path, default=Path("public/assets"))
    g.add_argument("--res", default="1k", choices=["1k", "2k", "4k"])
    args = parser.parse_args()
    if args.command == "search":
        try:
            search(args.kind, args.words, args.limit)
        except (urllib.error.HTTPError, urllib.error.URLError) as error:
            raise SystemExit(f"Poly Haven request failed ({error})\nHINT: check the network connection and retry `python3 polyhaven.py search {args.kind} …`")
    else:
        try:
            get(args.kind, args.asset_id, args.out, args.res)
        except (KeyError, urllib.error.HTTPError) as error:
            raise SystemExit(
                f"{args.kind} '{args.asset_id}' at {args.res} is not available ({error})\n"
                f"HINT: run `python3 polyhaven.py search {args.kind} <words>` to list available ids, or try another --res (1k|2k|4k)"
            )
        except urllib.error.URLError as error:
            raise SystemExit(f"Poly Haven request failed ({error})\nHINT: check the network connection and retry")


if __name__ == "__main__":
    main()
