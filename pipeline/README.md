# Pipeline

One-time and CI scripts (Python/GDAL + Node):

| Script | Purpose | Stage |
| --- | --- | --- |
| `tile-historic-map.py` | Reproject GeoTIFF → Web Mercator, XYZ z11–17 under `public/tiles/1879/` | 1 |
| `validate-sites.mjs` | Fail on missing sources/rights, long stories, bad coords | 2+ |
| `milestone-review.mjs` | Machine gate + report skeleton after each stage | all |
| `resize-photos.py` | WebP ≤200 KB | 6 |

```bash
# After placing GeoTIFF in pipeline/raw/
npm run tiles
# or: python3 pipeline/tile-historic-map.py
```

GDAL is required for map tiling (`brew install gdal`).

Map source rights: see `pipeline/raw/SOURCES.md` (educational, non-commercial).
