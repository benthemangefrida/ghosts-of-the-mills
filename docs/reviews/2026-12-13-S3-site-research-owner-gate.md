# Milestone review: S3 — Site research (owner gate)

- **Date:** 2026-12-13
- **Linear:** BMA-51 (sub-issues BMA-62 to BMA-69, BMA-71)
- **Base:** `587a5b3` (main)
- **Head:** `cc5930e` (branch `s3/bma-71-s3-review`)
- **Machine verdict:** PASS
- **Final verdict:** `pass-with-followups`, with one condition: BMA-51 stays In Review until the owner merges the journey activation (BMA-69). See Decision.

## Decision and scope

The stage did what it set out to do. All 55 records have a research ledger, the gate fails when
`sites.json` and the ledger disagree, and the 13-stop journey runs in the approved order. I opened
the cited source for 20 of the 21 supported fields and found every quote on the page, word for
word. The unresolved notes are specific and honest about what was not found.

It is not a clean pass, for four reasons:

1. **The owner gate is still open.** The plan says the owner signs off by merging the activation
   PR. Commit `e692df4` is not on `main`, and no pull request exists for any S3 branch. This review
   ran before the sign-off it was meant to follow. The verdict covers the build, not the approval.
2. **Two facts on journey cards need attention before S6.** Lucy's "Today" name describes the site
   as a Sears warehouse on the strength of a 2018 document (Q1). Isabella's closing year rests on
   one archived page that neither the builder nor I could open (Q2).
3. **The check can be satisfied by a `supported` field with no quote**, and the two rules at the
   heart of the ledger have no test (Q3).
4. **Two known debts are not yet filed in Linear**: 38 markers never checked against the sheet,
   and four inset-only works sitting at placeholder points (Q4, Q5).

None of these is an invented fact, a security problem or a broken gate, so the verdict is not
`fail`.

## Diff stat

```
 content/README.md                         |  28 +++
 content/S2_STATUS.md                      |  48 ++++-
 content/research/  (55 ledgers, locations.json, location-leads.md)   57 files, 3620 insertions
 content/sites.json                        | 314 +++++++++++++++++-------------
 docs/reviews/2026-12-13-S2-site-list.md   | 109 +++++++++++
 package.json                              |   5 +-
 pipeline/README.md                        |   2 +
 pipeline/apply-research.mjs               |  27 +++
 pipeline/check-research.mjs               |  34 ++++
 pipeline/checks/research.test.mjs         | 233 ++++++++++++++++++++++
 pipeline/research-lib.mjs                 | 226 +++++++++++++++++++++
 specs/S3 research and journey proposal.md |   7 +
 src/lib/card/StoryCard.svelte             |   1 +
 tests/journey.spec.ts                     |  37 ++--
```

Plus this report. `package-lock.json` is unchanged.

## Machine checks

Run by the reviewer at `cc5930e` on 2026-12-13.

| Check | Result | Detail |
| --- | --- | --- |
| `npm run validate` | PASS | 55 sites pass; ledger: 55 of 55 audited; 21 supported, 196 unresolved, 3 conflicting; 17 placements |
| `npm run check` | PASS | 119 files, 0 errors, 0 warnings |
| `npm run build` | PASS | JS 1,120.32 kB raw, 299.28 kB gzip (budget 400 kB) |
| `npm test` | PASS | exit 0; 21 of 21 content-check tests; 4 of 4 Playwright tests |
| secret pattern scan of the diff | PASS | no matches |
| dependencies | PASS | only `scripts` changed in `package.json`; lockfile untouched |
| raw GIS files tracked | PASS | only `pipeline/raw/SOURCES.md`; `public/tiles/` is ignored |

### Per-field tally

| Field | Supported | Unresolved | Conflicting |
| --- | --- | --- | --- |
| `closed` | 7 | 45 | 3 |
| `fate` | 4 | 51 | 0 |
| `today_name` | 5 | 50 | 0 |
| `today_summary` | 5 | 50 | 0 |
| **Total (220)** | **21** | **196** | **3** |

