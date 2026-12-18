# Carp Fishing Tycoon — Independent Quality Audit
Date: 17 December 2026
Branch: `fix/mobile-editor-feedback-2026-12-17`
Latest fully tested code/test commit: `8444976cfd6928a3cdb4b6c1a5f751b16b921406`\nNew per-lake lake-bed persistence regression test added in `1a983338f7a080e51e5fa5f0882adbd230ecd0ec`; validation is pending.
Review roles: player/angler, game designer/product owner, visual/art director, mobile UX, developer/architect, independent QA/release reviewer.

## Executive assessment

**Not ready for an external/player playtest yet.** The latest Playtest smoke and Playtest validation workflows both pass on commit `8444976cfd6928a3cdb4b6c1a5f751b16b921406`:
- Smoke run `50145246899`: success.
- Validation run `50145246850`: success.
- HTML and inline JavaScript parsing passes.
- Desktop, tablet and iPhone-sized Chromium profiles pass, including page-error, console-error and broken-image checks.

The browser tests are not physical iPhone Safari or iPad Safari acceptance. No external playtest is authorised or ready.

## Defects closed with root-cause evidence

### 1. Bank finish Erase

- **Application cause:** the 48-unit shoreline-distance restriction was applied before the erase branch. Existing saved cells can be valid while their centres sit outside the new-paint band, making them impossible to erase.
- **Fix:** erase occupied cells before applying the shoreline-distance restriction for new paint. Commit `e6f71757ef49966e44ff61d7989f6110feed4475`.
- **Test-harness cause:** the Erase control is below the map; clicking it scrolled the map out of view. The test then clicked using an SVG transform that resolved above the viewport.
- **Test fix:** scroll the map back into view after entering Erase mode, then recalculate screen coordinates. Commit `741ffc88b0c00b7f0f2205b785487e77998f68fa`.
- **Player feedback:** Erase now exposes `aria-pressed`, a selected visual state and an explicit “Exit erase mode” label. Tests cover activation, exit and Clear reset. Commits `cb9fc7e2` and `2641a856`.
- **Evidence:** current smoke/validation pass; the suite verifies saved and rendered cell removal, then Clear and reload.

### 2. Lake-bed Erase

- **Cause:** the Erase control set `active='erase'` but did not enable the panel's pointer handler. With ordinary painting disabled, the SVG handler returned before the erase operation.
- **Fix:** activating Erase enables the panel and exposes its selected state; tapping it again exits. Clear resets the panel state.
- **Evidence:** regression test paints a material, disables ordinary painting, activates Erase directly, checks saved and rendered cell removal, exits erase mode, clears the layer, reloads and verifies it stays empty. Commits `ea94e653` and `672cb4a4`; current smoke/validation pass.

### 3. Bank finishes follow the active shoreline

- **Risk identified:** the bank tool used the finger's coordinate to decide whether to paint, but persisted a whole grid cell. The cell centre could differ enough from the touch point to land inside the lake or outside the 48-unit bank band.
- **Correction:** validate the grid-cell centre, not only the touch point, before saving a finish.
- **Render behaviour:** bank finish rendering now checks each saved cell against the current active shoreline and only displays cells outside the water and within the bank margin. If an outline edit leaves stored cells outside that margin, they remain saved but are hidden and the status reports their count; the player can clear the layer rather than losing work silently.
- **Live redraw:** a MutationObserver watches the shoreline path's `d` and `data-points` attributes and redraws the bank layer when the editable outline changes.
- **Regression:** the smoke test audits all saved bank cells against the active polygon and 48-unit margin, then verifies the number of rendered cells equals the number of valid saved cells.
- **Evidence:** implementation commits `f49ee03a13f24fd054f840fbceaf4a4aa05d8532` and `ed3e59bab005cebe3cd799744f45a29094e844db`; regression test commit `33177a491bc77fcd271330c55edcf7673017e114`. Smoke run `50142977544` and validation run `50142977610` both pass.
- **Remaining limitation:** the automated check validates the active geometry and render state in Chromium. Physical Safari testing and a dedicated manual vertex-drag review are still required.

