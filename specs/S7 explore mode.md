# S7: Explore mode

Status: approved by the owner on PR #8 on 2026-12-13.

Issue: [BMA-55](https://linear.app/bmangefr-dev/issue/BMA-55/s7-explore-mode-filters-search-summary-list-view).

## Summary

Make every record in the existing catalog reachable through the map, name search, and a plain list. Reuse one MapLibre map and the journey card. Keep unknown facts unknown. This is UI work, not a historical-content completion milestone.

## Agreed scope

The owner answered **"follow your recommendations."** to the six scoping questions on 2026-12-13. This accepts:

- The existing 55-record catalog, unchanged content, and explicit Unknown fate filters and counts.
- One persistent map, automatic Explore entry after the journey, return to the journey, an always-available header list, and Explore cards for non-journey deep links.
- Locked guided-journey pan and zoom, with the then/now control preserved.
- Shared single-select type/fate filters and case-insensitive substring name search, with reset, empty states, and clearing a selected card that no longer matches.
- Full-inventory fate counts plus a separate matching-result count.
- A focused spec that needs approval before implementation.

## Product behavior

1. **Journey and Explore**
   - Preserve the opening and the current data-driven journey order. Do not change journey membership.
   - Enter Explore when the reader scrolls beyond the last card into its closing section. Show all matching catalog markers, not just journey stops.
   - Offer a keyboard-operable Explore action in that closing section, so reaching the mode does not depend on a pointer or scrolling.
   - Disable free map pan, rotation, and zoom during the journey. Wheel and touch scrolling must still advance the page. Keep then/now operable.
   - Enable map gestures and map navigation controls in Explore. Fit the catalog extent on first entry without a selected site.
   - Provide Return to journey. Restore the last journey position and active stop; do not immediately re-enter Explore from a stale observer notification.
   - Keep the map instance and then/now value across view changes. Do not refit the map on every filter edit.

2. **Selection and cards**
   - A marker opens the same `StoryCard` component used in the journey. A non-journey site must not be rejected by journey-only selection checks.
   - Show a selected card and a close action. Selection updates the active marker, map camera, and URL fragment.
   - Marker and search-result selections stay in Explore even when the site is also a journey stop. Fresh deep links follow the membership rules below.
   - Preserve the approximate/uncertain marker style and card note. Do not move coordinates to make overlapping markers easier to select.
   - Keep Explore cards clear of filters, map attribution, and navigation controls. On a narrow screen, place the selected card in a scrollable lower panel and leave map space usable above it.

3. **Filters and name search**
   - Provide labeled Type and Fate selects and a labeled Search names input. Defaults are All types, All fates, and an empty query.
   - Type options use the three existing types. Fate options use the four existing fates plus Unknown, which matches only null fate.
   - Trim the query and compare case-insensitive substrings separately against `name_1879`, each `later_names` entry, and `today_name`. Ignore missing names. Do not search narrative text or owners.
   - Combine the two selects and the query with AND. Apply one derived result set to Explore markers, search results, and the plain list.
   - Show named, keyboard-operable search results that open their Explore card. Do not require the reader to find a search match on the map.
   - Clear the selected card and its fragment if a filter excludes it. Reset clears all three controls and restores the full result set.
   - Show a useful zero-match message and Reset action. Keep the query and filter controls available.

4. **Counts**
   - Render one wrapping summary sentence from the full catalog: total records and counts for redeveloped, preserved, still industrial, vacant, and unknown.
   - Label the total as the current 1879 inventory, not a claim that omitted printed-list entries are included.
   - Count each record once. Null fate is Unknown, not one of the four known fates. Include zero-count fates.
   - Separately announce the number of matching records. Filter changes must not change the inventory summary.
   - At the current baseline, expect 55 total, 3 redeveloped, 52 unknown, and zero in the other known fates. Compute these values; do not hard-code them.

5. **Plain list and accessibility**
   - Keep a List view link in the header in every mode, including before the journey is complete.
   - Render the matching records in catalog order as a semantic list with the full shared card content. With default/reset controls, expose every record.
   - Keep filters when switching between Explore and list. Opening the list must not leave the hidden journey observer changing selection or fragments.
   - Provide a return action to the previous view. Restore its scroll position and the control that opened the list.
   - Use native links, buttons, selects, and inputs with visible focus. Announce matching counts without moving focus on each keystroke.
   - Move focus to the new view heading after an explicit mode action, and to selected card content after an explicit site selection. Automatic scroll entry must not steal focus from a control the reader is using.
   - Do not require WebGL, tiles, or a ready map to read the list or use name search.

6. **Deep links and history**
   - Keep the existing `#site-id` format and `history.replaceState` convention. Do not push history entries or intercept Back.
   - On a fresh journey-site link, open that journey card and initialize the map at its camera. On a fresh non-journey-site link, open Explore with that card selected.
   - Resolve selection before map readiness. A later map load must not replace it with the first journey stop.
   - Process later valid fragment changes through the same selection path. Clear incompatible filters so a requested site is visible.
   - A fresh empty or invalid fragment shows the opening. Clear an invalid fragment safely; malformed URI encoding must not throw.

7. **Clustering**
   - Enable clustering in Explore when the full catalog has more than 60 records. Do not enable it for the current 55-record catalog or the guided journey.
   - Cluster only the filtered result set. Show each cluster's matching-site count; selecting it expands toward its members.
   - If members cannot separate at the maximum zoom, offer a named member chooser rather than hiding records or changing their coordinates.
   - Preserve non-exact styling for individual points. The plain list remains the keyboard-accessible path to every cluster member.

## Technical design

### Current baseline

- Spec branch starts at `587a5b31fb270d3ec60b334597b88e1a9d78faff` on `main`. This includes the S4 opening, wheel-scroll, and deep-link fixes merged after initial triage.
- `src/lib/scroll/Journey.svelte:12-110` owns three journey sites, observer selection, and journey-only fragment routing. Its closing section is still a placeholder.
- `src/lib/map/HistoricMap.svelte:82-98` builds noninteractive DOM markers. Its initialization already disables wheel zoom; other handlers and navigation controls still allow free movement.
- `src/lib/card/StoryCard.svelte:5-72` provides the shared content and location note. `src/lib/data/journey.ts` provides both the full catalog and the ordered journey.
- `tests/journey.spec.ts` covers the opening, native wheel scrolling, and deep-link initialization with a delayed map style. Preserve those regressions.
- The existing catalog has no exactly coincident coordinates. Tests for clustering must use synthetic records, not added historical records.

### Ownership and data flow

- Add view coordination at `src/App.svelte`, above `Journey`, so the map stays mounted while journey, Explore, and list content change.
- Store the current view, last journey stop/scroll position, Explore selection, and shared filters at that common owner. Keep the journey active ID separate from Explore selection.
- Extract catalog filtering, name matching, fate counting, and the over-60 threshold into a small typed module under `src/lib/explore/`. Derive results from `allSites()` without mutating the content array.
- Put controls, search results, and the selected-card presentation under `src/lib/explore/`; put the semantic full-card list under `src/lib/list/`. Render plain text through Svelte, never raw HTML.
- Adapt `Journey` to report active-stop changes and completion to the coordinator. Disconnect/suspend its observer outside the journey, and reconnect only after scroll restoration.
- Give `HistoricMap` explicit interaction, selection-callback, and clustering inputs. It receives journey sites in guided mode and matching catalog sites in Explore. It does not own filter or URL state.
- For at-most-60 catalogs, turn Explore markers into labeled buttons with the existing visual treatment and a usable touch target. Journey markers remain presentation, not tab stops.
- For larger catalogs, use MapLibre's built-in GeoJSON clustering and cluster expansion/member APIs; do not add a clustering dependency. Keep source/layer/listener cleanup in the map component.
- Keep map-camera updates keyed by selected site and mode entry. Preserve S4's initial-camera setup and reduced-motion behavior; avoid two flights for one selection.
- Reuse `src/lib/scroll/hash.ts` for fragment parsing and replacement. Centralize routing so list, map, and journey cannot race to write different fragments.
- Reuse `StoryCard` in all three contexts. Make journey position display optional outside the journey rather than presenting a filtered-result index as a journey stop number.
- Add no backend, storage service, analytics, router, or paid map key. No dependency change is expected.

## Decisions and alternatives

### Upstream integration

Main gained S3 research and S5 comparison controls while this spec waited for approval and implementation completed.
The final integration preserves the 13 approved journey stops and computed 4 redeveloped / 51 unknown counts without changing content.
The persistent map component retains S5's primary map and synchronized passive historic renderer.
Comparison position and era state live at the shared coordinator; journey-only scroll progress continues to drive the story fade.
Explore provides immediate Then/Now toggles and the existing manual comparison controls because its map does not scroll with story cards.

- **One persistent map over separate pages/maps:** Keeps opacity, selection, and camera state, and avoids repeated map loads. Appending the entire list to the journey would leave competing observer and selection paths; separate pages would duplicate map setup.
- **Current catalog over content expansion:** Makes every existing record reachable now without inventing facts. S2 omissions, S3 research, journey activation, and S6 epilogue/content remain separately owned.
- **Unknown bucket over dropping null fates:** Preserves 52 reachable records and makes the summary reconcile with its total.
- **Single selects and AND matching over multi-select:** Implements the accepted, bounded filter contract. Search spans historical and present names, not arbitrary text.
- **Global summary plus matching count over filtered fate totals:** Preserves the meaning of the inventory summary while making filter effects clear.
- **Adaptive native clustering over a new library or clustering 55 sites:** Meets the stated future-size condition without a dependency or needless current clustering.

## Assumptions proposed for approval

- View and filter state live only in memory. Reloads resolve the site fragment; they do not restore filters, list mode, or journey completion.
- Initial Explore framing uses the full catalog extent; later filtering does not override the reader's chosen viewport.
- Card close and filter exclusion clear the selected-site fragment. Returning to the journey restores that journey stop's fragment, or no fragment for the opening.
- The list retains catalog order rather than introducing an alphabetical sort. Search results use the same order.
- The clustering threshold is strictly more than 60 records in the full catalog, even when a filter reduces the visible count.

## Out of scope

- Historical research, changes to `content/sites.json`, the three omitted printed-list entries, and the epilogue.
- Expanding the three current journey seeds or changing approved S3 journey work.
- S5 scroll-driven cross-fade and swipe-divider completion; preserve the existing opacity control.
- S8 deployment, credits, complete cross-browser/physical-device certification, and performance-budget remediation. S7 still needs usable desktop/mobile layouts and keyboard access.

## Validation criteria

Implementation must prove the following before delivery. This spec-only PR does not claim these checks have passed.

1. **Catalog behavior:** Add focused tests for combined type/fate/name matching, each of the three name fields, Unknown, reset/zero matches, and fate totals that sum to the inventory. Include the 60/61 clustering boundary and filtered membership; use synthetic records only for absent branches.
2. **Real navigation:** Extend `tests/journey.spec.ts` and add `tests/explore.spec.ts` for completion/unlock, return/observer restoration, selection exclusion, and all-record reachability through marker-or-journey, search, and list. Keep the opening, wheel-scroll, and delayed-style deep-link tests passing. Cover a non-journey deep link and history length.
3. **Keyboard and map failure:** Verify opening the list before journey completion, reading every full card after reset, changing filters, and restoring focus using only the keyboard. Delay or fail map loading and prove list/search still work.
4. **Clustering:** Exercise a synthetic over-60 catalog without committing it to content. Prove displayed counts, filtered membership, expansion, and a selectable member at maximum zoom; attach proof and remove temporary fixture setup.
5. **Checks:** Run relevant tests with `npm test`, then `npm run check`, `npm run validate`, and `npm run build`. Capture actual results; there is no repository lint or formatter command at this baseline.
6. **Visual proof:** Use the computer-use tool on the built app to record the journey-to-Explore transition, gesture unlock, filtering, search selection, list, and return flow. Include narrow-screen and keyboard coverage. Attach the final recording and useful static states to the PR description, not the repository.
7. **Environment honesty:** Historic tiles are absent from the cloud checkout. Deterministic basemap tests prove interaction, not historic alignment; label that limitation in the PR. Do not claim real-overlay verification unless the tiles are available and exercised.
8. **Milestone gate:** Freeze the implementation commit, run `npm run review:milestone -- --stage=S7 --base=587a5b31fb270d3ec60b334597b88e1a9d78faff`, and complete the separate structured review pass from `docs/agents/prompts/milestone-review.md`. Commit its report, with a `pass` or `pass-with-followups` verdict and blocking findings fixed or filed as the loop requires. Do not mark BMA-55 Done before the review gate and human merge confirmation.
