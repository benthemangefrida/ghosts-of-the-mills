# S8 implementation and release plan

Status: proposed; requires owner approval. Planning baseline: `7045b20`.
Issue: [BMA-56](https://linear.app/bmangefr-dev/issue/BMA-56).
Contract: [end-state spec](Ghosts%20of%20the%20Mills%20end-state%20spec.md).

## Summary

Finish mobile layout, accessibility, performance checks, dated credits, journey tests, and GitHub Pages preparation. This PR adds the plan only. Reuse its branch and PR for implementation after approval and upstream milestone gates. Spec approval does not authorize deployment or a repository visibility change.

## Decisions and gates

The owner selected:

- “Prepare the release plan now; implement after upstream milestone gates pass”.
- A committed implementation/release spec for approval before coding.
- “GitHub Pages, consistent with eventually making the repository public”.
- Prepare deployment configuration, but block public deployment and repository visibility changes until explicit release approval after the S8 review.
- “Document the asset-upload prerequisite and leave deployment blocked”.

Apply these gates in order:

1. Obtain approval of this spec revision.
2. Confirm the existing S3–S7 owners completed their acceptance and milestone reviews. S3 must record journey/epilogue approval before S6. S4 still needs its review. Do not take over their implementation.
3. Merge the resulting main branch into this branch, inspect changed interfaces, and implement S8. Return for a spec revision if upstream decisions contradict this contract.
4. Verify the complete release candidate and run the S8 milestone review before requesting release approval. Record unavailable checks as gaps, not passes.
5. Obtain explicit owner approval before publishing the site or making the repository public. Missing assets or unresolved blocking findings prohibit publication even with approval.
6. Verify the deployed site against the end-state acceptance checklist and complete the final S8 report. Only the foreman may advance aggregate BMA-56 status; do not claim Done before deployed checks pass.

## Current gaps and ownership

- The baseline has 55 records, three seed journey stops, 52 empty stories, 52 unset fates, and no photos. S3/S6 own research, the final journey, text, rights, and epilogue.
- `content/S2_STATUS.md` lists three omitted off-main-sheet printed entries. The content owners must reconcile inventory completeness with the end-state spec before release; S8 must not silently declare 55 complete.
- S5 owns scroll cross-fade and the draggable comparison divider. S7 owns explore, filters, counts, and the header-linked list view. S8 integrates and verifies their completed behavior.
- `pipeline/raw/` has only source notes, and `public/tiles/1879/` is absent. A keyless modern basemap alone is not proof that the historic experience works.

## Implementation contract

### Layout and accessible navigation

- At widths up to 640 CSS pixels, place the active card in the lower approximately 40% of the viewport. Keep the map above it interactive. Keep all card content reachable at large text sizes without a scroll trap.
- Preserve native document scrolling, deep links, and browser Back behavior. Provide visible next/previous controls and a then/now toggle in the keyboard path. Give controls clear names, visible focus, and touch targets of at least 44 CSS pixels.
- Honor the live system reduced-motion preference: instant camera cuts, instant programmatic scrolling, and discrete then/now changes instead of fades. Suppress decorative motion. Do not remove information or keyboard navigation.
- Verify S7's header-linked list exposes every record and the same sourced card information without requiring a map or WebGL. Reuse shared cards rather than creating a second content model.

Integration points: `src/lib/scroll/Journey.svelte`, `ProgressRail.svelte`, `src/lib/card/StoryCard.svelte`, `src/lib/map/HistoricMap.svelte`, `motion.ts`, and S5/S7's merged controls and list view. Reconcile with upstream code before editing; these paths describe the baseline, not replacement implementations.

### Credits and content integrity

- Add a header-linked credits view using the shared site data and explicit map/basemap credits. List source links and each displayed photo's caption, credit, source, and rights.
- Display a dated source-review record for present-day claims. Never label the build date as the date those claims were checked. If upstream content lacks review dates, request them from its owner and keep the release blocked.
- Preserve uncertainty labels, unknown values, and the educational/non-commercial map restriction documented in `pipeline/raw/SOURCES.md`. Do not invent facts, images, dates, or reuse permissions.
- Make `npm run build` fail when content validation fails. Test missing sources, missing photo credit/rights, stories over 90 words, and disallowed locations under the final upstream extent/epilogue rules.

### Automated coverage and budgets

- Add `npm run test:e2e` using the existing Playwright dependency and a production-build server. Derive the expected journey from approved data, not a hard-coded three-stop fixture.
- Scroll every stop forward and backward and assert its active card, progress state, and site hash. Cover deep-link entry, keyboard completion, reduced motion, and reachability of every record through the list.
- Keep all emitted JavaScript, including lazy chunks and the map library, below 400,000 gzip bytes in total. Add `npm run budget` to measure emitted JS with a deterministic gzip calculation and fail at the limit.
- Load photos lazily with the next card prepared ahead. Measure the real map and historic assets, not a mocked or tile-free screen.

### Assets and GitHub Pages preparation

- Require an owner-supplied generated tile archive, or the licensed GeoTIFF plus a successful run of the documented GDAL pipeline. Prefer generated XYZ tiles to retain the current renderer and avoid new packaging dependencies.
- Document the supplied artifact's source, rights, checksum, and reproducible upload/download step. Extract generated files under `public/tiles/1879/{z}/{x}/{y}.png`; do not commit the raw GeoTIFF or verification media. Reject a missing or mismatched artifact before producing a release candidate.
- Keep asset delivery visibly blocked until a durable owner-provided artifact exists. Do not bypass the recorded Harvard manual-download restriction or substitute another historic map.
- Configure Vite's Pages base as `/ghosts-of-the-mills/` and resolve local tiles/photos relative to that base. Keep external basemap URLs unchanged.
- Prepare CI validation and a static build artifact without a publishing job, Pages write permission, or automatic visibility mutation. Neither merging this spec nor later implementation may publish the site.
- Only after explicit release approval and asset delivery, enable a human-triggered GitHub Pages publication path under that authorization. Do not add a backend, paid keys, analytics, or a second hosting provider.

## Alternatives and assumptions

- Gate-first integration was chosen over parallel seed-only polish: it avoids competing edits and a release that omits content or explore mode. Absorbing S3–S7 was rejected because those tasks already have owners and gates.
- GitHub Pages was chosen over Cloudflare Pages by the owner. Project-path support is required; assuming a root-domain deployment would break local asset URLs.
- Assumption for measurement: cold-load 4G means 1.6 Mbps download, 750 Kbps upload, 150 ms latency, and 4× CPU slowdown, with caches disabled. Record these settings and browser version with results.
- Assumption for the phone performance baseline: a physical Pixel 6a or a documented comparable mid-range phone. Emulated viewports and desktop frame rates are supplementary, not substitutes for that check.
- No visual mock was supplied. Preserve the existing visual language while meeting the phone layout and accessibility requirements.

## Validation criteria

These are future implementation/release requirements, not checks claimed by this planning PR.

1. Run `npm run validate`, `npm run test:e2e`, `npm run check`, `npm run build`, and `npm run budget` on the settled candidate. Include negative validator cases and a failing-build check. All must pass; PR metadata is not behavioral proof.
2. Use computer-use video proof on the running production build: phone journey forward/back, map interaction above the sheet, full-width mouse/touch comparison, keyboard journey and list access, deep-link entry, and reduced-motion transitions. Attach the evidence to this PR, not Git. Report each unexercised surface explicitly.
3. In three cold runs with the defined 4G profile, show the title and usable initial map in under three seconds each. Record timing and loading failures. On the documented physical mid-range phone, sustain at least 50 average frames/second over a ten-second journey transition segment; retain the measurement method and trace.
4. Check Chrome, Firefox, Safari, Android Chrome, and iOS Safari against every Experience, Content, Quality, and Automated-checks bullet in the end-state spec. Record platform/browser versions and evidence. Missing hardware/browser access leaves that release criterion open.
5. Verify the built project-path URL resolves credits, photos, tiles, and deep links; audit network requests for paid-key dependencies and confirm raw pipeline files are absent from the deployed artifact.
6. Freeze the candidate and run `npm run review:milestone -- --stage=S8`, followed by the fresh reviewer pass in `docs/agents/prompts/milestone-review.md`. Record findings and pre-publication gaps under `docs/reviews/`; do not mark incomplete deployed-site checks as met.
7. After explicit release approval and human-reviewed publication, repeat the applicable E2E, asset, accessibility, browser, and performance checks against the deployed Pages URL. Complete the S8 report with `pass` or `pass-with-followups` only when all required deployed acceptance checks pass and blocking findings are fixed or resolved under the milestone rules.

## Out of scope

This planning PR changes no runtime code, dependencies, workflows, deployment settings, repository visibility, or upstream milestone status. It does not approve a journey, fill research gaps, supply missing assets, waive device checks, or authorize release. Reuse this PR for implementation; publication remains a separate, explicitly authorized operation.
