# Milestone review: S5 — Then and now

- **Date:** 2026-12-13
- **Linear:** BMA-53
- **Base:** `108c8b5`
- **Head:** `60c782aca39b5dfe17f4559d6e76a2f36e836cfe`
- **Machine verdict:** PASS
- **Final verdict:** `pass-with-followups`

## Diff stat

```
specs/S5 then and now.md                | 196 ++++++++++++++++++++++++++++++++
 src/lib/map/HistoricMap.svelte          | 132 ++++++++++++++-------
 src/lib/scroll/Journey.svelte           |  86 +++++++++++++-
 src/lib/swipe/ComparisonControls.svelte |  83 ++++++++++++++
 src/lib/swipe/OpacityControl.svelte     |  74 ------------
 src/lib/swipe/SwipeDivider.svelte       | 145 +++++++++++++++++++++++
 src/lib/swipe/index.ts                  |   4 +-
 tests/journey.spec.ts                   | 166 +++++++++++++++++++++++++++
 vite.config.ts                          |   1 +
 9 files changed, 765 insertions(+), 122 deletions(-)
```

## Machine checks

| Check | Result | Detail |
| --- | --- | --- |
| npm run check | PASS | ok |
| npm run validate | PASS | ok |
| npm run build | PASS | ok |
| secret pattern scan (src/content/pipeline/public/tests) | PASS | no matches |
| stage path presence (S5) | PASS | expected paths present |
| no paid map SDK dependencies | PASS | ok |

### Bundle note

dist JS raw total ~1098.9 KiB across 1 file(s) (gzip budget is 400 KiB including MapLibre; raw is a coarse early signal)

## Spec alignment

| Criterion | Status | Evidence |
| --- | --- | --- |
| BMA-53: scroll fade and swipe work together in both directions | met | Real historic imagery fades at Union Iron; manual comparison retains its position across the Black Diamond card change and Resume story. |
| Reversible card progress, centered deep link and resize | met | Browser regressions and desktop GUI: centered card opacity 0.5 at scrollY 2700, 0 at 2845, 1 at 2555, and 0.5 after returning to center. |
| Persistent comparison without competing opacity writers | met | Browser test retains 60% across a card change; GUI retains 50% and restores live opacity 0.5 on Resume story. |
| Mouse, touch, keyboard, cancellation and reachable endpoints | met | Browser regressions cover keyboard, mouse, pointer cancellation and mobile-context CDP touch; GUI covers 0–100% mouse/CDP touch at 390×844 without document movement. |
| Authorized handle-over-card exception | met | Narrow Black Diamond card passes under the 48px handle; the handle receives input and the line stays below the card. |
| Immediate reduced-motion Then/Now and preference changes | met | Browser tests cover live preference changes and persistent selection; fresh GUI navigation shows historic at opacity 1, modern at 0 and historic again, without scrolling. |
| Single camera authority and synchronized rendering | met | One-way center/zoom/bearing/pitch/padding synchronization; real imagery pans/zooms and flies together after synchronous follower redraw. No persistent separation observed. |
| App/test typechecks, content validation, build and budget | met | Commands below pass; Vite reports JavaScript 301.12 kB gzip, below 400 KB. |
| Required real-overlay proof | met | Final desktop/narrow recordings and stills below use authorized 1879 tiles and live OpenFreeMap, with no basemap or historic stubbing. |

## Verification evidence

- `npm run tiles:fetch`: succeeded after merging main PR #12. The archive
  contains 3,477 coordinate-named PNGs at zooms 11–17; the fetcher's count
  includes AppleDouble metadata files.
- `npm test -- --workers=1 --reporter=line`: 32 Node tests and 9 Chromium
  tests passed. The missing-tile regression returned 200 before the fix
  and 404 after it.
