#!/usr/bin/env python3
"""
Reproject the 1879 GeoTIFF (PA South State Plane NAD83, feet) to Web Mercator
and cut tiles z11–17 for MapLibre (PMTiles or XYZ folder).

Requires GDAL: brew install gdal

Usage (after downloading the source GeoTIFF):
  python3 pipeline/tile-historic-map.py path/to/source.tif

Filled in during Stage 1 map spike.
"""

from __future__ import annotations

import sys


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__.strip())
        print("\nStage 1: pass the path to the georeferenced GeoTIFF.")
        return 1
    print("Not implemented yet — Stage 1 map spike.")
    print(f"Would process: {sys.argv[1]}")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
