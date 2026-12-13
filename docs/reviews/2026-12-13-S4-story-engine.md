# Milestone review: S4 — Story engine

- **Date:** 2026-12-13
- **Linear:** [BMA-52](https://linear.app/bmangefr-dev/issue/BMA-52/s4-story-engine-pinned-map-cards-fly-to-rail-deep-links)
- **Base:** `12363d7`
- **Head:** `5b15fd54cf89f48b926b4da5a2d616fd07c4d21a`
- **Machine verdict:** PASS
- **Final verdict:** `pass-with-followups`

## Decision and scope

The S4 functional candidate passes the issue's desktop gate with tracked S8
follow-ups. Native wheel scrolling works outside cards, fresh visits preserve
the opening, and explicit deep links start at the target card and camera.
No blocking correctness or high security finding remains in the reviewed
fixes. This is not final product, physical-phone, or overlay certification.

The owner confirmed the original smoke-test and then authorized:
“I merged the report PR. Continue to make fixes.”
The failed review remains available in [merged report PR #3](https://github.com/benthemangefrida/ghosts-of-the-mills/pull/3).
This rerun freezes the runtime at the head above; report text is added after
that freeze. BMA-52 aggregate status and permission to start S5 remain with
the foreman after human review and merge.

- Stage base `12363d7` is the mainline revision before the S4 merge; the
  original feature branch forked at `37de16f`.
- The fixes start from `d49b4a6`, which includes the merged failed report.
- S2 inventory changes appear in the aggregate diff. All 55 records pass
  structural validation; historical research is not recertified here.
- The existing-work search was retained. A fresh open-PR read found only
  unrelated S3/S8 plans, not competing S4 fixes.

## Diff stat

```
content/S2_STATUS.md                       |   52 +
 content/sites.json                         | 1572 +++++++++++++++++++++++++++-
 docs/reviews/2026-12-13-S4-story-engine.md |  214 ++++
 package.json                               |    1 +
 playwright.config.ts                       |   14 +
 src/App.svelte                             |   23 +-
 src/lib/card/.gitkeep                      |    0
 src/lib/card/StoryCard.svelte              |  174 +++
 src/lib/data/journey.ts                    |   25 +
 src/lib/map/HistoricMap.svelte             |  288 +++--
 src/lib/map/mapConfig.ts                   |   40 +
 src/lib/map/motion.ts                      |   11 +
 src/lib/scroll/.gitkeep                    |    0
 src/lib/scroll/Journey.svelte              |  272 +++++
 src/lib/scroll/ProgressRail.svelte         |  109 ++
 src/lib/scroll/hash.ts                     |   25 +
 src/lib/swipe/OpacityControl.svelte        |   74 ++
 src/lib/swipe/index.ts                     |    2 +
 src/lib/types/site.ts                      |   58 +
 tests/README.md                            |    5 +-
 tests/journey.spec.ts                      |   86 ++
 21 files changed, 2924 insertions(+), 121 deletions(-)
```

## Machine checks

| Check | Result | Detail |
| --- | --- | --- |
| npm run check | PASS | ok |
| npm run validate | PASS | ok |
| npm run build | PASS | ok |
| secret pattern scan (src/content/pipeline/public/tests) | PASS | no matches |
| stage path presence (S4) | PASS | expected paths present |
| no paid map SDK dependencies | PASS | ok |

### Bundle note

Vite reported 298.17 kB JavaScript gzip, below the 400 KiB budget including
MapLibre. The large-chunk advisory is non-blocking. Device frame rate and
throttled startup remain unmeasured.

## Spec alignment

| Criterion | Status | Evidence |
| --- | --- | --- |
| Issue owner desktop smoke-test | met | Owner confirmation recorded in PR #3; the revised candidate was independently exercised in Chromium. |
| Pinned map and three real scrolling cards | met | Viewport-fixed map; Isabella → Union → American and reverse; three journey stops and 55 inventory records remain unchanged. |
| Native scroll over title, map, and cards | met | BMA-58: `scrollZoom: false` leaves wheel input to the document; stationary-pointer GUI and regression both traverse the journey. Drag pan and zoom buttons still respond. |
| Card, rail, marker, and fragment stay synchronized | met on exercised paths | Forward/back GUI and the wheel regression check each site. Progress-dot navigation remains smooth and recenters a manually panned map. |
| Per-site eased fly-to | met on exercised paths | Ordinary card transitions retain the existing 2500 ms motion policy; initial deep links do not enter that flight path. River-routing and device-FPS targets remain unproven. |
| Fresh URL without a fragment preserves the opening | met | At `/`, scrollY=0, hash empty, no active dot/card, overview camera; opening regression and fresh GUI capture. |
| Fresh site fragment positions card and camera without startup travel | met | Map construction receives the validated initial site's camera, before asynchronous style readiness. Card uses instant centered positioning; native fragment IDs no longer trigger a second browser scroll. |
| Slow map readiness retains the initial target | met | Held-style regression checks card position before readiness and marker position immediately after release, without waiting for a flight to finish. |
| Reader can scroll immediately after a deep-link landing | met | Instant initialization does not suppress the observer; the held-style regression and fresh GUI pass reverse immediately from American to Union without a snap-back. |
| Unknown/malformed fragments and browser Back remain safe | met on exercised inputs | Fresh unknown/malformed links clear to the opening; in-page invalid fragments do not crash; Back leaves the page without traversing scroll history. |
| Spec S4 three-site phone scroll | met in narrow Chromium viewport only | At 390×844, map-side wheel scroll advances the document; physical touch, iOS/Android, and device performance were not tested. The issue explicitly defers phone polish to S8. |
| Location honesty | met | Approximate seeds retain soft markers and visible confidence notes. |
| S4 placeholder photos | deferred | No image slot or placeholder photo ships. Rights-checked card images remain S6; no uncredited substitute was added. |
| Historic imagery/alignment | unverified in sandbox | Original GeoTIFF and generated tiles are absent; see limitations. |

S3 journey approval, S5 cross-fade/swipe, S6 content/epilogue, S7 explore,
and S8 keyboard, phone layout, cross-browser/device performance and deployment
remain outside these fixes.

## Quality review

| ID | Severity | Finding | Evidence |
| --- | --- | --- | --- |
| Q1 | resolved | BMA-58 map-side wheel capture is fixed without disabling drag or explicit zoom controls. | `HistoricMap.svelte`; red-to-green wheel regression and real GUI input. |
| Q2 | resolved | BMA-59 no longer discards an instant request before readiness: it initializes the camera at construction and keeps ordinary startup separate from explicit fragments. | `Journey.svelte`, `HistoricMap.svelte`, `StoryCard.svelte`; opening and held-style regressions; fresh direct-link GUI checks. |
| Q3 | medium; deferred S8 | Progress-dot navigation still smooth-scrolls under reduced motion. | Existing [BMA-60](https://linear.app/bmangefr-dev/issue/BMA-60/s8-honor-reduced-motion-for-progress-dot-scrolling); this path is deliberately unchanged. Map flights retain reduced-motion cuts. |
| Q4 | medium; deferred S8 | Phone cards still overlap rail controls and hide the centered marker on a dot/deep-link landing. | Fresh 390×844 proof; existing [BMA-61](https://linear.app/bmangefr-dev/issue/BMA-61/s8-keep-phone-journey-cards-clear-of-markers-and-controls). |

### Standard coverage

- **Correctness:** Q1/Q2 resolved; no new blocking finding. Scrolling back
  above the first card retains the last active site rather than restoring
  the overview; this existing behavior is not the fresh-visit contract.
- **Standards/types:** Svelte/TypeScript checks pass with zero diagnostics;
  browser tests/config also pass standalone TypeScript checking.
- **Complexity:** The unused imperative camera/readiness API and component
  binding are removed. Initial camera state no longer needs a pending retry
  channel or a production test seam. Observer/listener/map cleanup remains.
- **Naming:** No material defect found; `initialSite` and `instantScroll`
  distinguish startup from ordinary navigation.
- **Comments:** The only new code comment explains the network isolation of
  browser regressions; no review history or ticket narrative was added to code.
- **Tests:** Three distinct regressions cover the opening, forward/reverse
  map-side wheel transitions, and a valid fragment before style readiness
  followed by immediate reader scrolling.
  No redundant flag-off cases, wrappers, injected production state, or
  assertion-only helpers were added.
- **Performance:** Compressed JS remains below budget; no extra dependency
  or production network service was introduced.

## Security review

| ID | Severity | Finding | Evidence |
| --- | --- | --- | --- |
| S1 | info | No secret-pattern match or paid-map SDK dependency; no new runtime dependency or lockfile change. | Required machine gate and frozen diff. This is not a full history or vulnerability-database audit. |
| S2 | info | Fragment values are decoded defensively and selected only from known sites; card text remains escaped. | Existing `hash.ts`, validated `initialSite`, CSS-escaped lookup, Svelte interpolation. No HTML execution path was introduced. |
| S3 | info | Source/rights structure remains valid; no uncredited photo is displayed. | 55-site validation; unchanged content and map attribution. Historical fact checking remains S3/S6. |
| S4 | info | No backend, accounts, analytics, new pipeline execution, or raw-GIS publication path. | Runtime diff only changes scroll/camera initialization; regression imagery is confined to tests. |

No blocker/high security finding remains in this review.

## Improvements and tracked follow-ups

| ID | When | Suggestion | Why |
| --- | --- | --- | --- |
| I1 | later: S8 | Complete BMA-60 reduced-motion navigation and BMA-61 phone layout/control work. | Existing final accessibility and phone-polish scope, not exceptions to final acceptance. |
| I2 | later: S8 | Measure actual mobile touch/FPS, throttled first screen, and cross-browser journey through BMA-56. | A desktop viewport does not certify physical devices. |
| I3 | later | Improve opening contrast/layout, revisit returning to the overview, river-shaped rail/flight routing, and stricter camera/journey data validation. | Known polish/content-tooling opportunities without expanding the S4 blocker fixes. |

No new follow-up issue is required: BMA-60/BMA-61 already track the deferred
defects, and BMA-56 owns final acceptance coverage. BMA-58/BMA-59 stay open
until the foreman confirms the fixes have merged; this report does not close
their parent stage.

## Regression evidence

The tests exercise real Svelte components and MapLibre camera/gesture
handling with a deterministic empty basemap; historic tile requests are
aborted only in the test fixture. Real-network GUI proof below is separate.

- Before the fixes, the opening assertion observed scrollY=155 instead of
  0; the deep-link card center was about 2698 px from the viewport center.
- The corrected map-side wheel regression failed before the fix: expected
  document movement greater than 300 px, observed 234 px as startup scrolling
  settled while the map consumed wheel input.
- The extended deep-link regression also failed before the final correction:
  an immediate reverse wheel left Union inactive because startup suppressed
  observer updates for 600 ms. The correction suppresses only smooth travel.
- After the fixes: **3 tests passed (2.7 seconds)**.
- Command: `npm test -- --config=/tmp/gotm-playwright.config.ts --workers=1 --reporter=line`.
- This sandbox lacks Playwright's downloaded Chromium. The temporary,
  uncommitted config uses installed `/usr/bin/chromium`, the repository's
  real settings and tests, absolute test directory, and repository server
  cwd. No assertion was weakened for this setup.
- Repository command elsewhere: `npm test`, after installing the documented
  Playwright Chromium prerequisite.
- Test/config typecheck:
  `npx --no-install tsc --ignoreConfig --noEmit --target es2024 --module esnext --moduleResolution bundler --types node --skipLibCheck tests/journey.spec.ts playwright.config.ts`.
- Required frozen machine rerun:
  `npm run review:milestone -- --stage=S4 --base=12363d7 --head=5b15fd54cf89f48b926b4da5a2d616fd07c4d21a`.

## Current visual evidence and limitations

- [Complete revised-flow recording](https://platform.warp.dev/artifacts/01a270d1-9b99-75b9-8d86-f474ec576167):
  bare opening, stationary-pointer map-side wheel scrolling through three
  sites forward/back, fresh direct-link landing with immediate reverse
  scrolling, and progress-dot navigation.
- [Desktop opening](https://platform.warp.dev/artifacts/01a270cf-458a-7ca1-8eba-bb526ab68dc2).
- [Immediate scroll after direct link](https://platform.warp.dev/artifacts/01a270d1-3ad7-7d2d-8613-2cd593bfc618).
- [Narrow-viewport scrolling](https://platform.warp.dev/artifacts/01a270c8-ddba-7cc2-9491-02286ff9f3d0).
- Platform: Linux x86_64 Chromium, 1440×900 and 390×844 desktop-browser
  viewport sizes; not physical iOS/Android, Safari, Firefox, or touch proof.
- The independent real-network pass exercised title/map/card wheel input,
  dot navigation, zoom buttons, drag pan, fresh Union/American links,
  malformed/unknown fragments, and browser Back. GUI screenshots alone
  cannot prove sub-frame camera readiness; the held-style regression covers it.
- OpenFreeMap renders. `public/tiles/1879/` and the original GeoTIFF are
  absent, so the dev server returns HTML for missing tiles and the map shows
  “The source image could not be decoded.” Restore the authorized assets to
  verify the overlay; no imagery, error, or CSS was fabricated or hidden.
- That environment limitation prevents claims about overlay alignment,
  opacity comparison, or an error-free map console. S1 alignment was not
  re-certified.
- The failed revision's media remains historical evidence in merged PR #3,
  not proof of this revised candidate.

## Reviewer notes

The implementation was frozen before this fresh spec/quality/security pass.
No new scope or product choice was introduced. The full diff, repeated
camera/hash call sites, and every retained regression case were reviewed.
There is no repository lint script or formatter configuration. Graphify is
unavailable in the sandbox; the knowledge graph was not regenerated.

## Sign-off

- Reviewer: Warp, frozen-code milestone pass in the persistent worker
  conversation, followed by the factory's adversarial PR review.
- Foreman owns user-facing delivery, durable Linear review recording, and
  aggregate stage status. The reviewed candidate still needs human merge.
