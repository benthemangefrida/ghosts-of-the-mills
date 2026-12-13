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
- **Rolling mill footnotes, as printed:** `*` Etna, New (no. 2): no ordinary furnaces, five Siemens puddling furnaces. `†` Millvale (no. 4): 11 Danks furnaces in addition. `‡` Millvale: included with Clinton no. 18. `§` Allegheny (no. 14): including the Monongahela no. 23. `‖` Monongahela (no. 23): included with the Allegheny no. 14. `¶` Glendon (no. 20): makes spikes only. `**` Anchor (no. 26): makes only nails and tacks. `††` no. 33, National Tube Works Co.: building; has only Siemens furnaces.
- **Steel works row 13 (corrected 2026-12-13, BMA-62):** the sheet prints `Glenwood / Glenwood Steel Co. / 1873`. The record was first entered as `Blair / Blair Iron & Steel Co.` (id `blair-steel-works`), which the sheet does not print. The id is now `glenwood-steel-works`. An 1873 prospectus places a Blair works at Glenwood ([Morgan v. Struthers, 131 U.S. 246](https://www.law.cornell.edu/supremecourt/text/131/246)); that is a research lead, not proof the two are the same works.

## "When Built" (`opened`)

Read from the [Harvard scan](https://mps.lib.harvard.edu/assets/images/drs:11138734/full/1400,/0/default.jpg) on 2026-12-13, each table read twice. 51 of 55 records carry the single printed year. The other four are null because the sheet prints a range:

| List | No. | Name | Printed "When Built" |
| --- | --- | --- | --- |
| Rolling mills | 2 | Etna, New | 1873–74 |
| Rolling mills | 9 | Juniata | 1824–57 |
| Rolling mills | 21 | Byers | 1862–3 |
| Rolling mills | 32 | U. S. I. & T. P. Wks | 1873–74 |

- **Lucy (blast furnaces no. 2):** No. 1 is printed 1872 and No. 2 1877. The combined record uses 1872.
- The other paired stacks print the same year for both: Isabella 1872, Shoenberger 1865, Superior 1863, Eliza 1861.
- Wayne is printed 1829 on both the rolling mill list (no. 11) and the steel works list (no. 7).
- **Lucy owner:** printed *Lucy Furnace Co.* (not Carnegie) on the 1879 table.
- **American (RM 30):** printed name `American`, owner `Jones & Laughlins`; id remains `american-iron-works` for journey deep links.

## Locations

Every marker is **`approximate`** except the four inset-only works below, which are **`uncertain`**. The 13 journey stops were read from the printed symbols on the georeferenced sheet (see "Marker positions"). The other 38 main-map markers were placed in stage 2 from prior seeds, neighbourhood knowledge and map geography, and have not been checked against the sheet. Nothing is `exact`: the sheet is a schematic at about 1:33,800.

## Remaining gaps

- Re-read the remaining 38 main-map markers from the sheet's printed symbols.
- Add omitted Edgar Thomson / McKeesport as epilogue or explore-only with extent exception.
- S3: closed/fate/today/story/photos still empty for most records (by design). `opened` now carries the printed "When Built" year.

## Marker positions (updated 2026-12-13, BMA-68)

The 13 journey stops on the main map were re-read from the georeferenced sheet at the centre of
their printed symbols (`content/research/locations.json`). The stage 2 positions for those 13 were
between 0.1 km and 2.2 km from the printed symbol. **The other 38 main-map markers still carry
stage 2 positions and have not been checked against the sheet**; expect similar errors. (The
remaining four records are inset-only; see below.)

### Works printed only on the inset

The sheet's small-scale inset (top left) carries the works that stood beyond the main map. Seven
printed rows are inset-only:

| List | No. | Name | Inset position | In `sites.json`? |
| --- | --- | --- | --- | --- |
| Blast furnaces | 8 | Edgar Thomson A, B, C | Braddock | No (omitted in stage 2) |
| Steel works | 14 | Edgar Thomson | Braddock | No (omitted in stage 2) |
| Rolling mills | 34 | McKeesport | McKeesport | No (omitted in stage 2) |
| Steel works | 13 | Glenwood | Glenwood station | Yes, `uncertain` placeholder |
| Steel works | 15 | Pitt | below Saltsburgh station | Yes, `uncertain` placeholder |
| Rolling mills | 32 | U. S. I. & T. P. Wks | below Saltsburgh station | Yes, `uncertain` placeholder |
| Rolling mills | 33 | National Tube Works Co. | McKeesport | Yes, `uncertain` placeholder |

Stage 2 gave the last four a point on the main map marked `approximate`. Nothing is printed at
those points and the works did not stand there. They are now `uncertain`, with the reason in
`content/research/locations.json`, until the owner decides how to treat inset-only works.