14 of the 21 supported fields are on journey stops (Isabella 1, Lucy 4, Sable 2, Clinton 1,
American 3, Eliza 3). Seven journey stops have no supported field at all. The plan says a low fill
rate does not fail the stage, and I agree.

## Spec alignment

| Criterion | Status | Evidence |
| --- | --- | --- |
| Spec stage 3: fill in closure, fate, today's occupant and sources for each record | met (as audited) | 55 ledgers; values exist only where a source supports them. No value in `sites.json` for `closed`, `fate`, `today_name` or `today_summary` lacks a supported ledger field (checked by script and by `npm run validate`). |
| Spec stage 3: propose the 12 to 16 journey sites and their order | met | 13 stops, three chapters, order equal to rows 1 to 13 of the plan's table. |
| Spec stage 3: "Done when the owner has reviewed and approved the journey list" | **not met yet** | The owner approved the 14-stop list at `36f6c0b`. The 13-stop outcome is approved only when the owner merges BMA-69. `git branch --contains e692df4` lists only S3 branches; `gh pr list` shows no S3 pull request. |
| BMA-51: audit all 55 records without guessing | met | Tally above; sample of 11 unresolved ledgers read in full. |
| BMA-51: record the owner's journey approval and epilogue decision | partial | Both are recorded in the plan for the 14-stop list. The change to 13 stops is recorded in the plan's Outcome note but not yet approved. |
| BMA-51: validate, check and build pass | met | Machine checks above. |
| BMA-51: review after owner sign-off | partial | Review done; sign-off pending. Re-run the machine gate if anything changes before the merge. |
| Plan: every field supported with a cited source, or unresolved with the sources checked | met | Enforced by `pipeline/research-lib.mjs`; but see Q3. |
| Plan D2: stop 14 only if placed at `approximate` with a stated basis | met | Glenwood is printed only on the inset; it stays out and stays `uncertain`. The Outcome note is accurate. |
| Plan D3: seed values sourced or nulled | met | Isabella and Union Iron `fate` and `today_*` nulled; American `closed: 1985` replaced by `conflicting`. `later_names` was not covered (Q13). |
| Plan D4: printed ranges leave `opened` null | met | Four records null, listed in `content/S2_STATUS.md`. |
| BMA-68: placements have a basis a reader can follow | met | 13 placements name the printed symbol and number. I checked six on the local 1879 tiles (see Reviewer notes). |
| BMA-69: test reads stops from the data; deep link to a new stop covered | met | `tests/journey.spec.ts`; the deep-link test targets the last stop (Eliza). See Q10. |
| Honest location confidence | partial | The 13 journey stops and four inset-only works are honest. 38 other markers are still labelled `approximate` and are unchecked (Q4). |

## Evidence check: the 21 supported fields

I opened each cited URL and compared the stored quote with the page.

