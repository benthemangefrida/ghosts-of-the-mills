# S5: Then and now

## Summary

Implement [BMA-53](https://linear.app/bmangefr-dev/issue/BMA-53/s5-then-and-now-scroll-cross-fade-swipe-divider):
reversible scroll-driven historic-map fading and a mouse, touch, and keyboard
swipe divider. Manual comparison owns the display until the reader selects
**Resume story**. The owner approved the original spec revision `0cccd38`.
Implementation reuses this spec's branch and PR.

## Preconditions and agreed decisions

- S4's fixes are merged in [PR #4](https://github.com/benthemangefrida/ghosts-of-the-mills/pull/4).
  Its committed milestone report records `pass-with-followups` for runtime
  `5b15fd5`; S8 follow-ups do not expand S5's scope.
- The owner answered **“follow your own recommendations.,”** to the proposed
  manual takeover, synchronized canvases, and short technical-spec step.
- Historic imagery appears on the left; the present-day map appears on the
  right. The divider starts at 50%.
- Reduced motion replaces automatic fading with an immediate Then/Now
  toggle. Manual comparison remains available.
- The owner authorized the recommended handle-layer correction with
  **“follow your recommendations.”** Only the 48px handle may overlap a
  scrolling card; the divider line stays below cards.

## Product behavior

1. **Story mode.** Keep native document scrolling and S4's active-card,
   camera, rail, fragment, and fresh-opening behavior. For the active card,
   fade from historic to present as the card moves upward. Reverse scrolling
   reverses that card's fade. Recompute after resize and initial deep-link
   positioning; a centered deep-linked card starts halfway through its fade.
   The opening starts historic. Retain the final card's endpoint in the outro.
2. **Manual comparison.** A persistent **Compare maps** button enters
   comparison at the retained divider position, initially centered. Show a
   vertical divider and a handle labelled **Then/now divider**. The historic
   side is fully opaque, regardless of the prior scroll fade. Moving the
   divider changes the revealed area, not historic opacity.
3. **No competing writers.** While comparing, scrolling, rail selection,
   fragment navigation, and camera movement still work. None resets the
   divider or applies scroll opacity. **Resume story** exits comparison and
   immediately uses the current card's progress, without scrolling the page.
   Re-entering comparison retains the reader's last divider position.
4. **Mouse, touch, and keyboard.** Drag the handle across the full map width,
   including 0% and 100%. Keep its hit target reachable at both edges.
   Pointer capture continues a drag outside the handle; pointer cancellation
   ends it cleanly. Only the handle captures divider input; do not intercept
   page scrolling elsewhere. Provide a focusable horizontal slider with
   current percent, Arrow keys in 1% steps, Page keys in 10% steps, and
   Home/End for the endpoints. Keep the handle target at least 44 by 44 CSS
   pixels, visible focus, and the mode buttons clear of map navigation.
5. **Reduced motion.** Disable scroll-driven opacity updates and all opacity
   transitions. **Then** sets opacity to 1 and **Now** to 0 immediately.
   This choice persists across cards. Compare and Resume story remain
   available; resuming restores the selected toggle, not a fractional fade.
   Respond to preference changes without reloading. Preserve S4's instant
   map cuts.

## Technical design

### State and progress ownership

- `src/lib/scroll/Journey.svelte` owns comparison state: mode
  (`story` or `compare`), divider fraction, scroll opacity, reduced-motion
  preference, and the reduced-motion Then/Now choice.
- Preserve S4's IntersectionObserver as the active-site authority. Add a
  passive window scroll listener with one pending animation-frame callback;
  do not introduce another hash/camera selection algorithm.
- In that callback, read the active `.card[data-site-id]` rectangle. Let
  `H` be viewport height and `C` the card's vertical center in the viewport.
  Compute `progress = clamp((0.65 * H - C) / (0.30 * H), 0, 1)` and
  `scrollOpacity = 1 - progress`. This completes the fade while the card
  crosses the central 30% of the viewport, without changing scroll distance.
- Recompute when `activeId` changes, after the initial card placement, and
  on viewport resize. A new active card has its own progress; do not tween
  a reset between sites. Before the first card use opacity 1.
- Derive the rendered opacity from mode and preference in one place:
  comparison uses 1; reduced-motion story uses its toggle; other story uses
  scroll opacity. Comparison alone applies the divider clip.
- Remove the old independent opacity-slider path from the journey; it must
  not remain a third writer. Keep no unused control/export after replacement.
- Remove listeners, media-query subscriptions, and pending animation frames
  on teardown.

### Synchronized maps

- Update `src/lib/map/HistoricMap.svelte` to keep the existing interactive
  modern map as the only camera authority. It retains `scrollZoom: false`,
  initial-site camera construction, per-site flights, pan, and zoom buttons.
- Add a non-interactive MapLibre follower with a transparent style containing
  only the existing historic raster source/layer. Reuse source bounds, tile
  URL, credits, and zoom limits from `src/lib/map/mapConfig.ts`.
- The modern map never renders the historic layer. The follower has no
  navigation controls, accessible map region, or independent camera
  animation. Synchronize center, zoom, bearing, and pitch from the modern
  map's `move` event with `jumpTo`; initialize from its current camera and
  resynchronize when the follower becomes ready. Never synchronize backward.
- Apply opacity to the historic canvas wrapper, with no CSS transition.
  Keep its raster opacity at 1 and raster-fade-duration at 0. In story mode
  the wrapper covers the full viewport. In comparison, CSS clipping reveals
  only the portion left of the divider. Keep both canvases full size; do not
  resize either map as the divider moves.
- Keep primary markers, controls, error notices, and combined map credits
  above the canvases and outside the clip. Do not duplicate markers or
  accessible controls. The historic wrapper is pointer-transparent and
  hidden from assistive technology.
- Resize both maps together when their container changes. Remove the move
  listener, resize observer, and both map instances on teardown. Surface
  map-loading failures through the existing error UI; do not hide errors to
  make verification appear successful.

### Controls

- Replace `src/lib/swipe/OpacityControl.svelte` with the comparison controls
  and divider under `src/lib/swipe/`; update `index.ts` and the journey chrome.
- Use Svelte props/callbacks for state changes, not a new global store or a
  comparison plugin dependency.
- Place the full-height visual divider over the map and below card text.
  Cards keep their existing stacking order. Keep the draggable, keyboard
  focusable 48px handle above cards in the lower viewport, above attribution.
  It may cover a small part of a scrolling card so that its full hit target
  remains usable. Only the handle captures pointer input.
- Convert captured pointer `clientX` relative to the map rectangle into a
  clamped fraction. Disable browser touch gestures only on the handle.
  Release capture and transient drag state on pointerup, pointercancel, and
  lostpointercapture. Returning to story also cancels an active drag.

## Decisions and trade-offs

- Explicit comparison mode adds a button but prevents scroll from undoing
  the reader's selection. Automatic takeover on the next scroll was rejected
  because it can snap after a drag. Composing opacity with clipping was
  rejected because historic detail disappears near the present-day endpoint.
- Two synchronized canvases avoid specialized WebGL clipping and new
  dependencies. They add one raster-only map context and associated GPU and
  memory cost. Measure the resulting interaction rather than claiming
  physical-device performance from a desktop viewport.
- Keep the established active-card observer and native scrolling. S5 does
  not replace the story engine to implement the fade.
- A small handle-over-card exception keeps the control reachable without
  reserving a comparison strip or changing the whole-page card layout.
  The line remains under card text to limit the visual obstruction.

## Assumptions

- The central-30% progress interval is an engineering default for approval,
  not a historical or product fact.
- Reduced-motion story initially selects Then. If the preference becomes
  enabled during an automatic fade, choose Then at opacity >= 0.5 and Now
  otherwise. Changing the preference during comparison leaves comparison
  untouched; disabling it restores live progress when story mode resumes.
- Existing authorized historic tiles can be restored for visual verification.
  `pipeline/raw/SOURCES.md` documents the original GeoTIFF and reuse terms;
  the source and generated tiles are absent from this sandbox. A deterministic
  test fixture cannot substitute for visual proof of the real overlay.

## Out of scope

- S3 journey selection; S6 stories/photos/epilogue; S7 explore mode.
- S8's whole-page phone bottom-sheet redesign, reduced-motion rail scrolling
  (BMA-60), and existing rail/card overlap (BMA-61). New S5 controls must still
  work with touch and remain reachable at narrow widths.
- New imagery, changed historical facts/locations, alignment recertification,
  paid services, additional map dependencies, and final deployment.
- Passing physical-device FPS or cross-browser certification without the
  corresponding devices and measurements.

## Validation criteria

1. Add focused regressions under `tests/` and run `npm test`. Preserve S4's
   opening, map-side wheel, and delayed-style deep-link cases. Prove a card's
   opacity decreases forward and increases backward; comparison freezes
   that opacity across a card change; Resume story uses current progress.
2. In the same suite, prove divider endpoints and keyboard operation,
   pointer-cancel cleanup, resize behavior, dragging over a scrolling card,
   and reduced-motion toggles that do not fade while scrolling. Include
   touch-pointer coverage. Reuse the
   existing deterministic basemap for state/gesture tests; do not claim it
   verifies imagery. Assert rendered behavior, not a new production test API.
3. Run `npm run check`, `npm run validate`, and `npm run build`; typecheck
   added browser tests with the established standalone TypeScript command
   from the S4 report. Report compressed bundle size and new warnings.
   Run any applicable repository formatter once after the final code edits.
4. After a successful build, use computer-use on the running real app with
   authorized historic tiles. Record forward/reverse fade, full-width
   comparison, scrolling to another card while comparing, Resume story,
   camera synchronization during pan/zoom, and reduced-motion toggles.
   Capture desktop and narrow-width states in the PR description, not Git.
   Report actual mouse/touch/device coverage; desktop resizing is not touch
   proof. If assets or input capabilities are missing, report the blocked
   criteria rather than certifying S5.
5. Run `npm run review:milestone -- --stage=S5` and complete the repository's
   fresh frozen-code spec/quality/security review, followed by the factory
   adversarial review. Record observations about dual-canvas smoothness,
   limitations, and deferred issues. Only a passing final review can support
   stage completion; aggregate Linear status remains the foreman's decision.
