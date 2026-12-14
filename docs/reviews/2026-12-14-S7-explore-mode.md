# Milestone review: S7 — Explore mode

- **Date:** 2026-12-14
- **Linear:** BMA-55
- **Base:** `587a5b31fb270d3ec60b334597b88e1a9d78faff`
- **Head:** `67e1874ae69a432700ec5d836ab0501d50dced2e`
- **Machine verdict:** PASS
- **Final verdict:** `pass-with-followups`

## Diff stat

```
.gitignore                                         |   3 +
 CLAUDE.md                                          |   6 +
 README.md                                          |  10 +-
 content/README.md                                  |  31 ++
 content/S2_STATUS.md                               |  51 ++-
 content/research/allegheny-rolling-mills.json      |  52 +++
 content/research/american-iron-works.json          |  90 ++++++
 content/research/anchor-rolling-mills.json         |  48 +++
 content/research/anderson-steel-works.json         |  52 +++
 content/research/birmingham-rolling-mills.json     |  62 ++++
 content/research/black-diamond-steel-works.json    |  62 ++++
 content/research/byers-rolling-mills.json          |  53 +++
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
 content/research/isabella-furnaces.json            |  70 ++++
 content/research/juniata-rolling-mills.json        |  66 ++++
 content/research/juniata-steel-works.json          |  55 ++++
 content/research/kensington-rolling-mills.json     |  51 +++
 content/research/keystone-rolling-mills.json       |  49 +++
 content/research/la-belle-steel-works.json         |  52 +++
 content/research/location-leads.md                 | 160 +++++++++
 content/research/locations.json                    | 347 ++++++++++++++++++++
 content/research/lucy-furnace.json                 |  60 ++++
 content/research/millvale-rolling-mills.json       |  49 +++
 content/research/monongahela-rolling-mills.json    |  62 ++++
 .../national-tube-works-co-rolling-mills.json      |  80 +++++
 .../research/nellis-agricultural-steel-works.json  |  51 +++
 content/research/ormsby-rolling-mills.json         |  52 +++
 content/research/pennsylvania-rolling-mills.json   |  51 +++
 content/research/pitt-steel-works.json             |  53 +++
 .../research/pitts-bolt-works-rolling-mills.json   |  53 +++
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
 content/research/wayne-rolling-mills.json          |  53 +++
 content/research/wayne-steel-works.json            |  55 ++++
 content/sites.json                                 | 313 ++++++++++--------
 docs/agents/claude-desktop-review.md               | 121 +++++++
 docs/agents/prompts/factory-s3-kickoff.md          |   2 +-
 docs/reviews/2026-12-13-S2-site-list.md            | 109 +++++++
 .../2026-12-13-S3-site-research-owner-gate.md      | 299 +++++++++++++++++
 docs/reviews/2026-12-13-S5-then-and-now.md         | 159 +++++++++
 package.json                                       |   6 +-
 pipeline/README.md                                 |   3 +
 pipeline/apply-research.mjs                        |  27 ++
 pipeline/check-research.mjs                        |  34 ++
 pipeline/checks/catalog.test.mjs                   |  50 +++
 pipeline/checks/research.test.mjs                  | 302 +++++++++++++++++
 pipeline/fetch-tiles.mjs                           |  72 +++++
 pipeline/research-lib.mjs                          | 228 +++++++++++++
 specs/S3 research and journey proposal.md          |   7 +
 specs/S5 then and now.md                           | 196 +++++++++++
 specs/S7 explore mode.md                           | 147 +++++++++
 src/App.svelte                                     | 223 ++++++++++++-
 src/lib/card/StoryCard.svelte                      |   9 +-
 src/lib/explore/CatalogControls.svelte             |  76 +++++
 src/lib/explore/Explore.svelte                     |  63 ++++
 src/lib/explore/catalog.ts                         |  37 +++
 src/lib/list/SiteList.svelte                       |  37 +++
 src/lib/map/HistoricMap.svelte                     | 357 +++++++++++++++++----
 src/lib/scroll/Journey.svelte                      | 236 ++++++--------
 src/lib/scroll/ProgressRail.svelte                 |  29 +-
 src/lib/swipe/ComparisonControls.svelte            |  83 +++++
 src/lib/swipe/OpacityControl.svelte                |  74 -----
 src/lib/swipe/SwipeDivider.svelte                  | 145 +++++++++
 src/lib/swipe/index.ts                             |   4 +-
 tests/explore.spec.ts                              | 199 ++++++++++++
 tests/journey.spec.ts                              | 203 +++++++++++-
 vite.config.ts                                     |   1 +
 95 files changed, 7140 insertions(+), 433 deletions(-)
```

