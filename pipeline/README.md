# Pipeline

One-time and CI scripts (Python/GDAL + Node):

| Script | Purpose | Stage |
| --- | --- | --- |
| `tile-historic-map.py` | Reproject GeoTIFF → Web Mercator, XYZ z11–17 under `public/tiles/1879/` | 1 |
| `fetch-tiles.mjs` | Download prebuilt z11–17 tiles from the `tiles-1879-v1` release into `public/tiles/1879/` (`npm run tiles:fetch`); no GeoTIFF or GDAL needed | 1+ |
| `package-pmtiles.sh` | Optional: pack XYZ folder → single `.pmtiles` (needs `pmtiles` CLI) | 8 |
| `validate-sites.mjs` | Fail on missing sources/rights, long stories, bad coords | 2+ |
| `check-research.mjs` | Fail when `content/research/` and `sites.json` disagree (part of `npm run validate`) | 3+ |
| `apply-research.mjs` | Copy supported ledger values into `sites.json` (`npm run research:apply`) | 3+ |
| `milestone-review.mjs` | Machine gate + report skeleton after each stage | all |
| `resize-photos.py` | WebP ≤200 KB | 6 |

```bash
# After placing GeoTIFF in pipeline/raw/
npm run tiles
# or: python3 pipeline/tile-historic-map.py

# Optional single-file package (install tippecanoe / pmtiles first; full app wiring is S8)
npm run tiles:pmtiles
```

GDAL is required for map tiling (`brew install gdal`).

Map source rights: see `pipeline/raw/SOURCES.md` (educational, non-commercial).
