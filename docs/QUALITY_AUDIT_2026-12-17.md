# Carp Fishing Tycoon — Independent Quality Audit
Date: 17 December 2026
Branch reviewed: `fix/mobile-editor-feedback-2026-12-17`
Current tested code/test commit: `741ffc88b0c00b7f0f2205b785487e77998f68fa`
Review roles: player/angler, game designer, visual/art director, mobile UX, developer/architect, independent QA/release reviewer.

## Executive assessment

**Not ready for an external/player playtest yet.** The latest Playtest smoke and Playtest validation workflows both pass on commit `741ffc88b0c00b7f0f2205b785487e77998f68fa`:
- Smoke run `50108533139`: success.
- Validation run `50108533187`: success.
- HTML/inline JavaScript parsing and duplicate-ID checks pass.
- Browser coverage passes on desktop, tablet and iPhone-sized Chromium profiles.
- The current suite reports no uncaught page errors or console errors in those profiles.

This is automated Chromium coverage, not physical iPhone Safari or iPad Safari acceptance. No public playtest is authorised or ready.

## Latest incident closure — bank finish Erase

The previous smoke/validation runs failed on bank Erase across all three viewport profiles. The investigation separated two causes:

### Application defect
The bank-grid paint function calculated distance from the current shoreline before checking erase mode. The 48-unit distance threshold is appropriate for constraining *new paint* to the bank margin, but it was incorrectly applied to erase as well. A saved bank-finish cell could be valid and visible while its centre lay outside that threshold, so tapping it in Erase mode did nothing.

**Correction:** commit `e6f71757ef49966e44ff61d7989f6110feed4475` branches into erase before applying the new-paint shoreline-distance restriction. Erase now clears an occupied cell, redraws and saves it.

### Test-harness defect
The Erase control is below the map. Clicking it scrolls the page to the control; the test then used the SVG screen transform without bringing the map back into view. The resulting click coordinates were outside the viewport (the diagnostics showed negative SVG screen Y positions on desktop and iPhone).

**Correction:** commit `741ffc88b0c00b7f0f2205b785487e77998f68fa` scrolls the map into view after entering Erase mode, waits for layout, and then derives fresh coordinates. The test verifies both saved data and visible SVG cell counts decrease. It then verifies Clear removes bank finishes and access paths and that the empty state survives reload.

**Status:** both causes corrected; both current workflows pass on commit `741ffc88b0c00b7f0f2205b785487e77998f68fa`. This is a confirmed automated regression pass, not physical Safari sign-off.

## Player / angler experience

### Construction flow
- The Build shortcut now routes to the Depths tab where all five depth values are selectable. The suite paints each value and checks stored water-only cells and matching shoreline clipping.
- Bank finish paint, access path drawing, reload persistence, erase, clear and clear-after-reload now have end-to-end coverage.
- The player's bank workflow still needs a usability pass: clear active-mode indication, a safe and obvious way to leave Erase mode, and clear feedback about whether bank painting is enabled.
- Lake-bed material editing remains a major coverage gap. Paint, erase, clear, live rendering, reload and per-lake isolation must be verified.
- Shoreline editing should be judged by the quality and flexibility of the resulting lake shape, not only the number of stored vertices. A visual review on a physical touch device remains outstanding.

### Mobile usability
- Automated iPhone-sized Chromium and tablet profiles pass.
- They do not establish Safari behaviour, iOS pointer capture, browser chrome viewport changes, touch cancellation or actual one-handed usability.
- Physical testing must cover touch targets, scrolling between lower controls and map, drawing while the page is scrolled, gesture cancellation, map zoom/pan and recovery from mistakes.
- The earlier negative SVG screen-coordinate diagnostics exposed a test navigation issue and are now accounted for in the bank erase test. Continue checking scroll/viewport changes after every map tool action.

### Gameplay and retention
- The three-water venue is a better foundation than a single-lake game, but the waters need genuinely different purposes, constraints and rewards.
- The automated suite checks stocking/cash deduction, day progression and oxygen display. This does not yet prove a satisfying or balanced management loop.
- A player session must make the relationship between stock, biomass, growth, oxygen, feeding, aeration, seasons, bookings, income and reputation understandable.
- Short daily sessions need meaningful decisions, not repetitive maintenance. Long-term progression should include fishery development, distinct lakes, upgrades and expansion.
- Player testing should measure whether the game gives anglers a reason to return, not simply whether the interface can be operated.

