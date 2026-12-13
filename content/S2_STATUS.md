# S2 site list status

## Counts (shipped in `sites.json`)

| Printed list | Records | Notes |
| --- | --- | --- |
| Blast furnaces | 7 | Map nos. 1–7; stacks that share a map number are one works record |
| Rolling mills | 33 | Printed nos. 1–33 |
| Steel works | 15 | Printed nos. 1–13, 6½, 15 |
| **Total** | **55** | |

## How it was built

1. Transcribed from *The Iron Age*, 8 May 1879 (Vol. 23 No. 19) map supplement tables — same lists printed under the Chilton / HGL sheet.
2. Cross-checked against the georeferenced HGL GeoTIFF collar (`harvard-g3824-p6h1-1879-m3`) and the Census *Social Statistics of Cities* reprint of the same map.
3. S4 journey seeds kept: `isabella-furnaces`, `union-iron-mills`, `american-iron-works` (ids stable; `name_1879` / owners aligned to the 1879 tables).

Primary sources on every record:

- https://hgl.harvard.edu/catalog/harvard-g3824-p6h1-1879-m3
- https://archive.org/details/sim_chiltons-iron-age_1879-05-08_23_19
- https://curiosity.lib.harvard.edu/scanned-maps/catalog/44-990099657810203941

## Intentionally omitted (off main neatline / validate extent)

These appear on the **printed lists** but sit on the McKeesport inset or east of the main sheet extent (`lon` east of about −79.913). They are **not** in `sites.json` so `npm run validate` can pass; add in explore/epilogue later if desired.

| List | No. | Name | Owner | Why omitted |
| --- | --- | --- | --- | --- |
| Blast furnaces | 8 | Edgar Thomson A, B, C | Edgar Thomson Steel Co. Lim. | Braddock — outside main extent |
| Steel works | 14 | Edgar Thomson | Edgar Thomson Steel Co. Lim. | Braddock — outside main extent |
| Rolling mills | 34 | McKeesport | W. D. Wood & Co. | McKeesport inset |

Blast-furnace map no. 8 covers three stacks (A in blast 1879; B and C “Bld’g”).

## Transcription notes

- **Blast furnaces:** printed list has separate lines per stack; map numbers group Isabella 1–2, Lucy 1–2, Shoenberger 1–2, Superior 1–2, Eliza 1–2. Records use combined names (e.g. `Isabella, No. 1 and No. 2`) with that shared `list_number`.
- **Steel works no. 6½** Juniata (`juniata-steel-works`): stored `list_number` **6.5** (printed fraction).
- **Rolling mill footnotes (not separate records):** Millvale (Siemens / included with Clinton 18); Allegheny (with Monongahela 23); Eagle (spikes only); Anchor (nails and tacks only); no. 33 National Tube Works Co. (building, Siemens only).
- **Lucy owner:** printed *Lucy Furnace Co.* (not Carnegie) on the 1879 table.
- **American (RM 30):** printed name `American`, owner `Jones & Laughlins`; id remains `american-iron-works` for journey deep links.

## Locations

All markers are **`approximate`** (sheet scale ~1:33,800; RMS georef ~85 ft). Placed from prior seeds, neighborhood knowledge, and map geography — **not** yet pin-picked stack-by-stack on the GeoTIFF. Refining to `exact` is follow-up (optional S2 polish / S3).

## Remaining gaps

- Pin locations from GeoTIFF symbols → raise confidence where justified.
- Add omitted Edgar Thomson / McKeesport as epilogue or explore-only with extent exception.
- S3: opened/closed/fate/today/story/photos still empty for most records (by design).
