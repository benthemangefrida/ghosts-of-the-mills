# Milestone review: S4 — Story engine

- **Date:** 2026-12-13
- **Linear:** [BMA-52](https://linear.app/bmangefr-dev/issue/BMA-52/s4-story-engine-pinned-map-cards-fly-to-rail-deep-links)
- **Base:** `12363d7`
- **Head:** `7045b200fdc71698b86cd82afd30e053a580826c`
- **Machine verdict:** PASS
- **Final verdict:** `fail`

## Decision

The three-site engine is present and its machine gates pass. The rendered
journey still captures wheel input over the map, and direct links animate
from the overview instead of opening with the camera positioned.
These are S4 behavior failures, not phone-layout polish.
Keep BMA-52 In Progress and keep the S5 gate closed.
Fix BMA-58 and BMA-59, then rerun this review against the new revision.

The owner confirmed: “i smoked tested and it looks good. Run the milestone
review”. This satisfies the requested owner smoke-test, but does not replace
the independent review.

## Freeze and scope

- `12363d7` is the mainline revision immediately before the S4 merge.
- The original feature branch forked at `37de16f`; its implementation commits
  are `498c78c` and `d8a8992`, merged by `c0f2b2a`.
- Review includes current journey chrome and map configuration from `7045b20`.
- The aggregate diff also contains intervening S2 inventory work. Review
  checked the three rendered seed records and ran validation on all 55 records;
  it does not recertify the S2 transcription or S3 historical research.
- Runtime code stayed frozen throughout this review. This change records
  findings only.
- Existing-work discovery found no GitHub PRs and no other owning Factory
  task for BMA-52/story-engine work. This report uses the existing issue.

## Diff stat

```
content/S2_STATUS.md                |   52 ++
 content/sites.json                  | 1572 ++++++++++++++++++++++++++++++++++-
 src/App.svelte                      |   23 +-
 src/lib/card/.gitkeep               |    0
 src/lib/card/StoryCard.svelte       |  175 ++++
 src/lib/data/journey.ts             |   25 +
 src/lib/map/HistoricMap.svelte      |  289 ++++---
 src/lib/map/mapConfig.ts            |   40 +
 src/lib/map/motion.ts               |   11 +
 src/lib/scroll/.gitkeep             |    0
 src/lib/scroll/Journey.svelte       |  277 ++++++
 src/lib/scroll/ProgressRail.svelte  |  109 +++
 src/lib/scroll/hash.ts              |   25 +
 src/lib/swipe/OpacityControl.svelte |   74 ++
 src/lib/swipe/index.ts              |    2 +
 src/lib/types/site.ts               |   58 ++
 16 files changed, 2612 insertions(+), 120 deletions(-)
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

The built JavaScript is 1,118,211 bytes before compression. Vite reported
298.22 kB gzip, below the 400 KiB compressed budget including MapLibre.
Vite's large-chunk advisory remains; it is not a failed build or proof of
phone frame rate. The machine command was:
`npm run review:milestone -- --stage=S4 --base=12363d7 --head=7045b200fdc71698b86cd82afd30e053a580826c`.

## Spec alignment

| Criterion | Status | Evidence |
| --- | --- | --- |
| Owner desktop smoke-test through three sites forward/back | met | Owner confirmation above; independent desktop observation also exercised both directions. |
| Pinned map and three real scrolling cards | met | `Journey.svelte:112–150`; viewport-fixed map; Isabella → Union → American, then reverse. Three journey records remain separate from the 55-record inventory. |
| Active card, rail dot, marker, and fragment follow scrolling | met on exercised path | At 1440×900 and 390×844, scrolling with the pointer kept over each card synchronized all four. This does not excuse Q1's map-side scroll capture. |
| Per-card eased 2–3 second camera transition | met on exercised path | `motion.ts:2`; `HistoricMap.svelte:103–121`; observed roughly 2–3 second movement between selected sites. River-constrained routing and device frame-rate targets were not proven. |
| Rail selection jumps to the selected site | met, with S8 layout follow-up | First/last and reverse dot selections settled on the named card and fragment. Phone marker/rail overlap is Q4. |
| Deep link opens the requested card with its camera already positioned | not-met | Q2; `/#american-iron-works` scrolls through earlier cards and flies from the overview. |
| Native scrolling and browser Back do not fight the reader | partial | Q1 captures wheel input outside cards. One Back returned directly to a previously visited `favicon.svg`; card/dot changes did not grow history. |
| Unknown and malformed fragments are safe | met on exercised inputs | `#does-not-exist`, `#%E0%A4%A`, and `#%` did not crash and normalized to the first site; `hash.ts:3–24` guards decoding and replaces history. |
| Spec S4: smooth three-site phone scroll | partial | 390×844 desktop Chromium viewport traversed forward/back; no physical phone, touch, or mid-range-device frame-rate measurement was available. Phone polish remains S8 per the issue. |
| Reduced motion cuts map flights | met on exercised path | Media-emulated reduced motion cut map movement; `motion.ts:4–11`. Programmatic card scrolling still animates (Q3). |
| Location uncertainty stays visible | met | All three seeds are approximate; soft markers and “Location approximate” text rendered. |
| Placeholder photos for the S4 scaffold | partial | Seeds have empty photo lists and cards have no image slot. Rights-checked photos remain S6; no uncredited placeholder image was introduced. |
| Historic overlay comparison | unverified in sandbox | GeoTIFF and generated tiles are absent; see environment limitations. No overlay alignment or opacity claim is made. |

Content fill, the 12–16-site owner-approved journey, epilogue, scroll
cross-fade, swipe divider, explore mode, keyboard completion, and final
deployment checks remain in their existing S3/S5–S8 stages.

## Quality findings

| ID | Severity | Finding | Evidence |
| --- | --- | --- | --- |
| Q1 | blocker / important | MapLibre consumes wheel events over the map and the pointer-transparent opening. The reader cannot reliably advance the journey from most of the viewport. Disable scroll-zoom during the guided journey while retaining explicit map controls, then test wheel input over the opening, map, and cards. | `HistoricMap.svelte:128–135`; `Journey.svelte:170–212`; observed at 1440×900 and 390×844; [BMA-58](https://linear.app/bmangefr-dev/issue/BMA-58/s4-let-story-scrolling-pass-through-the-pinned-map). |
| Q2 | high / important | Bootstrap requests an instant camera move before map readiness and drops the request; the later active-site effect uses the ordinary flight. Direct links animate through the page and from the overview, and a fresh base URL bypassed the opening. Separate ordinary startup from explicit fragments, retain the target until ready, and position both card and camera without startup animation. | `Journey.svelte:23–43,80–91`; `HistoricMap.svelte:103–121,142–149,184–190`; [BMA-59](https://linear.app/bmangefr-dev/issue/BMA-59/s4-preserve-the-opening-and-initialize-deep-links-without-a-flight). |
| Q3 | medium / important; S8 | A dot click still smooth-scrolls under reduced motion because `scrollIntoView` explicitly requests `smooth`. Honor the active motion preference in programmatic scrolling. | `Journey.svelte:32` versus `App.svelte:25–28`; about 0.7 seconds of scrolling with the media preference enabled; [BMA-60](https://linear.app/bmangefr-dev/issue/BMA-60/s8-honor-reduced-motion-for-progress-dot-scrolling). |
| Q4 | medium / important; S8 | At 390×844, rail dots overlap the card edge and the dot-selected card hides the active marker; dot hit targets are only 12–15 pixels. Implement the planned phone bottom-sheet layout, preserve marker visibility, and enlarge/separate controls. | Card x=20–355, rail x=334–357; centered marker behind card; [BMA-61](https://linear.app/bmangefr-dev/issue/BMA-61/s8-keep-phone-journey-cards-clear-of-markers-and-controls). |

Q1 and Q2 block the S4 verdict. Q3 and Q4 are tracked S8 work under the
issue's explicit phone-polish/reduced-motion staging; they still block final
product acceptance. All four findings have unambiguous corrections. No
product decision is needed to record or reproduce them.

### Standard coverage

- **Correctness:** Q1–Q4 above. Back navigation and malformed fragments passed
  the exercised paths. A fresh no-fragment visit also skipped the opening,
  recorded with the related bootstrap failure in Q2.
- **Standards and types:** `npm run check` passed with zero errors/warnings.
  No added `any` escape hatch was found. The JSON-to-`Site[]` cast trusts the
  content pipeline; the validator does not fully validate camera/journey
  shapes, a future content-tooling hardening opportunity.
- **Complexity:** Small map, card, rail, data, hash, and motion modules.
  Observers, the hash listener, markers, and map are cleaned up. No material
  complexity blocker beyond the initialization coordination in Q2.
- **Naming:** No material naming defect found in the reviewed runtime paths.
- **Comments:** No material misleading-comment issue requires a separate fix.
  The new report adds no code comments.
- **Tests:** Validation covers all 55 records; the three journey paths were
  exercised in the interface. There are no automated journey regressions:
  `tests/README.md` explicitly stages end-to-end assertions for S8. The two
  S4 fixes require targeted regression checks; this review adds no test seams
  or throwaway tests.
- **Performance:** Compressed JS budget passes. Device FPS, throttled-4G
  startup, and physical-phone scrolling remain unmeasured, not passed.

## Security review

| ID | Severity | Finding | Evidence |
| --- | --- | --- | --- |
| S1 | info | No secret-pattern match in the scanned tree and no paid-map SDK dependency. | Machine gate; basemap requests use keyless OpenFreeMap. This is not a full repository-history secret audit. |
| S2 | info | No content-to-HTML or fragment-to-executable-code path found. | Svelte interpolation escapes card content; marker titles use DOM properties; fragment IDs are checked against known sites and CSS-escaped for selection. |
| S3 | info | No unexpected dependency or lockfile change in the S4 runtime work. | Dependency manifests retain the existing stack; no backend, account, analytics, or new paid-key service was introduced. No vulnerability-database audit was run. |
| S4 | info | Rendered seeds have source URLs, approximate confidence, and no displayed photos. | Current three journey records; validation passes. This is a structural check, not S3 verification that each present-day claim is supported by its cited source. |
| S5 | info | No new pipeline command-injection or raw-GIS publication path in the S4 code. | Runtime does not execute commands or read user-provided paths; GeoTIFF/work files are outside the public root and ignored. Existing optional PMTiles tooling is outside S4. |
| S6 | info | No blocker/high security finding. Historic-map rights attribution remains configured, but overlay rendering cannot be checked here. | `mapConfig.ts:25–26`; missing local raster assets noted below. |

## Improvements

| ID | When | Suggestion | Why |
| --- | --- | --- | --- |
| I1 | now | Fix map-side wheel capture (BMA-58). | The main story interaction must work without pointer tracking. |
| I2 | now | Correct opening/deep-link initialization (BMA-59). | Shared links must arrive at the requested card and camera without startup travel. |
| I3 | later: S8 | Honor reduced-motion navigation (BMA-60) and separate phone cards/controls (BMA-61). | Existing final a11y and phone-layout scope; not silent exceptions to final acceptance. |
| I4 | later: S8 | Add full journey regression coverage and measure real-device motion/performance through BMA-56. | The machine gate alone cannot detect interaction regressions. |
| I5 | later | Revisit opening typography, river-shaped rail/flight paths, and stricter camera/journey data validation. | These improve readability, motion fidelity, and content safety without adding infrastructure. |

## Tracked follow-ups

- [BMA-58](https://linear.app/bmangefr-dev/issue/BMA-58/s4-let-story-scrolling-pass-through-the-pinned-map):
  S4 Bug, High, Todo, child of BMA-52.
- [BMA-59](https://linear.app/bmangefr-dev/issue/BMA-59/s4-preserve-the-opening-and-initialize-deep-links-without-a-flight):
  S4 Bug, High, Todo, child of BMA-52.
- [BMA-60](https://linear.app/bmangefr-dev/issue/BMA-60/s8-honor-reduced-motion-for-progress-dot-scrolling):
  S8 Bug, Medium, Backlog, child of BMA-56.
- [BMA-61](https://linear.app/bmangefr-dev/issue/BMA-61/s8-keep-phone-journey-cards-clear-of-markers-and-controls):
  S8 Bug, Medium, Backlog, child of BMA-56.

The project issue list had no existing matching bugs before these were
created. No aggregate stage status was changed.

## Visual evidence and environment limitations

- Platform: Linux x86_64, headed Chromium, desktop 1440×900 and narrow
  390×844 viewport. Narrow-viewport checks are not physical iOS/Android or
  touch verification; no claim covers Safari or Firefox.
- [Completed interaction recording](https://platform.warp.dev/artifacts/01a270b5-a0ac-7a81-8b1f-39fda3ae84da):
  real wheel input over a card and progress-dot navigation, including
  first-to-last selection. It does not independently document every test.
- [Desktop card/rail state](https://platform.warp.dev/artifacts/01a270ac-be3d-7559-a3cf-cf04a8ea470d).
- [Phone card/rail/marker overlap](https://platform.warp.dev/artifacts/01a270b2-260d-7666-8859-ffeb25cb8bfb).
- [Fresh base-URL state](https://platform.warp.dev/artifacts/01a270b3-76d8-7a4e-a8b3-126882d86dbd).
- [Back reached the prior page](https://platform.warp.dev/artifacts/01a270b0-3da4-7166-8de2-bc874fc03a97).
- An earlier long recording exceeded the capture limit. It is not used as
  complete proof; startup and reduced-motion results above are live review
  observations rather than a claimed clean recording of those flows.
- OpenFreeMap rendered. `public/tiles/1879/` and the original GeoTIFF are absent
  from this checkout. Vite answered tile paths with HTML, producing
  “The source image could not be decoded.” No substitute tiles were created.
  Restore the existing authorized raster/tile assets and rerun overlay
  verification; this is an environment limitation, not evidence that S1's
  previously reviewed alignment regressed.
- No uncaught page exception occurred on the exercised routes. Console
  errors from unavailable historic imagery and WebGL warnings prevent a
  claim of an error-free map session.

## Reviewer notes

The report follows the required fresh spec/quality/security pass over the
frozen implementation. Graphify was attempted during discovery but is not
installed; targeted source and diff reads substituted. The repository has
no additional directory-scoped agent guidance, review specialization, PR
template, lint script, or formatter configuration.

The owner smoke-test and machine PASS are recorded without overriding the
observed failures. A report-only PR must not be read as stage completion or
authorization to start S5. Runtime fixes are outside this review request.

## Sign-off

- Reviewer: Warp milestone review, separate frozen-code pass in the persistent
  worker conversation.
- Builder/foreman notified of the failed verdict and exact follow-ups.
- Linear recording and aggregate issue-status changes belong to the foreman;
  relay this report and its review artifact without marking BMA-52 Done.
