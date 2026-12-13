# S2 site list status

## What this file is
`sites.json` currently holds a **partial inventory** of Allegheny County / Pittsburgh iron and steel works that appear (or are expected to appear) on the 1879 *Iron Age* sheet.

## How it was built
1. S4 seed: three journey sites with stable ids.
2. Expanded from the **American Iron and Steel Association Directory (Centennial ed., 1876)** Allegheny County coke furnaces and Pittsburgh rolling-mill sections (public domain on Internet Archive), cross-walked to the 1879 map geography.
3. Locations are **approximate** (map scale ~1:33,800); many markers are `uncertain` until pin-pointed on the georeferenced GeoTIFF.

## What is still missing for full S2 “done”
- Exact **printed list order and names as on the 1879 sheet** (blast furnaces / rolling mills / steel works). Automated OCR of the map collar and *Iron Age* May 8 1879 tables remains unreliable.
- `list_number` fields (all null until printed list is verified).
- Works outside the main sheet extent (e.g. Edgar Thomson at Braddock, McKeesport) belong in explore/epilogue handling later.

## Sources
- Harvard HGL GeoTIFF `harvard-g3824-p6h1-1879-m3`
- https://archive.org/details/ironworksofunite00ameriala
