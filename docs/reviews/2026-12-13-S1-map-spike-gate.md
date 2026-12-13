# Milestone review: S1 — Map spike (gate)

- **Date:** 2026-12-13
- **Linear:** BMA-49
- **Base:** `8bf0871` (review-loop commit; S1 product work after)
- **Head:** `6fd2b8de62548090982168af9c7d52ecd8a94d98`
- **Machine verdict:** PASS
- **Final verdict:** `pass-with-followups`

## Diff stat

See `git diff --stat 8bf0871...HEAD` (MapLibre spike, tile pipeline, OpenFreeMap basemap, SOURCES.md).

## Machine checks

| Check | Result | Detail |
| --- | --- | --- |
| npm run check | PASS | ok |
| npm run validate | PASS | empty sites.json allowed |
| npm run build | PASS | ok |
| secret pattern scan | PASS | no matches |
| stage path presence (S1) | PASS | tile script + map module present |
| no paid map SDK | PASS | maplibre-gl only; OpenFreeMap style URL (no key) |

### Bundle note

MapLibre pulls JS ~289 KB gzip in production build — under 400 KB budget for library alone; still fine for S1 spike. Watch budget when scroll/story code lands.

## Spec alignment

| Criterion | Status | Evidence |
| --- | --- | --- |
| Download GeoTIFF + reuse terms | met | `pipeline/raw/G3824_P6H1_1879_M3.tif`; FGDC educational non-commercial in `SOURCES.md` |
| Install GDAL | met | GDAL 3.13.4 |
| Reproject + tile z11–17 | met | `npm run tiles` → 3477 PNGs under `public/tiles/1879/` (gitignored) |
| Overlay on free basemap + opacity slider | met | `HistoricMap.svelte`: OpenFreeMap Positron + historic raster + slider |
| No paid API key | met | OpenFreeMap (no key); Carto abandoned after key wall |
| ±30 m at Point + two bridges | met | Owner visual OK 2026-12-13; checkpoints inside raster; ~3.6 m/px so 30 m ≈ 8 px |

## Quality findings

| ID | Severity | Finding | Evidence |
| --- | --- | --- | --- |
| Q1 | low | Tiles not in git (correct) — each clone must run `npm run tiles` | `.gitignore` `public/tiles/` |
| Q2 | info | JS chunk warning from MapLibre size | vite build output |
| Q3 | low | Alignment is owner-visual + georef math, not automated pixel test | No e2e yet (S8) |

## Security findings

| ID | Severity | Finding | Evidence |
| --- | --- | --- | --- |
| S1 | info | Historic map restricted to educational non-commercial | FGDC useconst; project must stay non-monetized |
| S2 | low | Raw GeoTIFF must not ship to public hosting | gitignored `pipeline/raw/` except SOURCES.md |
| S3 | pass | No secrets, no paid map SDK | machine gate |

## Improvements

| ID | When | Suggestion | Why |
| --- | --- | --- | --- |
| I1 | next | PMTiles single-file instead of 3k PNGs | Faster clone/deploy, simpler hosting |
| I2 | next | Document `npm run tiles` in first-run README more loudly | Onboarding |
| I3 | later | Automated alignment screenshot/diff in CI | Catch georef regressions |
| I4 | now | Drop unused `pipeline/download-hgl-map.mjs` or mark dead | Dead WAF attempt |

## Follow-ups to file in Linear

- [ ] Improvement: package historic tiles as PMTiles for deploy (S8-adjacent; stub `npm run tiles:pmtiles` added)
- [x] Chore: remove or archive `download-hgl-map.mjs`

## Reviewer notes

S1 gate cleared: map obtained, tiled, free basemap, owner confirmed alignment. Ready to unblock S2 placement and S4 story engine (parallel after this).

## Sign-off

- Reviewer: Warp agent (structured pass)
- Builder notified: yes
- Linear comment posted: yes (BMA-49 Done)