- `npm run check`: zero errors and warnings.
- `npx --no-install tsc --ignoreConfig --noEmit --target es2024 --module esnext --moduleResolution bundler --types node --skipLibCheck tests/journey.spec.ts playwright.config.ts`: passed.
- `npm run validate`: 55 sites and all 55 research records passed.
- `npm run build`: passed; existing large-chunk advisory remains.
- `npm run review:milestone -- --stage=S5 --base=108c8b5 --head=60c782aca39b5dfe17f4559d6e76a2f36e836cfe`: machine PASS.
- `git diff --check`: passed. No formatter or lint script is configured.
- [Final fade, swipe, narrow mouse/touch and reduced-motion recording](https://platform.warp.dev/artifacts/01a271b7-1bbe-7dd4-9485-f25b182196ad).
- [Camera pan/zoom and card-flight recording](https://platform.warp.dev/artifacts/01a271c0-02cd-773f-b337-4c61e0444995).
- [Halfway fade](https://platform.warp.dev/artifacts/01a271b4-50dc-7428-a973-dd70db367096),
  [desktop comparison](https://platform.warp.dev/artifacts/01a271b4-8999-7296-b9e3-822a038f4575),
  [narrow handle over card](https://platform.warp.dev/artifacts/01a271b6-27a5-7d22-ac3c-85e70b5a28e9),
  [reduced-motion Now](https://platform.warp.dev/artifacts/01a271b6-e42e-782f-8899-a4dcd2ac4724).

## Quality review

- Correctness: no remaining S5 blocker. Manual mode has one state owner;
  opacity and clipping cannot compete. Both maps resize and are removed
  with their listeners. Pointer capture is released on cancellation and
  teardown; only the handle disables touch gestures.
- Standards, naming and complexity: the change follows existing Svelte
  props and TypeScript conventions. No plugin, global store or private
  MapLibre API was added. The raster-only follower uses the public
  synchronous redraw API to avoid a queued follower frame.
- Comments: added comments explain the opacity contract or same-frame
  rendering. Existing moved comments retain their meaning.
- Tests: each added scenario guards a distinct behavior: mode ownership,
  keyboard/mouse cancellation and card overlap, live motion preference,
  touch capture, or real missing-asset status. No production testing seam
  or redundant fixture was introduced.
- The requester-reported tile alert was reproduced with
  `/tiles/1879/15/9106/12344.png`: the absent file returned 200 HTML.
  Vite now uses multi-page fallback behavior; hash-based app navigation
  still works, while absent assets return 404. Real boundary requests no
  longer generate image-decode alerts. Static deployment must preserve
  normal missing-file responses rather than configure an HTML rewrite
  for tile paths.
- Touch swipes on the exposed map pan it; swipes on a card scroll the
  story. Mouse wheel scrolling over the map remains native. A whole-page
  phone scrolling redesign is not part of S5.

## Security review

- No blocker or high-security finding.
- No dependencies, paid SDKs, account features, backend or telemetry were
  added relative to main.
- Content still renders through escaped Svelte interpolation. Site
  selection validates IDs and escapes selectors; no HTML injection or
  new URL execution path was added.
- The machine secret scan passed. No GeoTIFF is present in `dist/`;
  fetched tiles remain ignored generated assets, not committed source.
- Historic attribution is retained on the primary accessible map.
  The raster follower is hidden from assistive technology and has no
  duplicate attribution or focusable canvas.
- Existing educational/non-commercial rights in
  `pipeline/raw/SOURCES.md` apply. No new historical facts or imagery
  licenses were introduced.

## Improvements and existing follow-ups

| When | Follow-up | Reason |
| --- | --- | --- |
| next | [BMA-61](https://linear.app/bmangefr-dev/issue/BMA-61/s8-keep-phone-journey-cards-clear-of-markers-and-controls) | Existing phone card, attribution and bottom-control overlap remains visible; keep the authorized handle exception, but finish S8's whole-page layout. |
| next | [BMA-60](https://linear.app/bmangefr-dev/issue/BMA-60/s8-honor-reduced-motion-for-progress-dot-scrolling) | Existing rail scrolling still animates independently of S5's instant era controls. |
| next | [BMA-56](https://linear.app/bmangefr-dev/issue/BMA-56/s8-polish-and-ship-a11y-perf-credits-deploy) | Measure dual-canvas cost on physical phones, 4G first-screen time, cross-browser behavior and the full keyboard journey before deployment. |
| later | Inspect live-basemap null-number warnings | Chromium reports three MapLibre style warnings with the external basemap; real tiles render and no S5 alert results. |

## Reviewer notes

- This is a fresh reviewer pass over frozen runtime head `60c782a`,
  following `docs/agents/prompts/milestone-review.md`, not a declaration
  based only on the generated machine skeleton.
- Platform: headed Chromium 156 on Linux, desktop 1440×900 and narrow
  390×844, mouse/keyboard and CDP touch emulation. Automated Chromium
  additionally uses a mobile/touch context. No physical phone, Safari,
  Firefox, measured FPS, 4G load-time or geographic alignment
  recertification is claimed.
- The focused camera session used software-rendered WebGL. Tile filling
  and one transient blank band appeared during movement; settled frames
  showed no persistent layer separation. This is not phone-performance
  certification.
- The initial apparent no-fade result was reduced-motion state retained
  by the browser. A fresh full navigation after explicitly disabling
  reduced motion produced the expected visible fade; only the final
  valid captures support that criterion.
- A one-off reload/card-position anomaly was not reproduced on the later
  clean reload. The existing deep-link regression passes; S8 retains full
  browser-history coverage.
- No new follow-up issue was created: confirmed non-blocking work is
  already tracked by BMA-60, BMA-61 and BMA-56. Aggregate issue status
  remains the foreman's responsibility.

## Sign-off

- Reviewer: persistent S5 worker, fresh frozen-code milestone pass.
- Builder notified: findings retained in this conversation; fixed
  sheet-edge response and camera-frame issues were revalidated before
  this frozen pass.
- Linear: final report and verdict recorded on BMA-53 after publication.