## Machine checks

| Check | Result | Detail |
| --- | --- | --- |
| npm run check | PASS | ok |
| npm run validate | PASS | ok |
| npm run build | PASS | ok |
| secret pattern scan (src/content/pipeline/public/tests) | PASS | no matches |
| stage path presence (S7) | PASS | expected paths present |
| no paid map SDK dependencies | PASS | ok |

### Bundle note

dist JS raw total ~1114.3 KiB across 1 file(s) (gzip budget is 400 KiB including MapLibre; raw is a coarse early signal)

The build reports **306.43 kB gzip**, including MapLibre, below the 400 KB
compressed budget. The 1,141.02 kB minified chunk still triggers Vite's
500 kB raw-size advisory. This is not a phone-performance measurement.

## Review scope

- Fresh structured reviewer pass over frozen implementation `67e1874`,
  using `docs/agents/prompts/milestone-review.md`.
- The original base includes inherited S3 research, tile-fetch tooling,
  S5 comparison controls, and review guidance merged from main. The
  S7-only delta against main `877c920` is 12 files, 1,156 additions and
  226 deletions. S7 changes no historical content, dependencies, lockfile,
  production pipeline, or hosting configuration.
- Reviewed the runtime and pipeline changes and the existing S3/S5
  reports. This pass checks integration and preserves their limits; it
  does not independently recertify every historical source or coordinate.
