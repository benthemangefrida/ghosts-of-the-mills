#!/usr/bin/env python3
"""
Reproject the 1879 GeoTIFF (EPSG:2272 PA South ftUS) to Web Mercator
and cut XYZ tiles z11–17 for MapLibre.

Requires GDAL: brew install gdal

Usage:
  python3 pipeline/tile-historic-map.py [path/to/source.tif]

Defaults to pipeline/raw/G3824_P6H1_1879_M3.tif
"""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SRC = ROOT / "pipeline" / "raw" / "G3824_P6H1_1879_M3.tif"
WORK = ROOT / "pipeline" / "work"
MERCATOR = WORK / "1879-3857.tif"
TILES = ROOT / "public" / "tiles" / "1879"
ZOOM = "11-17"


def run(cmd: list[str]) -> None:
    print("+", " ".join(cmd), flush=True)
    subprocess.run(cmd, check=True)


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument(
        "source",
        nargs="?",
        default=str(DEFAULT_SRC),
        help="Path to source GeoTIFF",
    )
    p.add_argument("--zoom", default=ZOOM, help="Zoom range for gdal2tiles (default 11-17)")
    p.add_argument(
        "--processes",
        type=int,
        default=0,
        help="Parallel tile workers (0 = GDAL default)",
    )
    args = p.parse_args()

    src = Path(args.source).expanduser().resolve()
    if not src.is_file():
        print(f"Source not found: {src}", file=sys.stderr)
        return 1

    WORK.mkdir(parents=True, exist_ok=True)

    run(
        [
            "gdalwarp",
            "-overwrite",
            "-t_srs",
            "EPSG:3857",
            "-r",
            "bilinear",
            "-dstalpha",
            "-co",
            "COMPRESS=DEFLATE",
            "-co",
            "TILED=YES",
            "-co",
            "BIGTIFF=IF_SAFER",
            str(src),
            str(MERCATOR),
        ]
    )

    if TILES.exists():
        print(f"Removing existing tiles at {TILES}", flush=True)
        shutil.rmtree(TILES)
    TILES.mkdir(parents=True, exist_ok=True)

    tile_cmd = [
        "gdal2tiles.py",
        "--xyz",
        "--tilesize=256",
        "-z",
        args.zoom,
        "-r",
        "average",
        "--tiledriver=PNG",
        "-x",
        str(MERCATOR),
        str(TILES),
    ]
    if args.processes > 0:
        tile_cmd.extend(["--processes", str(args.processes)])

    run(tile_cmd)

    n = sum(1 for _ in TILES.rglob("*.png"))
    print(f"\nDone. {n} PNG tiles in {TILES.relative_to(ROOT)}")
    print("Serve via Vite from /tiles/1879/{z}/{x}/{y}.png")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
