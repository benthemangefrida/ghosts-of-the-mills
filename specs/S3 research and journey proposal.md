# S3 research and journey plan

Status: revision 2 (2026-12-13), implementation plan. Revision 1 was the proposal the owner approved at commit `36f6c0b`.

Issue: [BMA-51 — S3 site research](https://linear.app/bmangefr-dev/issue/BMA-51/s3-site-research-fate-today-sources-journey-list-owner-gate). Work is tracked in its sub-issues BMA-62 to BMA-69 and BMA-71, plus BMA-70 for the missing S2 review.

## Summary

Audit the 55 works records for closure, fate, present-day use and sources. Turn on the approved journey. Do not fill gaps by guessing.

Revision 1 stalled because one stop's identity was wrong and the whole stage waited on that one answer. This revision removes the wait: facts are settled from the printed sheet, every open choice has a default, and the owner signs off once, by merging the journey activation PR.

## What changed from revision 1

- **Stop 14 is Glenwood, not Blair.** The sheet prints steel works row 13 as Glenwood / Glenwood Steel Co. / 1873 ([scan crop](https://mps.lib.harvard.edu/assets/images/drs:11138734/pct:50,89,30,9/1500,/0/default.jpg)). The other 54 names and owners were checked against the scan and match. BMA-62 corrects the record.
- **"Done" is now measurable.** Each record gets a ledger file; `npm run validate` fails when the ledger and `sites.json` disagree. Before this, validation passed with no research done.
- **Research is split into four batches** that write separate files and can run in parallel.
- **Placement is its own task.** Juniata and Sable are 1–2 km from where source [B] puts them.
- **One sign-off instead of several gates.** The activation PR (BMA-69) is the owner gate the end-state spec requires.
- **The content checks live outside `tests/`.** Playwright owns that directory and would try to run them.

## Decisions

Settled by the owner before revision 1:

- Research and propose the journey first; keep the three story seeds until approval.
- Include Homestead, Carrie Furnaces and Edgar Thomson in the epilogue.
- The 14-stop list and chapter order below ("approved").

Defaults in this revision. The owner can change any line before or during the work; agents apply them without asking:

| # | Question | Default |
| --- | --- | --- |
| D1 | Row 13 identity | Follow the sheet: Glenwood / Glenwood Steel Co. Rename the id to `glenwood-steel-works`; nothing is deployed, so no link breaks. |
| D2 | Is stop 14 still in the journey? | Yes, if BMA-68 places it at `approximate` with a stated basis. Otherwise the journey ships with 13 stops ending at Eliza. No substitute stop. |
| D3 | Seed values with no source (Isabella, Union Iron, American `closed: 1985`) | Source them or null them. A card losing a line is acceptable until S6. |
| D4 | Printed "When Built" ranges such as `1824–57` | `opened` stays null; the printed text is listed in `content/S2_STATUS.md`. |
| D5 | How much must be filled in? | Nothing. A record is done when every field is supported or explicitly unresolved. |
| D6 | When does the owner sign off? | Once, by merging the activation PR. |

Still the owner's alone: changing journey membership or order beyond D2, anything about the epilogue's content, card voice, photo rights, and closing BMA-51.

## Research contract

- Keep printed-list identities. Audit the three seed records like any other; their existing values are not proof.
- For each record, settle `closed`, `fate`, `today_name` and `today_summary` as supported, unresolved or conflicting in its ledger file.
- `closed` is the final end of the named works at that site, not a sale, a temporary shutdown, a demolition or one department closing. Leave it null when sources cannot tell these apart.
- `fate` uses the four existing values and describes the works site, not the neighborhood. Leave it null when uses are mixed or boundaries are unclear.
- A modern occupant needs a source that ties the historic site to that present use. A marker position, a map listing or a nearby business does not.
- Prefer archives, institutional histories, government redevelopment records and current site operators. An old redevelopment proposal is not evidence that anything was built.
- Keep conflicting accounts as `conflicting`. Do not turn a range into an exact year. An access date is not a publication date.
- Budget: stop at the first sufficient source, or after six sources checked, then record the field as unresolved and move on.

## Research ledger

One file per record at `content/research/<id>.json`:

```json
{
  "id": "american-iron-works",
  "audited": "2026-12-13",
  "fields": {
    "closed": {
      "status": "unresolved",
      "value": null,
      "sources": [],
      "checked": ["https://www.ura.org/pages/southside-works"],
      "note": "URA page describes the redevelopment but gives no closure year."
    }
  }
}
```

- `fields` holds `closed`, `fate`, `today_name` and `today_summary`. `status` is `supported`, `unresolved` or `conflicting`.
- A source is `{ url, locator, quote, published, accessed }`, with `quote` at most 25 words. `checked` lists URLs that did not settle the field.
- An apply step copies supported values into `content/sites.json`, adds their URLs to the record's `sources`, and nulls the rest. Nobody hand-edits research fields in `sites.json`.
- Journey stop placements go in one file, `content/research/locations.json`: `{ id, basis, sources, confidence }`.

## Journey

Six Allegheny stops, five South Side stops, three Monongahela stops. The Point is a chapter transition, not a stop.

| Stop | Chapter / order | ID | Printed list / number |
| --- | --- | --- | --- |
| 1 | 1 / 1 | `isabella-furnaces` | Blast furnaces / 1 |
| 2 | 1 / 2 | `lucy-furnace` | Blast furnaces / 2 |
| 3 | 1 / 3 | `union-iron-mills` | Rolling mills / 6 |
| 4 | 1 / 4 | `black-diamond-steel-works` | Steel works / 3 |
| 5 | 1 / 5 | `juniata-rolling-mills` | Rolling mills / 9 |
| 6 | 1 / 6 | `sable-rolling-mills` | Rolling mills / 10 |
| 7 | 2 / 1 | `sligo-rolling-mills` | Rolling mills / 19 |
| 8 | 2 / 2 | `clinton-furnace` | Blast furnaces / 5 |
| 9 | 2 / 3 | `monongahela-rolling-mills` | Rolling mills / 23 |
| 10 | 2 / 4 | `birmingham-rolling-mills` | Rolling mills / 25 |
| 11 | 2 / 5 | `american-iron-works` | Rolling mills / 30 |
| 12 | 3 / 1 | `soho-furnace` | Blast furnaces / 6 |
| 13 | 3 / 2 | `eliza-furnaces` | Blast furnaces / 7 |
| 14 | 3 / 3 | `glenwood-steel-works` (was `blair-steel-works`) | Steel works / 13 |

- All 14 printed identities were checked against the scan on 2026-12-13.
- A stop is activated only when its identity matches the sheet and its placement is `approximate` with a stated basis. A stop that fails is left out; the rest close ranks.
- Stop 12 sits west of stop 11. Chapter 3 begins by crossing to the north bank, then runs upstream.
- The other 41 records stay explore-only. They get the same audit.

### Outcome (2026-12-13)

The journey shipped with **13 stops**, ending at Eliza. Stop 14 (Glenwood, steel works no. 13) is
printed only on the sheet's small inset, beyond the main map, and research found no more than
"Works at Glenwood Station, on B. & O. R. R." for its position. Under D2 it stays out and stays
`uncertain`. It is still an explore-only record with a full audit.

## Epilogue boundary

Homestead → Carrie Furnaces → Edgar Thomson, in addition to the main-sheet stops. S3 records the approval and the leads [H], [R], [E] only. S6 owns the records, the modern-map rendering, the extent exception, the text and the photos. Do not add off-extent records or loosen the validator in S3.

## Work breakdown

| Issue | Slice | Needs | Runs alongside |
| --- | --- | --- | --- |
| BMA-62 | Reconcile `sites.json` with the printed tables (row 13, "When Built") | nothing | — |
| BMA-63 | Ledger, apply step and content checks, proven on American | BMA-62 | BMA-68 |
| BMA-68 | Place the 14 journey stops | BMA-62 | BMA-63 |
| BMA-64 | Research the 14 journey stops | BMA-63 | BMA-65, 66, 67, 69 |
| BMA-65 | Research 15 explore-only furnaces and steel works | BMA-63 | the other research batches |
| BMA-66 | Research 14 explore-only rolling mills, nos. 1–17 | BMA-63 | the other research batches |
| BMA-67 | Research 12 explore-only rolling mills, nos. 18–33 | BMA-63 | the other research batches |
| BMA-69 | Activate the journey; owner signs off by merging | BMA-62, BMA-68 | research batches |
| BMA-70 | Record the missing S2 milestone review | BMA-62 | anything |
| BMA-71 | S3 milestone review and close-out | BMA-64–67, BMA-69 | — |

One PR per issue. No further plan or proposal documents. If two PRs conflict in `sites.json`, rebase and re-run the apply step; do not merge it by hand.

## Definition of done

- All 55 records have a ledger file, and each of the four fields is supported with a cited source or unresolved with the sources checked.
- `npm run validate` enforces that, and passes along with `npm run check`, `npm run build` and `npm test`.
- The running journey shows every ready stop in the approved order, and the owner has merged the activation PR.
- The S3 milestone review is committed with a verdict of `pass` or `pass-with-followups`.

A low fill rate does not fail S3. Most small works will have no findable closure year or present occupant, and saying so is the honest result.

## Environment notes

- The GeoTIFF and the 1879 tiles are not in the repository. Cloud agents cannot see the overlay; the regression tests already stub those requests. The owner checks final placements against the overlay locally.
- `graphify` may be missing in a cloud environment. Read `graphify-out/GRAPH_REPORT.md` and carry on.
- The milestone script's default base is the previous commit. Always pass `--base`.

## Source register

Reviewed 2026-12-13. These are leads with the limited purposes stated, not a finished audit.

- [M] [Harvard's 1879 Iron Age map catalog](https://curiosity.lib.harvard.edu/scanned-maps/catalog/44-990099657810203941) and its [scan](https://mps.lib.harvard.edu/assets/images/drs:11138734/full/1400,/0/default.jpg): the three printed lists, main map and McKeesport inset; printed identities.
- [L] [Lawrenceville Historical Society: Andrew Carnegie](https://www.lawrencevillehistoricalsociety.org/andrew-carnegie-1835-1919/): Union Ironworks at 33rd Street and Lucy beside the Keystone Bridge Works; not a present-use source.
- [C] [ExplorePAHistory: Clinton Furnace marker](https://explorepahistory.com/hmarker.php?markerId=1-A-2B8): furnace interpretation and marker location; the marker is not surviving machinery.
- [B] [P. W. Siebert, "Old Bayardstown," pp. 171–173](https://journals.psu.edu/wph/article/viewFile/1412/1260): Sable at 13th Street and the Shoenberger works at 14th–16th Streets; its "now" is its own period.
- [U] [Urban Redevelopment Authority: SouthSide Works](https://www.ura.org/pages/southside-works): former LTV site and mixed-use redevelopment; does not establish the closure year.
- [G] [Morgan v. Struthers, 131 U.S. 246 (1889)](https://www.law.cornell.edu/supremecourt/text/131/246): a Blair works at Glenwood in an 1873 prospectus; does not show it is the 1879 Glenwood Steel Co.
- [H] [CMU Brownfields Center: The Waterfront, Summer 2007](https://www.cmu.edu/steinbrenner/brownfields/case-studies/pdf/waterfront1.pdf): Homestead redevelopment history; needs current-use corroboration.
- [R] [Rivers of Steel: Carrie Blast Furnaces](https://riversofsteel.com/attractions/carrie-furnaces/): preserved furnaces and visitor uses.
- [E] [U. S. Steel: About Mon Valley Works](https://monvalley.uss.com/mon-valley-works): Edgar Thomson in Braddock; an operator source.