- The owner approved the focused spec on
  [PR #8](https://github.com/benthemangefrida/ghosts-of-the-mills/pull/8#issuecomment-7682282954).
  Its original 3/52 fate example predates S3. The implementation computes
  the inherited current totals: 55 records, 4 redeveloped, 51 unknown.

## Spec alignment

| Criterion | Status | Evidence |
| --- | --- | --- |
| BMA-55: every record reachable by marker, name search and list | met | `tests/explore.spec.ts` searches and opens all 55 records, closes each card before activating its marker, and compares the full list's IDs/order with the catalog. |
| Unlock after the final journey card; restore the journey | met | Normal-motion native End regression; focused Eliza recording below restores card 13/13, last rail dot and `#eliza-furnaces`. Observers disconnect outside the journey and reconnect after restoration. |
| Shared map, gesture locking and inherited comparison | met | Persistent primary canvas regression; desktop pan/zoom proof; Then/Now and 60% comparison position survive list/back/return. S5 fade and touch regressions pass. |
| AND-combined type/fate/name filters, reset and empty state | met | Five catalog tests cover the three name fields, excluded owner text, null fates, order, counts and 60/61 boundary. Browser tests cover shared filtering, exclusion and reset; real Rolling mill + Unknown gives 31. |
| Inventory summary remains global and reconciles with the data | met | `CatalogControls.svelte` counts the full catalog, including zero buckets; separate live matching status uses the filtered length. Summary remains unchanged under filters. |
| Same full card and honest location-confidence presentation | met | Journey, Explore and list reuse `StoryCard`; optional journey position is omitted elsewhere. Non-exact markers retain their soft style and cards retain their confidence note. Coordinate accuracy remains inherited content work. |
| Header list, keyboard operation, focus and delayed map | met | List is available before completion; delayed-style test reads all cards, searches and returns focus to its opener without map readiness. Explicit selection focuses the card; closing focuses search. |
| Fragments and browser history | met | Existing delayed-map journey link passes; new tests cover non-journey and malformed fragments, filter reset on later routing, and unchanged history length during application navigation. |
| More-than-60 clustering and coincident member access | met | Synthetic 61-record browser test and isolated GUI fixture prove 61 → 31 filtering, expansion, named chooser and selecting Synthetic works 30. No synthetic content or manual fixture setup enters the production diff. |
| Narrow usable map/card/controls and visual proof | met | 390×844 geometry regression and final recording show the filter panel, exposed map band, divider handle, internally scrolling card, sticky Close card, comparison controls and attribution without overlap. |
| Required checks and milestone review | met | All commands below pass; this completed report records the separate quality/security pass. Human merge remains required. |

## Verification evidence

- `npm test`: 37 Node tests and 17 Chromium Playwright tests passed.
- `npm run check`: zero errors and warnings.
- `npm run validate`: 55 sites and all 55 research records passed;
  17 placement records, no unaudited records.
- `npm run build`: passed; JavaScript 306.43 kB gzip.
- `npx --no-install tsc --ignoreConfig --noEmit --target es2024 --module esnext --moduleResolution bundler --types node --skipLibCheck tests/explore.spec.ts tests/journey.spec.ts playwright.config.ts`: passed.
- `npm run review:milestone -- --stage=S7 --base=587a5b31fb270d3ec60b334597b88e1a9d78faff --head=67e1874ae69a432700ec5d836ab0501d50dced2e`: machine PASS.
- `git diff --check`: passed. No separate lint or formatter is configured.
- Automated tests use a deterministic basemap and abort historic imagery;
  they prove interaction, not imagery or geographic alignment.

### Final visual evidence

- [Desktop integrated Explore flow](https://platform.warp.dev/artifacts/01a271d5-ecae-7aee-8501-9654b4237eba):
  real historic tiles, journey entry, gestures, comparison, filters,
  present-name search, non-journey selection and list.
- [Narrow comparison, card and keyboard flow](https://platform.warp.dev/artifacts/01a271d7-364c-732c-9853-f1413c017a3b):
  390×844 card scrolling, divider keyboard input, close, search and list/back.
- [Focused journey restoration](https://platform.warp.dev/artifacts/01a271dc-042c-7ddb-b945-e7f10d230866):
  fresh Eliza deep link, native End into Explore, Return to Eliza 13/13.
- [Synthetic clustering](https://platform.warp.dev/artifacts/01a271d9-61fa-755e-ae3a-4d1c17d0a524):
  isolated invented records only, 61/31 counts, expansion and member selection.
- [Desktop selection](https://platform.warp.dev/artifacts/01a271d5-8a9e-704b-bfaa-1e32afc1f3d9),
  [full list](https://platform.warp.dev/artifacts/01a271d5-a2fd-79f4-9af9-aa300bc45fff),
  [narrow comparison](https://platform.warp.dev/artifacts/01a271d6-56d7-7b23-a4b6-e24518997eb8),
  [synthetic chooser](https://platform.warp.dev/artifacts/01a271d9-e0d3-72a0-90ef-d22a81e48314)
  and [restored Eliza](https://platform.warp.dev/artifacts/01a271db-fe07-7b25-88f1-bb434af37476).

## Quality review

- Correctness: no remaining S7 blocking defect found. One coordinator
  owns views, fragments and shared filters; journey and Explore selection
  remain separate. Incompatible filters clear a selected card and fragment.
- Lifecycle: journey observers, scroll/resize listeners and animation
  frames are suspended or canceled outside the journey. Map teardown
  removes both renderers, markers and resize observation. Revision/source
  guards reject stale asynchronous cluster responses.
- Standards, naming and complexity: typed Svelte props follow the existing
  component model. Filtering/counting are pure helpers; MapLibre supplies
  clustering without another dependency. Both renderers remain mounted
  when the list hides the map.
- Comments: no new source comment lines relative to current main.
  Inherited map comments still describe their adjacent behavior.
- Tests: the eight new browser scenarios cover distinct navigation,
  reachability, filter, delayed-map, narrow-layout, fragment, focus and
  clustering contracts. The all-record test now closes each card before
  marker activation, so a dead marker callback cannot pass on an already
  selected card. No production seam exists only for tests.
- Performance: the compressed bundle passes its size budget. Physical
  phone FPS, 4G first-screen timing and cross-browser certification remain
  S8 checks, not conclusions from this build.

## Security review

- No new blocker or high-security finding.
- New text uses escaped Svelte interpolation or DOM `textContent` and
  attributes, never raw HTML. Selection accepts only catalog IDs; selector
  construction uses `CSS.escape`. Fragments cannot execute a URL.
- No dependencies, install scripts, paid keys, telemetry, backend,
  accounts or external content execution were added by S7. The machine
  secret scan passed.
- No raw GIS file, fetched tile, screenshot, recording or scratch fixture
  is committed. Historic attribution remains on the accessible primary
  map; the passive historic canvas stays hidden from assistive technology.
- Existing map/photo rights and historical-source limits remain in force.
  S7 does not add historical claims, change confidence, or certify the
  incomplete catalog as every printed row.

## Improvements and existing follow-ups

| When | Existing issue | Remaining work |
| --- | --- | --- |
| next | [BMA-56](https://linear.app/bmangefr-dev/issue/BMA-56/s8-polish-and-ship-a11y-perf-credits-deploy) | Measure physical-phone FPS, 4G loading and cross-browser/full accessibility; preserve real missing-tile 404 responses and verify durable asset delivery on the static host. |
| next | [BMA-72](https://linear.app/bmangefr-dev/issue/BMA-72/s2-re-read-the-remaining-38-main-map-markers-from-the-printed-sheet) | Re-read the 38 inherited unchecked main-map positions. S7 displays their stored confidence; it does not establish their geographic accuracy. |
| next | [BMA-73](https://linear.app/bmangefr-dev/issue/BMA-73/s2-decide-how-to-treat-the-seven-works-printed-only-on-the-inset) | Resolve the owner's inset-record rule, including four uncertain placeholder points and three omitted rows. The approved S7 scope uses the current catalog unchanged. |

No duplicate follow-up issue was created. The content issues retain their
own pre-release decisions and do not become accurate through this UI pass.
This verdict covers the approved current-catalog S7 contract, not release
approval or a waiver of those content obligations.

## Reviewer notes

- Headed Chromium on Linux, desktop 1850×900 and narrow 390×844,
  keyboard/mouse plus inherited automated mobile/touch coverage.
  No physical phone, Safari, Firefox, measured FPS, throttled 4G timing,
  production deployment or geographic-alignment recertification is claimed.
- The authorized prebuilt archive supplied 3,477 real PNG tiles. AppleDouble
  sidecars inflate the fetcher's file count and are not map imagery.
- The earlier sparse-tile HTML decode alert is fixed by inherited S5
  `appType: 'mpa'` and its passing missing-tile 404 regression. Final
  integrated GUI proof showed real imagery without that alert.
- A broad GUI session's return position was ambiguous after multiple
  selections. The focused fresh Eliza recording and normal-motion native
  End regression explicitly prove the required restoration path.
- Only final integrated proof supports this review. Earlier opacity-pill
  and overlapping narrow captures are superseded.
- Graphify is unavailable; the review used targeted source/spec reads.
  No S8 publication or repository-visibility change is authorized here.

## Sign-off

- Reviewer: persistent S7 worker, fresh frozen-code milestone pass.
- Builder findings: retained in this conversation; marker-coverage
  correction revalidated before the frozen pass.
- Linear record: BMA-55 receives the published report link and verdict;
  human merge confirmation remains a separate gate.