### 6. Global Undo/Redo for Shoreline Clear

- **Cause:** the global editor history selector included bank Clear and lake-bed Clear but omitted the Shoreline Clear button. The separate shoreline undo stack could restore the clear, but the main Undo/Redo controls did not record it.
- **Correction:** include `#shoreClear` in the global history action selector so the complete pre-clear state is snapshotted before the confirmation/action.
- **Regression:** after painting bank and lake-bed data on a shaped lake, the test runs Shoreline Clear and checks all saved and rendered dependent layers are empty. It then uses global Undo to restore the shoreline and dependent layers, global Redo to clear them again, and a final Undo to restore the fixture for subsequent tests.
- **Evidence:** implementation commit `d568771c588c7c1b41fab2041671393589c5beb6`; test commit `8444976cfd6928a3cdb4b6c1a5f751b16b921406`. Smoke run `50145246899` and validation run `50145246850` both pass.

### 4. Swim anchor movement, persistence and Shoreline Undo

- **Observed consistency defect:** construction load normalised saved swims back onto the current bank using `normalisePegsToBank()`, but did not persist the adjusted coordinates. The SVG showed the normalised position while localStorage retained the pre-normalised coordinate.
- **Why the earlier Undo assertion failed:** Shoreline Undo restored the actual in-memory peg and outline snapshot correctly. The test had captured its baseline from stale localStorage, so it compared two different representations. This exposed a real persistence consistency defect, not a failure of the Shoreline Undo snapshot itself.
- **Correction:** construction load now compares peg positions before and after bank normalisation and saves the construction state if normalisation changed any coordinates.
- **Regression:** after global Redo, the test compares each saved peg coordinate with the rendered SVG transform. It then drags a real shoreline handle, verifies the swim moves and remains outside the water, and uses Shoreline Undo to verify the original vertices and swim position return.
- **Evidence:** implementation commit `3ef33cc225f67756f3596b394f09a1d1b835fbe6`; parity and live drag/undo test commit `e39a5b0d90a82c988f88515ae3ce7b656299ac27`. Smoke run `50144578606` and validation run `50144578671` both pass.

### 5. Stock capacity guidance after switching lakes

- **Cause:** the stock subsystem reloaded the active lake's stock and rendered its list on `cft:lake-changed`, but did not recalculate the capacity guidance. The text therefore remained at the previous lake's role and recommended biomass.
- **Correction:** call `updateStockPreview()` after new-game, lake-change and history-restore handlers have loaded/rendered the relevant stock.
- **Regression:** the role test switches between day-ticket, specimen and match lakes and asserts each distinct biomass target is displayed.
- **Evidence:** commit `20e0b9d192a7d202e812494e621bd823a28ba5b8`; smoke run `50144578606` and validation run `50144578671` pass on `e39a5b0`.

### 3. Shoreline Clear and Shoreline Undo across dependent layers

- **Clear defect:** the original Shoreline Clear handler reset construction geometry, swims, depth and landscape objects, but did not clear the separate lake-bed material grid or bank-finish/access-path store. These layers could remain in saved data and/or as stale visual objects after the shoreline was removed.
- **Correction:** Shoreline Clear now emits a scoped `cft:shoreline-cleared` event. The lake-bed and bank subsystems clear their in-memory state, redraw and save their empty grids/paths. The shoreline undo snapshot now captures the raw per-lake material and bank saves as well as construction and landscape state.
- **Undo defect found during regression:** the first implementation restored the extra layers by dispatching the generic `cft:history-restored` event. The construction editor also listens to that event and reloads via `resetConstructionState()`, which silently changed the active tool back to Select. Subsequent drag gestures no longer drew a shoreline; depth, swim and habitat checks then failed downstream.
- **Correction:** shoreline undo now dispatches the dedicated `cft:shoreline-undo-restored` event. Only bank and lake-bed subsystems listen for it to reload their saved state; the construction editor retains its active tool. The smoke suite explicitly asserts Shape mode remains active after Shoreline Undo.
- **Regression coverage:** seed/paint lake-bed and bank data through the editor, clear the shoreline, assert the construction, material and bank saved/rendered states are empty, then use Shoreline Undo and assert all layers and shoreline geometry return. A separate assertion checks Shape mode remains active after a shoreline undo.
- **Evidence:** code correction commit `fcabe8cda167166a13bf2c05e818a1e7884241ae`; scoped undo event commit `9cf5140f7385f7051bf3405733524782eae05a8c`; regression test commit `b7ab05586ef0b45ad7db79ff0e3fc56b4f4b96c0`. Smoke run `50142331568` and validation run `50142331563` both pass on desktop, tablet and iPhone-sized Chromium profiles.

