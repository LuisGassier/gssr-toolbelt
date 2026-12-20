#!/usr/bin/env python3
"""Find a Blender that actually runs, or fetch a portable one. Standard library only (Python 3.9+).

    python3 blender_probe.py                       # print {"found", "path", "version"}; exit 0 if it runs, 1 if not
    python3 blender_probe.py --install             # download portable Blender 4.5 LTS into ./.tools/ (about 300-400 MB), then probe
    python3 blender_probe.py --install --dry-run   # show what would be downloaded, change nothing

Why it checks that Blender runs: a `blender` on PATH can be a dead launcher (Homebrew leaves one behind when
the app is deleted), so "which blender" proves nothing. The portable copy lives inside the project
(`.tools/`), needs no admin rights and does not touch the system; add `.tools/` to .gitignore.

Search order: $AWWWARDS_BLENDER (or "none" to pretend it is absent), $BLENDER_BIN, `blender` on PATH, the usual
system locations, then ./.tools/ and ~/.awwwards/blender. Exit codes: 0 runs, 1 not found / does not run, 2 usage or download error.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import platform
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import urllib.request
from pathlib import Path

SERIES = "4.5"  # the LTS line the helper scripts are written against
BASE = f"https://download.blender.org/release/Blender{SERIES}/"
MAC_APP = "Blender.app/Contents/MacOS/Blender"


def candidates(root: Path) -> list[str]:
    out = []
    env = os.environ.get("AWWWARDS_BLENDER", "").strip()
    if env.lower() in ("none", "off", "0"):
        return []
    for value in (env, os.environ.get("BLENDER_BIN", "").strip(), shutil.which("blender") or ""):
        if value:
            out.append(value)
    out += ["/Applications/Blender.app/Contents/MacOS/Blender", "/usr/bin/blender", "/snap/bin/blender",
            str(root / ".tools" / MAC_APP), str(Path.home() / ".awwwards" / "blender" / MAC_APP)]
    out += [str(p) for p in sorted((root / ".tools").glob("blender-*/blender"))]
    out += [str(p) for p in sorted((Path.home() / ".awwwards" / "blender").glob("blender-*/blender"))]
    return out


def version_of(binary: str) -> str:
    """The version string if the binary runs, else ''. A launcher that points at a missing app fails here."""
    try:
        done = subprocess.run([binary, "--version"], capture_output=True, text=True, timeout=30)
    except (OSError, subprocess.SubprocessError):
        return ""
    first = (done.stdout or "").strip().splitlines()
    return first[0] if done.returncode == 0 and first and first[0].startswith("Blender") else ""


def probe(root: Path) -> dict:
    seen = set()
    for c in candidates(root):
        if c in seen or not Path(c).is_file():
            continue
        seen.add(c)
        if v := version_of(c):
            return {"found": True, "path": c, "version": v}
    return {"found": False, "path": "", "version": "", "checked": sorted(seen)}


def platform_asset() -> tuple[str, str]:
    """(file-name regex, kind) for this machine, or exit with advice for platforms this script does not install."""
    system, machine = platform.system(), platform.machine().lower()
    if system == "Darwin":
        arch = "arm64" if machine in ("arm64", "aarch64") else "x64"
        return rf"blender-({re.escape(SERIES)}\.\d+)-macos-{arch}\.dmg", "dmg"
    if system == "Linux" and machine in ("x86_64", "amd64"):
        return rf"blender-({re.escape(SERIES)}\.\d+)-linux-x64\.tar\.xz", "tar"
    sys.stderr.write(f"Error: no automatic install for {system}/{machine}\nHINT: install Blender {SERIES} LTS from https://www.blender.org/download/lts/ "
                     "and rerun this script, or set BLENDER_BIN=/path/to/blender\n")
    raise SystemExit(2)


def latest(pattern: str) -> tuple[str, str]:
    with urllib.request.urlopen(BASE, timeout=30) as response:
        index = response.read().decode("utf-8", "replace")
    found = {m.group(0): m.group(1) for m in re.finditer(pattern, index)}
    if not found:
        sys.stderr.write(f"Error: no matching Blender {SERIES} build listed at {BASE}\nHINT: install it by hand from https://www.blender.org/download/lts/\n")
        raise SystemExit(2)
    name = max(found, key=lambda n: tuple(int(x) for x in found[n].split(".")))
    return name, found[name]


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def expected_hash(version: str, name: str) -> str:
    with urllib.request.urlopen(f"{BASE}blender-{version}.sha256", timeout=30) as response:
        for line in response.read().decode().splitlines():
            parts = line.split()
            if len(parts) >= 2 and parts[-1].lstrip("*") == name:
                return parts[0]
    return ""


def install(root: Path, dry: bool) -> int:
    pattern, kind = platform_asset()
    name, version = latest(pattern)
    dest = root / ".tools"
    print(f"Blender {version}: {BASE}{name} -> {dest}/ (download is large: about 300-400 MB)")
    if dry:
        return 0
    dest.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        archive = Path(tmp) / name
        urllib.request.urlretrieve(BASE + name, archive)
        want = expected_hash(version, name)
        if not want or sha256(archive) != want:
            sys.stderr.write("Error: the download does not match its published SHA-256\nHINT: retry; if it repeats, install Blender by hand\n")
            return 2
        if kind == "dmg":
            mount = Path(tmp) / "mnt"
            mount.mkdir()
            subprocess.run(["hdiutil", "attach", "-nobrowse", "-readonly", "-mountpoint", str(mount), str(archive)], check=True, capture_output=True)
            try:
                target = dest / "Blender.app"
                shutil.rmtree(target, ignore_errors=True)
                subprocess.run(["cp", "-R", str(mount / "Blender.app"), str(target)], check=True)
            finally:
                subprocess.run(["hdiutil", "detach", str(mount), "-force"], capture_output=True)
        else:
            with tarfile.open(archive) as tar:
                tar.extractall(dest, filter="data") if sys.version_info >= (3, 12) else tar.extractall(dest)
    gitignore = root / ".gitignore"
    line = ".tools/"
    if not gitignore.is_file() or line not in gitignore.read_text().splitlines():
        with gitignore.open("a") as f:
            f.write(("\n" if gitignore.is_file() and not gitignore.read_text().endswith("\n") else "") + line + "\n")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--install", action="store_true", help="download portable Blender into ./.tools/ when none runs")
    ap.add_argument("--dry-run", action="store_true", help="with --install: say what would be downloaded and stop")
    ap.add_argument("--root", default=".", help="project root that holds .tools/ (default: current directory)")
    args = ap.parse_args()
    root = Path(args.root).resolve()
    result = probe(root)
    if not result["found"] and args.install:
        if (code := install(root, args.dry_run)) or args.dry_run:
            return code
        result = probe(root)
    print(json.dumps(result, ensure_ascii=False))
    return 0 if result["found"] else 1


if __name__ == "__main__":
    sys.exit(main())
