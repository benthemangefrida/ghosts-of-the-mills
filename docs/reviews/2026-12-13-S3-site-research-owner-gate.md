# Milestone review: S3 — Site research (owner gate)

- **Date:** 2026-12-13
- **Linear:** BMA-51
- **Base:** `587a5b3`
- **Head:** `e692df4ba6e27fdcc7374e8999d3806dc5ff2fda`
- **Machine verdict:** PASS (agent must still complete full review)
- **Final verdict:** TODO — `pass` | `pass-with-followups` | `fail`

## Diff stat

```
content/README.md                                  |  28 ++
 content/S2_STATUS.md                               |  48 ++-
 content/research/allegheny-rolling-mills.json      |  52 +++
 content/research/american-iron-works.json          |  90 ++++++
 content/research/anchor-rolling-mills.json         |  48 +++
 content/research/anderson-steel-works.json         |  52 +++
 content/research/birmingham-rolling-mills.json     |  62 ++++
 content/research/black-diamond-steel-works.json    |  62 ++++
 content/research/byers-rolling-mills.json          |  53 ++++
 content/research/clinton-furnace.json              |  66 ++++
 content/research/clinton-rolling-mills.json        |  51 +++
 content/research/crescent-steel-works.json         |  55 ++++
 content/research/eagle-rolling-mills.json          |  49 +++
 content/research/eliza-furnaces.json               |  84 +++++
 content/research/etna-new-rolling-mills.json       |  61 ++++
 content/research/etna-old-rolling-mills.json       |  61 ++++
 content/research/fort-pitt-rolling-mills.json      |  50 +++
 content/research/fort-pitt-steel-works.json        |  52 +++
 content/research/glendon-rolling-mills.json        |  47 +++
 content/research/glenwood-steel-works.json         |  58 ++++
 .../research/hussey-binns-and-co-steel-works.json  |  51 +++
 .../research/hussey-howe-and-co-steel-works.json   |  52 +++
 content/research/isabella-furnaces.json            |  63 ++++
 content/research/juniata-rolling-mills.json        |  66 ++++
 content/research/juniata-steel-works.json          |  55 ++++
 content/research/kensington-rolling-mills.json     |  51 +++
 content/research/keystone-rolling-mills.json       |  49 +++
 content/research/la-belle-steel-works.json         |  52 +++
 content/research/location-leads.md                 | 160 ++++++++++
 content/research/locations.json                    | 347 +++++++++++++++++++++
 content/research/lucy-furnace.json                 |  66 ++++
 content/research/millvale-rolling-mills.json       |  49 +++
 content/research/monongahela-rolling-mills.json    |  62 ++++
 .../national-tube-works-co-rolling-mills.json      |  80 +++++
 .../research/nellis-agricultural-steel-works.json  |  51 +++
 content/research/ormsby-rolling-mills.json         |  52 +++
 content/research/pennsylvania-rolling-mills.json   |  51 +++
 content/research/pitt-steel-works.json             |  53 ++++
 .../research/pitts-bolt-works-rolling-mills.json   |  53 ++++
 .../research/pittsbgh-i-works-rolling-mills.json   |  68 ++++
 .../research/pittsbrgh-st-cast-steel-works.json    |  52 +++
 .../research/pittsburgh-forge-rolling-mills.json   |  52 +++
 content/research/pittsburgh-steel-works.json       |  52 +++
 content/research/sable-rolling-mills.json          |  66 ++++
 content/research/sheffield-steel-works.json        |  52 +++
 content/research/shoenberger-furnaces.json         |  51 +++
 content/research/sligo-rolling-mills.json          |  57 ++++
 content/research/soho-furnace.json                 |  62 ++++
 content/research/soho-rolling-mills.json           |  51 +++
 content/research/solar-rolling-mills.json          |  68 ++++
 content/research/star-rolling-mills.json           |  49 +++
 content/research/superior-furnaces.json            |  55 ++++
 content/research/superior-rolling-mills.json       |  51 +++
 .../research/u-s-i-and-t-p-wks-rolling-mills.json  |  54 ++++
 .../union-forge-and-iron-rolling-mills.json        |  49 +++
 content/research/union-iron-mills.json             |  58 ++++
 content/research/vesuvius-rolling-mills.json       |  49 +++
 content/research/wayne-rolling-mills.json          |  53 ++++
 content/research/wayne-steel-works.json            |  55 ++++
 content/sites.json                                 | 314 +++++++++++--------
 docs/reviews/2026-12-13-S2-site-list.md            | 109 +++++++
 package.json                                       |   5 +-
 pipeline/README.md                                 |   2 +
 pipeline/apply-research.mjs                        |  27 ++
 pipeline/check-research.mjs                        |  34 ++
 pipeline/checks/research.test.mjs                  | 233 ++++++++++++++
 pipeline/research-lib.mjs                          | 226 ++++++++++++++
 specs/S3 research and journey proposal.md          |   7 +
 src/lib/card/StoryCard.svelte                      |   1 +
 tests/journey.spec.ts                              |  37 ++-
 70 files changed, 4539 insertions(+), 152 deletions(-)
```

## Machine checks

| Check | Result | Detail |
| --- | --- | --- |
| npm run check | PASS | ok |
| npm run validate | PASS | ok |
| npm run build | PASS | ok |
| secret pattern scan (src/content/pipeline/public/tests) | PASS | no matches |
| stage path presence (S3) | PASS | expected paths present |
| no paid map SDK dependencies | PASS | ok |

### Bundle note

dist JS raw total ~1094.1 KiB across 1 file(s) (gzip budget is 400 KiB including MapLibre; raw is a coarse early signal)

## Spec alignment (TODO — reviewer)

| Criterion | Status | Evidence |
| --- | --- | --- |
| Stage “Done when” from Linear BMA-51 | TODO | |
| Spec stage S3 acceptance | TODO | |

## Quality findings (TODO — reviewer)

| ID | Severity | Finding | Evidence |
| --- | --- | --- | --- |
| Q1 | | | |

## Security findings (TODO — reviewer)

| ID | Severity | Finding | Evidence |
| --- | --- | --- | --- |
| S1 | | | |

## Improvements (TODO — reviewer)

| ID | When | Suggestion | Why |
| --- | --- | --- | --- |
| I1 | now/next/later | | |

## Follow-ups to file in Linear (TODO)

- [ ] …

## Reviewer notes

TODO

## Sign-off

- Reviewer: TODO
- Builder notified: TODO
- Linear comment posted: TODO