### 4. Swim placement test route and global history

- The first swim test clicked the polygon centroid, which is inside the water. The app correctly rejected it because swims belong on the bank just outside the water. This was a test setup error, not a product defect.
- The corrected test calculates an outward normal from the shoreline edge, targets the bank, brings the correct part of the map into the visible viewport and recalculates screen coordinates.
- It verifies the new swim is saved and rendered outside the water, then checks global Undo returns to the pre-placement count and Redo restores it.
- Evidence: smoke run `50115139533` and validation run `50115139476` pass on commit `83f17f8255db1fe9fab5b1944d55e2e69d752693`.

### 3. Landscaping global Undo/Redo and test baseline

- The first landscape Undo test incorrectly expected an empty layer after Undo. The test plot already contained one oak before the test added a second.
- The diagnostic history snapshot proved the sequence: one existing oak before placement, two afterwards, and one remaining after Undo. The app correctly restored the pre-placement state.
- The test now captures the actual baseline and asserts Undo restores it and Redo restores the post-placement count.
- Landscape mutations now call the global history recorder explicitly before changes; duplicate snapshots are deduplicated. This makes placement, move, rotate, duplicate and delete participate in global Undo/Redo.
- Commits: `d5cb074c7e82370f9406861db2a36b25bf8779f9` and `41df81da66e31d99a14ebc8ab292f01e32d49bec`.
- Evidence: smoke run `50114050931` and validation run `50114050939` pass.

### 3. Bank and lake-bed Undo/Redo restoration

- **Failure evidence:** the new bank paint Undo regression showed that saved bank data returned to an empty state while one painted cell remained visible on screen.
- **Root cause:** the bank `load()` function only replaced its in-memory grid when a saved object existed. Undo removed the newly-created storage key, and the reload path left the previous in-memory grid intact.
- **Fix:** reset bank grid and path arrays to empty defaults before parsing the active-lake save; reload the bank subsystem on every `cft:history-restored` event. Commit `2ac141a96e9954eec7a35caa55a3d0cd1315907a`.
- **Additional history wiring:** include bank Clear, lake-bed Clear and bank path completion in the history action selector; both bank and lake-bed subsystems reload their saved state after history restoration.
- **Regression coverage:** bank finish paint undo/redo, bank erase undo/redo, bank Clear undo/redo, lake-bed paint undo/redo and lake-bed Clear undo/redo. Assertions inspect both localStorage and rendered SVG state.
- **Evidence:** smoke run `50111915551` and validation run `50111915540` pass on commit `44101490fb541b1b1e6378ad2efda128c2adab95`.

### 3. Lake-bed shoreline clipping

- **Cause:** the editor shoreline is a curved SVG `path` using its `d` attribute. The lake-bed clip implementation read a `points` attribute and created a polygon with no geometry, so the material layer could be clipped away or misaligned.
- **Fix:** the clip now uses the actual shoreline path in `userSpaceOnUse`; a mutation observer tracks shoreline `d` and `data-points` changes.
- **Regression coverage:** assert the clip path exactly matches the shoreline after painting and after each terrain preset is applied.
- **Commits:** `0ebc41c7` (implementation), `252c9cb8` (regression coverage).
- **Evidence:** smoke run `50109629938` and validation run `50109630114` pass.