| Record · field | Value | Source opened | Result |
| --- | --- | --- | --- |
| american-iron-works · `fate` | redeveloped | PA DEP fact sheet (PDF read in full); URA page; HMDB marker 174472 | Verified. All three quotes are verbatim. |
| american-iron-works · `today_name` | SouthSide Works | URA page; HMDB | Verified. |
| american-iron-works · `today_summary` | mixed-use development on the 123-acre former LTV site | URA; DEP | Verified. "Offices, shops and housing" paraphrases DEP's "office, medical, recreational, and retail uses, along with over 800 housing units". |
| clinton-furnace · `closed` | 1927 | ExplorePAHistory, PHMC marker text | Verified: "Operations ended in 1927." A state marker is a good source, and it dates the end of operation. |
| eliza-furnaces · `fate` | redeveloped | SAH Archipedia; Heinz History Center story | Verified. Both tie the Eliza furnace ground itself to the Technology Center. |
| eliza-furnaces · `today_name` | Pittsburgh Technology Center | same | Verified. |
| eliza-furnaces · `today_summary` | office and research park on Technology Drive | same | Verified. SAH says "the office and research buildings on this forty-eight-acre riverside site". |
| isabella-furnaces · `closed` | 1953 | Wayback snapshot of a Historic Pittsburgh record | **Not re-verified.** The fetch tool refuses web.archive.org and I did not work around it. A web search shows Wikipedia giving August 1953 and citing Iron Age, which agrees but is not the cited source. See Q2. |
| kensington-rolling-mills · `closed` | 1898 | AISA directory, 14th ed., p. 196 | Verified: "abandoned and dismantled in 1898". The source dates abandonment, not the last day of work; see Q8. |
| lucy-furnace · `closed` | 1930 | Lawrenceville Historic District nomination, Section 8 p. 34 | Verified: "Lucy Furnaces 1 and 2 ended operations in 1929 and 1930, respectively." Demolition (1937) is kept separate. |
| lucy-furnace · `fate` | redeveloped | same | Verified. |
| lucy-furnace · `today_name` | Sears Roebuck warehouse, Lawrenceville | same | Quote verified, **wording not safe for 2026**. See Q1. |
| lucy-furnace · `today_summary` | warehouse built in the 1940s, "according to the 2018 … nomination" | same | Verified, and honestly dated. |
| national-tube-works-co-rolling-mills · `closed` | 1987 | PublicSource, 28 Sep 2021 | Verified. The sentence is about the whole McKeesport works; see Q9. |
| national-tube-works-co-rolling-mills · `fate` | redeveloped | RIDC page | Verified quote; the category is arguable (Q9). |
| national-tube-works-co-rolling-mills · `today_name` | RIDC Industrial Center of McKeesport | RIDC page; CMU case study (PDF page 1 read) | Verified. |
| national-tube-works-co-rolling-mills · `today_summary` | industrial park on the former National Works | RIDC page | Verified. |
| pittsbgh-i-works-rolling-mills · `closed` | 1925 | AISI 1926 p. 95; AISA 1904 p. 14; AISA 1898 p. 124 | Verified, all three quotes. The link from J. Painter & Sons' works to the "Painter Mill" is an inference from name, side of the river, build year and products. I accept it. |
| sable-rolling-mills · `today_name` | Veterans Bridge southern abutment, Strip District | albrightpgh.com post of 22 Jan 2016 | Quote verified. Weak source; see Q7. |
| sable-rolling-mills · `today_summary` | "A local-history account places …" | same | Verified, and honestly hedged. |
| solar-rolling-mills · `closed` | 1925 | AISI 1926 p. 89; AISA 1904 p. 10; AISA 1898 p. 127 | Verified. Same address and build year across editions; the Lawrenceville nomination independently says the Clark Mill was demolished in the mid-1920s. |

Result: 20 verified at the cited source, 1 not re-verified, 0 quotes missing or altered.

On the questions the brief asked:

- **Closure, not demolition.** Lucy, Clinton and National Tube date the end of operation. Solar,
  Painter and Kensington date abandonment, which I accept as the end of the works. Records where
  the only date is a dismantling (Sligo, Juniata, Union Iron, Shoenberger) were left unresolved.
- **Whole plant pinned on a smaller works.** Avoided where it mattered: the Soho Furnace ledger
  refuses to borrow the J&L plant's 1977 or 1979 dates. National Tube is the one case where a
  whole-works fact is used, and the note says so (Q9).
- **Still true in 2026.** American, Eliza and National Tube rest on current operator or agency
  pages. Lucy does not (Q1).

The three `conflicting` fields are fair. I read both sides for American: the marker says the mill
ran "until its demise in 1984"; the DEP sheet says "LTV closed this Pittsburgh plant in 1985".

## Quality findings

