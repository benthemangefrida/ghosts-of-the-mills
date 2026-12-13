# S3 research and journey proposal

Status: proposed; owner approval required before runtime data changes.

Issue: [BMA-51 — S3 site research](https://linear.app/bmangefr-dev/issue/BMA-51/s3-site-research-fate-today-sources-journey-list-owner-gate).

## Summary

Audit the 55 existing works records for closure, fate, present-day use, and supporting sources. Propose a 14-stop journey and retain a claim-level research record. Do not fill gaps by guessing. Keep the three active story seeds unchanged until the owner approves this revision.

## Owner decisions

The requester settled these choices before this proposal:

- “Research and propose the journey first; preserve active story seeds until approval”
- “Yes—commit a short research/validation plan and journey proposal for approval”
- “Include Homestead, Carrie Furnaces, and Edgar Thomson”

Approval of this document accepts the plan and proposed main-sheet stops/order below. It does not certify historical claims that remain to be researched or authorize S6 stories, photos, or epilogue implementation. A material change to membership or order requires approval of a revised proposal.

## Research contract

- Keep the existing 55 IDs and printed-list identities. Audit the three seed records too; their existing modern-use text and closure year are not proof.
- For each record, check `closed`, `fate`, `today_name`, `today_summary`, and `sources`. Add supported later names when they establish the identity of the works.
- Record the field, proposed value, source URL, supporting passage or page, source date when available, and access date in `content/S3_RESEARCH.md`. Give each unverified field an explicit unresolved entry with the reason and sources checked.
- Use `closed` for the final cessation of the named works at that site, not its acquisition, a temporary shutdown, demolition, or the closure of one department. Leave it `null` when sources cannot distinguish those events.
- Keep `fate` within the four existing values. Classify the researched site, not an entire neighborhood; leave it `null` if mixed uses or uncertain boundaries prevent a defensible classification.
- State a modern occupant only when a source connects the historic site to that present use. An approximate marker, a map listing, or a nearby business alone does not establish that connection. Keep unsupported structured fields `null`; explain uncertainty in the research record, not as a fabricated occupant.
- Prefer archives, institutional histories, government redevelopment records, and current site operators. Use dated historic accounts for history and current sources for present use; an old redevelopment proposal is not evidence that construction finished.
- Preserve conflicting accounts in the research record. Do not turn a range or an approximate date into an exact year. A source access date is not its publication date.
- Copy claim-supporting URLs into each affected record's `sources`. Existing map links support printed identity, not closure or present occupancy.
- Correct a selected stop's location only when a map-symbol match or a cited historic address supports it. Retain `approximate` or `uncertain` confidence unless stronger evidence warrants a change. Do not perform an unrelated 55-site GIS audit.
- Audit all 55 records even when evidence remains incomplete. Unresolved fields remain visible as research gaps; do not describe the milestone as fully researched merely because the validator passes.

## Proposed main-sheet journey

The proposal selects 14 works: six Allegheny stops, five South Side stops, and three Monongahela stops. All IDs already exist in `content/sites.json`; the printed-list references below establish identity through [M]. Selection reasons are editorial aims, not claims that closure or modern occupants have been verified.

| Stop | Chapter / order | Existing ID | Printed list / number | Selection reason |
| --- | --- | --- | --- | --- |
| 1 | 1 / 1 | `isabella-furnaces` | Blast furnaces / 1 | Retain the Etna-area seed; introduce blast-furnace research [C]. |
| 2 | 1 / 2 | `lucy-furnace` | Blast furnaces / 2 | Pair the Allegheny furnaces before moving downstream [L, C]. |
| 3 | 1 / 3 | `union-iron-mills` | Rolling mills / 6 | Retain the Lawrenceville seed and represent rolling mills [L]. |
| 4 | 1 / 4 | `black-diamond-steel-works` | Steel works / 3 | Include steel works as well as furnaces and rolling mills [M]. |
| 5 | 1 / 5 | `juniata-rolling-mills` | Rolling mills / 9 | Research the Shoenberger works before the Point transition [B]. |
| 6 | 1 / 6 | `sable-rolling-mills` | Rolling mills / 10 | Close the Allegheny chapter with another documented Strip works [B]. |
| 7 | 2 / 1 | `sligo-rolling-mills` | Rolling mills / 19 | Begin the South Side chapter with a main-sheet rolling mill [M]. |
| 8 | 2 / 2 | `clinton-furnace` | Blast furnaces / 5 | Anchor the chapter with documented furnace interpretation [C]. |
| 9 | 2 / 3 | `monongahela-rolling-mills` | Rolling mills / 23 | Carry the South Side sequence eastward [M]. |
| 10 | 2 / 4 | `birmingham-rolling-mills` | Rolling mills / 25 | Include a second South Side mill before the retained American stop [M]. |
| 11 | 2 / 5 | `american-iron-works` | Rolling mills / 30 | Retain the SouthSide Works seed and its redevelopment research lead [U]. |
| 12 | 3 / 1 | `soho-furnace` | Blast furnaces / 6 | Start the north-bank Monongahela sequence [M]. |
| 13 | 3 / 2 | `eliza-furnaces` | Blast furnaces / 7 | Research the distinct Eliza record without conflating nearby Soho names [M]. |
| 14 | 3 / 3 | `blair-steel-works` | Steel works / 13 | Finish the main-sheet sequence toward its eastern reach [M]. |

- The Point is a chapter transition, not an invented fifteenth works record.
- Verify each stop's riverbank and map-symbol position before activating the sequence. Current coordinates are not certified survey points; [B] locates Sable at 13th Street and the Shoenberger works at 14th–16th Streets, which makes the existing coordinates a specific reconciliation task.
- The move from the South Side to Soho crosses to the north bank before proceeding upstream. This is a chapter transition, not a claim that every consecutive marker has increasing longitude.
- Do not replace a selected stop silently if the identity, location, or evidence fails. Report the gap and return a revised proposal for owner approval.
- Keep the other 41 existing records outside the guided journey. Their research obligations remain the same.

## Epilogue boundary

Plan the closing chapter in this order: Homestead → Carrie Furnaces → Edgar Thomson. These three stops are additional to the 14 main-sheet works.

- Homestead: use [H] as a historical redevelopment lead; its 2007 tenant list is not a current-occupant inventory.
- Carrie Furnaces: [R] documents the preserved visitor site; distinguish the surviving furnaces from the wider redevelopment parcel.
- Edgar Thomson: [E] documents the operator's Braddock plant; [M] and `content/S2_STATUS.md` show why “not on the main sheet” must not become “did not exist in 1879.”
- S3 records this approved inclusion and evidence leads only. S6 owns epilogue records, modern-map-only rendering, camera bounds/extent exceptions, narrative, and rights-checked photos. Do not weaken the main-sheet validator or add off-extent records in S3.

## Implementation after approval

1. Write the 55-record field audit in `content/S3_RESEARCH.md`; then update only the supported research fields in `content/sites.json`.
2. Reconcile evidence-backed locations needed for the selected route. Preserve IDs and printed-list references; report a conflicting transcription rather than silently changing it.
3. Apply the approved `journey.chapter` and `journey.order` values in the table. Preserve existing camera settings; use the current map's default camera for newly selected stops, with cinematic tuning left to story-engine work.
4. Leave `story`, `photos`, runtime components, dependencies, and the three epilogue records unchanged. Coordinate with the separately owned S4 work before taking any runtime-engine fixes.
5. Record the owner's approval reference and final evidence gaps on BMA-51. Keep S6 blocked until the final S3 milestone review passes and no unresolved gap prevents the approved journey from being represented honestly.

## Alternatives and assumptions

- **Chosen:** research and proposal before activation. This keeps unapproved editorial choices out of the active story journey. **Rejected:** immediately setting all proposed runtime placements; it couples the research decision to parallel S4 work.
- **Chosen:** all 55 existing records receive an audit, with explicit unknowns. **Rejected:** researching only the 14 stops or assigning broad neighborhood fates to complete the table; neither meets the source-honesty requirement.
- **Chosen:** 14 stops balance the three chapters and all three works types. A 12-stop version is shorter; a 16-stop version adds repetition and research load. Neither is needed to satisfy the requested range.
- **Assumption:** a documented unresolved field may remain `null`; approval does not authorize invented values or certify complete evidence. A missing identity/location for a selected stop blocks activation and returns to the owner.
- **Assumption:** S3 does not author S6 card text or acquire photographs. The requester has not settled card voice or image-publication terms, and neither is required for this research proposal.

## Validation criteria

- Before approving this spec, check that the 14 unique IDs and printed-list numbers in the table match the baseline JSON, and that `git diff main...HEAD` changes no runtime files.
- During implementation, add `tests/s3-content.test.mjs` and run `node --test tests/s3-content.test.mjs`. Check that the 55 original IDs remain, journey placements are unique and match the approved membership/order, and populated research values satisfy the existing data types and fate enum.
- Review `content/S3_RESEARCH.md` against all 55 JSON records: each populated research field must have a supporting URL and passage/page; each unresolved field must have a reason and checked sources. This is a source audit, not something a nonempty `sources` array or a shape test can prove.
- Run `npm run validate`, then `npm run check` and `npm run build` on the settled implementation. There is no configured lint or formatter command. Do not add either for this task.
- After a successful build, use computer use to verify changed cards and all 14 journey stops on desktop and phone. Capture a recording of forward/back traversal, progress-rail navigation, one new-stop deep link, and visible location uncertainty; attach proof to the implementation PR. If tiles or external maps are unavailable, report that limitation without claiming the map path passed.
- After owner sign-off, freeze the implementation SHA, run `npm run review:milestone -- --stage=S3`, and complete the fresh reviewer pass from `docs/agents/prompts/milestone-review.md`. Commit its report and record its verdict on BMA-51. Do not mark S3 Done before `pass` or `pass-with-followups`, and do not close the issue before the foreman confirms merge.
- Offer a running preview when the runtime content changes; create it only if the requester accepts. Update the project graph if `graphify` becomes available; it is not installed in the current environment.

## Source register

Reviewed 2026-12-13. These are research leads with the limited purposes stated above, not a completed 55-site audit.

- [M] [Harvard's 1879 Iron Age map catalog](https://curiosity.lib.harvard.edu/scanned-maps/catalog/44-990099657810203941): three printed lists, main map, and McKeesport inset; baseline identities in `content/sites.json`.
- [L] [Lawrenceville Historical Society: Andrew Carnegie](https://www.lawrencevillehistoricalsociety.org/andrew-carnegie-1835-1919/): Union Ironworks at 33rd Street and Lucy beside the Keystone Bridge Works; not a present-use source.
- [C] [ExplorePAHistory: Clinton Furnace marker](https://explorepahistory.com/hmarker.php?markerId=1-A-2B8): furnace interpretation and marker location; do not treat the marker itself as surviving Clinton machinery.
- [B] [P. W. Siebert, “Old Bayardstown,” pp. 171–173](https://journals.psu.edu/wph/article/viewFile/1412/1260): historic Sable and Shoenberger locations; the article's “now” refers to its own period, not 2026.
- [U] [Urban Redevelopment Authority: SouthSide Works](https://www.ura.org/pages/southside-works): former LTV site and mixed-use redevelopment; it does not establish the seed record's exact closure year.
- [H] [CMU Brownfields Center: The Waterfront, Summer 2007](https://www.cmu.edu/steinbrenner/brownfields/case-studies/pdf/waterfront1.pdf): Homestead redevelopment history; requires current-use corroboration.
- [R] [Rivers of Steel: Carrie Blast Furnaces](https://riversofsteel.com/attractions/carrie-furnaces/): preserved furnaces, visitor uses, and Rankin/Swissvale location.
- [E] [U. S. Steel: About Mon Valley Works](https://monvalley.uss.com/mon-valley-works): Edgar Thomson in Braddock and its role in steel production; operator source, not independent environmental assessment.