### 4. Historical initial-load runtime error

- **Historical evidence:** run `50074778578` logged `TypeError: Cannot read properties of null (reading 'style')` on desktop, tablet and iPhone profiles.
- **Root cause:** the management renderer treated the oxygen bar as mandatory and dereferenced `$('#opsOxygenBar').style`; the oxygen subtitle was also updated without a presence check. These are optional display nodes.
- **Correction:** commit `53a717eae5c2a1abe38281b2b1c0d026156d2d2b` guards both nodes before updating them.
- **Status:** cause and correction identified; current smoke suite's page-error checks pass. This incident is no longer an unexplained historical error.

### 5. Historical landscape migration/reload loss

- **Root cause:** the landscape module cached its storage key before the active-lake registry was stable. Drawing and public get/set calls could continue using the stale key, writing or reading objects under the wrong lake's key.
- **Correction:** commit `53a717eae5c2a1abe38281b2b1c0d026156d2d2b` re-resolves the active lake key before drawing and before public get/set operations, loading the current lake's saved objects when the key changes.
- **Evidence:** the migration test seeds legacy data, creates a new object through the public API, reloads and verifies the new object persists. Current smoke run `50109629938` passes.

### 6. Depth test-harness false positive

- **Cause:** a detached SVG path was used with `isPointInFill`, producing an invalid containment result; the test also initially derived coordinates before selecting the depth and scrolling the map.
- **Fix:** use the active lake's vertices and the app's ray-casting rule for stored-cell checks; separately assert the rendered clip matches the shoreline; select/scroll before calculating coordinates.
- **Evidence:** current smoke and validation pass.

## Player / angler experience

### Construction
- The Build depth shortcut now takes the player to the Depths tab, where all five depth values are available.
- All five depth values are painted through the visible UI and stored inside the active water boundary; clipping and undo/redo are tested.
- Bank finishes and access paths are covered for paint, completion, reload, erase, clear and clear-after-reload. Bank finish paint, erase and Clear are also covered through Undo/Redo, with both stored and rendered state asserted.
- Lake-bed materials now have automated paint, direct erase, clear and reload coverage, with curved-shoreline clipping alignment. Paint and Clear are covered through Undo/Redo, including visible-layer restoration.
- Bank finishes, lake-bed materials and landscaping objects are tested for per-lake isolation: data is absent in the specimen lake and restored when returning to the main lake.
- Landscaping placement is covered through global Undo/Redo. The assertion compares against the real pre-placement baseline, including pre-existing objects.
- Lake-bed material save isolation is now tested: a material painted in the main lake is absent from the specimen lake and restored when returning to the main lake. Remaining gap: verify all terrain/dependent layers after shoreline edits and resets.

### Mobile UX
- Desktop, tablet and iPhone-sized Chromium profiles pass.
- The bank and lake-bed Erase controls now show an explicit active state and exit action.
- Physical Safari remains untested. Real-device acceptance must cover touch targets, page scrolling after lower-panel actions, pointer capture/cancellation, accidental browser gestures, zoom/pan and recovery from mistakes.
- The app must not be declared playtest-ready from responsive Chromium profiles alone.

### Starter-lake role differentiation

The three starter waters now have mechanically distinct first-pass booking economics rather than only different names:
- **Day-ticket water:** public bookings, £18 per angler, moderate demand.
- **Specimen lake:** specialist bookings, £30 per angler, lower demand but premium pricing.
- **Match lake:** match angler entries, £15 per angler, high demand/occupancy.
- Reputation modifies the demand forecast; the same forecast function drives the player UI and the day-advance income calculation.
- Four-swim test forecast at default reputation: day-ticket 3 bookings / £54, specimen 2 / £60, match 4 / £60.
- Starter descriptions now match the actual economic role. The values are initial prototype tuning, not yet balanced.