## Visual / art direction

- Maintain the agreed realistic-but-stylised direction: attractive natural environments, believable water and shoreline forms, and detailed habitat without photorealism or cartoonish mobile-tycoon styling.
- Terrain presets generate distinct shoreline geometry and valid swim placement in the current automated suite.
- A proper visual critique is still required for shoreline naturalness, lake proportions, bank transitions, water edge readability, depth/weed placement, habitat density and camera framing.
- Avoid allowing functional editor layers (grid cells, handles, markers and overlays) to dominate the finished-lake view.

## Development and architecture risks

1. **Single-file coupling:** much of the app remains in `index.html`. Avoid a destabilising rewrite during the current stabilisation phase, but isolate editor subsystems behind clear interfaces as follow-up work.
2. **Separate persistence layers:** construction, landscape, lake-bed, bank access, stock, operations, site registry and editor history need documented ownership and consistent active-lake identity.
3. **Cross-layer geometry:** shoreline edits and clears must keep swims, depth, bank finishes, lake-bed materials and habitat aligned.
4. **Undo/redo consistency:** test all edit types, including empty-state restoration and lake switching. Shoreline undo and general snapshot history must not conflict.
5. **Persistence safety:** test reload, malformed storage, migration idempotence and per-lake isolation without losing user-created data.
6. **Simulation validity:** ecology and finance remain prototype rules until calibrated and transparently balanced.
7. **Performance:** no reliable benchmark is yet evidenced for long sessions, large habitat counts, repeated drawing or low-memory mobile browsers.

## Automated coverage currently evidenced

The current Playwright smoke suite exercises:
- desktop, tablet and iPhone-sized Chromium profiles;
- page errors, console errors and broken image checks;
- visible Build-to-Depths navigation and five depth choices;
- depth painting for all five values, shoreline alignment, water-only saved cells and clipping;
- depth undo/redo;
- bank finish painting, access-path drawing and save/reload;
- bank finish erase, stored/rendered removal, clear and clear-after-reload;
- finished-lake view toggle;
- invalid habitat placement checks;
- stocking/cashflow/day progression/oxygen display;
- new-game creation and three starting waters;
- blank-plot landscape clear/undo;
- shoreline drawing, undo, drag, lake switching and persistence;
- four terrain presets and their distinct geometry/swim placement;
- legacy landscape migration and subsequent save/reload.

Latest evidence: smoke run `50108533139` and validation run `50108533187`, both successful on commit `741ffc88b0c00b7f0f2205b785487e77998f68fa`.

## Remaining priority work

1. Add complete lake-bed material tests: visible painting, each material, erase, clear, reload and per-lake separation.
2. Improve bank Erase and painting mode feedback, then add tests for accessible mode state and exit/reset behaviour.
3. Verify shoreline editing updates dependent layers consistently, including swims, depth, bank finishes, lake-bed and habitat.
4. Trace the original historical initial-load `Cannot read properties of null (reading 'style')` error to its exact failing statement and corrective commit; a green current smoke run does not close the historical incident.
5. Trace the original landscaping migration/reload loss to its exact application root cause and corrective commit; current passing migration tests alone do not close the historical incident.
6. Add robustness tests for per-lake persistence and new-game reset isolation across all subsystems.
7. Conduct physical iPhone Safari and iPad Safari acceptance.
8. Run a player-focused review of the build-to-open-lake journey, then assess whether the game is enjoyable, legible and worth returning to.

## Release gate

Do not merge this branch, replace the live build or invite an external player until:
- the historical initial-load and migration incidents have documented root causes and corrective commits;
- all critical editor subsystems (including lake-bed) pass regression coverage;
- per-lake persistence and reset isolation are proven;
- no uncaught page errors occur in supported automated profiles;
- a fresh build-to-open-lake journey works on physical iPhone Safari and iPad Safari;
- the user has reviewed and accepted the candidate.

## Evidence references

- Pull request #2: https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/pull/2
- Bank Erase implementation correction: `e6f71757ef49966e44ff61d7989f6110feed4475`
- Bank Erase viewport test correction: `741ffc88b0c00b7f0f2205b785487e77998f68fa`
- Playtest smoke run: `50108533139` — success.
- Playtest validation run: `50108533187` — success.