| ID | Severity | Finding | Evidence | Suggested fix |
| --- | --- | --- | --- | --- |
| Q1 | important | Lucy's card shows "Today: Sears Roebuck warehouse, Lawrenceville". The only source is a 2018 nomination that says the 1940s warehouse "still occupies the property". Local news from 2019 to 2024 calls the building the former Sears Outlet and reports redevelopment plans, so the name is probably no longer a present-day occupant. The ledger note admits the present owner or tenant "was not checked". | `content/research/lucy-furnace.json` (`today_name`); `content/sites.json` lucy-furnace; nomination Section 8 p. 34; e.g. Post-Gazette 23 Sep 2020 and 29 Aug 2024 (search results only, not opened) | Set `today_name` to unresolved, or reword it as a building, not an occupant ("Former Sears, Roebuck warehouse, 51st Street"), and keep the dated summary. Find a 2025 or 2026 source in S6. |
| Q2 | important | Isabella `closed: 1953` is the first year a reader sees. Its one source is a Wayback snapshot of a page behind a bot check. The builder could not re-open it and neither could I. Only the research subagent has seen it. | `content/research/isabella-furnaces.json` (`closed`); builder ledger line "kept Isabella closed 1953 though I could not re-open" | The owner opens the URL once in a browser and confirms the sentence, or a second openable source is added (the Iron Age 1953 item Wikipedia cites). If neither happens before S6, set it to unresolved. |
| Q3 | important | A `supported` field passes with no quote, an empty quote, or a quote that says nothing about the value. `content/README.md` says a quote is required. Also, removing either "supported needs a source" or "source needs a URL" from the library leaves all 21 tests green: 10 of 34 rule removals I tried went unnoticed. | `pipeline/research-lib.mjs:122` (quote checked only when present); probe and mutation scripts, see Reviewer notes | Require non-empty `quote` and an ISO `accessed` date on every supporting source. Add tests for: no source, bad URL, missing quote, invalid status, value on an unresolved field, bad `audited` date, non-integer order, unknown placement confidence, wrong ledger file name. |
| Q4 | important | 38 main-map markers still carry stage 2 positions. The 13 that were checked had been 0.1 to 2.2 km off. All 38 are labelled `approximate`, the same word used for the 13 re-read ones. This is disclosed in `content/S2_STATUS.md` and the S2 review but not in the data, and the follow-up issue is not in Linear. Nothing shows these markers until S7. | `content/S2_STATUS.md` "Marker positions"; `content/research/locations.json` has 17 entries; Linear project list | File the follow-up now. Re-read the 38 before S7, or mark them `uncertain` until then. |
| Q5 | important | Four inset-only works keep placeholder coordinates on the main map. National Tube now carries McKeesport closure and "Today" text while its point lies in the Monongahela inside Pittsburgh. They are honestly marked `uncertain`, but explore mode would draw them in the wrong city. | `content/research/locations.json` last four entries; tile `16/18212/24709` shows river at the National Tube point | Owner decision before S7: give inset-only works real coordinates with an extent exception, or keep them off the map and in the list view only. File the issue now. |
| Q6 | important | Process: the review ran before the owner gate. No S3 branch is pushed as a pull request, the BMA-69 sign-off PR does not exist, and all nine sub-issues are still in Backlog in Linear. The owner approved 14 stops and is being handed 13. | `gh pr list`; Linear BMA-62 to BMA-71 status; `specs/S3 research and journey proposal.md` Outcome note | Open the PRs. Put the 13-stop outcome and the Glenwood reason at the top of the BMA-69 description. Leave BMA-51 In Review until the owner merges. |
| Q7 | minor | Sable `today_name` rests on one church-blog repost of an East Liberty Valley Historical Society post, which also misnumbers the road (I-279 for I-579). The summary is hedged; the name is not. Two better sources agree on "13th and Etna Streets" but none ties that address to the bridge. | `content/research/sable-rolling-mills.json`; albrightpgh.com paragraph 4 | Check 13th and Etna against a modern map or a bridge record in S6. If it cannot be confirmed, set `today_name` to unresolved and keep the lead in the note. |
| Q8 | minor | Like cases are treated differently. Kensington keeps `closed: 1898` from "abandoned and dismantled in 1898". Sligo was set to unresolved although the 1904 directory says "Dismantled in 1903 and machinery removed to Connellsville" and that the Connellsville mill started on 30 September 1903 "to continue the business". | `content/research/kensington-rolling-mills.json`; `content/research/sligo-rolling-mills.json`; AISA 1898 p. 196; AISA 1904 pp. 271, 364 | Write one rule in the research contract ("abandoned" counts as closed; "dismantled" alone does not) and apply it. Under that rule both current values stand; say so in the Sligo note. |
| Q9 | minor | National Tube: `fate: redeveloped` although the ledger note says `still_industrial` "would also be arguable", and the contract says to leave `fate` empty when uses are mixed. The 1987 closure and the "Today" text describe the whole McKeesport works; only the ledger note says so. | `content/research/national-tube-works-co-rolling-mills.json` (`fate` note, `closed` note) | Owner call on `fate`, or set it to unresolved. Carry the whole-works caveat into the story in S6. |
| Q10 | minor | Nothing pins the approved journey. Reordering stops or dropping one in `sites.json` passes every gate, because the Playwright test reads its expectations from the same file. The test also activates only 5 of the 13 cards. | `tests/journey.spec.ts:7-10, 43`; `pipeline/research-lib.mjs:148-157` | Add a small content test that compares journey ids and order with a fixed list (the plan's table, rows 1 to 13). Optionally walk all stops by keyboard or rail in one test. |
| Q11 | minor | Gaps in the checks, none hit by today's data: the 38 unplaced records can be moved or set to `exact` by hand; `story`, `later_names` and `opened` are outside the ledger; no check that `closed` is after `opened` or that dates are real; journey orders may have gaps; duplicate placements pass; extra placement keys (`sheet`, `address_lead`) are not validated. The apply step keeps a source URL after its field is demoted, writes invalid values without checking, and throws on a placement with no `location`. | `pipeline/research-lib.mjs:159-191, 201-226`; probe script | Add the cheap ones: forbid `exact` without a placement, `closed >= opened`, no duplicate placement ids, contiguous orders. Run `checkResearch` inside the apply step before writing. |
| Q12 | minor | Small errors in the research notes. `location-leads.md` numbers Fort Pitt as RM 6, Union Iron as RM 7 and Superior furnaces as BF 7; the sheet and `sites.json` have RM 7, RM 6 and BF 4 (I confirmed the "6" beside Union Iron's cross on the tiles). The Juniata ledger says the sheet "prints no year"; `S2_STATUS.md` records the printed range 1824–57. `S2_STATUS.md` says "the other 41 markers" where 38 main-map and 3 inset-only is meant, and its "Locations" paragraph still says nothing was pin-picked. | `content/research/location-leads.md` Part 2 table and "Identity questions"; `content/research/juniata-rolling-mills.json`; `content/S2_STATUS.md` | Correct the four lines. |
| Q13 | minor | `later_names` on the three seed records was never audited. "Carnegie Steel, Lawrenceville" is a description, not a name a source gives. The field is not rendered today. | `content/sites.json` union-iron-mills, isabella-furnaces, american-iron-works | Empty them, or source them in S6 before explore mode shows them. |
| Q14 | minor | `test-results/` is untracked and not ignored, so a broad `git add` would commit it. No CI runs the gate; it runs only when someone remembers. | `git status`; `.gitignore`; no `.github/workflows` | Add `test-results/` to `.gitignore`. Add a workflow that runs validate, check, build and test (S8 at the latest). |
| Q15 | minor | The new "built YYYY" label on the card has no test. | `src/lib/card/StoryCard.svelte:20` | Assert the year line of one opened-only card and one opened-and-closed card in the existing Playwright spec. |

## Security findings

| ID | Severity | Finding | Evidence |
| --- | --- | --- | --- |
| S1 | none | No XSS path added. Card text is rendered by Svelte text interpolation; there is no `{@html}` or `innerHTML` in `src/`. No content string contains markup. Source URLs are not rendered as links. | `grep` over `src/`; script over `content/sites.json` |
| S2 | none | No secrets in the diff. No dependency or lockfile change. No paid map service. | pattern scan of `git diff 587a5b3...cc5930e`; `package.json` diff |
| S3 | none | No raw GIS data committed. Tiles and the GeoTIFF stay ignored. The ledger files are not imported by `src/` and do not reach `dist/`. | `git ls-files`; `.gitignore`; `grep` of `dist/assets/*.js` |
| S4 | minor | Quoted text. Every `sources[].quote` is 25 words or fewer (longest is 25) and carries its URL. The cap is not applied to `note` text, where a few quoted runs from the 1882 to 1926 directories exceed 25 words. Those directories are old enough that I see no rights problem, but the rule is narrower than the README implies. | `pipeline/research-lib.mjs:122`; script over `content/research/*.json` |
| S5 | minor | All 184 source entries in `sites.json` (19 distinct URLs) are `https`. One is a Wayback link and four point at archive.org directory scans; several cited hosts block automated fetches, so link rot will be hard to detect by machine. | script over `content/sites.json` |
| S6 | info | The pipeline scripts write only `content/sites.json` and take no file paths from arguments. | `pipeline/apply-research.mjs` |

## Improvements

| ID | When | Suggestion | Why |
| --- | --- | --- | --- |
| I1 | now | Fix Q1 (Lucy wording) and confirm or demote Q2 (Isabella year) before the owner merges BMA-69. | They are the two card facts a reader could catch out. Both are ledger edits followed by `npm run research:apply`. |
| I2 | now | Require a quote on supported sources and add the missing rule tests (Q3). | S6 will add many more supported fields; the gate should be tight before then. |
| I3 | now | Pin the approved 13-stop order in a content test (Q10). | Journey membership is the owner's decision; the machine should notice if it changes. |
| I4 | next | Re-read the 38 markers and settle the inset-only rule before S7 (Q4, Q5). | Explore mode shows every marker. |
| I5 | next | In S6, give each "Today" line a visible "as of" year taken from the source's date. | Present-day claims age; Lucy shows how quickly. |
| I6 | next | Use the address leads to check the 13 journey markers against a modern map, and record `checked_on_modern_map: true` with the result. | The sheet is schematic; a point read from it can be a few hundred metres from the true site. |
| I7 | next | Tune cameras for the ten stops that use the default. Sligo and Clinton are about 130 m apart and will look like one stop at zoom 15. | Motion quality is a spec goal; S6 or S8. |
| I8 | later | Add a link checker that reports, without failing, which cited URLs no longer answer. | Several sources are on small sites. |
| I9 | later | CI workflow for validate, check, build, test (Q14). | Makes the gate real. |

## Builder rulings

| Ruling (builder ledger) | Reviewer view |
| --- | --- |
| BMA-62: old id `blair-steel-works` kept as history in the plan and `S2_STATUS.md` | Stands. No code or data reference remains; the only other "Blair" in `sites.json` is the printed owner "Shoenberger, Blair & Co." |
| BMA-62: card shows "built YYYY" when only `opened` is set | Stands. It matches the sheet's "When Built" column. Wording is the owner's to change; add a test (Q15). |
| BMA-63: American `closed` recorded as conflicting, seed 1985 removed | Stands. I read both sources; they say 1984 and 1985. |
| BMA-63: Isabella and Union Iron unsourced `fate` and `today_*` nulled | Stands. Research found nothing to restore them. |
| BMA-63: `--ledger-only` flag added | Stands. Harmless; untested. |
| BMA-68: positions are the centre of the printed symbol on the georeferenced sheet, not modern addresses | Stands, and is better than the method in the issue. Six of 13 checked on the tiles; each stored point is on its symbol. Modern-map check still owed (I6). |
| BMA-68 / D2: Glenwood is inset-only, stays `uncertain`, journey is 13 stops, no substitute | Stands. It follows D2 and the BMA-68 defaults, and the plan's Outcome note describes it accurately. The owner must see it at the top of the activation PR (Q6). |
| BMA-68: other 41 markers unchecked, report and follow-up | Stands as disclosure. The follow-up is not filed yet (Q4). |
| BMA-70: Pitt, U. S. I. & T. P. Wks and National Tube set to `uncertain` | Stands. The points themselves are still placeholders (Q5). |
| BMA-70: builder wrote the S2 review | Acceptable. The writer did not build S2, though it reviewed fixes it had just made. I did not redo that review. |
| BMA-64..67: Sligo 1903 demoted to unresolved | Stands as the cautious reading, but it is at odds with Kensington (Q8). |
| BMA-64..67: Sable `today_name` kept from one blog repost | Stands only for now. Confirm or demote in S6 (Q7). |
| BMA-64..67: Isabella 1953 kept without re-opening the source | Does not stand as it is. A supported fact needs someone to have seen the source; resolve as in Q2. |
| BMA-64..67: National Tube 1987 and RIDC are the whole works; `fate` redeveloped | `closed`, `today_name` and `today_summary` stand. `fate` is doubtful by the ledger's own note (Q9). |
| BMA-64..67: no further archive.org fetches after the browser tool declined | Stands. That was the right call. |
| BMA-64..67: `address_lead` added to 14 placements, not checked on a modern map | Stands. Honest and useful; it goes beyond the plan's schema and is not validated (Q11). |

## Follow-ups to file in Linear

- [ ] S3: Reword or unresolve Lucy Furnace "Today" name (2018 source, Sears warehouse) (Q1)
- [ ] S3: Confirm Isabella Furnaces closing year 1953 at an openable source, or set it to unresolved (Q2)
- [ ] S3: Require a quote on supported ledger sources and test the untested ledger rules (Q3)
- [ ] S3: Pin the approved 13-stop journey order in a content test (Q10)
- [ ] S2: Re-read the remaining 38 main-map markers from the printed sheet (Q4; already proposed in the S2 review, not yet filed)
- [ ] S2: Decide how to treat the seven works printed only on the inset (Q5, owner decision; already proposed in the S2 review, not yet filed)
- [ ] S6: Confirm or drop the Sable Iron Works "Veterans Bridge abutment" claim (Q7)
- [ ] S6: Settle the "abandoned" versus "dismantled" rule for `closed`; review Kensington and Sligo (Q8)
- [ ] S6: Decide National Tube Works `fate` and carry the whole-works caveat into the story (Q9)
- [ ] S6: Audit or empty `later_names` on Isabella, Union Iron and American (Q13)
- [ ] S6: Check the 13 journey markers against a modern map using the address leads (I6)
- [ ] S8: Ignore `test-results/` and run validate, check, build and test in CI (Q14)
- [ ] S3: Correct numbering and wording slips in `location-leads.md`, the Juniata ledger and `S2_STATUS.md` (Q12)

## Linear comment (ready to paste on BMA-51)

> S3 milestone review: **pass-with-followups**. Report: `docs/reviews/2026-12-13-S3-site-research-owner-gate.md` (head `cc5930e`).
>
> All 55 records are audited: 21 fields supported, 196 unresolved, 3 conflicting. The reviewer opened the cited source for 20 of the 21 supported fields and every quote was there. Validate, check, build and tests pass (21 content tests, 4 Playwright). The journey runs with 13 stops, ending at Eliza; Glenwood is printed only on the inset and stays out under D2.
>
> Before the owner merges BMA-69: (1) Lucy's "Today" name calls the site a Sears warehouse from a 2018 source and should be reworded or cleared; (2) Isabella's 1953 closing year rests on one archived page nobody could re-open, so please open it once or let us clear it; (3) the ledger check should require a quote.
>
> Still open and not yet filed: re-read the other 38 markers, and decide how to treat inset-only works. Both must land before S7.
>
> The owner gate is not met until BMA-69 is merged. BMA-51 stays In Review; S6 stays blocked until then.

## Reviewer notes

- **How sources were opened.** Web pages through the fetch tool; SAH Archipedia and HMDB through
  the in-app browser, because both return 403 to plain fetches and neither showed a bot check. The
  DEP and CMU PDFs were read as pages. The Lawrenceville nomination (32 MB) and three AISA/AISI
  directory text files were fetched to the session scratchpad and searched there; nothing was
  saved into the repository. The fetch tool refused web.archive.org, so the Isabella source was
  left unverified. historicpittsburgh.org was not attempted.
- **Hole probes.** A script called `checkResearch` with 23 bad inputs. Caught: empty placement
  basis; uncertain journey stop. Passed when they should not: missing or empty quote; quote
  unrelated to the value; one-character note; junk `checked` URL; impossible `audited` date;
  `closed` before `opened`; hand-set `exact` on an unplaced record; duplicate placements; gaps in
  journey order.
- **Mutation check.** I removed 34 rules one at a time from a scratch copy of
  `research-lib.mjs` and re-ran the 21 tests. 24 removals failed a test. The 10 that did not:
  ledger file name, duplicate ledger, `audited` date, invalid status, supported with no source,
  source URL shape, `accessed` date, value on an unresolved field, integer journey order,
  placement confidence enum.
- **Apply step.** It never writes a research value the ledger does not mark supported; unsupported
  fields are nulled. It trusts the ledger's value without validating it, which the check then
  catches.
- **Journey test.** Still a real test: it drives the wheel through the first three stops and back,
  and deep-links the last stop, so a wrong sort order in the app would fail it. It no longer says
  what the journey should be (Q10).
- **Placements.** On the local 1879 tiles at zoom 16 I looked at Isabella, Union Iron, Juniata,
  Sable, American and Eliza. Each stored point falls on the printed symbol with the right number
  beside it. The Glenwood placeholder falls on blank margin, as the ledger says.
- **Unresolved ledgers read in full:** Union Iron, Black Diamond, Juniata, Sligo, Soho Furnace,
  Monongahela, Birmingham, Glenwood, Clinton, Shoenberger furnaces, Anchor. Each names what was
  looked at and why it does not settle the field. Dismantling dates are kept apart from closure
  throughout.
- **Stories.** The three seed stories are unchanged from S4 and state only what the sheet and the
  URA page support. Ten journey cards show "Story forthcoming"; that is S6 work.
- **Not reviewed:** the S2 report added in this range, beyond reading it for context; the open S5
  and S7 branches, which will conflict with `tests/journey.spec.ts` and `content/sites.json` when
  rebased.

## Builder response after review (2026-12-13)

Written by the builder, not the reviewer. One fix pass, made on the same branch after the report
above. The reviewer has not re-read it.

| Finding | What was done |
| --- | --- |
| Q1 Lucy "Today" name | `today_name` set to unresolved. The dated 2018 statement stays in `today_summary`. |
| Q2 Isabella 1953 | A second source that opens was added and read: Wikipedia, "Isabella ceased operation in August 1953", citing *Iron Age* vol. 172 (1953), p. 155. The archived catalogue record stays as the first source. |
| Q3 Check and tests | A supporting source must now carry a non-empty quote and a `YYYY-MM-DD` read date. Eleven tests added. The two for new rules were watched failing first; the nine for existing rules were each confirmed by removing the rule from a scratch copy and seeing the test fail. 32 content tests in all. |
| Q8 One rule for `closed` | Written into `content/README.md`: "abandoned" in a year counts as closing; "dismantled" alone does not. Kensington and Sligo both stand under it, and the Sligo note says so. |
| Q12 Doc slips | Corrected in `location-leads.md` (five wrong list numbers, not three), the Juniata ledger and `S2_STATUS.md`. |
| Q14 (part) | `test-results/` added to `.gitignore`. CI is left for S8. |
| Q4, Q5, Q6 | Need the owner: filing two Linear issues, and opening the pull requests. Not done here. |
| Q7, Q9, Q10, Q11, Q13, S4, S5 | Left as follow-ups. |

After the fix pass: 55 of 55 audited; 20 supported, 197 unresolved, 3 conflicting. `npm run validate`,
`npm run check`, `npm run build` and `npm test` pass (32 content tests, 4 Playwright).

## Sign-off

- Reviewer: Claude (milestone reviewer; did not build stage 3), 2026-12-13
- Builder notified: findings returned to the builder session with this report
- Linear comment posted: not posted by the reviewer; text above is ready to paste