### Gameplay and retention
- Three starting waters (day-ticket, specimen and match) provide a stronger structure than a single-lake prototype.
- Current tests cover stocking/cash deduction, day progression, oxygen display and the three-water start. They do not prove a balanced, compelling management loop.
- Each water needs a distinct strategic purpose, fishery identity and progression role.
- The game needs meaningful short-session decisions and long-term goals, not repetitive maintenance.
- Player review should measure whether anglers understand the decisions, enjoy shaping a water and have a reason to return.

## Visual / art direction

Maintain the agreed realistic-but-stylised direction: attractive natural environments, believable water and shoreline shapes, detailed habitat and landscaping, avoiding photorealism and cartoonish mobile-tycoon styling.

Automated tests prove that four presets create distinct shoreline geometry and valid swim placement. They do not prove the generated shapes look natural. A visual review is still needed for shoreline flow, proportions, peninsulas/bays, island placement, bank transitions, water-edge readability, depth zones, habitat density and camera framing. Functional overlays and editor handles must not dominate the finished-lake view.

## Development / architecture risks

1. **Single-file coupling:** much of the app remains in `index.html`. Avoid a destabilising rewrite during stabilisation; progressively isolate editor subsystems behind explicit interfaces.
2. **Separate persistence layers:** construction, landscape, lake-bed, bank access, stock, operations, site registry and editor history need documented ownership and consistent active-lake identity.
3. **Cross-layer geometry:** shoreline changes must keep swims, depth, bank finishes, lake-bed materials and habitat aligned.
4. **Undo/redo consistency:** test all supported edit types, empty-state restoration and lake switching; ensure shoreline history and global snapshots do not conflict.
5. **Persistence safety:** test reload, malformed storage, migration idempotence and per-lake isolation without losing user-created content.
6. **Simulation validity:** ecology and finance remain prototype rules until calibrated and transparently balanced.
7. **Performance:** no reliable benchmark is yet evidenced for large habitat counts, repeated drawing, long sessions or low-memory mobile browsers.

## Remaining priority work

1. Tune and deepen the three lake roles: add match-day scheduling, role-specific stocking targets and capacity trade-offs; validate actual daily revenue with real swim counts. Current prices/demand are first-pass prototype values.
2. Verify shoreline edits and clears keep swims, depth, bank finishes, lake-bed materials and habitat aligned.
3. Add undo/redo coverage for bank and lake-bed edit operations, including empty-state restoration and lake switching.
4. Review the complete construction journey from the player's perspective and assess naturalness of generated lakes, clarity of tools and recovery from mistakes.
5. Test physical iPhone Safari and iPad Safari.
6. Assess whether each starting lake offers distinct gameplay and meaningful progression, not just different labels.

## Release gate

Do not merge this branch, replace the live build or invite an external player until:
- all critical editor subsystems, including lake-bed, have complete regression coverage;
- per-lake persistence and reset isolation are proven;
- no uncaught page errors occur in automated profiles;
- the fresh build-to-open-lake journey works on physical iPhone Safari and iPad Safari;
- the player experience and visual result have been reviewed;
- the user has reviewed and accepted the candidate.

## Evidence references

- Pull request #2: https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/pull/2
- Historical startup/landscape corrective commit: `53a717eae5c2a1abe38281b2b1c0d026156d2d2b`
- Bank Erase application correction: `e6f71757ef49966e44ff61d7989f6110feed4475`
- Bank Erase test viewport correction: `741ffc88b0c00b7f0f2205b785487e77998f68fa`
- Bank Erase player feedback: `cb9fc7e2`, `2641a856`
- Lake-bed Erase correction and test: `ea94e653`, `672cb4a4`
- Lake-bed curved clipping correction and test: `0ebc41c7`, `252c9cb8`
- Playtest smoke run: `50145246899` — success.
- Playtest validation run: `50145246850` — success.


## Closeout update — 17 December 2026, 22:04 UTC

