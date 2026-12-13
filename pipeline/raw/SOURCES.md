# Historic map sources

## 1879 Iron Age sheet (primary)

| Field | Value |
| --- | --- |
| File | `G3824_P6H1_1879_M3.tif` (~101 MB) |
| Metadata | `G3824_P6H1_1879_M3-fgdc.xml` |
| Title | Map of Pittsburgh showing furnaces, rolling mills & steel works |
| Date | 1879 (reprinted from *The Iron Age*, 8 May 1879) |
| Publisher | Chilton Co. |
| Source | Harvard Map Collection / HGL `harvard-g3824-p6h1-1879-m3` |
| Catalog | Alma / HOLLIS `990099657810203941` |
| CRS | EPSG:2272 — NAD83 / Pennsylvania South (ftUS) |
| Size | 3855 × 4127 px, RGB + alpha COG |
| Acquired | 2026-12-13 (manual download; HGL WAF blocks automated fetch) |

### Rights / reuse

FGDC `<useconst>`:

> **For educational, non-commercial use only.**

Owner decision: personal, ad-free, non-monetized site → **allowed**. Do not use if the project becomes commercial without revisiting terms.

Attribution (credits page): Harvard Map Collection, Harvard University / Harvard Geospatial Library; original *The Iron Age*, 1879.

### Processing

```bash
python3 pipeline/tile-historic-map.py pipeline/raw/G3824_P6H1_1879_M3.tif
# → pipeline/work/ mercator COG
# → public/tiles/1879/{z}/{x}/{y}.png  (XYZ, z11–17)
```
