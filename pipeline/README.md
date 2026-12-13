# Pipeline

One-time and CI scripts (Python/GDAL + Node):

| Script | Purpose | Stage |
| --- | --- | --- |
| `tile-historic-map.py` | Reproject GeoTIFF → Web Mercator, cut z11–17, PMTiles | 1 |
| `validate-sites.mjs` | Fail on missing sources/rights, long stories, bad coords | 2+ |
| `milestone-review.mjs` | Machine gate + report skeleton after each stage | all |
| `resize-photos.py` | WebP ≤200 KB | 6 |

GDAL is required for map tiling (`brew install gdal`).