### Current branch and CI evidence
- PR #2 remains open, draft, unmerged and un-deployed: https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/pull/2
- Branch head reviewed: `c8d844c417da13e6550c54e03fbecd9345393f72` (commit message: `docs: record shoreline geometry regression gate`). The audit's earlier “latest tested” reference to `8444976` is stale; this run found newer CI attached to the current head.
- Playtest validation run `50167365134` (run 257): success. Job `validate`; HTML/inline-JS validation, Chromium install and desktop/tablet/iPhone smoke step all completed successfully.
- Playtest smoke run `50167365095` (run 202): success. Job `browser-smoke`; desktop/tablet/iPhone smoke completed successfully.
- Both logs end with the smoke suite PASS line. Both report a Node `punycode` deprecation warning and GitHub Actions warning that Node 20 is deprecated and actions are being forced onto Node 24. These are maintenance warnings, not test failures.
- Current branch head is ahead of `8444976` by 22 commits, with no behind commits. The latest head commit records geometry/touch coverage evidence from tested commit `04f456d` and the passing runs `50166956139` and `50166955857`.

### Newly confirmed coverage
- Touchscreen tap coverage now checks the intended in-water depth cell rather than incorrectly requiring the brush to change exactly one cell.
- Shoreline control points are checked for finite values, map-canvas containment, self-intersection and degenerate area; rendered curve bounds are checked while the Build pane is visible.
- Depth clip/path identity and stored depth-cell centres are checked against the water polygon.
- Desktop, tablet and iPhone-sized Chromium smoke and validation runs pass on the current head.

### Role-based closeout
- **Player/angler:** key prior editor defects have regression coverage for depth, bank finishes, access paths, lake-bed materials, erasing, clear, undo/redo, per-lake isolation, swim anchors and landscape persistence. A smooth, attractive natural lake is not proven by these assertions; the generated result still needs visual judgement.
- **Product owner/game designer:** the three starting water roles have differentiated first-pass booking economics (day-ticket, specimen and match). Match-day scheduling, role-specific stock targets/capacity trade-offs and longitudinal progression remain unproven/unimplemented priorities; current prices and demand are prototype tuning only.
- **Visual/art director:** the agreed realistic-but-stylised direction is documented. Four terrain presets are distinct geometrically, but there is no screenshot-based art sign-off for shoreline flow, coves, peninsulas, island placement, bank transitions, vegetation density or finished-lake composition.
- **Mobile UX/accessibility:** erase controls expose selected state and an exit action. Responsive Chromium profiles and Playwright touch APIs pass; physical iPhone Safari/iPad Safari, VoiceOver, real gesture conflicts, zoom/pan and device-specific touch ergonomics remain unverified.
- **Developer/architect:** the main architecture risk remains the large coupled `index.html` and separate per-lake persistence/history layers. CI shows no current syntax/smoke failure. The current logs include viewport diagnostics with negative SVG top coordinates on desktop and iPhone after scroll; tests recalculate coordinates and pass, but this does not establish a real Safari defect. Retain as a diagnostic to review during device testing rather than misclassifying it as a confirmed failure.
- **Independent QA/release:** current automated gates pass; no physical-device acceptance, complete art/product review or user sign-off exists. Keep PR draft and live build untouched.

### Outstanding work and exact blockers
1. **Physical Safari acceptance (blocked):** no physical iPhone/iPad Safari execution is available in this run. Smallest next action: user opens the isolated candidate on both devices and follows the acceptance checklist; record device/iOS/Safari version and evidence.
2. **Visual/player review (blocked by no rendered candidate capture in this run):** automated geometry is not an art review. Smallest next action: capture desktop/tablet/iPhone screenshots of each preset and a player-made shoreline, then review finished-lake view at native aspect ratios.
3. **Further geometry edge cases (not yet proven):** smooth-curve containment versus intended polygon, narrow coves, sharp peninsulas, near-touching edges and post-drag alignment/persistence of all dependent layers need explicit regression assertions. Do not call these fixed based on current general geometry checks.
4. **Progression/economy (unfinished design work):** match scheduling, role-specific stocking/capacity decisions and daily revenue balance remain prototype gaps; need a defined gameplay spec and tests before implementation can be judged.
5. **CI maintenance warning (non-blocking):** update action/runtime dependencies when compatible and tested; no action taken here because no source change is warranted solely by a deprecation warning.

### Work performed in this closeout
- Re-fetched PR #2 metadata, changed-file list, branch head, current commit, compare range, both current workflow runs, job steps and full job log tails.
- Confirmed no PR review threads or submitted reviews.
- Reconciled the audit's stale test-head/run references against current head/run evidence.
- No source-code edit was made: the current run supplied passing automation but no reproducible new product defect; adding unexecuted code without a local runner would increase regression risk. No tests were weakened or removed. No merge, deploy, publish or spending occurred.


### Final integration-state correction — 17 December 2026
After the closeout documentation commits, PR #2 metadata reports `mergeable: false`. A fresh compare against current `main` reports the branch is diverged: 201 commits ahead and 3 commits behind (merge base `6fa21b8669f1d91485aff02e3e4f503ef31bfbdd`; current main head `bd7c70232e1b8b479a113b0ab4fce99892f269a8`). The three main-only commits have not yet been inspected individually or integrated. Do not merge or rebase blindly. The current passing CI applies to code/test head `c8d844c`; subsequent commits changed documentation only, and no fresh workflow was run on final docs head `e80a3aa`. Treat integration as blocked pending inspection of those three commits and a safe conflict-aware update, followed by CI.


### Mergeability recheck — final state
A subsequent fresh PR response reports `mergeable: true` (PR remains open and draft). The compare against current `main` still reports 3 commits behind; those main-only commits have not been individually reviewed in this closeout. Earlier `mergeable: false` was transient and is superseded. No merge/rebase was attempted.


### Daytime accepted ecology task reconciliation
The accepted 21:31 UTC task slice from the daytime run was persistent individual carp condition: poor oxygen/water quality reduces condition; stable conditions allow recovery; show percentage and Good/Fair/Poor/Critical status in the stock list; verify deterioration, recovery and persistence; defer mortality/disease. Current branch source confirms per-fish `condition` is persisted and bounded 0–100, stock rows show percentage and status bands, and the smoke suite explicitly forces poor-water deterioration, restores healthy conditions, checks recovery, checks display and water-quality/organic-load indicators. The latest passing smoke and validation jobs on code/test head `c8d844c` include this suite, so this daytime task is **complete and automated validation passed**. This does not validate ecological calibration; mortality and disease remain deferred as agreed.


---

## Daily build execution — 18 December 2026

### Prioritised tasks and execution
1. **Smooth shoreline fallback containment — completed in source.** Root cause: when SVGPathElement.isPointInFill was unavailable or threw, insideLake ray-cast the original editable vertices while the visible water and shoreline-distance logic used the smoothed canonical SVG path. This could classify a point differently on either side of a curved bank. The fallback now samples the canonical path and uses the same sampled-path cache as shoreline-distance calculations. Commits: 98e281c8bd9875429350aee23b9375fdb73b274f and 8938209a8faa4d862caaf5d52ff11e5f7fde8713. The regression finds an actual point where curve and polygon disagree, forces the SVG method to throw, and compares the fallback result to the native path result. CI pending at closeout.
2. **Visual evidence pipeline — completed in source/workflows.** The smoke suite now captures initial layout, each of four terrain presets and finished-lake view for desktop, tablet and iPhone-sized Chromium. Both workflows upload seven-day artifacts. Commits: e041b47dff48b7a76d9ca130c38822ef41f8d461, 3c3aa7080706b0c95a7fa37bf2a87fe9d6fa2eae, 31987b26748dda58ce4fd0cafb44c560abbb96a0. First artifact run pending.
3. **Weekly match schedule boundaries — completed in regression coverage.** Existing day-seven event implementation remains unchanged. Added assertions for days 6, 8, 13 and 14; the pre-existing day-seven test checks event price, entries, schedule label and forecast income. Commit: e041b47dff48b7a76d9ca130c38822ef41f8d461. CI pending.
4. **Integration review — completed.** Inspected all three main-only commits: 95910c552981d78675410ede34ccafa5b80c1824, a5626f332d9a2c090f31c607db3aebb2a17b7d35, bd7c70232e1b8b479a113b0ab4fce99892f269a8. They touch only preview/index.html and preview assets, not root index.html or the current source/test paths. No merge/rebase was attempted.
5. **Complex-shape cross-layer regression matrix — partial.** Smooth-path fallback coverage is now explicit, but seeded narrow-cove, acute-peninsula and near-touching-edge fixtures plus all dependent-layer assertions after vertex drag/undo/redo/clear/reload/lake switch are not yet added. This remains open; do not infer it from the generic geometry tests.
6. **Visual/art review — blocked pending screenshot artifacts.** The pipeline now creates the evidence, but no completed artifact run/captured screenshot set was available at the point of this audit. Human judgement of naturalness/readability remains outstanding.
7. **Physical Safari — blocked by device access.** This run cannot operate a physical iPhone or iPad. Smallest next action: open the isolated candidate on both devices and run the documented acceptance journey while recording device and OS/Safari versions.
8. **Progression/economy — partial.** Weekly match events, role-specific booking forecasts and stocking capacity guidance exist. Actual match-day reward/resolution, multi-day goals, upgrade trade-offs and longitudinal balance remain unproven. Keep mortality/disease deferred.

### Role review
- **Player/angler:** the new fallback fix protects the shoreline as the visual truth for water placement; screenshot evidence will help catch unattractive outputs. Real play enjoyment still needs human review.
- **Designer/product owner:** match event rhythm is now checked at cycle boundaries. Multi-lake strategic progression remains the largest retention gap.
- **Visual/art director:** Direction C is unchanged. Four preset captures will make naturalness, proportions, island placement, water readability and bank transitions reviewable; no art approval is claimed yet.
- **Mobile UX/accessibility:** screenshots cover responsive Chromium profiles, not Safari gesture handling, VoiceOver or native touch ergonomics. Real-device checks remain open.
- **Developer/architect:** fallback containment and distance sampling now share a canonical curve sample cache. The large single-file app and separate per-lake stores remain architectural risks; no broad refactor was attempted during stabilisation.
- **Independent QA/release:** regression and screenshot collection are in place, but current changes require fresh CI. PR #2 remains draft, not merged or deployed.

### Validation state at this checkpoint
- Previous passing evidence: smoke run 50167365095 and validation run 50167365134 on code/test head c8d844c417da13e6550c54e03fbecd9345393f72.
- The branch has since changed application source, tests and both workflows. Those earlier passes do not validate today's changes.
- Fresh workflow runs must complete successfully on the latest head before the code tasks can be marked validated.
- No tests were weakened/deleted. No merge, deploy, publish or spending occurred.


### Additional findings and corrections — 18 December 2026
- **Finished-lake outline mismatch:** the first CI screenshot artifact showed the dashed editable shoreline overlay crossing onto photographed bank/island areas because the fixed aerial image and editable control geometry are not georeferenced to each other. The finished photo view now hides the editable outline, while the new-game land view retains its actual player-drawn boundary. Regression assertion added. Commits 6a3e2e3227a02e0b477d524d1a78f0db84c31679 and 2b650f905f6ad6c71a404df904e842663f141e97.
- **Smoke harness screen-coordinate issue:** failed CI logs show valid habitat targets with negative screen Y and no placed object; the test was calculating screen coordinates before the tool-selection click and using smooth page scrolling. The test now selects the tool first, centres the map with instant scroll and waits for an in-viewport SVG before coordinate calculation. Cross-layer material fixtures use deterministic instant centring too. Commit adb4e81f42316acfd61424b3f9823aae2d6fb90c. Await current CI before declaring this resolved.
- **Visual review:** 18 screenshots from validation artifact 17197482744 were reviewed. Four presets are geometrically distinct but still appear as flat simplified water silhouettes in the editor preview; more realistic terrain, habitat, water/depth detail and camera/art polish remain a player-facing priority. The finished aerial scene is visually strong but must not be mistaken for the actual custom geometry.
