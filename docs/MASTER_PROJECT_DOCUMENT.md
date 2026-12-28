# Carp Fishing Tycoon — Master Project Document

**Document status:** Reconstituted master reference  
**Last updated:** 28 December 2026  
**Repository:** `vsg9t6kf4t-svg/carp-fishing-tycoon`  
**Working branch:** `work/management-only-ui-cleanup-2026-12-23`  
**Purpose:** Single source of truth for the game's vision, decisions, implementation history, current validation state and next priorities.

> This document consolidates decisions and project state. The scope decision dated 28 December 2026 at the top supersedes all conflicting construction-era material below. Historical implementation notes are retained for traceability, not as active requirements.

# DECISION UPDATE — 28 December 2026 (supersedes earlier construction direction)

**Product scope is now management-only.** Earlier sections of this document that describe player-created plots, digging/excavation, drawing or editing shorelines, building terrain, placing islands, or constructing a fishery are historical design notes and are superseded by this decision.

## Locked product direction

Carp Fishing Tycoon is a fishery ownership and management tycoon built around **completed, pre-designed fisheries inspired by real-life carp waters**. The player takes over an established venue and manages it. The player does not start with an empty field and does not design, dig, excavate, reshape or construct a lake.

The first release-quality milestone is one complete, convincing fishery with a coherent management loop. The longer-term content portfolio is three genuinely distinct pre-designed venues:
- **Day-ticket fishery:** public access, bookings, capacity, customer satisfaction and dependable operating income.
- **Specimen fishery:** premium access, carefully managed pressure, stock quality, fish welfare and reputation.
- **Match fishery:** competition schedule, entries, results, prizes and persistent records.

These venues must have their own layouts, swim positions, habitat, underwater profiles, stocking profiles and operating identities. Their visual and spatial design should be researched from real-life waters and translated into original game environments. Do not copy third-party photographs or assets into the game without confirmed rights.

## Explicit exclusions

- No player-created lake or empty-field start.
- No digging, excavation, land shaping or excavation-volume systems.
- No freehand shoreline drawing, shoreline vertex editing, island placement or player-built lake layouts.
- No construction-editor bug fixing, feature development or CI acceptance gates for those removed systems.
- Do not spend time polishing or validating removed construction tools.

Existing spatial data and systems may be retained **only when they support a completed pre-designed fishery** (for example: fixed bathymetry, substrate, habitat, vegetation, swims and access). These are authored content and management context, not player construction tools.

## Priority order

1. Deliver one high-quality, pre-designed fishery based on real-world reference, with a complete and persistent management loop.
2. Verify stocking, individual fish records, biomass, growth, condition, oxygen, water quality, feeding, testing, aeration, bookings, daily progression, cashflow and reputation.
3. Make the day-ticket, specimen and match identities meaningfully different; expand the portfolio only when the first fishery and content pipeline meet the quality bar.
4. Validate on desktop, tablet and iPhone/iPad-sized layouts, then perform physical-device checks where available.
5. Preserve the existing release safeguards: no spending, merge, deployment or publication without explicit owner approval.

## Accountability and recovery decision

On 28 December 2026 the owner reconfirmed that lake digging and player-designed construction had already been removed from the agreed product. Work on shoreline/island placement and related regression failures was therefore misdirected. Stop that work immediately. The island re-placement failure on commit `2edf909f3bac2e4546b3f42470cb04665963adc8` is retired as a release blocker; it must not consume further development time.

The working branch and its automated tests must now be realigned to the management-only scope. Retire construction-only test cases because their behaviours are no longer product requirements; replace them with meaningful tests of the completed-fishery management experience. Do not weaken tests for systems that remain in scope.

---


---

## 1. Product vision

Carp Fishing Tycoon is a mobile-first fishery construction and management game. The player starts with land, designs and builds a fishery, operates it successfully, expands into additional waters and ultimately grows a wider fishing business.

The experience must combine:
- Creative lake and fishery design.
- Believable carp-fishery management and ecology.
- Commercial decisions, progression and expansion.
- An attractive, immersive natural environment.
- Short, satisfying management sessions that can be completed in roughly 10–15 minutes a day, with deeper systems available when players want them.

A single lake is the starting point, not the long-term content ceiling. Multi-lake ownership and expansion are essential to long-term retention.

## 2. Agreed design principles

1. **Environment first:** the lake, water, banks, trees, vegetation and swims should be the visual focus. Management UI supports the environment rather than overwhelming it.
2. **Player creativity:** shoreline shape and lake layout must be meaningfully editable, not restricted to a few fixed templates.
3. **Readable depth:** simple actions should be approachable; advanced management should be available through clear panels and layers.
4. **Mobile-first interaction:** touch controls, large targets, stable pointer handling and responsive layouts are mandatory.
5. **No regressions:** preserve existing working systems and saves. New work must be tested against construction, management, save/load and mobile input.
6. **Honest simulation:** prototype systems must not be described as scientifically calibrated or complete when they are not.
7. **Short-session friendly:** daily play should be rewarding without requiring constant attention.
8. **Protect the live build:** experimental rebuilds and previews remain isolated until acceptance criteria pass.

## 3. Art direction

**Agreed direction: C — realistic but stylised.**

- Natural British countryside palette.
- Attractive, detailed water and believable shorelines.
- Recognisable fish, vegetation, reeds, trees, swims and fishery buildings.
- Modern, restrained interface.
- Avoid toy-like or cartoonish mobile-tycoon aesthetics.
- Avoid photorealism that harms readability or performance.
- Bird's-eye view is the primary construction/management camera.
- A closer in-swim view from the bivvy is a desired presentation feature for pegs/swims.

The visual review file in the project Library records Direction C as selected. Concept artwork is a target reference, not proof that the current prototype has production-quality art.

### 3.1 Confirmed visual benchmark — 23 December 2026

The user has explicitly approved the first two generated lake-construction concepts and the subsequent realistic aerial fishery/editor concept as the intended visual target. This is a firmer production benchmark than the earlier broad Direction C description.

The target is a **realistic, richly detailed aerial lake environment presented inside a restrained construction-game interface**. The lake and its surroundings must dominate the screen; the UI should be functional, dark green and visually quiet. Do not make the environment feel like a conventional cartoon tycoon game or a flat map editor.

Required visual qualities:
- A natural, irregular lake with believable banks, clear water, depth variation and layered underwater contours.
- A genuine island/landmass integrated into the water geometry, with trees and marginal vegetation; it must create shallow margins and affect the water/depth boundary.
- Underwater features visibly legible in the aerial view: gravel bars, silt/clay areas, weed beds and deeper channels/pockets. These must correspond to editable, saved spatial data rather than decorative texture alone.
- Detailed British countryside surroundings, mature trees, shrubs, reeds, paths and believable fishery facilities.
- Individually readable wooden swims/pegs, positioned naturally around the banks.
- An aerial/isometric presentation with convincing water colour, reflections, shoreline transitions and natural vegetation density.
- A compact, understated dark-green interface with clear construction layers and a simple status/save area. Avoid crowding the lake with excessive panels, labels or permanent HUD.
- Realistic-but-stylised artwork that remains readable and performant on iPhone and iPad.

The approved reference is a **quality and composition target**, not a literal instruction to copy every generated label, statistic, dimension, facility or layout. Generated concept details are not verified game data. Any visible feature must ultimately be backed by a working, persistent game system.

Acceptance rule: a feature is not visually complete because a decorative approximation appears in a screenshot. Island geometry, substrate, habitat, swims, paths and facilities must be real editable lake elements and remain correct after save, reload, lake switching and undo/redo where applicable.

## 4. Core game loop

1. Choose a starting plot.
2. Design and excavate a lake.
3. Shape depths and underwater features.
4. Finish the banks and access routes.
5. Place swims/pegs and choose their finishes.
6. Landscape the fishery with trees, shrubs, reeds, lilies and other features.
7. Stock the water and establish fishery rules.
8. Open to anglers through day tickets, memberships or other access models.
9. Monitor fish health, biomass, oxygen, water quality, bookings, income and costs.
10. Improve the fishery and expand into further lakes and locations.

## 5. Construction and editor requirements

Construction quality is a major differentiator and must be treated as a first-class system.

### 5.1 Shoreline and lake geometry
- Support freeform shoreline drawing, including tap-to-place and drag-to-sketch.
- Provide editable shoreline control points/vertices.
- Render smooth, natural geometry without losing editability.
- Support varied lake shapes, coves, bays, peninsulas and islands.
- The same authoritative shoreline geometry must drive construction display, depth editor clipping/alignment, bank finishes, lake-bed materials and habitat placement.
- Changing the shoreline must update dependent views and geometry immediately and consistently.

### 5.2 Depth and lake bed
- Depth painting must be available while the depth tool is selected.
- Depth editor must align exactly with the current lake shoreline and map transform.
- Painting must be clipped to the water area.
- Support meaningful depth variation and underwater features such as shallow shelves, deeper areas, silt, gravel bars, weed and islands.
- Preserve depth data per lake through save, reload and lake switching.

### 5.3 Banks, finishes and access
- Bank finishing must use current editable shoreline vertices, not stale or cached shoreline points.
- Bank finishing and access-path drawing must work with touch input and pointer capture.
- Finishes should update visibly and persist.
- Undo/redo and clear/reset must remove or restore all related geometry and dependent objects correctly.

### 5.4 Swims and landscaping
- Swims/pegs must remain on valid bank positions and respond to shoreline changes.
- Flooring/peg finishes must update live and persist.
- Habitat placement rules:
  - Lilies belong in water.
  - Reeds belong in the bank margin.
  - Dry-land scenery belongs on dry land.
- Enforce the same placement rules while moving existing objects.
- Landscape objects must survive save/reload and be correctly isolated between lakes and new games.

### 5.5 Editor usability
- Undo and redo must restore state in place, including empty-state restoration.
- Clear and reset must remove every relevant item, not leave stale visual objects.
- Provide a clear way to exit editing and inspect the finished lake.
- Controls must not stack, remain ambiguously selected or become inaccessible on phone screens.
- The user must be able to understand the purpose of modes such as walk/inspect without guesswork.

## 6. Fishery management and ecology

The management model should grow into a coherent simulation, not a collection of unrelated button effects.

### 6.1 Fish and stock
- Carp are the central species.
- Initial supporting species include bream, tench and roach.
- Wider ecosystem species discussed: perch, pike and rudd.
- Stocking and species composition affect biomass, food competition, growth and fishery character.
- Carp size brackets requested for the stock interface:
  - UK waters: 20+, 30+, 40+, 50+ and 60+ lb.
  - European/international expansion: up to 100 lb and 100+ lb categories where appropriate.

### 6.2 Water and environment
- Track oxygen, water quality, temperature and seasonal effects.
- Summer should increase oxygen-crash risk under adverse conditions.
- Winter should slow fishing and may freeze lakes.
- Oxygen should respond to environmental factors such as weather/wind exposure, tree cover, weed, biomass and aeration.
- More trees can reduce wind across the water; this should be balanced against their other environmental benefits.
- Fish numbers, fish size, stocking density and angler pressure should influence the ecological state.
- The model must be labelled as a prototype until validated and calibrated.

### 6.3 Fishery operations
The management prototype has included:
- Feeding carp.
- Testing water.
- Running aeration.
- Introducing new stock.
- Advancing days and seasons.
- Customer bookings and day-ticket income.
- Tracking cash, fish numbers, biomass, average weight and oxygen.

These functions were implemented in an earlier Willow Meadow management prototype. Their current integration into the rebuilt multi-lake experience must be verified rather than assumed.

## 7. Commercial systems and progression

Planned/desired systems:
- Day tickets.
- Syndicate membership.
- Public waters and potentially river sections.
- Rules, capacity and booking management.
- Facilities, upgrades, maintenance and operating costs.
- Fishery reputation and demand.
- Multiple lakes with distinct roles and independent operations.
- Shared business-level finance where appropriate, while keeping each lake's construction and stock data independent.
- Expansion route beyond the UK, including France, Thailand and fishing-holiday destinations.
- Free-to-play model with advertising; no paid services or infrastructure should be introduced without explicit approval.

Three distinct starting waters are part of the rebuild direction:
- Day-ticket water.
- Specimen water.
- Match water.

The three waters should have distinct purposes and independent construction/stock saves, with a shared site finance wallet. This is an implemented rebuild feature described in PR #1; verify against the current branch before treating every edge case as complete.

## 8. Wildlife and naming

- Otter fencing is a desired fish-predation management feature.
- Wildlife and healthy habitat should contribute to a nature/reputation bonus.
- Players may name their lakes.
- Naming should reject profanity and real fishery names, as previously agreed.

## 9. Platform, access and technical constraints

- Primary user testing devices: iPhone and iPad.
- The user does not have a conventional PC available for routine development/testing.
- iPhone Safari and iPad Safari are the key real-device targets.
- Touch interactions must work reliably without a mouse.
- Avoid controls that only work in an embedded preview if they fail in Safari.
- Keep hosting and development costs at zero unless the user explicitly authorises spending.
- Do not add paid APIs, paid hosting or subscriptions without permission.
- Provide a direct, reliable public preview URL for testing when a build is genuinely ready.
- Keep the live version untouched while experimental branches are being validated.

## 10. Development history and known prototypes

### Earlier management prototype
A playable management loop was created for Willow Meadow Fishery. It included feeding, water tests, aeration, stocking, day/season progression, bookings, ticket income and basic fishery metrics. It was explicitly a prototype, not a scientifically calibrated simulation.

### Construction/editor rebuild
The rebuild introduced:
- Three starting waters with distinct roles.
- Independent construction and stock saves per water.
- Shared site finance.
- Shoreline drawing by tap or drag.
- Editable shoreline points and smooth rendering.
- Depth editor aligned to the lake boundary.
- Undo/redo restoration without page reload.
- Touch-first map input and responsive viewport handling.
- Automated browser coverage for desktop, tablet and iPhone layouts.

PR #1 records a successful GitHub Actions validation run #25 on commit `3f25d78`. Its documented coverage included navigation, depth painting, undo/redo, finished-lake view, swim placement, stocking, cashflow, day progression, three starting plots, new-lake creation, shoreline drawing and independent lake construction/depth saves. Physical Safari verification remained outstanding.

### Mobile feedback fixes
PR #2 targets:
- Shared shoreline geometry across construction, lake-bed materials, bank finishes and depth editing.
- Correct depth-editor background and shoreline alignment, with painting clipped to water.
- Bank finishing and access paths using editable shoreline vertices and touch-safe pointer capture.
- Valid habitat placement for lilies, reeds and dry-land scenery, including when moving objects.
- Regression tests for depth alignment, bank finishing and invalid habitat placement.
- New-game reset isolation and landscape/undo history fixes.

## 11. Current repository and validation status — 17 December 2026

Repository: `vsg9t6kf4t-svg/carp-fishing-tycoon`

### PR #1
- Title: **Rebuild core editor: touch-first interaction and undo acceptance tests**
- Branch: `rebuild/core-editor`
- State: open, draft.
- Base: `main`.
- Do not merge until the real-device and full acceptance checks are complete.

### PR #2
- Title: **Fix mobile lake construction and habitat placement**
- Branch: `fix/mobile-editor-feedback-2026-12-17`
- Latest tested code/test head: `2e36a28e589ab52fcea9e3f497b9fd438744e74d`.
- State: open, draft; not merged or deployed.
- Base: `main`.

### Latest validation status — 17 December 2026

Both current GitHub Actions workflows pass on commit `2e36a28e589ab52fcea9e3f497b9fd438744e74d`:
- Playtest smoke run `50118098264`: **success**.
- Playtest validation run `50118098338`: **success**.
- HTML and inline JavaScript validation passes.
- Desktop, tablet and iPhone-sized Chromium suites pass with page-error, console-error and broken-image checks.
- Physical iPhone Safari and iPad Safari have not yet been tested. These automated profiles are not a substitute.

### Defects investigated and corrected

1. **Bank Erase:** the 48-unit shoreline-distance restriction was incorrectly applied to erase as well as new painting. Existing saved cells could be outside the painting band and therefore could not be erased. The erase branch now removes an occupied cell before applying the new-paint distance restriction (`e6f7175`).
2. **Bank Erase test coordinates:** tapping the Erase control scrolled the map out of view; the test then clicked above the viewport. It now scrolls the map back into view and calculates fresh SVG coordinates (`741ffc8`).
3. **Bank Erase player feedback:** the control now exposes `aria-pressed`, a selected visual state and an explicit “Exit erase mode” label. Tests verify activation, exit and reset (`cb9fc7e`, `2641a85`).
4. **Lake-bed Erase:** the original control selected erase mode but did not enable the panel's pointer handler. Tapping an existing material while painting was disabled therefore did nothing. Erase now activates the panel, exposes its state, and can be toggled off; tests cover painting, disabling ordinary painting, direct erase, clear and reload (`ea94e65`, `672cb4a`).
5. **Lake-bed clipping:** the shoreline is an SVG path using its `d` attribute, but the lake-bed clip code read a `points` attribute and therefore built an empty clipping polygon. The clip now uses the actual curved shoreline path in user-space coordinates, and its observer tracks shoreline path changes. Tests assert exact path alignment after painting and terrain-preset changes (`0ebc41c`, `252c9cb`).
6. **Historical startup error:** the original log showed a null `.style` dereference in the management renderer. The matching unguarded expression was `$('#opsOxygenBar').style`; the oxygen bar and subtitle are optional display nodes. Commit `53a717e` added null guards for both. The historical failure was reproduced in run `50074778578`; current smoke tests pass.
7. **Historical landscape migration/reload loss:** the landscape module cached a storage key before the active-lake registry was stable; drawing and public get/set calls could use that stale key. Commit `53a717e` rechecks the active lake key before drawing and before public reads/writes, loading the correct lake's saved objects when the key changes. The migration/save/reload regression scenario now passes.

### Immediate priorities

1. Tune and deepen the three lake roles: add match-day scheduling, role-specific stocking targets and capacity trade-offs; validate actual daily revenue with real swim counts. Current booking prices/demand are first-pass prototype values.
2. Verify shoreline edits and resets keep all dependent layers aligned: swims, depth, bank finishes, lake-bed materials and habitat.
3. Extend undo/redo coverage to bank and lake-bed edits, including empty-state restoration and lake switching.
4. Review bank and lake-bed mode feedback on a physical touch device; test scroll position, pointer cancellation and accidental gestures.
5. Conduct a player-focused build-to-open-lake review: is the lake editor understandable, does the resulting water look attractive, and are there satisfying decisions and progression?
6. Continue investigating any remaining cross-layer and persistence edge cases. Preserve historical root-cause evidence in the incident register.
7. Complete physical iPhone Safari and iPad Safari acceptance before any external playtest.

Keep PR #2 open and draft. Do not merge, publish or deploy without the user's acceptance.
 
## 13. Acceptance criteria for a playtest candidate

A candidate is not ready until all are true:
- No uncaught JavaScript errors on desktop, tablet or iPhone test profiles.
- No horizontal overflow or clipped essential controls on mobile.
- Shoreline can be drawn, edited and saved.
- Depth can be painted while the depth tool is active, and paint remains inside the lake.
- Bank finishes and access paths work on the current shoreline using touch.
- Swims/pegs remain correctly positioned relative to the bank.
- Flooring and finishes update immediately.
- Scenery placement respects water/bank/land rules.
- Clear removes all relevant objects.
- Undo/redo restores the correct prior state, including an empty state.
- Landscape, depth and construction data persist after reload.
- Switching lakes does not leak stock, landscaping or terrain between lakes.
- New-game reset clears only the new game's records and does not damage existing fisheries.
- The hosted preview is isolated from the live homepage.
- Physical iPhone/iPad Safari testing is completed before calling it ready.

## 14. Working protocol

- Preserve the existing live build.
- Keep rebuilds and experimental changes on isolated branches/previews.
- Batch related fixes and tests; avoid repeated tiny deployment cycles.
- Never mark a feature complete based solely on code being present.
- Report what was actually tested, on which environment, and what remains unverified.
- Do not ask the user to repeat decisions already captured here.
- Ask the user to test only when a real-device check is necessary; otherwise continue autonomously.
- Do not introduce spending or paid dependencies without explicit authorisation.

## 15. Known project files and references

The user's Library contains a folder named **Carp Fishing Tycoon** with a saved `playtest-1.6.2.html` file. Earlier visual and prototype files include:
- `visual_review.html` — selected Direction C art direction study.
- `carp_fishing_tycoon_0_8_1.html` — earlier playable prototype.
- `carp_fishing_tycoon_playtest_0_9_1.html` and `0_9_2.html` — earlier playtest iterations.
- `carp_fishing_tycoon_build_1_6_2_reset_and_save_fixes.html` — saved build artifact.

These are historical/reference artifacts. Do not assume an older file is the latest build or overwrite it without checking provenance.

---

**Current handover point:** Continue from PR #2's failing migration and landscape-persistence tests. Preserve PR #1 and the live site. The immediate goal is a stable, fully validated mobile construction editor, not a premature public launch.

## 14. Mandatory engineering and regression policy

The user has explicitly required that an issue which has occurred once must have its cause identified and corrected so it does not recur. This is a release-quality rule, not a preference.

### Root-cause workflow — mandatory for every defect

1. **Reproduce:** capture the exact user action sequence, device/profile, starting state and observable failure. If it cannot be reproduced, preserve evidence and do not guess.
2. **Localise:** identify the responsible code path, state transition, event ordering, coordinate transform, persistence key or lifecycle boundary. Record evidence such as logs, state snapshots and storage values.
3. **Explain the cause:** distinguish the underlying cause from the visible symptom. Do not label a workaround or test adjustment as a product fix.
4. **Correct the cause:** change the smallest responsible implementation surface. Avoid unrelated rewrites and preserve existing saves and working behaviour.
5. **Add a regression test:** create a test that would fail on the old behaviour and pass only when the cause is corrected. Test the actual user workflow, not merely internal state or element existence.
6. **Run adjacent regression coverage:** test related tools, screen sizes, lake switching, reload, clear, undo/redo and error handling as relevant.
7. **Record evidence:** log defect, root cause, code change, test added, test result, commit and any remaining limitation.
8. **Close honestly:** only call the defect fixed when the regression test passes. If the cause is uncertain or a test is missing, keep it open.

### Non-negotiable safeguards

- Never weaken, delete, skip or loosen a failing test simply to obtain a green build.
- Never treat a test-harness failure as a product defect without checking the harness, and never treat a harness adjustment as proof that the product is fixed.
- A test must enter the relevant screen and state through the same visible route a player uses. Hidden controls must not be clicked as a shortcut unless the test explicitly targets a lower-level component.
- Recompute screen coordinates after any action that can scroll, resize, zoom or transform the map. Prefer locator-based interactions where practical.
- Persistence tests must inspect both visible rendering and the authoritative saved data after reload. Clear tests must prove objects remain absent after a second reload.
- Per-lake data must be tested across switching away and back; reset/new-game tests must prove existing lakes are untouched.
- Every browser profile must fail on uncaught page errors and unexpected console errors.
- Desktop/tablet/iPhone-sized Chromium checks are not physical Safari acceptance. Never describe them as such.
- No merge, live deployment or external playtest until the agreed release gate passes and the user accepts the candidate.
- No spending or paid infrastructure without explicit approval.

### Incident register — 17 December 2026

| Incident | Evidence-based cause | Corrective action / prevention | Status |
|---|---|---|---|
| Bank path test intermittently produced zero draft points | The test calculated SVG screen coordinates before clicking the path tool. That click scrolled the page, invalidating coordinates. | Scroll the SVG into view and recompute coordinates after entering path mode. | Corrected; current smoke and validation pass on 252c9cb. |
| Depth editing was confusing from Build | Build exposed a generic “Paint depth” mode while depth selection lived in a separate pane. | Rename the shortcut “Depths · paint”, route to Depths, and assert all five choices are visible. | Corrected; current smoke and validation pass on 252c9cb. |
| Depth shortcut test clicked a hidden control | The test tried to click a Build-only control while the Depths pane was active. | Navigate to Build first and use the visible shortcut. | Corrected; current workflows pass. |
| Historical initial-load runtime error | The old management renderer dereferenced `$('#opsOxygenBar').style` without checking that the optional oxygen bar node existed; the same assumption was made for the subtitle. Historical run 50074778578 logged the null-style exception across device profiles. | Guard the optional oxygen bar and subtitle before styling/updating them. Corrective commit: `53a717eae5c2a1abe38281b2b1c0d026156d2d2b`. | Root cause and correction identified; current page-error checks pass in smoke run 50109629938. |
| Historical landscape migration/reload loss | The landscape module cached a storage key before the active-lake registry was stable. Draw and public get/set operations could continue using the stale key, so the new object's data was not written/read under the active lake's key. | Re-resolve the active lake key before drawing and before public reads/writes; load the active lake's saved objects when the key changes. Corrective commit: `53a717eae5c2a1abe38281b2b1c0d026156d2d2b`. | Root cause and correction identified; migration/save/reload scenario passes in smoke run 50109629938. |
| Depth boundary test falsely reported outside-water cells | The test used a detached SVG path with `isPointInFill` and initially calculated coordinates before scrolling/selecting. | Use the app's active lake vertices and ray-casting rule; separately assert the visible clip path matches the shoreline. | Corrected; current smoke and validation pass on 252c9cb. |
| Bank Erase did not remove existing cells | The 48-unit shoreline-distance check ran before erase handling, so valid cells outside the new-paint band could not be removed. | Handle erase first and clear any occupied grid cell; keep the distance restriction only for new paint. Corrective commit: `e6f7175`. | Corrected; bank erase regression passes in current smoke/validation. |
| Bank Erase test clicked outside the viewport | The Erase control scrolled the page down; the test derived an SVG coordinate while the map was offscreen. | Scroll the map into view after entering Erase mode and recalculate screen coordinates. Corrective commit: `741ffc8`. | Corrected; current smoke and validation pass. |
| Bank Erase mode lacked clear player feedback | The control did not expose its selected state or a clear exit action. | Add `aria-pressed`, selected styling and “Exit erase mode”; reset the state on Clear. | Corrected and regression-tested in commits `cb9fc7e` and `2641a85`. |
| Lake-bed Erase was inert when painting was disabled | The erase button set the active mode but left `panel.dataset.enabled` false; the SVG pointer handler returned before calling paint. | Enter enabled panel state when Erase is activated; make Erase a visible toggle and test direct activation, exit, clear and reload. | Corrected and regression-tested in `ea94e65` and `672cb4a`; current workflows pass. |
| Starter-lake role test used a hard-coded main-lake name | The first lake retains the fishery name selected by the player; it is not always named “The Day Ticket Water”. The role test could not find that option. | Select the main lake by the active registry ID captured from `#lakeSelect`, and select the named specimen/match waters by their stable names. | Corrected; role forecast smoke run 50118098264 and validation run 50118098338 pass. |
| Swim placement regression initially clicked inside the water | The test selected the correct peg tool but used the polygon centroid as its click target. Swims are deliberately placed on the bank just outside the water; the application correctly rejected the in-water point. The test also needed the map's upper bank visible after scrolling. | Calculate an outward normal from the first shoreline edge, target the bank outside the water, scroll the map to the visible upper portion and recalculate screen coordinates. Assert the saved swim is outside the water and that global Undo/Redo restores the pre/post placement counts. | Test corrected; smoke run 50115139533 and validation run 50115139476 pass. |
| Landscape Undo regression initially reported a false failure | The test expected zero landscape objects after Undo, but the new-game plot already contained one oak before the test placed another. The history snapshot showed one oak before placement and two afterwards; Undo correctly restored the one-oak baseline. | Record the actual pre-placement object count and assert Undo returns to that baseline and Redo restores the post-placement count. Landscape mutations now also call the global history recorder explicitly before changing objects; identical snapshots are deduplicated. Commits: `d5cb074c` and `41df81da`. | Test expectation corrected; current smoke run 50114050931 and validation run 50114050939 pass across desktop, tablet and iPhone-sized Chromium. |
| Undo restored bank storage but the painted cell remained visible | The bank history-restoration listener reloaded from localStorage, but the bank `load()` function only replaced its in-memory grid when a saved object existed. Undo correctly removed the newly-created storage key, but the previous in-memory cell remained rendered. | Reset the bank grid and paths to empty defaults before attempting to parse the active lake save; reload and redraw on every `cft:history-restored` event. Corrective commit: `2ac141a96e9954eec7a35caa55a3d0cd1315907a`. | Corrected; regression tests cover bank paint undo/redo, erase undo/redo, Clear undo/redo, plus lake-bed paint and Clear undo/redo. Smoke run 50111915551 and validation run 50111915540 pass. |
| Shoreline Clear left dependent bank and lake-bed layers behind | The shoreline clear handler reset vertices, swims, depth and landscaping but did not clear the separate lake-bed and bank-access persistence stores. These layers therefore survived as saved state or stale overlays after the shoreline was removed. | Shoreline Clear now emits `cft:shoreline-cleared`; the lake-bed and bank subsystems reset and persist their empty state. Shoreline Undo snapshots both raw stores and restores them using a dedicated dependent-layer restoration event. Commit `fcabe8c`. | Corrected; regression covers bank/material paint, shoreline clear, empty saved/rendered state and Shoreline Undo restoring both layers. Smoke run `50142331568` and validation run `50142331563` pass on `b7ab055`. |
| Shoreline Clear was absent from the main Undo/Redo history | The global history action selector covered bank and lake-bed Clear, layout and peg actions, but omitted `#shoreClear`. The dedicated Shoreline Undo stack could restore the operation, but the main Undo/Redo buttons could not. | Add `#shoreClear` to the global history action selector. Extend the cross-layer regression to clear shoreline, swims, bank finishes, paths and lake-bed materials; verify global Undo restores all layers and Redo clears them again. Commit `d568771`; test `8444976`. | Corrected; smoke run `50145246899` and validation run `50145246850` pass across desktop, tablet and iPhone-sized Chromium. |
| Stock capacity guidance stayed on the previous lake after switching | The stock subsystem reloaded the active lake's stock and rendered the list on `cft:lake-changed`, but did not recalculate the capacity guidance. The displayed recommended biomass therefore remained from the previously selected lake. | Call `updateStockPreview()` after loading/rendering on new-game, lake-change and history-restore events. The role acceptance test switches among day-ticket, specimen and match waters and checks each target. Commit `20e0b9d`. | Corrected; smoke and validation pass on `3ef33cc` (runs `50144548346` and `50144548365), with the additional saved/rendered swim parity suite passing on `e39a5b0` (runs `50144578606` and `50144578671). |
| Swim positions differed between saved and rendered state after loading/Undo | `load()` called `normalisePegsToBank()` after reading saved swim coordinates, changing the in-memory/rendered positions to the current bank. It did not persist those adjusted positions. A later shoreline undo correctly restored the in-memory normalized coordinates, but the storage baseline still contained the older coordinates. | Compare peg positions before and after bank normalization during load; if normalization changes them, persist the normalized construction state. Add a regression assertion that saved peg coordinates match the rendered SVG transforms after global Redo, then drag a shoreline handle and verify Shoreline Undo restores the same positions and vertices. Commit `3ef33cc`; test `e39a5b0`. | Corrected; smoke run `50144578606` and validation run `50144578671` pass on `e39a5b0` across desktop, tablet and iPhone-sized Chromium. Physical Safari remains outstanding. |
| Bank-finish cells could be accepted/rendered outside the current bank margin | Painting originally validated the finger coordinate, not the centre of the 25-unit grid cell actually stored. A valid touch just outside the edge could therefore select a cell whose centre lay inside the water or outside the 48-unit bank band. The bank layer also needed to redraw when the curved shoreline path changed. | Validate the target cell centre against the active shoreline before saving. On redraw, show only saved cells outside the water and within the current bank margin; report saved cells hidden by a changed outline rather than silently deleting them. Observe shoreline `d`/`data-points` mutations and redraw. Regression audits every stored cell and checks rendered count against valid cells. Commits `f49ee03` and `ed3e59b`; test `33177a49`. | Corrected; smoke run `50142977544` and validation run `50142977610` pass on `ed3e59b`. A dedicated physical-device/live-vertex-drag acceptance remains outstanding. |
| Shoreline Undo silently exited Shape mode | `restoreShoreUndo()` emitted the generic `cft:history-restored` event. The construction editor handles that event by calling `load()`, which invokes `resetConstructionState()` and resets the active tool to `select`. The next drag was therefore ignored as a shoreline drawing gesture; depth/swim/habitat checks then failed downstream. | Emit the scoped `cft:shoreline-undo-restored` event instead. Only bank and lake-bed layers listen to it to reload their restored stores; the construction editor retains its active tool. Add an assertion that Shape mode remains active after Shoreline Undo. Commit `9cf5140`; regression test `b7ab055`. | Corrected; desktop/tablet/iPhone-sized Chromium smoke and validation both pass on `b7ab055` (runs `50142331568` and `50142331563`). Physical Safari remains outstanding. |
| Lake-bed material clipping was empty/misaligned | The shoreline is a curved SVG `path` with `d`, but the clip code read `points`, so its polygon clip had no geometry. | Use the actual shoreline path as the clip shape with user-space units; observe `d`/point changes and test against terrain preset updates. | Corrected and regression-tested in `0ebc41c` and `252c9cb`; current workflows pass. |

### Defect closure checklist

For each future defect, the pull request or audit record must state:
- Reproduction steps.
- Root cause and supporting evidence.
- Why the earlier implementation failed.
- Exact corrective change.
- Regression test name and what it proves.
- Desktop, tablet and iPhone-profile results.
- Persistence/undo/clear checks where relevant.
- Physical Safari status where relevant.
- Commit reference and unresolved risks.


## 16. Ecology and stocking simulation update — 17 December 2026

The next management milestone is a connected ecological loop rather than display-only stocking totals. The current PR #2 branch now adds the first integrated pass:

- **Water quality (0–100):** persistent lake-level state, shown beside dissolved oxygen.
- **Organic load (0–100):** persistent indicator of uneaten feed and stocking pressure.
- **Stocking consequences:** stocking adds biomass-related oxygen demand and organic load, scaled against the active lake role's recommended biomass target.
- **Feeding consequences:** feeding supports growth but also increases organic loading.
- **Daily ecology:** organic load breaks down gradually, with lake-bed foraging and habitat cover contributing to recovery; excess biomass, warm water, poor oxygen and accumulated nutrients increase pressure.
- **Growth consequences:** growth is moderated by water quality, oxygen and stocking density. Individual carp receive slightly different size-weighted gains, while the aggregate gain remains aligned with the management simulation's lake average.
- **Honest status:** this is a gameplay prototype model, not a calibrated fisheries-science model. Values require balancing and validation.

Regression coverage now checks that feeding increases organic load, water-quality and organic-load indicators remain numeric, ecology state persists within safe ranges, and individual carp record positive growth after a simulated day.

This update does not change the release gate: physical iPhone Safari/iPad Safari acceptance is still required. PR #2 remains draft, unmerged and unpublished.


### Follow-up regression refinement

- Feeding no longer applies an immediate average-weight shortcut. Its growth benefit is applied through the end-of-day growth calculation only, preventing the lake average from changing before individual carp records are updated.
- The browser suite now compares persisted ecology state before and after a stocking order and requires both organic load to rise and dissolved oxygen to fall.


### Regression investigation — 17 December 2026

The first ecology implementation passed HTML/inline-JavaScript validation but the browser smoke and validation workflows failed on commit `f0e4847`. The available workflow summaries identify the browser test step as the failing step; detailed job logs were not retrievable through the connected GitHub interface, so the exact assertion/root cause is not claimed as confirmed.

A review found that the new ecology assertions selected the first matching lake save in local storage. That is unsafe in a multi-lake test because it can read a different lake from the one currently selected. The smoke suite has been corrected to resolve the active lake ID through the site lake registry and read that lake's exact operations and stock keys.

The daily organic-load calculation was also refined to avoid counting the same feed action twice: feed adds organic load when the player feeds; daily breakdown/biomass inputs then update it during day close.

A fresh pair of browser workflows has been triggered against commit `c994457`. They must complete successfully before the ecology feature is accepted. If they still fail, inspect the failing browser assertions individually rather than weakening or removing regression coverage. Physical iPhone Safari remains a separate acceptance gate.


## 17. Individual carp condition milestone — 17 December 2026

The previous ecology milestone is now covered by a successful pair of automated workflows on commit `b763893`:
- Playtest smoke tests: passed across desktop, tablet and iPhone-sized Chromium.
- Playtest validation: HTML/inline-JavaScript validation and desktop/tablet/iPhone responsive browser checks passed.
- These are automated browser profiles, not a physical iPhone Safari acceptance test.

The next management layer has been implemented on the draft branch:
- Each individual carp now has a persistent condition score from 0–100. New fish receive a varied starting condition; existing saved fish without the field migrate safely to a neutral default.
- End-of-day oxygen, water quality and organic load influence condition. Poor water causes deterioration; sustained healthy conditions permit gradual recovery.
- Individual condition also influences how growth is distributed between fish, while the existing aggregate lake growth model remains the controlling total.
- The stock list now displays condition and a plain-language status (Good, Fair, Poor or Critical).
- No mortality or disease has been added yet. Those mechanics remain gated on condition behaviour and player feedback being reliable.

Regression coverage added:
- Condition values persist and remain within 0–100.
- A controlled poor-water day must reduce individual condition.
- A controlled healthy-water day must allow condition recovery.
- The stock list must display condition.

The condition implementation and new regression assertions are committed to PR #2 in commits `281846e` and `586f29b`. The latest branch-head workflows have now passed on `db3170b95e0e0c3dc1c256cef61aea6c5bef95a3`: playtest smoke run `50161945943` and validation run `50161945985`. The smoke suite passed desktop, tablet and iPhone-sized Chromium; validation passed HTML/inline-JavaScript checks and desktop/tablet/iPhone responsive browser checks. This accepts the condition milestone for automated-browser testing, but not physical Safari acceptance. Keep PR #2 draft, unmerged and unpublished. Physical iPhone/iPad Safari testing remains outstanding.


### Condition/growth balance refinement

During code review, the individual growth weighting was normalized across the combined size and condition factors, rather than applying condition after normalization. This preserves the existing aggregate lake-average growth total while allowing condition to affect which individual carp gain more. The correction is in commit `21ed4c5`; the final branch-head workflows must validate this exact revision.


## 18. Current functional-playtest readiness and timeline — 17 December 2026

### Verified now
- Individual carp condition is implemented and its persistence, poor-water deterioration, healthy-water recovery and stock-list display are covered by passing automated tests.
- Latest branch-head Playwright smoke run: `50161945943` — passed desktop, tablet and iPhone-sized Chromium profiles.
- Latest branch-head validation run: `50161945985` — passed HTML/inline-JavaScript validation and responsive desktop/tablet/iPhone browser checks.
- PR #2 remains draft, unmerged and unpublished. The stable/main build has not been replaced.

### Definition of “functional” for the next playtest
A controlled playtest candidate means a player can start a fishery, shape and finish a lake, edit depths and lake-bed/bank finishes, place and move swims and habitat, use Undo/Redo/Clear without stale layers, save and reload the design, then run the core fishery loop (stock, feed, test water, aerate, advance days/seasons, inspect fish condition and finances) without blocking defects on a real iPhone/iPad Safari session. It does not mean the full multi-lake progression, all species/ecology balancing, monetisation or final visual polish are complete.

### Remaining gates and planning estimate
1. **Focused code and regression audit — next 1–2 development cycles.** Review the existing acceptance coverage against the functional definition above; add/fix any missing critical end-to-end checks without weakening existing tests.
2. **Physical-device acceptance — one user session.** Open the candidate in Safari on iPhone (and iPad if available), exercise construction, undo/redo, save/reload and operations. Automated iPhone-sized Chromium is not a substitute for Safari.
3. **Defect correction and retest — allow 1–3 focused cycles.** Resolve any reproducible blocker, rerun both workflows on the final candidate, and repeat the affected Safari checks.
4. **Playtest hand-off — only after gates 1–3 pass.** Provide one clear Safari URL/instruction set and a short test script. Keep the candidate isolated until accepted.

**Estimate:** approximately **2–4 focused development days** to reach a controlled, functionally complete playtest candidate if the next audit finds no major architecture defect; allow **up to 5–7 days** if physical Safari exposes substantial touch, persistence or layout defects. This is an estimate, not a guarantee. A full commercial-quality game is a much larger milestone and is not included in this timeline.

### Release safeguards
- Do not merge PR #2 or overwrite the stable build merely because automated tests pass.
- Do not add mortality/disease or broaden the ecology model until condition behaviour has been reviewed in play.
- No paid hosting, APIs, tools or services without explicit approval.
- Record every discovered defect with reproduction, root cause, fix, regression evidence and physical-device status.


## 19. Shoreline geometry and genuine-touch regression gate — 17 December 2026

The latest construction test pass is on commit `04f456da3dec9e9621fcdf4051768b228fa7dbbe`.

### What was found
- The first genuine-touch assertion incorrectly required a touchscreen tap to change exactly one depth cell. The brush correctly paints a cluster of neighbouring cells. The test now verifies that the specifically targeted, previously unpainted in-water cell is painted, while allowing the configured brush to affect neighbouring cells.
- The first shoreline-bounds assertion measured the SVG while the Build pane was hidden. Browsers report a zero-sized SVG geometry box in that state. The test now activates the Build pane before measuring the rendered shoreline curve. This was a test-harness issue, not evidence that the shoreline was outside the map.

### New geometry assertions
- All shoreline control points must be finite and remain within the SVG map canvas, accounting for the outline stroke.
- The rendered smooth shoreline path and its stroke must remain within the map canvas.
- The shoreline control polygon must not self-intersect or collapse to a degenerate area.
- Depth painting remains clipped to the exact same shoreline path used by construction.
- Every stored painted depth-cell centre must remain inside the water polygon.
- Genuine Playwright touchscreen taps are exercised on tablet and iPhone profiles; mouse emulation is not accepted as a substitute for that touch assertion.

### Validation
- Playtest smoke run `50166956139`: **passed**.
- Playtest validation run `50166955857`: **passed**.
- Commit: `04f456da3dec9e9621fcdf4051768b228fa7dbbe`.
- These results are automated Chromium profiles. Physical iPhone Safari and iPad Safari remain unverified.

### Next geometry priorities
1. Validate the smooth rendered curve itself against the shoreline's intended water polygon, not only its control points and map-canvas bounds.
2. Check shoreline edits at extreme corners, narrow coves, sharp peninsulas and near-touching edges; reject or safely constrain invalid/self-intersecting shapes.
3. Verify every dependent layer after vertex drag: depth clip, lake-bed materials, bank finish cells, access paths, swims and habitat objects.
4. Verify the same rules after undo/redo, clear, save/reload and switching between lakes.
5. Add real-touch coverage for bank finishing, shoreline vertex dragging, swim placement/movement and habitat placement.
6. Review visual alignment at actual phone/tablet aspect ratios. Automated geometric assertions do not establish that the outline visually follows the intended lake edge in the rendered scene.

PR #2 remains draft, unmerged and unpublished. No live deployment has been made. Keep the stable/main build untouched until the full acceptance gate and physical Safari test pass.


## 20. Closeout reconciliation — 17 December 2026, 22:04 UTC

PR #2 current head at closeout: `c8d844c417da13e6550c54e03fbecd9345393f72`. Current workflow evidence:
- Playtest validation run `50167365134` — success (run 257).
- Playtest smoke run `50167365095` — success (run 202).
- Both execute desktop, tablet and iPhone-sized Chromium smoke coverage. Logs end with PASS. Physical iPhone/iPad Safari is still not verified.
- The latest head's documentation records geometry and genuine-touch assertions passing on `04f456da3dec9e9621fcdf4051768b228fa7dbbe`, runs `50166956139` and `50166955857`.
- CI emits non-blocking Node `punycode` and Node 20/action-runtime deprecation warnings.

The quality audit has been reconciled to this current head and current runs. Do not treat the earlier `8444976` audit baseline as the latest tested state.

Still open: physical Safari acceptance; screenshot-based visual and player review; curve-versus-polygon containment and difficult shoreline shapes; dependent-layer verification after live vertex edits across undo/redo, clear, reload and lake switching; and deeper match/specimen/day-ticket progression and economy balancing. Automated geometry checks do not prove natural-looking or enjoyable lakes.

No new source defect was reproducible from current CI evidence, so no speculative source patch was made in this closeout. PR #2 remains draft; main/live remains untouched. See `docs/QUALITY_AUDIT_2026-12-17.md` for the full role-based assessment and blocker list.


### Final integration-state correction — 17 December 2026
After the closeout documentation commits, PR #2 metadata reports `mergeable: false`. A fresh compare against current `main` reports the branch is diverged: 201 commits ahead and 3 commits behind (merge base `6fa21b8669f1d91485aff02e3e4f503ef31bfbdd`; current main head `bd7c70232e1b8b479a113b0ab4fce99892f269a8`). The three main-only commits have not yet been inspected individually or integrated. Do not merge or rebase blindly. The current passing CI applies to code/test head `c8d844c`; subsequent commits changed documentation only, and no fresh workflow was run on final docs head `e80a3aa`. Treat integration as blocked pending inspection of those three commits and a safe conflict-aware update, followed by CI.


### Mergeability recheck — final state
A subsequent fresh PR response reports `mergeable: true` (PR remains open and draft). The compare against current `main` still reports 3 commits behind; those main-only commits have not been individually reviewed in this closeout. Earlier `mergeable: false` was transient and is superseded. No merge/rebase was attempted.


### Daytime task reconciliation — individual carp condition
The accepted daytime task is implemented and covered by the passing smoke suite on code/test head `c8d844c`: per-fish condition persists (0–100), poor oxygen/water quality cause deterioration, healthy conditions allow recovery, and the stock list displays percentage plus Good/Fair/Poor/Critical status. Mortality and disease remain deferred. Ecological coefficients are prototype values and are not calibrated science.


---

## 12. Build plan and quality progress — 18 December 2026

The prioritised work for this date is recorded in DAILY_BUILD_PLAN_2026-12-18.md. The highest-priority code correction found a genuine geometry consistency gap:

- The visible shoreline is a smoothed SVG curve, and shoreline-distance sampling already followed that curve.
- The containment fallback in insideLake instead ray-cast against the original control-point polygon when SVG isPointInFill was unavailable or threw.
- This could make water/bank classification disagree with the visible shoreline precisely around curved bays and peninsulas.
- The fallback now samples the canonical SVG path and shares the sampled-path cache with distance calculations.
- Regression coverage deliberately finds a coordinate where the smooth path and raw polygon disagree, forces SVG hit-testing to throw, and verifies fallback containment still matches the rendered curve.

The automated smoke suite now captures initial layouts, each of the four terrain presets, and finished-lake view for desktop, tablet and iPhone-sized Chromium profiles. Both Playtest workflows upload these captures as short-lived workflow artifacts for visual review. This improves evidence quality but is not a substitute for physical iPhone/iPad Safari acceptance or art sign-off.

The existing weekly match-event system was also reviewed. It already provides practice bookings on non-event days and a higher-demand/higher-price event every seventh day. Added regression boundaries cover days 6, 8, 13 and 14 around the event cycle.

Commits on the working branch:
- 98e281c8bd9875429350aee23b9375fdb73b274f — smooth shoreline containment fallback.
- 8938209a8faa4d862caaf5d52ff11e5f7fde8713 — curved fallback regression.
- e041b47dff48b7a76d9ca130c38822ef41f8d461 — match schedule boundary tests and screenshot capture.
- 3c3aa7080706b0c95a7fa37bf2a87fe9d6fa2eae — smoke workflow screenshot artifact.
- 31987b26748dda58ce4fd0cafb44c560abbb96a0 — validation workflow screenshot artifact.
- 41248d9dd4dfab5be3fe19800400a98a4d731489 — daily build plan.

The three commits on main that are absent from this branch were individually inspected. They are dated 17 December 2026 and modify only preview content/assets: 95910c5 adds isolated preview assets, a5626f3 updates preview/index.html, and bd7c702 updates preview/index.html with a landscape undo correction. They do not modify the live root index.html or current PR source/test files. The branch remains three commits behind main; no merge or rebase was performed.

Remaining release gates are unchanged: complex narrow-cove/peninsula and post-edit dependent-layer fixtures, screenshot-based art review after the new artifact run, physical iPhone Safari and iPad Safari acceptance, and deeper progression/economic balance. PR #2 remains draft; no merge, deploy, publish or spending.


## 13. Visual review and deterministic mobile smoke coordinates — 18 December 2026

The first CI screenshot artifact was reviewed at desktop, tablet and iPhone-sized Chromium sizes. The preset thumbnails show four distinct but still simplified geometric water silhouettes; they need more natural shoreline detail, habitat and depth readability before art sign-off. The photo-based finished-lake view is visually stronger, but its editable dashed outline was not georeferenced to the fixed aerial image and visibly crossed the banks/islands. This was a real presentation defect, not a cosmetic preference.

The photo-based finished-lake view now hides that editable outline while preserving the editable geometry in the new-game land view. A regression assertion protects the distinction. Commits: 6a3e2e3227a02e0b477d524d1a78f0db84c31679 and 2b650f905f6ad6c71a404df904e842663f141e97.

The CI logs also exposed a test-harness flaw: habitat test taps were computed before tool selection and some page scrolling used the default smooth-scroll behaviour, leaving screen coordinates above the viewport. The harness now selects tools first, centres the map using instant scrolling, corrects the document scroll position, and calculates screen coordinates only after the final tool selection. Commits: c85f8f22020696e519e22f5dd042ee6ece5ce89f and 7c3c0c22e6b17b3aec7a2b7674fd9e44440ce1ff.

A subsequent clean run on final documentation head `e9fc516b0e281636d2713815c1ba814c6e0c7f65` passed both workflows:
- Playtest smoke tests, including desktop, tablet and iPhone-sized Chromium profiles, real touchscreen depth painting, shoreline geometry, swim placement, bank finishing, lake-bed materials, cross-layer clear/undo and habitat placement: run `50232823800` — success.
- Playtest validation, including HTML/inline JavaScript validation and desktop/tablet/iPhone layout checks: run `50232823823` — success.
- Visual evidence artifacts were uploaded: [smoke evidence](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50232823800/artifacts/17198835724) and [validation evidence](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50232823823/artifacts/17197348726).

This confirms automated Chromium coverage only; it is not a physical iPhone Safari or iPad Safari sign-off. The working PR is still draft and unmerged, with no deployment or publishing. Current branch and PR head at this update: `e9fc516b0e281636d2713815c1ba814c6e0c7f65`.


## 14. Screenshot review, visible build labels and latest validation — 18 December 2026

The visual artifact from run 50232823800 was reviewed at phone and desktop sizes. It confirms the photo-based fishery presentation is materially stronger than the schematic construction preview, but the schematic terrain presets remain angular and need a more organic shoreline treatment before art sign-off. The finished photo view also shows a faint rectangular/pixelated patch around the central island; this is recorded for source-layer investigation rather than assumed to be acceptable. Physical-device review remains outstanding.

Screenshot review also caught a stale development string rendered above the header (CFT build 1.7.5: live swim materials) and a mismatch between the header (1.8.3) and footer (1.8.5). The stray label was removed, the header was aligned to 1.8.5, and a smoke assertion now rejects the stale string or inconsistent version labels. Commits: f0e881c411531a7992892791f509def4bd5dfab2 and 5aef38daf0a2100d567beb2d29ae629952edf1ec.

Fresh workflows on code/test head 5aef38daf0a2100d567beb2d29ae629952edf1ec both passed:
- Playtest smoke tests run 50233270664 — success across desktop, tablet and iPhone-sized Chromium, including actual touchscreen tap coverage and the latest label assertion.
- Playtest validation run 50233270719 — success, including HTML/inline JavaScript and responsive browser checks.
- Visual evidence: [smoke screenshots](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50233270664/artifacts/17197334910) and [validation screenshots](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50233270719/artifacts/17198423204).

The earlier section 13 result on e9fc516 is a historical milestone; this section supersedes it as the latest passing code/test state. PR #2 remains open and draft, currently mergeable, unmerged and undeployed. No paid services or spending were used. Automated Chromium success does not replace physical iPhone Safari/iPad Safari testing.


## 15. Continuous shoreline curves — 18 December 2026

Visual review of the first smooth-preview capture found that the initial midpoint-based curve still introduced small kinks at control points. Both the editable shoreline renderer and the live excavation preview now use a closed Catmull–Rom cubic curve that passes through the control points with continuous tangents. The preview is a path rather than a straight-edged polygon. Commit: ac363889c04f2002975aa5656b5e80bef0c0a0ad.

The smooth-preview smoke assertion and full browser suite passed on this code head:
- Playtest smoke tests run 50233927438 — success (desktop, tablet, iPhone-sized Chromium, touch, geometry, construction, operations and screenshots).
- Playtest validation run 50233926909 — success (HTML/inline JavaScript and responsive layouts).
- Evidence: [smoke screenshots](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50233927438/artifacts/17197924952) and [validation screenshots](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50233926909/artifacts/17198603655).

The new curve improves continuity but does not complete naturalistic shoreline design. The current presets are still simplified silhouettes; the dashed interior outline in the preset screenshot also needs tracing to its source layer and a clear player-facing purpose. Continue with organic cove/peninsula shape design, source-layer diagnosis of the finished-photo rectangular patch, and physical Safari acceptance. PR #2 remains draft, open, mergeable, unmerged and undeployed. No spending or paid services.


## 16. Keep lake layouts inside the selected plot — 18 December 2026

Screenshot review found that the preset lake silhouettes were larger than the dashed property boundary, allowing the lake to extend beyond the land the player had purchased. This was a real construction-logic defect. The layout application now fits the selected lake shape inside the active plot polygon, sampling the smoothed curve and preserving a bank margin before applying it. If a layout cannot fit safely, it is rejected rather than silently extending outside the property. Swims are transformed with the lake and then normalised back to the bank. Commit: 2d0a12093a07c3c3aa094b0fced6f0fe6a5a5fe3, with SVG namespace correction in 96713ca65bbf06a3912987b141e45cbe216e2fcf.

A new regression samples the rendered shoreline around its full length and asserts it remains inside the selected plot boundary for all four presets. The initial test exposed a missing SVG namespace in the temporary fit path; that was corrected. Latest workflows on code/test head 96713ca65bbf06a3912987b141e45cbe216e2fcf both passed:
- Playtest smoke run 50234916444 — success across desktop, tablet and iPhone-sized Chromium.
- Playtest validation run 50234916485 — success.
- Evidence: [smoke screenshots](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50234916444/artifacts/17199286681) and [validation screenshots](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50234916485/artifacts/17198583829).

The latest screenshot confirms the water now sits inside the property boundary. The four presets are still simplified stylised shapes, not finished naturalistic art. Continue improving coves, peninsulas and habitat detail while preserving the plot-fit constraint. Physical Safari acceptance is still outstanding. PR #2 remains draft, open, mergeable, unmerged and undeployed; no spending or paid services.


## 17. Swim clearance inside purchased land — 18 December 2026

The plot-fit correction now preserves a 50-unit minimum clearance between the smoothed water edge and the property boundary, allowing the 25-unit bank-side swim offset plus additional space for the swim platform. Regression checks now sample the entire rendered lake curve and verify every swim marker is also inside the selected property polygon for all four terrain presets. The smoke harness parses swim-marker transforms and checks containment directly. Commits: 79e6faff2c40a743dace68a85fab9c6f40e00f63 and b5a1d6ad7372d15e6fa7afa55a579aa56c0688e8.

Both workflows passed on code/test head b5a1d6ad7372d15e6fa7afa55a579aa56c0688e8:
- Playtest smoke run 50235297398 — success on desktop, tablet and iPhone-sized Chromium, including plot containment and swim containment.
- Playtest validation run 50235297431 — success.
- Evidence: [smoke screenshots](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50235297398/artifacts/17200175320) and [validation screenshots](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50235297431/artifacts/17199054066).

PR #2 remains open, draft, mergeable, unmerged and undeployed. The branch is not yet a public playtest URL. Physical Safari acceptance and more naturalistic shoreline art remain release gates. No paid services or spending.


## 18. Final screenshot header cleanup — 18 December 2026

A final iPhone-sized screenshot review caught one remaining escaped newline token at the very top of the page, after the stale build label had been removed. It was removed from the HTML, and the smoke test now verifies the first visible body text starts with the game brand rather than a stray escape sequence. Commits: fea896f2684f7165cf9ef9a336c2746510e74973 and 9c1b65f04d68ed45daa9b8e6152ceac57070fa57.

The latest code/test head 9c1b65f04d68ed45daa9b8e6152ceac57070fa57 passed both workflows:
- Playtest smoke run 50235690083 — success, including the build-label assertion, plot containment, swim containment and all existing desktop/tablet/iPhone-sized tests.
- Playtest validation run 50235690039 — success.
- Evidence: [smoke screenshots](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50235690083/artifacts/17199796094) and [validation screenshots](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50235690039/artifacts/17200126202).

PR #2 remains open and draft, currently mergeable, unmerged and undeployed. Automated browser testing is green; physical iPhone Safari/iPad Safari acceptance and final art review are still required before calling the playtest ready. No spending or paid services.


## 19. Rejected-layout regression investigation — 18 December 2026, 07:05 UTC

Latest tested code/test head `69b26d257d3333d24b007d8edc006f4124474a89` failed both automated workflows:
- Smoke run `50238817001`: failed in desktop/tablet/iPhone smoke suite.
- Validation run `50238816976`: HTML/inline-JS validation passed; desktop/tablet/iPhone smoke suite failed.
- Both failures are the same new negative-path assertion: after deliberately shrinking the plot to an impossible triangle, the UI correctly reports `fit=false` and "Layout not applied", but the assertion says the saved construction vertices differ from the pre-attempt snapshot. This is not a harmless warning and must be resolved before accepting the build.

Source inspection confirms `CFTApplyLakeLayout` returns before assigning `vertices`, `pegs`, depth state or calling `save()` when no candidate fits. The test currently captures state with `CFTGetConstructionState`, changes the plot polygon and invokes the UI handler. The precise reason the before/after comparison differs has not yet been established; do not claim the source is safe solely from reading the early return.

Diagnostic-only test commit `04542f3d6227cab4fe279cbc0aae78e163b47c37` adds the before-state snapshot, unchanged comparison and plot values to the failure report. No source behaviour was changed in that commit. A workflow run for this head was not yet returned by the commit-run lookup at the time of this note; retrieve the latest PR workflow runs and inspect the expanded diagnostic before making a functional patch.

The screenshot artifacts from the failed runs were uploaded (seven-day retention):
- [Smoke evidence](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50238817001/artifacts/17201335996)
- [Validation evidence](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50238816976/artifacts/17200049074)

PR #2 remains open and draft, head `04542f3d6227cab4fe279cbc0aae78e163b47c37`, unmerged and undeployed. The four presets remain simplified and need naturalistic art improvements, but do not start shape redesign until this regression is understood and CI is green. Physical iPhone/iPad Safari remains an outstanding acceptance gate. No merge, deployment, publishing, spending or paid services.


### Follow-up diagnostic harness correction — 18 December 2026

The expanded diagnostic run on merge commit `8d6c75d156e26bebee1e80bb00bc7e9d25b86f5c` did not reach the before/after state report: the test threw `ReferenceError: document is not defined`. Root cause was a browser DOM lookup (`document.querySelector`) accidentally placed in the Node test runner while constructing the failure message. This is a test-harness defect, not evidence of a lake-state mutation.

- Fixed by capturing `plotAfter` inside `page.evaluate` and using that returned value in the Node assertion.
- Commit: `984c0fc5c7066dcaddbc8420ac2e71c37129cea0`.
- This corrects the diagnostic execution context; it does not yet establish whether the construction vertices remain unchanged. Fresh PR CI must run on the new head.
- Previous run IDs `50245082818` and `50245082802` failed due to this ReferenceError and are not valid product regression results.
- Keep the negative-path assertion. Do not weaken it. Next review the fresh logs for the actual before/after comparison.

---

## 21. Rejected-layout persistence and undo-history correction — 18 December 2026

### Investigation result
The first stronger negative-path assertion failed on commit `5704d9bbd4833684fe0eea313df1d55ef83b2f05`. The layout handler correctly returned `fit:false` and did not change the in-memory shoreline vertices, but the test compared every localStorage key. That exposed a real adjacent behaviour: the global editor-history capture listener recorded an undo snapshot on every click of `#applyLakeLayout`, before the layout had passed its fit check. A rejected action therefore polluted undo history even though no construction change occurred.

### Correction committed
- Removed `#applyLakeLayout` from the generic pre-click history action selector.
- Added `window.CFTRecordEditorHistory?.()` inside `CFTApplyLakeLayout` only after all plot-fit checks have passed and immediately before the successful construction mutation. This preserves the pre-edit snapshot for Undo on successful layouts and creates no history entry on rejected layouts.
- The rejection regression now compares the persisted fishery stores and separately asserts that `cft_editor_history_170` is unchanged after a rejected layout.
- The persisted fishery comparison is intentionally scoped to construction, materials, bank access, landscape, stock, operations, site registry, new-game and finance keys; unrelated UI preferences are not treated as saved fishery state.

Commits:
- `5704d9bbd4833684fe0eea313df1d55ef83b2f05` — initial saved-state assertion.
- `7021cea00559a58b9dbdc849bba633ab39008192` — scope the persistence comparison to saved fishery stores and report changed keys.
- `6d2e33ee0683d7af33adce3d0da88004e1d39d4e` — record undo history only after successful layout fit.
- `fb3bd78906dfd5bf1bd6330c9d0084c79b14c78a` — assert rejected layouts do not change undo history.

### Validation status
The earlier workflows on `5704d9b` failed because the generic history listener changed `cft_editor_history_170`. The source/test correction is now at PR #2 head `fb3bd78906dfd5bf1bd6330c9d0084c79b14c78a`. Fresh workflow results for this exact head have not yet been returned. Do not mark the rejection baseline green until both Playtest smoke and Playtest validation pass on this head.

### Next work
1. Obtain fresh CI evidence for `fb3bd78`; inspect exact failing assertions and logs if either workflow fails.
2. Once green, add hard geometry fixtures for narrow coves, acute peninsulas and near-touching edges; verify depth, bank finish, lake-bed, swims and habitat after drag, Undo/Redo, clear, reload and lake switching.
3. Review the captured screenshots for naturalistic shoreline quality. Geometry correctness is not art sign-off.
4. Physical iPhone Safari and iPad Safari acceptance remains outstanding.

PR #2 remains draft, open, unmerged and undeployed. Do not weaken regression coverage. No spending or paid services.


### Rejected-layout test assertion false positive — 18 December 2026
Fresh CI on documentation head `c49929d` failed both smoke and validation workflows at the same rejected-layout assertion. The application correctly returned `fit=false`, the explicit message `Layout not applied: this shape could not be fitted safely...`, and the test diagnostics confirmed unchanged shoreline vertices, saved fishery keys and editor undo history. The test incorrectly searched for the substring ` applied:`, which also occurs inside the valid rejection phrase `not applied:`. Corrected the assertion to reject only a success message beginning `Layout applied:`.
- Test fix commit: `538ceb653e6a9a6bf8cdda15a0f09a29a50ac60d`.
- Both failed workflows were blocked solely at the smoke test step; HTML/inline-JavaScript validation and browser installation passed. The workflows also uploaded 18 screenshots each; these are Chromium captures, not physical Safari acceptance.
- Fresh CI must run on the test-fix head before marking this regression gate green. Do not treat the failed runs as an application defect or as a pass.


### Corrected rejection gate passed; visual review and next geometry scope — 18 December 2026
The test assertion correction was committed as `538ceb653e6a9a6bf8cdda15a0f09a29a50ac60d`; the master-document update followed as `f5bde05e893899e14b280c62266cc3a0d56e4369`. Fresh workflows on that exact head both completed successfully:
- Playtest smoke: run `50250332089`, success.
- Playtest validation: run `50250331778`, success.
- The preceding test-fix head `538ceb6` also passed both workflows (runs `50250319714` and `50250319627`).

The uploaded Chromium contact sheet was inspected. The finished-lake aerial presentation is visually promising and gives the player a clear fishery identity. The four construction presets are distinct in silhouette, including the twin-basin and woodland forms, but their editing-stage presentation is still a flat blue fill on a uniform striped green plot with simple peg markers. This is a meaningful gap between the attractive finished-fishery view and the construction experience. Do not confuse the finished-lake scene with evidence that editable construction already has equivalent visual quality.

### Current geometry observations
- Shoreline geometry uses a closed Catmull–Rom-like cubic path generated by `shorelinePath` from editable control vertices.
- `validShoreline` currently checks point bounds, minimum adjacent control-vertex spacing, polygon self-intersection and minimum polygon area. It does not yet explicitly test the smoothed cubic curve for self-intersection or enforce clearance between non-adjacent near-touching banks.
- Preset fit checks sample the generated curved path every 8 SVG units and require samples to remain inside the plot and at least 50 units from the plot edge. This is a useful safeguard but should be stress-tested around acute tips and narrow coves.

### Next implementation gate
1. Add geometry fixtures for a narrow cove, acute peninsula, near-touching non-adjacent banks and a self-crossing candidate. Verify both control-polygon validation and the actual smoothed SVG shoreline, not only the source vertices.
2. Confirm a rejected vertex drag is a complete no-op: no shoreline, peg, depth, bank-access, material, habitat, save or undo-history mutation.
3. For accepted edits, verify swims remain on the bank side, depth/material cells remain clipped to water, and bank/habitat layers remain correctly associated after Undo/Redo, clear, reload and lake switching.
4. Only after geometry gates are green, redesign the editor-stage scene with believable bank terrain, water-edge transitions, depth shading and visible habitat placement. Preserve mobile touch targets and provide a separate high-quality finished-lake view.

**Current validation:** both Playtest smoke and Playtest validation are green on `f5bde05`. This is automated Chromium coverage for desktop, tablet and emulated iPhone profiles; it is not physical iPhone/iPad Safari acceptance. PR #2 remains draft, open, unmerged and undeployed. No paid services or spending.

## 22. Delivery productivity protocol — 18 December 2026

The project is moving forward, but recent work has been too fragmented: several small test/documentation commits and repeated CI runs have consumed time without a corresponding player-visible improvement. From this point, use an outcome-led vertical-slice workflow.

### Execution rules
1. **One meaningful player outcome per work batch.** Choose the highest-impact issue that can be completed end-to-end (reproduce → root cause → implementation → regression coverage → adjacent checks → player-facing result). Avoid accumulating isolated diagnostics without closing the underlying player problem.
2. **Batch related work before pushing.** Inspect all relevant source, tests and documentation first. Make the coherent source/test changes together where the available GitHub workflow permits; avoid intermediate commits that trigger duplicate CI. Update this master document at milestones, not after every small commit.
3. **Prefer real behaviour tests.** Exercise the actual editor interaction and resulting state wherever practical. Test-only exports are acceptable only when they expose a stable domain capability and are used by multiple meaningful regression cases; avoid adding one-off diagnostic APIs that never become product capabilities.
4. **Use a strict definition of done.** A task is complete only when the original defect is reproduced or the requirement is explicit, the root cause is addressed, regression tests pass on the exact final head, adjacent functionality is checked, and the player benefit is described. A green CI run on an earlier commit does not validate later changes.
5. **Separate engineering and player-value gates.** After each technical batch, inspect screenshots and interaction flows from the player perspective. Do not spend a full session polishing low-impact internal checks while the construction experience remains visually flat or confusing.
6. **Limit parallel work on the same branch.** Do not make concurrent writes to the same file or start another implementation batch while the previous head's CI is still unresolved, unless the next change is a direct correction of a known failure.
7. **Keep a visible outcome ledger.** At closeout, report: player-facing outcome delivered; exact commit; tests run on that commit; remaining defects; and the next single highest-value task. Mark blockers explicitly. Do not report activity or number of commits as progress.

### Immediate priority order
- Finish and verify the smoothed-shoreline curve gate now added to the smoke suite.
- Then complete one end-to-end geometry integrity slice: accepted/rejected vertex edit, peg/swim placement, depth/material/bank/habitat consistency, Undo/Redo, clear, save/reload and lake switch.
- Once that slice is green, shift the main development effort to the construction editor's visual quality and usability, then multi-lake progression and replay value.
- Keep PR #2 draft, open, unmerged and undeployed. No spending, paid services or weakened tests. Physical iPhone/iPad Safari remains a separate acceptance gate.


### Smoothed shoreline regression gate passed; editor visual gap confirmed — 18 December 2026
- Source commit: `3e2f1cca4d2f17d3582aa26bcc1c9e6ab58b91b9` replaces the previous overshooting Catmull–Rom-like curve with short quadratic corner-rounding transitions. The rounding radius is constrained by adjacent edge lengths to reduce folding into acute or narrow banks.
- Test commits: `cd4e2310eb6230f61e05ffe8d2722a53671c7bd9` limits curve-intersection checks to valid polygon fixtures; `eea5aef24794a8970a5eddc119a6f73c32a6c5b6` updates the rendered-curve smoke assertions to accept the intentional quadratic (Q) path commands as well as cubic (C). It does not relax the self-intersection, containment, depth-boundary or excavation-preview checks.
- Exact-head CI on `eea5aef24794a8970a5eddc119a6f73c32a6c5b6`: Playtest validation run `50252750735`, success; Playtest smoke run `50252750736`, success. Desktop, tablet and iPhone-sized Chromium profiles passed. This is not physical Safari acceptance.
- Visual evidence artifact `17207380153` from validation run `50252750735` contains 18 captures (initial, four presets and finished-lake views across desktop/tablet/iPhone-sized profiles). The finished fishery photograph is strong and the presets have distinct silhouettes (notably twin-basin and winding woodland). However, the editable construction canvas remains a flat blue lake on a uniform striped green plot with simple swim markers. The visual gap is confirmed, not hypothetical.
- **Next highest-value slice:** improve the editable construction scene so the water surface, shallow margin, bank transition and surrounding terrain read as a natural fishery while preserving the exact canonical shoreline path, touch editing, zoom/pan, depth clipping and existing marker positions. Do not substitute the fixed aerial photograph for player-authored geometry or make purely decorative detail interfere with hit-testing.
- PR #2 remains open/draft, unmerged and undeployed. No spending, paid services or test weakening.


### Editable terrain treatment and canonical excavation-preview geometry verified — 18 December 2026
- Terrain/bank styling source commit: `d521514ab897c647802155337844dbc53f2e11f1`. The editable construction canvas now uses layered terrain gradients, restrained ground/vegetation texture and a defined sandy bank edge rather than the previous uniform striped green plot. The lake polygon retains its canonical geometry and explicit paint order; this is a presentation-layer change, not a replacement for authored terrain or habitat systems.
- Excavation preview consistency commits: `938134fc789dd7ecd58b48479a4f52f7fd8a2c21` and `5cbe441db2a26ebb57a972d823d38409e7058a95`. The preview now delegates to the shared `window.CFTGetShorelinePath` function. Smoke coverage verifies a closed path, quadratic corner transitions, and exact equality with the canonical path generated from construction vertices. This removes the prior independent Catmull–Rom preview curve that could diverge from the final lake outline.
- Exact latest-head CI on `5cbe441db2a26ebb57a972d823d38409e7058a95`: Playtest validation run `50257426687`, success; Playtest smoke run `50257426718`, success. Both workflows passed on the same exact commit.
- Visual artifact `17207844866` was generated by the smoke workflow. The archive was retrieved, but the current runtime could not access its mounted file for image inspection; therefore no claim is made that the latest terrain styling has passed visual review. Chromium profile checks are not physical iPhone/iPad Safari acceptance.
- **Next highest-value task:** complete a single geometry-integrity behaviour slice around shoreline edits and dependent objects: verify peg/swim anchoring, depth/material/bank clipping, undo/redo, clear, save/reload and lake switching. Inspect the resulting screenshots before further decorative polish. Keep PR #2 draft/open/unmerged/undeployed; no spending or paid services.


### Local-bank swim anchoring correction verified — 18 December 2026
- Implementation commit: `033352a592957d18f7b5a149fb51699b53e4c71f`. Replaced centre/radial swim anchoring with a local shoreline-segment anchor: segment index, projection along that segment, bank offset and outside-water side. When shoreline handles move, existing swims are repositioned relative to their corresponding local bank rather than being placed at a fixed distance from a lake-centre ray.
- Regression assertion commit: `61b8389bf147a7bcf2b5b2afe4c3d922b1d0cab2`. Extended the browser smoke test to measure each swim's distance to the shoreline before and after a handle edit, and fail if the bank offset changes by more than 18 map units, in addition to existing checks for safe outside-water placement and shoreline/peg restoration through Undo.
- Exact-head CI on `61b8389bf147a7bcf2b5b2afe4c3d922b1d0cab2`: Playtest validation run `50261165103`, success; Playtest smoke run `50261165153`, success. Both workflows passed.
- Scope/limitation: this is automated Chromium coverage, not physical iPhone/iPad Safari acceptance. The latest screenshot artifact still requires visual inspection.
- **Next highest-value task:** extend the same geometry integrity gate to depth and material grids after shoreline edits, including clipping, save/reload, lake switching and clear/undo/redo. Then address any uncovered failures before adding further surface decoration.
- PR #2 remains draft/open/unmerged/undeployed. No spending or paid services.


### Shoreline Clear legacy-depth cleanup and cross-layer regression passed — 18 December 2026
- Product fix commit: `5a6733736be0e49a89349b1d92ef3b7d33bb4fe6`. Shoreline Clear now explicitly empties the legacy `depthMarks` collection as well as the editable depth grid and dependent shoreline layers, preventing stale depth marks from surviving a clear.
- Regression coverage commit: `47fad25d4698605a36ec5cfe07a7035b5a2f7544` added assertions for Clear/Undo/Redo. Its first run exposed a test-audit omission: the Undo audit read the construction record but initially did not include its `depthMarks` count.
- Test correction commit: `618f5acd591488fa97e7c43fb2e743e749d58cfe` reads `depthMarks` from the restored construction record. The application behaviour and assertions were retained; the test data was corrected rather than weakening the check.
- Exact-head CI on `618f5acd591488fa97e7c43fb2e743e749d58cfe`: Playtest validation run `50264536852`, success; Playtest smoke run `50264536776`, success. Browser interaction steps passed for desktop, tablet and iPhone-sized Chromium profiles. This does not establish physical iPhone/iPad Safari acceptance.
- Test limitation to address in a future batch: the current clear fixture reports zero legacy `depthMarks` before Clear, so it verifies that the empty collection remains empty but does not yet prove that a populated legacy collection is cleared. Inspect whether the legacy representation is still reachable/created before adding a realistic non-empty fixture; do not manufacture a stale-data case that the application can never produce.
- PR #2 remains open/draft, unmerged and undeployed. No spending or paid services.

### Bank-finish geometry after shoreline edits verified — 18 December 2026
- Regression test commit: `18cdc2ee002227f45e8bbfc557f95254a2806a4f`. After moving a shoreline handle, the browser smoke test now re-audits every saved bank-finish cell against the edited canonical shoreline. It fails if a cell lies inside the water, beyond the 48-unit bank margin, or if the visible bank-finish layer does not match the eligible saved cells.
- Exact-head CI on `18cdc2ee002227f45e8bbfc557f95254a2806a4f`: Playtest validation run `50266601058`, success; Playtest smoke run `50266600992`, success. Both workflows passed, including desktop, tablet and iPhone-sized Chromium profiles.
- This adds automated geometry-integrity coverage only. It is not physical iPhone/iPad Safari acceptance, and the latest screenshot evidence still needs visual inspection.
- **Next:** inspect the new visual evidence, then run a real device playtest focused on shoreline editing, bank finishing, depth painting, save/reload and clear/undo. Keep PR #2 draft/open/unmerged/undeployed; no spending or paid services.

### Latest visual evidence reviewed — 18 December 2026
- Validation artifact `17211489438` from run `50266601058` was downloaded and all 18 desktop/tablet/iPhone-sized captures inspected (initial screen, four terrain presets and finished-lake view per profile).
- The four editable preset silhouettes remain clearly distinguishable: parkland, quarry, twin-basin and winding woodland. The shallow sandy bank transition, lake fill and textured surrounding ground are visible consistently across the three viewport profiles. Swim markers appear outside the water in the supplied preset captures.
- The finished-lake aerial photograph remains visually strong, but is reference imagery, not player-authored shoreline geometry. The editable build scene still reads as a simplified stylised map with flat water and simple swim markers; it is not yet at the intended naturalistic art quality. This is a confirmed visual/product gap, not a failed geometry test.
- These captures are static viewport evidence. They do not prove touch interactions on physical devices or cover every edited shoreline state. No physical iPhone/iPad sign-off is claimed.
- **Next:** prioritize the player playtest of shoreline drawing/editing, bank finishes, depth painting, undo/redo, clear and persistence. Gather actual device feedback before further art polish. PR #2 remains draft/open/unmerged/undeployed; no spending or paid services.


### Main-branch divergence review — 18 December 2026
- Compared the PR branch with `main`: the branch is 327 commits ahead and 3 commits behind; merge base is `6fa21b8669f1d91485aff02e3e4f503ef31bfbdd`, current main tip is `bd7c70232e1b8b479a113b0ab4fce99892f269a8`.
- Reviewed the net main-only diff from the merge base. It adds an isolated `/preview` experience and its static assets (preview HTML, imagery and swim-flooring SVG masks). It does not modify the branch's `index.html`, `scripts/playtest-smoke.cjs`, workflows or master document. This is additive preview work rather than an overlapping core-editor change.
- The latest main commit `bd7c70232e1b8b479a113b0ab4fce99892f269a8` updates the isolated preview's landscape editor undo integration, including exposing landscape state accessors and adding undo snapshots around landscape selection/movement/placement/erase/rotate/duplicate/delete. This review is limited to the available commit diff; it is not a full execution test of the preview.
- Integration decision: do not merge/rebase the 3 main-only commits into the active branch yet. Although the net file changes do not overlap the active editor files, the preview has not been separately validated against the current branch's new smoke tests, and the branch head still needs current CI evidence. Keep PR #2 draft/open/unmerged/undeployed.
- New regression test commits on the branch: `7f7a5cfd2354a493c733dfc02dfac71f2ea42a22` seeds and requires non-empty bank-finish data during a shoreline-handle edit; `1079110382ec64c8977ea353a576368f3d716b50` checks player-painted depth values are preserved across the same edit. GitHub Actions lookup and combined status lookup returned no checks for the latest commit at review time; do not report these changes as CI-passed.
- Next: establish why Actions have not produced runs for the latest branch head, then run the full smoke/validation workflows on the exact head. Confirm the depth fixture is non-empty at the point of shoreline editing and that the bank fixture creates at least one saved and rendered cell. Only then record the regression as validated.


### CI failure investigation and shoreline test-gesture correction — 18 December 2026
- Exact PR head `db71cdfe722a52b20a61942389f5393cbc2d092a` completed both pull-request workflows, and both failed in browser smoke execution (validation run `50268430467`; smoke run `50268430622`). HTML/inline-JavaScript validation itself passed; browser smoke failed across desktop, tablet and iPhone-sized Chromium profiles.
- Logs exposed real swim-anchor drift: the saved swim-to-bank distance changed from about 25 map units to about 18.6 on desktop/iPhone and about 2.1 on tablet after the tested shoreline edit. This points to a mismatch between straight polygon-segment anchoring and the smoothed visible shoreline. This remains an unresolved product defect; do not describe the swim-anchor behaviour as fixed.
- The invalid-handle test gesture was not reliably targeting a rendered handle. It used coordinates reconstructed from the SVG bounding box and raw viewBox coordinates; the resulting logs showed a multi-point shoreline stroke rather than a rejected handle drag. This contaminated subsequent Undo and lake-switch assertions, so those specific failures are not yet valid evidence of Undo corruption.
- Updated `scripts/playtest-smoke.cjs` in commit `e59db982cae4c720ba4a98acc805f50bab8af580` to target actual rendered `#vertices .vertex` element bounding boxes for both the normal handle drag and the invalid handle drag. This is a test reliability correction, not a product fix.
- PR #2 remains open, draft, unmerged and undeployed. The new head is `e59db982cae4c720ba4a98acc805f50bab8af580`. GitHub did not yet report new workflow runs for this head at the time of this update; the test correction is therefore not CI-validated. The anchor-distance defect and fresh exact-head CI are the next gates. Do not claim a playtest-ready build.


### Bank-finish shoreline-edit regression closed; exact-head CI green — 18 December 2026
- The shoreline-handle hit-test fix (7c36798b0643ea30e8bf7bdc8e3e869f0495e1ce) was confirmed in desktop, tablet and iPhone-sized Chromium profiles: the pointer hit the actual rendered .vertex circle. The swim-anchor and dependent clipping checks also proceeded past their prior failure points in the latest smoke run.
- The bank-finish regression fixture was expanded in 7ae3e48425baa96bff113d896d50b8965a588728 to paint up to 12 valid cells distributed around the shoreline. The resulting audit showed desktop invalid:1, eligible:11, visible:11; tablet and iPhone invalid:2, eligible:10, visible:10. The renderer intentionally hides saved cells that fall inside the water or outside the 48-unit bank margin after shoreline movement.
- The previous test incorrectly treated any saved-but-now-out-of-margin cell as a failure, despite the renderer correctly hiding it. Commit c7fd6e9fe314fcc61572d048819c7276de81f588 corrected the assertion: it still requires saved data, at least one eligible cell, and exact equality between eligible and visible cells, while reporting out-of-margin saved cells rather than failing solely because they exist. This is an assertion semantics correction, not a product-code change or removal of the visibility check.
- Exact-head GitHub Actions on c7fd6e9fe314fcc61572d048819c7276de81f588: Playtest smoke run 50296632553, SUCCESS; Playtest validation run 50296632443, SUCCESS. HTML/inline JavaScript validation and desktop/tablet/iPhone-sized Chromium browser suites passed.
- Limitations: the successful checks are Chromium emulation, not physical iPhone/iPad Safari. They do not close the broader visual-quality gap in the editable lake scene. PR #2 remains open/draft/unmerged/undeployed; no spending or paid services.
- Next: resume the broader player-facing acceptance review, prioritising the quality and usability of the editable lake scene and real-device interaction. Do not add decorative detail that compromises canonical geometry, touch hit-testing, save/load or performance. Preserve the passing regression suite as a gate.


### Player-authored water surface pass — 18 December 2026
- Commit `4fb9e86c5e135c329575b693ef8baf3e3d996aaa` adds a layered SVG water treatment to the player-created lake polygon: a teal depth gradient, subtle surface ripple pattern, and a clearer sandy bank edge. The treatment is paint-only; canonical shoreline geometry, swim positions, pointer handlers and input layers were not changed.
- Exact-head GitHub Actions: Playtest smoke run `50298208674`, SUCCESS; Playtest validation run `50298208684`, SUCCESS.
- These automated checks establish regression compatibility only. No physical iPhone/iPad Safari visual sign-off has been completed, and the water treatment still needs player-facing visual review.
- Depth sculpting remains a 40 × 32 stored elevation grid rendered as semi-transparent discrete colour cells. It is not yet a continuous bathymetric surface or 3D underwater terrain. Next depth work must preserve brush interpolation, shoreline clipping, save/load, undo/redo and per-lake isolation; first establish a visual rendering improvement and regression coverage before claiming the underwater scene is complete.
- PR #2 remains open, draft, unmerged and undeployed. No spending or paid services.


### Depth-surface rendering pass — 18 December 2026
- Commit `5128f217e9305390d5760157b6ef262ac43f6f74` replaces the four hard colour bands with a continuous depth-colour interpolation across the stored elevation values and softens the rendered grid boundaries. The underlying 40 × 32 `depthGrid`, brush interpolation, shoreline clip and save model remain unchanged.
- Commit `90cd0b996458b749399b6bd740543494e24d2434` adds a regression assertion that the depth renderer uses the softened surface group and a non-zero blur.
- Exact-head GitHub Actions on `90cd0b996458b749399b6bd740543494e24d2434`: Playtest smoke run `50300272984`, SUCCESS; Playtest validation run `50300273181`, SUCCESS. Both workflows completed successfully.
- Visual artifacts were produced for desktop, tablet and iPhone-sized profiles. The available screenshots show the finished-lake/dashboard presentation, not the depth editor surface itself; therefore they do not establish that the blur is visually optimal or that depth rendering has been visually accepted. Physical iPhone/iPad Safari remains untested.
- This is a presentation-layer improvement, not true continuous bathymetry, a 3D lake bed, or proof that underwater features such as gravel bars, silt and weed are fully modelled. Those remain future work. Preserve depth painting, clip alignment, undo/redo, save/reload and per-lake isolation in subsequent changes.
- PR #2 remains open, draft, unmerged and undeployed. No spending or paid services.


### Depth editor resolution upgrade and legacy migration regression — 18 December 2026

- Depth storage and rendering constants are now 80 columns × 64 rows (four times the prior number of cells). The load path accepts existing 40 × 32 saves and bilinearly interpolates their values onto the new grid, then saves the migrated construction record. New game, reset, generated-outline and preset-layout initialisers have been updated to the new dimensions.
- The depth editor's on-screen technical note now correctly describes the 80 × 64 grid and automatic legacy-save migration.
- Source/reset correction: `96f9f981a8509f04c80e641146f454258d6d638b`.
- UI note update: `1c17701b6d03f594679e5290cc08e46b109653bb`.
- Migration regression: the isolated iPhone-sized browser scenario seeds a populated 40 × 32 legacy depth save, opens the game, and checks 64 rows, 80 columns, all 5,120 cells populated, a representative interpolated value, and the new lake-scoped save. The legacy record is intentionally retained as a backup; migration must not delete the original save.
- Migration test commits: `c9732961c882f6d6be65c566b5e7d55f4f6f88d7` (initial assertion) and `b906b1394eebf53ff93dcd6a4dfcef40ab420d60` (correctly assert legacy backup retention).
- Exact-head Playtest smoke and validation workflows are pending on `b906b1394eebf53ff93dcd6a4dfcef40ab420d60` at the time of this update. The preceding commit's run is not accepted as final evidence because the migration assertion was subsequently corrected.
- Remaining acceptance: inspect the actual depth editor visually at 80 × 64, confirm painting remains clipped to the canonical shoreline, and preserve undo/redo, save/reload and per-lake isolation. The higher-resolution grid is not a continuous 3D bathymetric mesh and does not yet model gravel bars, silt or weed as distinct underwater terrain.
- PR #2 remains open and draft, unmerged and undeployed. Automated Chromium profiles do not substitute for physical iPhone/iPad Safari acceptance. No spending or paid services.


### Legacy depth migration passed; depth-boundary visual refinement — 18 December 2026

- Exact-head baseline commit `66673147fea42796d30d77df325eb2cfc8f4f8ad` passed both GitHub Actions workflows on push and pull request: smoke runs `50311415168` and `50311421310`; validation runs `50311415191` and `50311421194`.
- The smoke logs explicitly report PASS across desktop, tablet and iPhone-sized Chromium profiles. Coverage includes navigation, touch depth painting, smooth shoreline rendering, editing controls, finished-lake toggle, swim placement, single-fish stocking, fishery cashflow, day progression, starting plots and empty new-lake start.
- The validation workflow included the isolated legacy-save migration fixture. It seeds a populated 40 × 32 grid, then verifies 64 rows × 80 columns, all 5,120 cells retained, the interpolated centre value, a lake-scoped migrated save, and retention of the original legacy record as a backup. The test passed.
- Downloaded and inspected the 21 visual validation screenshots for desktop, tablet and iPhone-sized profiles, including the actual Depths editor. The screenshot review identified a presentation issue not caught by the earlier assertions: the gold dashed shoreline was too heavy and looked like an editing boundary rather than a water edge.
- UI refinement in commit `31ff3fceffe40aaf391b963a920cd2c6f40df574`: Depths now uses a thin, continuous shoreline edge with restrained opacity and a lighter water tint. Canonical shoreline geometry, pointer input, painting, storage and clipping are unchanged.
- Regression assertion in commit `544006a7571aacec3daf79d40c88e1798c8b2417`: desktop/tablet/iPhone smoke coverage now verifies the Depths shoreline remains aligned with the canonical shoreline, uses no dash pattern, and remains a subtle edge no wider than 4 SVG units.
- Exact-head CI for `544006a7571aacec3daf79d40c88e1798c8b2417` has not yet reported runs at the time of this entry. Do not claim this latest visual refinement passed until both exact-head workflows complete.
- Remaining product gap: depth sculpting is a saved, interpolated elevation field, not a full 3D underwater mesh. Natural underwater features (gravel bars, silt, weed beds) and a player-facing underwater preview remain future development. Physical iPhone/iPad Safari acceptance is also outstanding; Chromium emulation is not a substitute.
- PR #2 remains open and draft, unmerged and undeployed. No spending or paid services.


### CI efficiency correction — 18 December 2026

- The branch was triggering each browser workflow twice for every commit: once from the branch push and again from the open pull request's synchronize event. This created four parallel runs (two workflows × two triggers) for a single change.
- Updated `.github/workflows/playtest.yml` so the push trigger remains for `rebuild/core-editor`, while this active fix branch is validated through its pull-request event.
- Updated `.github/workflows/playtest-validation.yml` so the push trigger remains on `main`; this active fix branch is validated through its pull-request event.
- Trigger updates: `d4222aab85728b6ee0252dd47fa39ecbdf65948f` and `2b5e181138a526a9e772745d03335465fa2ca194`.
- Expected effect: one smoke run and one validation run per PR commit instead of duplicate push and PR runs. Manual workflow dispatch remains available for smoke tests. No change to test coverage or product code.
- Latest visual-edge refinement and its new assertion are committed in `31ff3fceffe40aaf391b963a920cd2c6f40df574` and `544006a7571aacec3daf79d40c88e1798c8b2417`. Their exact-head runs were still executing when the trigger correction was made; final acceptance must use the newest pull-request runs after the trigger change and master-document update.
- PR #2 remains open and draft, unmerged and undeployed. No spending or paid services.

### Exact-head CI acceptance and visual review — 18 December 2026

- Latest candidate commit `5785b2bca27f580e4e0a348d1b03c93f3467e99b` passed both pull-request workflows: Playtest smoke run `50312146443` and Playtest validation run `50312146397`. Both jobs completed with conclusion SUCCESS.
- Smoke logs explicitly report PASS across desktop, tablet and iPhone-sized Chromium profiles, including navigation, touch depth painting, smooth shoreline rendering and editing controls, finished-lake toggle, swim placement, single-fish stocking, fishery cashflow, day progression, three starting plots and empty new-lake start.
- Validation completed HTML/inline JavaScript checks and the desktop/tablet/iPhone layout and interaction suite. The legacy 40 × 32 to 80 × 64 migration fixture remains part of the validated branch history; the current editor uses an 80 × 64 saved grid and a raster-interpolated colour surface, with discrete grid rectangles retained as hidden diagnostics.
- Downloaded and inspected the 21-image validation artifact `17232583466`, including iPhone, tablet and desktop Depths editor screenshots. The thin continuous shoreline edge is correctly aligned to the canonical shoreline and no longer uses the former dashed pattern.
- Visual review still identifies a product-quality gap: the current 3.5 m brush test produces a large, fairly uniform teal patch with soft edges. It proves the raster surface is rendered, but does not yet communicate convincing bathymetric contours or distinct lake-bed composition. The pale shoreline edge is also still visually prominent against the scenic water. Passing automated checks is not equivalent to visual sign-off.
- Next depth milestone: improve depth-surface readability with a restrained, legible depth legend/contour treatment and clearer depth transitions; make the shoreline guide less visually dominant outside active editing; then add explicit tests for palette/legend correctness, clipping at concave shorelines and islands, brush interpolation, persistence, undo/redo and per-lake isolation. Do not introduce decorative overlays that obscure the lake image or make brush depth hard to interpret.
- The current 80 × 64 grid is still a 2D interpolated elevation field, not a true 3D underwater mesh or complete terrain simulation. Gravel bars, silt, weed beds and other habitat/material features remain to be implemented as distinct, player-editable systems.
- Physical iPhone/iPad Safari acceptance remains outstanding; Chromium device profiles are not a substitute.
- PR #2 remains open and draft, unmerged and undeployed. No spending or paid services.

### Depth editor visual-guidance refinement — 18 December 2026

- Following the successful exact-head CI and screenshot review, the depth editor now includes an accessible shallow-to-deep colour legend. Its gradient matches the depth renderer's existing sand/green/teal/blue palette and labels the shallow and deep ends in metres.
- The depth shoreline guide has been changed from a pale gold 3.5-unit, 0.88-opacity edge to a cool neutral 2.25-unit, 0.62-opacity guide. It continues to reuse the canonical construction shoreline path; no geometry, clipping, brush, save or migration logic has changed.
- The browser smoke test now checks that the depth guide remains continuous and restrained, and that the colour legend is present, accessible and actually renders a gradient.
- Code commits: `61dcef766d9f64efeffac3f731176e6d3f89d8f5` (UI) and `35edd1b3648919940213487262357a902104f34a` (regression test).
- Exact-head smoke and validation for `35edd1b3648919940213487262357a902104f34a` are pending; do not treat the change as accepted until both workflows pass and the new Depths screenshots are visually inspected.
- The legend improves interpretation only; it does not add bathymetric contour lines, underwater material layers, or a 3D lake bed. Those remain future work. Physical iPhone/iPad Safari acceptance remains outstanding.
- PR #2 remains open and draft, unmerged and undeployed. No spending or paid services.

### Lake-bed brush continuity correction — 18 December 2026

- The repository already contains distinct lake-bed material types (gravel, silt, clay and weed), a 40 × 32 material grid, lake-scoped saves, erase/clear controls, shoreline clipping and shared undo/redo. This work builds on that existing system rather than creating a duplicate habitat layer.
- Inspection identified a practical input defect: the material brush stamped only the grid cell under each pointer event. Fast finger drags could therefore leave gaps between events, unlike the interpolated depth brush.
- Updated material painting to interpolate every crossed grid cell between pointer events, validate each cell centre against the canonical lake geometry, and draw/save once per event after the interpolated segment. Pointer movement is now ignored when the lake-bed tool is disabled; pointer-up/cancel resets the stroke anchor.
- Regression coverage now performs a long, single-step drag across an interior row on desktop, tablet and iPhone Chromium profiles, then checks every expected cell in the stroke is painted. Existing clipping, persistence, undo/redo, erase, clear and per-lake isolation tests remain in place.
- Code commits: `7fe79ed2835b0d592c58210160f86716b5b8794f` (brush interpolation) and `a3c1c5009e6f05964ced566f5b4919cce8dfcf5a` (continuous-stroke regression).
- Exact-head smoke and validation workflows are pending. Do not accept the change until both pass; review the new screenshots and inspect any browser failures before proceeding.
- This improves painting reliability but does not yet make materials affect fish behaviour, biomass, feeding or habitat suitability. Those simulation links remain future work. Physical iPhone/iPad Safari testing is still outstanding.
- PR #2 remains open and draft, unmerged and undeployed. No spending or paid services.

### Brush-script validation correction — 18 December 2026

- The first interpolated-brush candidate failed the HTML inline-script parser because a literal escaped newline was inserted into the script. This was a real syntax failure, not a test-environment issue; the browser suite was correctly blocked.
- Corrected the stray escape and corrected the fallback shoreline point parser's whitespace regular expression. The final source correction is commit `53b8fe1b61c802a6b0ea181217dc98bde03b3f8b`.
- The intermediate failing runs are retained as evidence and must not be reported as passes. Exact-head validation and smoke workflows have been queued for the corrected commit; acceptance is pending their results.


### Exact-head brush validation and ecology audit — 18 December 2026

- Corrected source head: `ea6c7b141150222ad46e4e849d285a58bbb54ce8`.
- Playtest smoke workflow run `50314560187`: SUCCESS. Browser smoke completed for desktop, tablet and iPhone-sized Chromium; visual evidence uploaded.
- Playtest validation workflow run `50314559750`: SUCCESS. HTML/inline-JavaScript validation, Chromium installation and desktop/tablet/iPhone-sized smoke completed; visual evidence uploaded.
- Artifact `carp-tycoon-visual-playtest` (`17235407066`) reviewed: 21 screenshots covering initial, four preset, finished-lake and depth-editor views across desktop, tablet and iPhone-sized profiles. The finished aerial presentation is clean with no non-georeferenced editable outline. The four editable presets remain deliberately simplified water silhouettes; they need a later natural-shape/art pass. The visible depth patch in the depth-editor captures is the smoke suite's test paint, not evidence of a finished art treatment.
- **Ecology clarification:** the earlier brush note saying lake-bed materials do not affect fish behaviour/management was too broad and is superseded. The existing `lakeBed()` calculation reads the active lake's material grid and derives gravel/silt/clay/weed proportions plus a foraging factor. The day-advance simulation uses that factor in natural nutrient breakdown, water-quality recovery and natural carp growth. This connection already exists; the next task is to strengthen direct regression coverage and review the balance, not build a duplicate ecology system.
- Current gap identified for follow-up: the ecology calculation's material proportions are currently normalised over painted cells, rather than all valid lake-bed cells. This may let a very small painted patch represent the entire lake bed. Treat this as a modelling issue to validate and correct with a controlled regression before claiming realistic habitat effects.
- Automated Chromium emulation is not physical iPhone/iPad Safari acceptance. No merge, deploy, publish or spending occurred. PR #2 remains open, draft and unmerged.


### Lake-bed area weighting correction — 18 December 2026

- Corrected `lakeBed()` so material ratios are calculated against the valid 40 × 32 grid cells whose centres lie inside the canonical shoreline. Unpainted cells now count as unmapped lake bed rather than being excluded from the denominator; cells outside the lake cannot contribute.
- The summary now reports valid lake-bed area, mapped cells and coverage, alongside material proportions and foraging potential. The valid-area count is cached against the canonical shoreline path and recalculated when the shoreline changes.
- Added an explicit browser regression that compares one weed cell against a fully weed-covered lake bed. It checks the interior-cell denominator, mapped coverage, expected small-patch foraging contribution and full-coverage value.
- Exact candidate `97144b3095c4586711f10d9c2495684ef4c2b20b`: validation run `50315812657` SUCCESS; browser smoke run `50315812684` SUCCESS. The regression executes across desktop, tablet and iPhone-sized Chromium profiles.
- This is a more defensible area-weighting model, not a claim that the ecological coefficients are biologically calibrated. Those values remain prototype assumptions and need gameplay balancing. Physical iPhone/iPad Safari acceptance remains outstanding.
- PR #2 remains open, draft, mergeable, unmerged and undeployed. No spending or paid services.
### Multi-day lake-bed ecology regression — 18 December 2026

- Added a controlled 12-day comparison to the desktop, tablet and iPhone-sized Chromium smoke suite. Both scenarios start from the same fish stock and water state, receive no husbandry actions, and differ only in lake-bed material coverage: entirely unmapped versus fully weed-mapped.
- The test advances both scenarios to day 13 and asserts that the fully mapped weed bed produces higher average carp weight, lower nutrient load and higher water quality than the unmapped bed. It restores the original lake operations/material storage and returns the browser to the map editor after each comparison.
- The first implementation attempt exposed a real test-harness issue: page navigation was attempted from inside a browser evaluation. This was corrected by moving navigation to the Playwright runner. A subsequent pass exposed that the regression left the browser on the Operate tab, hiding a later Build control; the fixture cleanup now explicitly restores the map editor. These failures were retained and fixed rather than waived.
- Candidate 33e838dd15a308310d7679b9a4aa4c2cc246230f: Playtest smoke run 50348093376 SUCCESS; Playtest validation run 50348093270 SUCCESS. The smoke run reports desktop, tablet and iPhone profiles passed.
- Follow-up commit ddbbd0df033a22690a99016b7847efa62b038bc0 adds explicit logging of the numeric 12-day scenario outcomes so future reviews can inspect effect size, not only pass/fail direction. Exact-head workflows for this logging-only commit are pending at time of this update.
- Interpretation is limited: this verifies the current prototype's directional relationships under one controlled scenario. It does not biologically calibrate the foraging coefficients or establish that all material mixes are balanced. Next work is to capture the numeric outputs, add comparisons for gravel/silt/clay and mixed beds, and check for unrealistic runaway growth or water-quality recovery.
- Browser profiles are Chromium emulation, not physical iPhone/iPad Safari acceptance. PR #2 remains open, draft, unmerged and undeployed. No spending or paid services.

### Multi-material lake-bed ecology comparison — 18 December 2026

- Exact tested code/test head: `91e3a0f160c90bcac10ff1c8eecdff0008c9481b`, commit message `test: compare multi-material lake bed ecology over 12 days`.
- Added a controlled 12-day comparison for an unmapped baseline and five bed scenarios: full weed, gravel, silt, clay and an evenly mixed material grid. Each starts from identical fish stock and water conditions, advances without husbandry actions to day 13, and checks the expected ordering in average carp weight, nutrient load and water quality.
- Exact-head Playtest smoke run `50351436274`: SUCCESS. Exact-head Playtest validation run `50351436218`: SUCCESS. Both execute desktop, tablet and iPhone-sized Chromium profiles. Validation reports 20 inline scripts parsed and 191 unique IDs. Smoke reports PASS for navigation, touch depth painting, shoreline rendering, editing controls, finished-lake toggle, swim placement, single-fish stocking, cashflow, day progression, starting plots and empty new-lake start.
- All three profiles returned identical scenario metrics, confirming responsive layout does not change the simulation outcome in this fixture:

| Bed scenario | Average carp weight (lb) | Nutrient load | Water quality |
|---|---:|---:|---:|
| Unmapped baseline | 8.042078 | 13.599369 | 83.360657 |
| Clay | 8.043681 | 13.215724 | 83.456506 |
| Silt | 8.046089 | 12.640258 | 83.600279 |
| Mixed | 8.049915 | 11.727489 | 83.828323 |
| Gravel | 8.053335 | 10.913861 | 84.031597 |
| Weed | 8.056567 | 10.146575 | 84.223294 |

- The directional ordering matches the current prototype's foraging coefficients. The effects are modest over 12 days; the model is not biologically calibrated. In particular, this simple test does not model seasonal weed die-back, spatial habitat mosaics, fish movement or species-specific habitat preferences. Do not infer that full weed coverage is universally optimal in a realistic fishery.
- Visual evidence artifact: `17251037460`, from smoke run `50351436274`; it expires 25 December 2026. Chromium screenshots remain emulation, not physical Safari acceptance.
- PR #2 remains open, draft, unmerged and undeployed. No paid services, spending or deployment. Physical iPhone Safari and iPad Safari testing remains outstanding.

**Updated handover:** The multi-material ecology regression is now implemented and has passed both exact-head workflows. Next, inspect the visual artifact, then move to a separate ecology-design review: check seasonal and habitat trade-offs rather than simply rewarding higher foraging values. Preserve the existing coefficients until a reasoned model change is supported by tests. Continue the cross-layer geometry/persistence audit and arrange physical Safari acceptance only when a stable candidate is ready.

### Visual artifact review and ecology model audit — 18 December 2026

- Downloaded and inspected all 21 PNGs from the exact-head smoke artifact `17251037460` (desktop, tablet and iPhone-sized Chromium; initial, four presets, finished lake and depth editor). This is screenshot review of automated browser profiles, not physical device testing.
- **Finished-lake view:** the aerial presentation is visually attractive and the editable shoreline outline is correctly hidden in this view. The photo remains a fixed scenic presentation layer; it is not georeferenced to the editable lake geometry and must not be treated as proof that a player's custom shoreline, islands or bank layout match the photograph.
- **Preset editor views:** all four shapes are distinct and fit within their land boundaries. They still read as simplified blue silhouettes with regular depth bands and a dashed plot boundary, rather than finished natural lakes. The twin preset has a pronounced narrow waist; woodland has a long sinuous form. More natural shoreline detail, terrain variation, habitat and clearer separation between editor geometry and finished-lake artwork remain art/product work.
- **Depth editor:** desktop, tablet and iPhone captures show the shallow-to-deep legend and a continuous neutral shoreline guide. The test brush produces a conspicuous, broad, nearly uniform teal patch rather than readable bathymetric contours. In the aerial-photo view this patch visually overlaps the central island in the photograph, reinforcing the non-georeferenced-background limitation. Do not misclassify this as a proven clipping defect: current automated checks validate the depth clip against the canonical editable shoreline, while the background photograph is a separate visual asset. The surface still needs a better player-facing depth presentation and an actual custom-lake visual layer.
- **Ecology source audit:** the 120-day calendar cycles through Spring, Early summer, Late summer and Autumn and temperature is calculated from that day index. Current lake-bed foraging remains a fixed weighted sum of material coverage (gravel 0.7, weed 0.9, silt 0.25, clay 0.1); day advance applies that same foraging value to nutrient breakdown, water-quality recovery and natural carp growth. Temperature currently influences heat-related oxygen pressure, but no season-specific weed growth/die-back, substrate oxygen demand, invertebrate production or habitat trade-off is modelled.
- **Design decision:** do not add an arbitrary seasonal penalty or reward to weed simply to create variation. The existing model needs a defined seasonal ecology specification first: distinguish food availability from oxygen demand/cover; state which effects vary by season and temperature; define what the player can observe/manage; and test at least one full 120-day cycle with low/high biomass and mixed substrates. Until then, keep the existing coefficients unchanged and label the system as a prototype.
- **Next implementation focus:** visual depth-surface readability and player-facing construction preview; then a full-cycle ecology design/test fixture. Existing geometry suite already tests shoreline-handle drag, depth/lake-bed clip identity, bank-finish eligibility, swim repositioning, clear/undo/redo and persistence. Add seeded narrow-cove/concave/island edge cases only where they test a distinct unproven failure mode, rather than duplicating existing assertions.
- Artifact `17251037460` expires 25 December 2026. PR #2 remains open, draft, mergeable, unmerged and undeployed. No spending or paid services.


### Full-cycle seasonal continuity and oxygen-drift finding — 18 December 2026

- Exact code/test head: `e362194735ed59776d51fab767212570173e7d9a`.
- Exact-head Playtest validation run `50393880179`: SUCCESS (job `155478697016`). Exact-head Playtest smoke run `50393880058`: SUCCESS (job `155478696208`). Both completed desktop, tablet and iPhone-sized Chromium profiles.
- The new 120-day regression advances through all four seasonal segments and the year rollover, verifies 120 samples, finite ecology metrics, temperature range and no daily temperature jump above 0.6°C. All three profiles passed. Recorded temperature range: 10.5–21.0°C; day 121 returned to 10.5°C. Boundary samples were continuous around days 31, 61, 91 and 121.
- The same annual fixture ended at oxygen 1.5 mg/L (the model floor) and water quality 40.54596/100, from the fixture's initial 8.2 mg/L and 82/100. This is a serious long-horizon simulation warning, not a test failure and not evidence of biological calibration.
- Source audit identifies a likely structural cause: each day applies a fixed `-0.12` oxygen term, while the maximum open-water compensation is only `+0.06` via `(1-h.shelter)*0.06`. Before biomass pressure, heat, shelter and nutrient penalties, the open-water baseline therefore loses at least 0.06 mg/L per simulated day. The model has no explicit natural reaeration/recovery term tied to oxygen deficit or temperature. The fixture has 180 carp and an unmapped bed, so the observed decline also includes biomass and other penalties; do not attribute the whole fall to the baseline term alone.
- Water quality recovery is also limited to `0.12 + bed.foraging*0.08 + h.cover*0.04`, while oxygen, nutrient and density stress subtract from it. This may create a downward spiral once oxygen falls. Need controlled zero-stock, low-stock and high-stock comparisons before changing coefficients.
- **Do not make an arbitrary coefficient adjustment.** Next ecology task: add controlled annual diagnostic fixtures for zero carp/open water, low biomass/open water, current baseline, and high biomass with contrasting substrate/habitat; capture daily oxygen, quality, nutrients and biomass; distinguish baseline drift from density/temperature/habitat effects. Then define a documented oxygen saturation/re-aeration model and seasonal water-quality rules, and set acceptance ranges based on the design before implementing a tuning change.
- The smooth seasonal temperature change and initial default alignment are in source; no ecology coefficients were changed. The annual test proves numerical continuity and finite state only, not sustainable ecology or fish welfare.
- PR #2 remains open, draft, unmerged and undeployed. The two passing workflows use automated Chromium emulation; physical iPhone Safari and iPad Safari remain untested. Artifact links: [validation run](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50393880179) and [smoke run](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50393880058).


### Isolated mobile playtest package — 18 December 2026

- Added a reproducible packaging stage to the PR #2 playtest smoke workflow. It copies the current branch's root `index.html` and local `assets/` into an isolated package, includes a player test route and known-limitations note, creates a ZIP, and verifies the archive with `unzip -t` before upload.
- Exact workflow head: `2066ae99bde4c6a7a95ed80f384ee6541f7561b1` (workflow/package change only; no game source change in this commit).
- Exact-head Playtest smoke run `50397196131`: SUCCESS. Exact-head Playtest validation run `50397196292`: SUCCESS. Both desktop, tablet and iPhone-sized Chromium test suites completed successfully; the smoke workflow also completed package creation and artifact upload.
- Playtest ZIP artifact `17271506079`, named `carp-fishing-tycoon-playtest-build`, expires 25 December 2026. Download: https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/50397196131/artifacts/17271506079
- Screenshot evidence artifact `17271291540`, named `carp-tycoon-visual-playtest`, expires 25 December 2026.
- This package is an isolated test artifact, not a deployment. The live homepage and existing preview were not changed. PR #2 remains open, draft and unmerged. Physical iPhone/iPad Safari remains outstanding. Opening a local HTML file on iOS may restrict browser storage; local-file reload behaviour must not be treated as a definitive persistence acceptance test. A hosted isolated preview is still needed for reliable Safari save/reload testing and requires separate approval.
- The annual ecology diagnostic still shows oxygen reaching the 1.5 mg/L floor and water quality declining to 40.54596/100 in the baseline 120-day fixture. The package README flags this as a known prototype limitation; do not treat the game as release-balanced.

**Updated handover:** The first downloadable isolated playtest candidate is now packaged and its archive and browser workflows pass. Next: user-led iPhone/iPad interaction review, followed by a separately authorised isolated hosted preview for genuine Safari persistence testing. In parallel, run the controlled annual ecology diagnostics before changing any simulation coefficients.



### Annual oxygen balance vertical slice — 19 December 2026

**Player outcome selected:** a sensibly stocked fishery should not lose dissolved oxygen inexorably simply because another day passes. Balanced/open water should naturally recover toward a temperature-dependent saturation level; genuine biomass, heat, shelter and nutrient pressure must still create visible risk. This makes fish health and aeration decisions more credible and gives the player a reason to manage stock rather than fight an unavoidable simulation timer.

**Acceptance criteria agreed before implementation:**
- Zero-stock and low-stock open water complete a full 120-day cycle without chronic oxygen collapse.
- The existing 180-carp baseline remains in a healthy playable range across the seasonal cycle, rather than hitting the 1.5 mg/L floor.
- An intentionally overstocked comparison still experiences materially worse oxygen and water quality than the baseline; natural reaeration must not erase stocking consequences.
- Seasonal temperature continuity, finite state, existing substrate comparisons, individual carp condition, aeration action cost/effect, save/reload and all existing editor/mobile smoke checks remain intact.
- No claim of scientifically calibrated ecology; this remains an explicitly labelled gameplay prototype.

**Six-role review:**
- Player/angler: fewer arbitrary fish-health collapses; aeration remains a useful intervention rather than a permanent tax against a broken baseline.
- Designer/product owner: stocking density remains a strategic trade-off; the model supports short daily sessions and longer-term fishery care.
- Visual/art direction: no scene or art changes; existing water/terrain presentation is preserved while the displayed oxygen and condition indicators become more credible.
- Mobile UX/accessibility: existing large management actions and numeric oxygen/status feedback remain unchanged; automated phone/tablet browser journeys must pass.
- Developer/architect: replace the fixed negative baseline drift with natural exchange toward freshwater oxygen saturation based on current water temperature; retain existing heat, biomass, shelter, nutrient and aeration terms.
- Independent QA/release: annual zero/low/baseline/overstocked fixtures must pass on the exact final commit, with existing seasonal and substrate checks retained; physical Safari remains a separate gate.

**Root cause:** the daily oxygen equation applied a fixed -0.12 mg/L term, while open-water compensation could contribute only +0.06 mg/L before other penalties. Even an empty, unsheltered lake therefore had a negative baseline drift. There was no natural re-aeration term tied to the oxygen deficit or water temperature. The prior 120-day baseline fixture (180 carp, unmapped bed) reached the 1.5 mg/L floor; its total decline also included biomass and other stress, so the fixed term alone was not blamed for the entire loss.

**Implementation:** daily natural surface exchange now moves dissolved oxygen toward a temperature-dependent freshwater saturation estimate using a gradual 0.08 daily exchange factor. Existing aeration boost, biomass pressure, heat, shelter, nutrient and poor-quality penalties remain in place. The test suite now runs four full-year scenarios (0, 20, 180 and 400 carp) and requires baseline recovery while preserving a strong overstocking penalty.

**Validation status:** awaiting exact-head Playtest smoke and Playtest validation after this combined source/test change. No coefficient is described as biologically calibrated. PR #2 remains draft/open/unmerged/undeployed; no spending or paid services.


### Annual ecology fixture isolation correction — 19 December 2026

- The first exact-head run of the oxygen-balance slice printed passing annual results for all four scenarios on desktop, tablet and iPhone-sized Chromium, but both workflows later failed the existing 10lb individual-stock assertion.
- Root cause was test-fixture contamination, not a stock-weight gameplay defect: each annual scenario reloads the page, and the stock module's normal startup reconciliation grows its persisted fish list when the scenario's operations fixture temporarily sets carp to 400. The fixture restored operations and materials but omitted the per-lake stock save. Later stock tests therefore started from an inflated list and the newly added fish no longer had the expected index/name (the test searches for Carp 181).
- Correction: capture the active lake's exact stock storage key and raw save with the other fixture baselines; restore it before the final reload; assert byte-for-byte that the original per-lake stock save is unchanged. This keeps the annual simulation scenarios isolated without changing game behaviour or weakening the 10lb assertion.
- Exact-head result before this correction: annual oxygen scenario outputs passed (empty min/final 7.53/9.98 mg/L; low-stock 7.53/9.98; 180-carp baseline 6.42/8.80; 400-carp overstocked 3.14/5.33 with final quality 55.14 versus baseline 95.29). Both complete workflows failed only at the downstream individual-stock name/weight assertion on all three profiles due to fixture contamination.
- New exact-head CI is required after this fixture correction. The oxygen implementation remains a gameplay prototype, not a scientifically calibrated model.



### Finished-scene saved-layer rendering — 19 December 2026

- **Feature commit:** `96fe5a579739b90424c7f784d53d01fe4ba024b5` renders each active lake's saved bank finishes (grass, gravel, reeds and timber), saved access paths, and saved lake-bed material grid in the custom finished scene. Lake-bed materials are clipped to the editable shoreline. The implementation reads per-lake storage keys; it does not replace the existing editor layers.
- **Initial feature validation:** Playtest smoke run `50532675638` and Playtest validation run `50532675674` both passed on the exact feature commit `96fe5a5`. This was before the additional finished-scene regression assertion.
- **Regression commit:** `ac9ab49388929cfeba124ff6787240b680dac628` added assertions for all three rendered saved layers. Both workflows then failed on all three Chromium profiles because the assertion ran immediately after the initial depth/shoreline checks, before the test had created any bank finish, access path or lake-bed material. The scene correctly had no corresponding saved data at that point. The failure is therefore a test fixture/order defect; it is not evidence that the feature renderer failed with populated saved data.
- **Correction:** `9125c77d0faa470fffe70043c05c78f32e4931e4` seeds a temporary, valid per-lake bank cell, access path and in-water lake-bed cell before the finished-scene audit. It restores the original storage values and reloads the editor before continuing with the real paint/undo/redo/persistence tests. No production game code was changed for this correction.
- **Current exact-head CI:** Playtest smoke run `50535220789` and Playtest validation run `50535220797` are running on `9125c77d0faa470fffe70043c05c78f32e4931e4`. Do not mark the regression fixed or the feature validated until both complete successfully.
- **PR/release state:** PR #2 remains open, draft, unmerged and undeployed. The live build remains untouched. No hosting, spending or paid services were authorised.

**Next actions:** Check both exact-head workflows. If either fails, inspect its logs and fix the first real cause without weakening assertions. If both pass, review the newly uploaded finished-scene screenshots and retain the outstanding physical iPhone/iPad Safari acceptance gate. Then continue the highest-value visual work: make the player-authored lake construction and underwater depth surface read as a natural, coherent environment rather than a simplified colour grid. Keep the known ecology limitation and the 120-day oxygen-balance prototype qualification in view; do not change ecology coefficients without the agreed controlled evidence.


### Individual growth single-source correction — 19 December 2026

- **Code commit:** `fa1dc87b4fa2ae0297fd890c621b6ea8dc509558` removes a duplicate listener that independently scaled every living fish when `cft:fishery-day-closed` fired.
- The individual-stock module already applies per-fish growth once from the before/after operations state in its `#opsAdvance` handler, including normalised size/condition factors. Keeping the event listener as well meant one simulated day could apply growth twice and make individual stock diverge from the operations average.
- The event remains available for other consumers; individual weight/previous weigh-in/lifetime growth now have one update path.
- **Validation:** the latest exact-head CI runs for the preceding stock update (`50545205527` and `50545205506`) were still in progress at review. No CI run had yet been returned for `fa1dc87`; therefore this correction is committed but not yet independently verified. Do not mark it passed until new exact-head browser and validation runs complete.
- **Release:** PR #2 remains draft/open/unmerged/undeployed. Automated Chromium coverage is not physical Safari acceptance.


### Real catch-and-weigh interaction — 19 December 2026

- **Implementation commit:** `a24f37e046aefdb14604041a9d107c951d721cf7` replaces the illustrative catch counter with an individual-stock-backed interaction.
- Landing now selects a living carp from the active lake, increments that fish's recorded catch count, and stores the catch day and landed weight. The selection prioritises fish with fewer recorded catches, then lower weight, making the first catch deterministic for regression testing.
- Weighing requires a pending landed fish, records a timestamp against that same individual, and reports its name, type and actual weight. A second weigh action without a new landing is rejected. If the lake has no living carp, landing is rejected without changing stock.
- Catch and weigh details are part of the existing per-lake stock save and therefore persist across reload. No new paid service or external dependency was introduced.
- **Regression test commit:** `a01a7584c99e3358e681af56a145b9b48d11cb0f` adds browser assertions for individual fish identity, exactly one catch increment, actual weight, weigh-in timestamp, reload persistence and rejection of a duplicate weigh action.
- **Validation status:** exact-head CI has not yet returned for the regression-test commit. The feature is implemented and regression coverage is committed, but it is not marked verified until the new Playtest smoke and Playtest validation workflows pass. Physical iPhone/iPad Safari remains a separate acceptance gate.
- **Release:** PR #2 remains draft/open/unmerged/undeployed. The live build remains untouched.



### Catch workflow recovery and test-navigation correction — 19 December 2026

- **Source commit:** `08fa43f8605ab40a3d99b65703358a6211754fa8` persists a pending landed-fish marker on the individual stock record. Reloading between landing and weighing now restores the same pending fish rather than losing the session state. Weighing clears the marker and stores its timestamp.
- **Regression commit:** `c834d3e979789a9496ed22eb4d2d214fdc46479f` updates the browser journey to navigate explicitly to Walk the fishery, verify that a second fish cannot be landed while one is pending, reload before weighing, weigh the same fish, reload again and verify the completed record. It also checks that a second weigh without a new landing is rejected.
- This closes a real usability gap found during test review: a player could previously lose the pending weigh-in by reloading after landing. The catch count and weight remain saved, but the game now also restores the pending action.
- **Validation status:** no exact-head CI run has yet been returned for the latest branch head. The earlier workflows remain in progress on an older commit and cannot validate these subsequent changes. Do not call this verified until a fresh smoke and validation run complete successfully.
- **Release:** PR #2 remains draft/open/unmerged/undeployed; live build unchanged.




### Latest CI reconciliation and catch workflow status — 19 December 2026

- Current PR #2 head reviewed: `927bbeb13d4df45bb86bd7b3b3beeca0774bc9f3`. PR remains open and draft, with no merge or deployment.
- The two previously long-running workflows have now completed successfully: Playtest validation run `50545654889` and Playtest smoke run `50545654902`. Their job summaries show all steps completed successfully, including HTML/inline JavaScript validation, desktop/tablet/iPhone-sized Chromium smoke coverage and isolated playtest packaging.
- Important qualification: both successful runs belong to the earlier commit `2fc9dcad97a43c07c0f90062be9fb0425c9a5b31`, not the current PR head. A fresh lookup for the current head returned no pull-request or push workflow runs. Therefore these successes do not verify the subsequent individual-growth correction or catch-and-weigh/reload changes.
- Workflow configuration review confirms both workflows listen for pull requests targeting `main`; the smoke workflow also supports manual dispatch, while its push trigger is restricted to `rebuild/core-editor`. The connected GitHub actions available in this working session do not expose a workflow-dispatch operation. Do not claim that manual dispatch was attempted or that exact-head validation passed.
- Next gate: obtain fresh exact-head Playtest smoke and Playtest validation runs after a branch update; inspect both outcomes and fix genuine failures without weakening assertions. Then review uploaded visual evidence. Physical iPhone Safari and iPad Safari remain separate acceptance gates.
- The catch-and-weigh feature, pending-fish reload recovery and single-source individual growth correction remain implemented but not independently verified on the latest head.
- PR #2 remains draft/open/unmerged/undeployed; the live build is untouched. No paid hosting, services or spending have been authorised.



### Active-branch CI trigger repair — 19 December 2026

- Root cause of the missing exact-head push runs: the Playtest validation workflow only listened for pushes to `main`; the Playtest smoke workflow only listened for pushes to `rebuild/core-editor`. Both had pull-request triggers, but no active-branch push trigger.
- Updated both workflow push branch lists to include `fix/mobile-editor-feedback-2026-12-17`. This makes subsequent branch commits trigger the same validation and smoke suites directly, without relying on the pull-request event integration.
- Workflow commits: `c9ea7fb4cbe18e71dee282e8f59a28aafba2e91c` (validation trigger) and `eff17b976ff92f40f931eb3c63450670c7164405` (smoke trigger).
- Observed new push-triggered runs: Playtest validation `50546633683` on the first workflow commit and Playtest smoke `50546636272` on the second workflow commit. At the time of this note, validation was in progress and smoke was queued/in progress. These are workflow-trigger checks; they do not yet establish application test success.
- Next gate: wait for both runs to finish and inspect job conclusions/steps. Then confirm a later current-head push triggers both workflows on the same exact commit. Keep PR #2 draft/open/unmerged/undeployed; physical iPhone/iPad Safari remains outstanding.


## CI failure investigation and player-access correction — 19 December 2026

- Exact-head runs on `e0261496ad0a06b7cc50480b61b60d2699483379` completed but both failed in the shared browser smoke journey: validation run `50546659127`, smoke run `50546659136`.
- Both failures were the same reproducible timeout at `scripts/playtest-smoke.cjs:587`: the test attempted to click `.nav [data-go="walk"]`, but the actual navigation only exposed Overview, Build, Depths, Group, Operate, Stock and New game. The Walk the fishery pane and its landing/weighing controls existed in the HTML but had no navigation entry. This was a genuine player-facing discoverability/accessibility defect, not a reason to weaken or skip the test.
- The runs reached and completed the preceding stocking, individual growth and annual ecology checks. The failing step was the first attempt to enter Walk the fishery. Both runs uploaded visual artifacts despite failure; the isolated playtest ZIP was skipped because smoke failed.
- Fix committed: `c49cbd3d82db0a4a41268b87dd059001f4de6b64` — added a persistent Walk entry to the bottom navigation, making the existing catch-and-weigh gameplay reachable and satisfying the existing smoke journey's intended route. No test was changed or weakened.
- Next gate: fresh validation and smoke workflows must pass on the new exact head. Keep PR #2 draft and do not merge/deploy. Physical Safari acceptance remains outstanding.


## Follow-up smoke failure and process audit — 19 December 2026

- After the Walk navigation fix, the desktop smoke journey progressed through the 12-day multi-material ecology comparison and 120-day seasonal oxygen scenarios. The latest smoke run `50546951206` then failed at `scripts/playtest-smoke.cjs:613` because it attempted to click `#opsTest` while the Walk pane was still active and the Operate pane was hidden. This was a test-navigation sequencing defect, not a water-test gameplay failure.
- Corrected the smoke journey to return explicitly to the Operate pane before water-test and aeration checks. Commit: `71506f02178459fae4a0ecca16a95431b07d1e10`. No assertions were removed or weakened.
- The validation workflow and smoke workflow were both retriggered on the previous docs head; those results are superseded by the new test correction and must not be used as proof of the current head.
- Process audit: too much status polling, insufficient log inspection, and premature movement between features. Revised approach: batch repository/CI inspection, inspect the failing log before editing, make one targeted correction, then verify the new exact head. Do not create doc-only commits solely to trigger CI; use a real source/test correction as the trigger.
- Branch comparison remains diverged from `main` (446 commits ahead, 30 behind at the time of inspection), merge base `6fa21b8669f1d91485aff02e3e4f503ef31bfbdd`; PR #2 remains draft and mergeability false. Do not merge/rebase blindly. Investigate branch history and safe integration options after the test gate.


---

## Finished-lake aquatic habitat slice — 20 December 2026

**Player outcome:** the finished view must show the habitat the player actually placed. The renderer already rebuilt saved trees, bank finishes, paths, lake-bed materials, depth and swims, but its vegetation pass explicitly skipped `reeds` and `lilies`; both could be placed and persisted yet disappeared from the player's finished-fishery inspection.

**Acceptance criteria:** saved lilies appear as distinct aquatic plants inside the active shoreline; reeds appear as bank-margin clumps; both are rendered above the water/edge without restoring editor overlays; rendering reads the active lake's saved landscape and does not mutate persistence; the browser regression exercises the visible finished-view route and fails against the previous renderer; existing finished-view, per-lake, editor, mobile and save/reload tests remain intact.

**Implementation:** added a dedicated, lightweight SVG aquatic-habitat layer. Lily pads and small blooms are drawn only for positions contained by the canonical shoreline; reed clumps are drawn only outside the water and within the existing 48-unit bank margin. The existing 180-object rendering cap remains in force. The finished-view limitation notice now accurately includes habitat. No new diagnostic API or persistence format was introduced.

**Validation:** pending exact-final-head Playtest smoke and Playtest validation. This work changes presentation only; it does not claim new habitat simulation, ecology calibration, physical Safari acceptance or production art approval. PR #2 remains open/draft/unmerged/undeployed; no spending or paid services.


### Exact-head CI investigation — 20 December 2026

- Current PR-head CI on the previous branch state failed both Playtest smoke run `50547208061` and Playtest validation run `50547207799` across desktop, tablet and iPhone-sized Chromium. The failures were identical: `decorative swim/walk tabs remain in navigation`.
- Reproduction/evidence: both workflow logs reach the end of the construction, habitat, ecology and Walk gameplay checks, then fail this assertion on all three profiles. The source contains one deliberate persistent `.nav [data-go="walk"]` button labelled “Walk”; it was added to expose the existing catch-and-weigh gameplay. There is no `.nav [data-go="swims"]` control. The test still required both selectors to be absent, contradicting the accepted product navigation and the later Walk gameplay checks.
- Root cause: stale negative test assertion left behind after adding the persistent Walk route. This is not a product navigation defect. Correction: assert exactly one visible, enabled, clearly labelled Walk navigation entry and assert the obsolete decorative Swims tab remains absent. No product behaviour was removed and no assertion was weakened; the test now protects the intended route.
- The follow-up smoke navigation correction from the prior closeout is retained: the test explicitly returns to Operate before water-test/aeration checks. The earlier `#opsTest` timeout was a test sequencing issue; this newer failure was a separate stale assertion.
- The correction and the finished-lake habitat regression are batched on the isolated work branch. Final exact-head smoke and validation are required before any task is marked validated. Do not use the previous failed runs as acceptance evidence.


### Match-result reload regression diagnosis — 22 December 2026

- Exact current PR head before correction: `8cfd4bead59415e9b0b39df57f55e73cf900c450`. Both exact-head workflows failed: smoke run `50908779049` and validation run `50908779119`.
- Reproduction: the Match Lake event correctly resolves on day 7, records four catches, stores one result with a £25 payout, and persists the event in the Match Lake's lake-scoped stock record. After a full page reload, the application correctly returns to its default active water. The smoke test then inspected the match-results DOM without re-selecting the Match Lake. The DOM therefore correctly showed the default water's empty results message while the test read the Match Lake's persisted event record.
- Root cause: test journey omitted the player-visible lake re-selection after reload; this is not evidence of lost Match Lake event data or a product persistence defect. The application already calls `render()` on lake change, and `render()` calls `renderMatchEvents()` from the active lake's loaded stock state.
- Correction prepared: after reload, the regression now re-selects The Match Lake, waits for the lake-change restore/render path, and then asserts both persisted event/catch records and the visible “Recent match results” presentation. The assertion is preserved; no test was weakened. This represents the actual player journey when returning to a different water.
- Six-role acceptance: player sees their own water's results again after returning; match-water identity and event history remain lake-scoped; the results panel remains readable and uses the existing UI; no persistence schema or production diagnostic API is added; regression covers reload plus lake re-selection across desktop/tablet/iPhone Chromium.
- Validation status: the source/test correction must pass both complete workflows on its exact final head before this slice can be called complete. Physical Safari remains unverified.


---

## Product direction decision — 22 December 2026

### Decision: build the fishery-management tycoon; exclude playable angling

The user has decided to proceed with building the game and judge its quality and competitiveness from a playable product, rather than continue delaying implementation for further market research.

**The game will not include actual playable fishing.** Do not add casting, tackle selection for a fishing session, bite indication, striking, reeling, landing fish, or other direct angling-session mechanics. The user explicitly considers these mechanics a substantial scope increase that would be difficult to make convincing unless executed to a very high standard.

The product remains a carp fishery ownership and management tycoon. Its core experience is building/developing a fishery, managing stock and fish welfare, maintaining water and habitat, operating swims and facilities, attracting/servicing anglers through business systems, and progressing/expanding the business. Anglers are customers represented through fishery operations and outcomes; the player does not take control of an angler to fish.

### Rationale
- Concentrates development effort on one coherent game rather than combining a tycoon with a second fishing-simulation game.
- Avoids a large set of high-fidelity mechanics whose quality bar would be difficult to meet.
- Protects the management loop, mobile usability and achievable £0-first development scope.
- Allows the game to be judged on the quality, depth and feel of its actual intended genre.

### Product and implementation implications
1. Treat fishery management as the primary and only gameplay pillar.
2. Do not use a playable fishing-session loop as the proposed differentiator or roadmap dependency.
3. Existing catch-and-weigh / Walk gameplay must be reviewed against this decision. Do not expand it into a fishing minigame; retain, simplify or remove it only after inspecting its current role and dependencies.
4. Prioritise coherent management decisions, believable stock/ecology, meaningful fishery operations, progression, attractive environments and clear mobile UX over feature count.
5. Keep the existing branch/PR and historical work safe. Do not merge, deploy or overwrite the live build as part of this direction change.
6. Build in controlled, testable slices. Report actual implementation and validation separately; automated Chromium success is not physical Safari acceptance.
7. Competitor research can inform quality and prioritisation, but is no longer a gate that prevents all development.

### Next execution phase
- Reconcile the current code and active PR with this decision, especially the Walk/catch-and-weigh route.
- Define the smallest complete management-first playable loop and its acceptance criteria.
- Identify which existing systems are sound enough to retain and which are costly distractions.
- Implement and test the next highest-value management slice on an isolated branch.
- Review the playable experience and then make evidence-based improvements.

**Status:** agreed product direction; implementation reconciliation and next-slice planning required. No claim is made that the current build already conforms fully to this decision.


---

## Pre-designed lake quality standard — 23 December 2026

### Decision: pre-designed lakes are a core product-quality requirement

With the game defined as an out-and-out fishery management tycoon, its pre-designed lakes must be exceptionally well designed. They are not disposable scenery or a minor starting screen: the lakes establish the player's attachment to the fishery, provide the physical context for management decisions, and are a major part of the game's perceived quality.

“Perfect” means deliberately composed, internally believable, visually polished and free of obvious layout or placement defects. It does **not** mean every lake should be easy, symmetrical, uniformly attractive or without realistic imperfections. Distinctive challenges and character are desirable when they are intentional.

### Acceptance principles

1. **Hand-designed identity:** each pre-designed lake must have a recognisable identity and coherent overall composition. Avoid procedurally assembled layouts that look generic or accidental.
2. **Distinct management challenge:** lakes should differ in meaningful ways, such as size, depth profile, habitat, access, capacity, maintenance demands or operational opportunity. Do not create superficial variants of one template.
3. **Believable underwater structure:** shelves, drop-offs, deeper areas, channels, bars, gravel, silt and weed should form plausible underwater terrain and habitat. Features must make sense together rather than being scattered decoration.
4. **Natural shoreline and access:** banks, swims, paths, pegs, facilities and service access must fit the lake's shape and one another. No visibly awkward peg placement, broken shoreline transitions or construction artefacts.
5. **Visual coherence:** shorelines, water, terrain, vegetation, swims and facilities should read as one convincing place. The lake should remain attractive from the actual mobile gameplay camera and viewport, not only in an editor.
6. **Gameplay relevance:** physical characteristics should support management decisions and consequences, including stocking capacity, oxygen demand, habitat condition, weed/silt control, maintenance and fish welfare.
7. **Reliable implementation:** each supplied lake must load, display and behave consistently across supported mobile layouts, with no clipping, misplaced objects, broken boundaries or save/load discrepancies.

### Production rule

Treat each starting/pre-designed lake as a designed level that needs its own review and acceptance, not as a quick example generated to fill a menu. Do not add more lakes until the existing set meets the standard. Prioritise a small number of excellent, distinct lakes over a large catalogue of mediocre ones.

The player may eventually reshape or develop a lake through management/building systems, but that does not lower the quality bar for the authored starting waters. Any editable construction tools must preserve believable results and must not force the player to repair basic defects in the supplied design.

### Status

**Agreed product-quality requirement.** The current pre-designed lake set has not yet been independently audited against these criteria. This entry records the standard; it does not claim the existing lakes already pass.


---

## Competitor lake catalogue and content strategy — 23 December 2026

### Market observation

The user reports that the competing Carp Tycoon app offers approximately **50 lakes**. Treat this as a user-supplied competitor observation, not an independently verified current store count. It indicates a meaningful breadth/content advantage and potentially substantial progression and replayability.

### Decision: quality-first catalogue, designed for later scale

Do not attempt to match 50 lakes immediately. The project is not currently in a position to produce and validate that volume to the agreed lake-quality standard. Rushing to match the count risks multiplying repetitive or weak environments.

The initial target remains three genuinely distinct starting fisheries:
1. **Match Lake** — competition-oriented layout, fair swim spacing, suitable access, varied productive features and match operations.
2. **Specimen Lake** — lower swim density, secluded areas, distinctive underwater structure, carefully managed stock and specimen-fish development.
3. **Day-Ticket Lake** — accessible and welcoming venue, varied fishing areas, balanced facilities, customer experience and sustainable regular income.

These are design identities, not cosmetic skins. Each must have its own original shoreline, scale, depth profile, lake-bed composition, habitat, swim/access plan, stocking profile and management challenges.

### Expansion strategy

- Build and validate the three starting lakes first.
- Establish a repeatable lake-design dossier and production pipeline covering aerial layout, bathymetry, lake-bed materials, habitat, swims/access, stock assumptions, management implications and visual/mobile acceptance.
- Use that pipeline to add unlockable lakes with genuinely different geography and operational challenges.
- Expand progressively. A larger long-term catalogue is desirable, but no fixed 50-lake launch commitment is made.
- Reusable technical systems and art assets are acceptable; repeating the same lake layout with superficial changes is not.

### Competitive positioning

The competitor's reported 50-lake catalogue is a content-volume benchmark. It is not evidence that our game must launch with 50 lakes, nor that three lakes alone will be sufficient for long-term retention. Our initial quality advantage is a hypothesis to test, not a proven market advantage.

### Next execution

1. Build reference dossiers from real match, specimen and day-ticket fisheries, separating documented facts from design estimates.
2. Write the three original lake briefs and establish their distinct physical and operational identities.
3. Audit the current four schematic terrain presets and three named new-game waters against those briefs; do not assume the current presets are finished authored lakes.
4. Prototype and review the Day-Ticket Lake to establish the production and acceptance process, then apply the same standard independently to the other two.

**Status:** agreed content strategy. The approximate 50-lake competitor count is user-reported; no claim is made that the current project has completed or validated its three target lakes.


---

## Pre-release catalogue expansion gate — 23 December 2026

### Decision: three lakes prove the production capability; they are not the assumed release catalogue

The first three authored fisheries (Match, Specimen and Day-Ticket) are the initial proof of quality and repeatability. They are not a commitment to release with only three lakes.

If the project demonstrates that it can consistently design, build and validate three excellent, genuinely distinct lakes, the catalogue should be expanded **before release**. The competitor's user-reported catalogue of approximately 50 lakes remains a breadth benchmark, not an automatic target or a fixed release requirement.

### Evidence required before expansion

- All three lakes independently pass the agreed design and implementation acceptance standard.
- Their differences are meaningful across shoreline, scale, bathymetry, lake-bed materials, habitat, swim/access layout, stocking and management challenge.
- The design/build process is repeatable, documented and produces consistent quality rather than one exceptional result and two weaker ones.
- Mobile presentation, loading, save behaviour and gameplay consequences are validated for each lake.
- Actual effort and production bottlenecks are understood well enough to estimate the cost of further catalogue expansion.

### Release planning implication

Do not lock the release catalogue at three. After the three-lake proof, make an evidence-based pre-release expansion plan, choosing a realistic number and variety of additional lakes based on production capacity, quality and available time. No fixed release count is approved yet.

**Status:** agreed release strategy. Three is the initial quality proof; catalogue expansion is expected to be considered and pursued before release if that proof succeeds.


---

## Starter lake reference research — 23 December 2026

### Evidence standard

The following are real-world reference points, not templates to copy. Published venue facts are separated from our proposed game-design interpretation. Public venue pages do not provide complete surveyed bathymetry for every lake; where a reliable depth map is unavailable, the game's depth plan must be labelled an original design estimate rather than presented as a real-world fact.

### 1. Match Lake — Willows Match Lake (Albans Lakes)

**Published reference facts:** Drennan's fishery profile describes the Match Lake as approximately 6 acres, with depths of 3–20ft, around 40 swims, margins, bars, plateaus and shelves, and more than 8,000 carp in the 2–6lb range plus a good head of silverfish. Source: https://www.drennantackle.com/fisheries/willows-lakes/ . This is a secondary fishery profile and should be treated as a reference snapshot, not a current stock audit.

**Design interpretation for our original Match Lake:** Build a competition venue where peg fairness, swim spacing, access and repeatable match operations matter. Use a mix of open water, shelves, bars and margin features, but avoid making every peg equally productive by flattening the lake into a uniform bowl. Match pressure should create operational trade-offs: higher activity and stock density increase oxygen demand, feeding pressure and maintenance requirements. A clear, safe route around the water and sensible match-day capacity are gameplay features, not decoration.

**Not established by the source:** exact contour positions, detailed substrate map, current fish count and seasonal oxygen profile. These must be authored as game design, not claimed as real Willows survey data.

### 2. Specimen Lake — ADH Fisheries Specimen Lake

**Published reference facts:** The official venue page describes a mature 3-acre lake with three bays, five islands, two gravel bars, a clay bed with imported gravel features, weed, eight swims and depths from 4–10ft. It also describes a history of changing the swim count and modifying the lake over time. Source: https://www.adhfisheries.uk/specimen-lake/ .

**Design interpretation for our original Specimen Lake:** Prioritise low swim density, secluded banks, meaningful underwater features and a carefully managed stock profile. Islands and bays should create distinct habitat and access conditions rather than simply decorate the water. A clay-dominant bed interrupted by selected gravel bars gives the player a clear substrate-management and habitat story. Stocking and growth should reward patience and disciplined biomass/welfare management.

**Not established by the source:** a full bathymetric survey, exact gravel-bar coordinates, detailed silt thickness or weed coverage. Our lake map must be original and any depth contours beyond the published 4–10ft range are design choices.

### 3. Day-Ticket Lake — St Johns Lake, Linear Fisheries

**Published reference facts:** Linear Fisheries describes St Johns as an 18-acre gravel pit and a long-established day-ticket water. Its published page emphasises a substantial carp stock and a strong reputation as a destination water. Source: https://www.linear-fisheries.co.uk/index.cfm?fuseaction=waters.waterinfo&watername=St+Johns+Lake . Linear's day-ticket information also describes a wider venue operation with bailiff patrols and shared facilities serving several waters: https://www.linear-fisheries.co.uk/index.cfm?fuseaction=main.dayticketwaters .

**Design interpretation for our original Day-Ticket Lake:** Make this the most accessible and commercially balanced starter venue. It should feel larger and more open than the specimen water, with varied but legible fishing areas, dependable customer access, practical facilities and a sustainable booking/ticket loop. Its management challenge is balancing customer volume, venue upkeep, stock health and reputation—not simply maximising the number of swims.

**Not established by the sources reviewed:** a complete St Johns depth map, exact lake-bed material distribution or verified current swim layout. Do not copy or invent these details; create an original depth/substrate plan and label it as our design.

### Initial design guardrails

- These references inform design principles; all three in-game lakes must have original shorelines, contours, substrate layouts, habitat and swim positions.
- Do not infer exact bathymetry from acreage, photographs or marketing descriptions.
- Treat published figures as dated snapshots and re-check before using them as hard balance inputs.
- The aerial silhouette and underwater map must each communicate the lake's identity without relying on labels.
- Management consequences must be designed alongside the physical lake: stocking capacity, oxygen demand, maintenance, access, customer capacity and revenue model.
- A reference dossier is research input, not a substitute for a complete authored lake blueprint or in-game validation.

**Research status:** Initial three-reference pass completed. Next production step is to audit the current starter-water implementation against these requirements and produce the first complete original lake blueprint before building further catalogue content.


---

## Execution plan: three-lake quality proof — 23 December 2026

### Objective

Move from reference research to a playable, management-first fishery product. The three starter lakes are a production-quality proof, not a fixed release catalogue. If the three-lake proof succeeds, expand the catalogue before release.

### Workstream 0 — Baseline audit and scope control

Before significant implementation, audit the current branch and playable build. Record what can be retained, what must be changed, and what should be removed. Cover: lake/site registry and save migration; shoreline and terrain editor; depth-grid painting/rendering; habitat and landscaping; swim placement/access; fish stock model; oxygen/water quality; operations/economics; match simulation; NPC/customer activity; mobile layout and touch behaviour; automated tests and known defects.

Explicit product constraint: remove player-controlled catch/landing/weighing as a gameplay loop. Preserve simulated customer and match activity only where it supports fishery management. Do not add playable angling.

Deliverable: a concise keep/rework/remove audit with evidence, risks and a recommended implementation order. Do not merge or deploy PR #2 as a shortcut; it is still draft and non-mergeable at this checkpoint.

### Workstream 1 — Day-Ticket Lake design dossier

Author a complete original lake blueprint before implementing the lake. It must include:

- intended venue identity, scale and operational role;
- aerial shoreline plan with dimensions/relative scale and clearly positioned features;
- bathymetry/contour plan, with depths explicitly identified as design values unless sourced from a real survey;
- substrate zones and transitions (e.g. clay, silt, gravel, marginal shelves);
- habitat/vegetation and ecological rationale;
- swim positions, spacing, access paths and customer/facility layout;
- initial stock profile and biomass assumptions;
- expected management pressure and gameplay consequences;
- visual identity and mobile readability checks.

The lake must be original. Real venue references inform design principles only; do not copy their layout or invent survey data.

### Workstream 2 — Build and integrate

Implement the approved blueprint in the actual game. Prioritise correct geometry and legibility, then depth/substrate/habitat data, then swim/access/facility placement, then management-system integration. Reusable tools and data structures are encouraged; cosmetic repetition is not.

### Workstream 3 — Validate the first lake

Acceptance checks:

- aerial layout is coherent, recognisable and visually polished;
- underwater map accurately reflects authored contours and substrate zones;
- no swims, paths, facilities or vegetation are misplaced or visibly overlapping;
- lake characteristics influence stocking/biomass, oxygen, water quality, maintenance and customer/business outcomes in a coherent way;
- save/reload and lake switching preserve all authored data;
- core interactions work on iPhone/iPad Safari, including touch controls and responsive layouts;
- automated smoke tests pass on the exact tested commit;
- no player-controlled catch/landing/weighing loop remains.

Do not mark the lake complete based on screenshots or automated tests alone. Record what was actually tested and any remaining limitations.

### Workstream 4 — Match and Specimen

Use the same dossier and acceptance process, but create genuinely distinct physical layouts and management profiles. Do not duplicate the Day-Ticket lake and reskin it.

### Workstream 5 — Catalogue expansion decision

After all three lakes pass, measure actual build effort, defect rate and repeatability. Then set an evidence-based pre-release catalogue target and build additional lakes before release, maintaining the same acceptance bar. No fixed release count is approved yet.

### Immediate next action

Complete Workstream 0: inspect the current branch and produce the keep/rework/remove audit. This is the next concrete deliverable; no further broad ideation is required.

### Change-control safeguards

Keep work on the existing development branch unless a separate branch is justified. Preserve user saves and historical project records. No merge, deployment, publishing, paid service or spending without explicit approval. Update this master document with material decisions, completed work, test evidence and known limitations.


---

## Existing-build audit — 23 December 2026

### Scope and evidence

Reviewed the current `fix/mobile-editor-feedback-2026-12-17` branch's `index.html`, `scripts/playtest-smoke.cjs`, PR #2 metadata and existing master-document decisions. The application is currently a large single-page HTML file with substantial inline CSS/JavaScript; several expected standalone module paths (including `src/site-lake-registry.js` and `src/stock-fishing.js`) do not exist on this branch. The implementation is therefore more tightly coupled than a modular file layout would suggest.

PR #2 remains open and draft, with `mergeable=false` at the audit checkpoint. No merge or deployment is recommended as part of this work. The queried workflow-run lookup for the previously recorded head SHA returned no runs; this is not evidence of a passing current-head CI result. Exact-head validation must be rechecked after the next source change.

### Keep

- **Per-lake save scoping and registry concepts:** the current build has active-lake switching and lake-scoped construction, landscaping, operations and stock persistence. This is valuable foundation, but migration and cross-system consistency need dedicated tests before extension.
- **Shoreline geometry safeguards:** polygon validation, self-intersection checks, point-in-lake tests, nearest-bank placement and swim anchoring are useful editor foundations.
- **Depth editor foundation:** the 80 × 64 depth grid, paint tools, smooth raster rendering and clipping concepts are worth retaining as a starting point. The current implementation should not be treated as a finished bathymetry authoring pipeline.
- **Touch-aware landscape editing:** SVG coordinate conversion, object placement validation, save scoping and undo/redo are useful components to retain after mobile regression.
- **Individual carp identity and match simulation:** persistent individual fish records and simulated match results can support management gameplay. Retain match events as customer/venue operations, not as player-controlled fishing.
- **Existing smoke-test coverage:** tests exercise lake switching, saves, construction, depth painting, landscape placement and some mobile viewport behaviours. Extend and correct them rather than discarding the suite wholesale.

### Rework

- **Lake data model:** the current depth grid is 80 × 64, while the lake-bed material summary reads a separate 40 × 32 grid. These independent resolutions and data paths risk misalignment and inconsistent underwater information. Move towards one explicit per-lake spatial data model (or a documented shared coordinate system) for depth, substrate and habitat layers, with migration and coverage checks.
- **Starter lake creation:** three named waters and four schematic presets are not three authored fisheries. The preset apply function supplies generic shoreline and swim coordinates; it does not deliver finished contours, substrate maps, habitat compositions, facilities, stock profiles or management scenarios. Replace these with three reviewed original blueprints and data-driven lake definitions.
- **Management balance:** the operations model has useful visible loops (feeding, water testing, aeration, stocking and day advancement), but it remains explicitly labelled a prototype. Several role differences are currently simple hard-coded target biomass values rather than fully authored lake profiles. Rework the model so each lake's physical and ecological data drives capacity, oxygen demand, maintenance, customer capacity and financial outcomes coherently.
- **Stock-to-operations integration:** individual carp records and the operations summary coexist, but the operations model also maintains aggregate carp count/average/biomass state. Define a single source of truth or robust synchronisation contract to avoid divergence after stocking, growth, losses and lake switching.
- **NPC/customer activity UI:** the Walk the fishery pane includes player-triggered casting, landing and weighing actions. Rework it into atmospheric customer/venue activity and management-relevant observations; simulated match outcomes can remain.
- **Architecture and tests:** the large monolithic page makes system boundaries and regression ownership difficult. Avoid a risky wholesale rewrite, but extract/define clear data contracts and isolate new lake-definition and management logic as the next features are built. Remove or rewrite tests that currently assert prohibited player-controlled catch/weigh behaviour.

### Remove from the player experience

- Player-controlled `Landing a fish` and `Weighing a catch` actions, their explanatory prompts and their direct stock mutation flow. The smoke test currently expects these actions and must be updated in the same change.
- Any future playable fishing controls. Do not add casting, bite indication, striking, reeling or landing mechanics. NPC/customer simulation and match resolution remain permitted as management abstractions.
- Treating the four terrain presets as finished starter lakes. They may remain as editor experiments or be repurposed, but they must not be presented as the approved Match, Specimen and Day-Ticket designs.

### Priority risks

1. **Spatial inconsistency:** depth and substrate use different grid resolutions and separate storage/rendering paths. This is the highest-priority foundation issue before authoring detailed underwater maps.
2. **Prototype economics/ecology:** current formulas are useful for a playable prototype but are not yet calibrated or sufficiently driven by each lake's authored features.
3. **Duplicated stock state:** individual fish and aggregate operations state need a clear reconciliation rule.
4. **Scope conflict:** existing catch/weigh UI and tests contradict the agreed management-first product direction.
5. **Mobile validation:** Chromium automation is not equivalent to physical iPhone/iPad Safari acceptance; no current physical Safari pass is established by this audit.
6. **Branch/CI status:** PR #2 is draft and non-mergeable. Do not treat its existence or historical test results as a release-ready baseline.

### Recommended implementation order

1. Remove player-controlled catch/weigh interactions and update the corresponding tests, while preserving simulated match results.
2. Define and test a unified per-lake spatial data contract for depth, substrate and habitat; preserve existing saves through explicit migration.
3. Define a single source-of-truth contract for individual stock and operations aggregates.
4. Produce the complete Day-Ticket Lake blueprint and encode it as an authored lake definition.
5. Implement and validate the first lake against the previously agreed acceptance gate.
6. Repeat the dossier/build/validation process for Match and Specimen.

### Audit conclusion

**Do not start by polishing the four existing terrain presets.** Retain the useful geometry, touch, persistence and management foundations, but first resolve the spatial-data and stock-state contracts and remove the prohibited catch/weigh loop. Then build the Day-Ticket Lake as the first fully authored, data-driven fishery. This is a targeted rework, not a recommendation to throw away the whole prototype.

**Status:** source-level audit completed. No source code was changed in this audit. No physical iPhone/iPad Safari validation or current-head passing CI result is claimed.


---

## Management-first implementation — 23 December 2026

### Workstream 1 — Remove player-controlled catch/weigh loop

**Implemented on branch** `work/management-first-day-ticket-2026-12-23`.

- Removed player-facing Casting, Landing a fish and Weighing a catch activity controls from Walk the fishery.
- Replaced the instruction with a management-only description: NPC/customer activity is simulated independently; the player manages the venue, stock and conditions.
- Removed the player `land()` and `weigh()` methods and pending-catch state.
- Renamed the match-only stock interface from `CFTStockFishing` to `CFTStockOperations`; scheduled match resolution remains a simulated venue event.
- Renamed the fish counter from generic `caught` to `matchAppearances`, preserving simulated match participation without presenting it as player catch gameplay.
- Added a load-time compatibility migration: legacy per-fish `caught`, `lastCaughtDay`, `lastCaughtWeight`, `lastWeighedAt` and `pendingWeigh` properties are removed; historical count is retained as `matchAppearances`.
- Replaced catch/weigh smoke assertions with checks that Walk the fishery has no player fishing controls/API and that migrated fish records contain no obsolete catch/weigh fields. Match tests now assert simulated match appearances and persistence.

### Validation state

- Updated both Playtest smoke and Playtest validation workflow push filters to include this branch.
- Exact-head CI is **pending** at this document update; no passing result is claimed.
- Physical iPhone/iPad Safari acceptance remains outstanding.
- No merge, deployment, publication or spending occurred.

### Next work

1. Establish a canonical per-lake spatial contract and migrate the 80 × 64 depth data and 40 × 32 lake-bed material data into a consistent world-coordinate system with explicit resampling and save compatibility.
2. Define stock as the authoritative individual-fish collection; derive operations count, average and biomass from it, or document and test the reconciliation contract where legacy aggregate operations state must remain.
3. Produce the original Day-Ticket Lake blueprint before implementing its terrain and management profile.


## Stock reconciliation implementation — 23 December 2026

### Implemented on the working branch

- Individual live carp records are now the reconciliation source for the Operations aggregate count and average weight.
- Legacy aggregate-only stock is still migrated into individual fish records on load before reconciliation, preserving existing save compatibility.
- After stocking, Operations count and average weight are recalculated from the saved individual fish collection rather than trusting the submitted batch totals.
- After daily growth is distributed across individual fish, the Operations save is reconciled from the resulting individual weights, keeping count, average weight and biomass aligned.
- Added a read-only `CFTStockOperations.getSummary()` interface for the operations stocking event to query the authoritative live stock summary.
- Added browser smoke assertions for exact count/average/biomass agreement after stocking and after daily growth.

### Validation

- Source commit: `7bc16e498f9a3fd2bc2a20c3a3bf71bc9fb580cf`.
- Regression test commit: `4ac688e326bc3336d8aa46925bf70e576a586f0a`.
- Exact-head Playtest smoke and Playtest validation runs are running for `4ac688e326bc3336d8aa46925bf70e576a586f0a`. No passing result is claimed until both finish successfully.
- Physical iPhone/iPad Safari acceptance remains outstanding.

### Remaining work

1. Review the exact-head CI result and fix any genuine regression before extending the data contract.
2. Add explicit per-lake migration and save/reload assertions for legacy aggregate-only stock, zero-stock new lakes and switching between lakes with different stock populations.
3. Continue to the unified per-lake spatial contract for depth, substrate and habitat, with explicit migration and coordinate mapping.
4. Author the Day-Ticket Lake blueprint before building its detailed terrain and management profile.

No merge, deployment, publication or spending occurred.


## Shared lake-bed spatial grid — 23 December 2026

### Implemented on the working branch

- Lake-bed material editing now uses the same 80 × 64 grid dimensions as depth painting, with matching 1000 × 810 world-coordinate cell sizing.
- Legacy 40 × 32 material maps are migrated by nearest-cell expansion: each old material cell fills its corresponding 2 × 2 cells in the canonical grid. Existing 80 × 64 maps are retained unchanged.
- Migration is performed in the lake-bed editor load path and persisted under the active lake's existing material storage key. The original per-lake key and legacy fallback behaviour are retained.
- Finished-lake rendering now reads and draws the canonical 80 × 64 material grid, keeping the material and depth layers aligned on the same world grid.
- The Operations lake-bed summary resamples legacy 40 × 32 material maps into the canonical dimensions before calculating mapped-cell coverage and foraging contribution.
- Updated browser smoke coverage for legacy migration, exact 2 × 2 material preservation, canonical-grid painting, whole-lake coverage and multi-day ecology fixtures.

### Validation status

- Source commit: `45b7a9937d6ea617750976ffca2c50a932403435` (followed by validation hardening in `5edc1635e9ccfd1d917f22456ec01de475bd68a1`).
- Regression test commits: `9f7f3baf64f81eea8631dbb74430c1741a961a91`, `8ee2892cf7e167844c4eefc7fafef310fbcee3e3` and `90c216cfbb5e442732531f937a4fab2b753c2820`.
- Exact-head CI for the final code/test commit must complete successfully before this work is considered validated. No physical iPhone/iPad Safari acceptance is claimed.
- Existing bank-access grids remain 40 × 32; they are a separate bank-side layer and were intentionally not changed as part of the underwater lake-bed/depth contract.

### Remaining checks

1. Confirm legacy material migration, painting, undo/redo, clear, renderer and ecology tests pass on the exact latest commit.
2. Add explicit lake-switch and reload checks that demonstrate material grids remain isolated between lakes.
3. Confirm depth and material cell centres share the same world-coordinate mapping in editor and finished-lake renderer.
4. Proceed to the authored Day-Ticket Lake blueprint only after these spatial and persistence checks pass.

No merge, deployment, publication or spending occurred.

## Spatial-grid completion and legacy isolation — 23 December 2026

### Implemented and validated

- Canonical depth and lake-bed material maps now both use an 80 × 64 grid over the same 1000 × 810 world area.
- Legacy 40 × 32 lake-bed saves expand each old cell into the corresponding 2 × 2 canonical cells, preserving material identity.
- Finished-lake material rendering and Operations coverage/foraging calculations use the canonical grid; Operations also safely resamples valid legacy maps.
- Legacy material fallback is now restricted to the primary legacy lake (the original Willow Meadow or new-game water). Selecting a newly created lake no longer seeds its per-lake material key from the shared legacy key.
- Bank-access data intentionally remains on its separate 40 × 32 grid.
- Existing browser smoke coverage checks legacy material migration, per-lake material isolation and restoration, editor painting/undo/redo, finished-scene rendering and ecology calculations.

### Exact-head CI evidence

- Final source/test head: `0cb945dcaabafd859456a44ac9d23f8e6453ebe8`.
- Playtest smoke run `51301636505`: **success** (desktop, tablet and iPhone-sized Chromium profiles; isolated playtest build and visual evidence packaged).
- Playtest validation run `51301636623`: **success** (HTML/inline JavaScript validation and desktop, tablet and iPhone-sized Chromium layout tests).
- These are automated Chromium device-profile checks, not physical iPhone/iPad Safari acceptance. Physical Safari and visual review on the actual device remain outstanding.

### Next work

1. Author the Day-Ticket Lake as a distinct fishery dossier: original shoreline, spatial scale, bathymetry, substrate, habitat, swims/access, facilities, stock profile and operating/economic challenge.
2. Keep surveyed facts from real venues separate from original design estimates; do not imply that our proposed contours or stock are real-world survey data.
3. Implement the authored lake through the existing construction/data pipeline, then validate visual quality and management consequences before using it as the template for the Match and Specimen waters.

No merge, deployment, publication or spending occurred. PR #2 remains draft.

### Day-Ticket Lake blueprint authored — 23 December 2026

- Added `docs/DAY_TICKET_LAKE_BLUEPRINT.md` as the first original lake dossier.
- It defines the proposed 4.5-acre-style scale, shoreline character, island, bathymetry, substrate, habitat, ten-swim access plan, facilities, starting stock assumptions, management pressure and mobile visual acceptance.
- Proposed dimensions, depths and stock are explicitly marked as original game-design assumptions, not real-world survey facts. Linear Fisheries' St Johns Lake remains a reference for day-ticket venue identity only; its layout is not copied.
- This is a design deliverable, not a claim that the lake is implemented or validated. Next: translate the approved design into a data-driven authored lake definition, render it, and review the actual aerial and underwater screens before balancing stock/economy.


## Bank-access regression and current CI baseline — 23 December 2026

### Exact-head validation

- Tested commit: `212196297b5cd0a6fa6488bba64e29b46136ecb5`.
- Playtest validation run `51351621820`: **success**. HTML and inline JavaScript validation passed, followed by desktop, tablet and iPhone-sized Chromium profile tests.
- Playtest smoke run `51351621903`: **success**. The desktop, tablet and iPhone-sized smoke suite passed; the run also packaged the isolated playtest build and visual evidence.
- The smoke suite includes bank access path completion/persistence, reload restoration, bank-finish erase behaviour, undo/redo and per-lake isolation assertions. The run completed successfully.
- Isolated playtest build artifact: [carp-fishing-tycoon-playtest-build](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/51351621903/artifacts/17670634491).
- Visual evidence artifact: [carp-tycoon-visual-playtest](https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/actions/runs/51351621903/artifacts/17671487276).
- These are automated Chromium device-profile tests, not physical iPhone/iPad Safari acceptance. Physical-device review remains outstanding.

### Current implementation boundary

- The Day-Ticket preset now creates its authored irregular shoreline, ten swims and 80 × 64 depth surface.
- The island remains a blueprint requirement, not implemented lake geometry. It must be represented as a per-lake saved spatial feature, influence the valid-water/depth boundary, render in the aerial and underwater views, and participate in undo/redo and lake switching.
- Bank access remains a separate bank-side layer on its 40 × 32 grid; it is not part of the canonical underwater depth/material grid.

### Next work

1. Implement island geometry and persistence through the construction pipeline, with explicit inside-water exclusion and a shallow shelf/depth transition.
2. Add automated checks for island placement, lake switching, save/reload and undo/redo before visual polish.
3. Review the finished Day-Ticket aerial view at phone scale and only then expand its authored habitat and facility details.

No merge, deployment, publication or spending occurred. PR #2 remains draft.


## Day-Ticket island geometry and placement validation — 23 December 2026

### Implemented

- Island geometry is stored per lake in the construction save, restored on load, cleared with the construction reset/lake switch, and included in the existing editor undo snapshot.
- The Day-Ticket preset seeds its authored island. The rendered map includes a dedicated island layer; the island footprint is excluded from valid water and from depth cells.
- A shallow bathymetric shelf is generated around the island, connecting dry land to the surrounding lake bed.
- The mobile-facing **Place island** tool allows additional islands to be placed, subject to the eight-island cap and a water-margin check.
- Tightened that margin check from four cardinal samples to 32 perimeter samples transformed by the island rotation, reducing the risk of accepting an island that clips the shoreline between sample points.

### Exact-head automated validation

- Baseline preset/save/geometry test commit: `6268b9c585113e256e29b7d796381c4ae6cc48dc`.
- Playtest smoke run `51354606111`: **success**.
- Playtest validation run `51354606121`: **success**.
- Rotated island-perimeter validation commit: `a4aa224a227b5662e2c91ef0b0aa1e1a4cb88706`.
- Playtest smoke run `51356979376`: **success**.
- Playtest validation run `51356979364`: **success**.
- These runs cover the desktop, tablet and iPhone-sized Chromium profiles. They do not constitute physical iPhone/iPad Safari acceptance.

### Remaining acceptance work

1. Add a browser interaction test that places a second island through the visible tool, confirms save/reload, and verifies undo/redo restores the prior island count.
2. Explicitly test island isolation when switching between lakes with different island states.
3. Review island rendering in the finished lake view and improve the current simple ellipse treatment into a more natural shoreline/vegetation silhouette if visual evidence warrants it.
4. Complete physical-device Safari review before treating the mobile experience as accepted.

No merge, deployment, publication or spending occurred. PR #2 remains draft.


## Planted island visual pass — 23 December 2026

- Commit: `9d67194c4b3e81c7104f6aad5a3009cd7855c2e6`.
- Replaced the flat ellipse island marker with a layered SVG landform: soft water-side shadow, irregular pale shoreline/sand rim, organic green land silhouette, shrub clusters and two small tree forms.
- The feature continues to use the existing per-lake island coordinates, scale and rotation; no save-schema migration was required.
- This is implementation only. Exact-head CI and new visual evidence have not yet been returned for this commit, so it is not marked validated or screenshot-ready. Do not reuse screenshots from earlier commits as evidence for this visual pass.
- Next: obtain fresh CI and screenshot evidence from this exact commit, inspect the actual phone/tablet captures, then add island-specific undo/redo and lake-switch coverage if not already covered by the existing suite.

## Island / shoreline clipping consistency — 23 December 2026

### Problem found

- The finished-lake renderer had begun treating islands as holes in the lake bed, but the construction editor's lake-bed layer still clipped only to the outer shoreline.
- Lake-bed painting also checked only the outer lake boundary. This meant material could be painted and saved underneath an island even where the finished renderer later hid it.
- The regression test incorrectly required the depth and material clip paths to equal the shoreline path byte-for-byte. That assumption became invalid once island cut-outs were correctly represented as additional subpaths.

### Root cause

- The lake-bed editor's clip path and paint hit-test had not been updated when island geometry was added to the construction state.
- The test was checking for an exact single-path match instead of checking that each compound clip retained the canonical shoreline and also excluded each valid island.

### Changes made

- Lake-bed editor clipping now appends a cut-out subpath for each valid saved island and uses the even-odd clip rule.
- Lake-bed painting now checks the rotated island footprint before accepting a cell, preventing new material from being painted inside an island.
- The regression assertion now checks that both depth and lake-bed clips begin with the current canonical shoreline and contain the required island cut-outs, while retaining the exact shoreline-outline equality check.

### Verification status

- Source and regression-test changes committed on the working branch:
  - `eb5c5830f820bd3be325b25bd137cdbfbb816857` — editor clipping and paint exclusion.
  - `564382d14ddc34a66f8a910f5049fa9cbe173ac5` — compound-clip regression assertions.
- **Not yet verified by CI.** The next required gate is a fresh exact-head run of both Playtest smoke tests and Playtest validation. Do not mark this issue resolved until both pass.
- Chromium desktop/tablet/iPhone-sized checks are automated viewport profiles, not physical Safari acceptance.

### Next action

- Run both workflows on the latest branch head. If the assertions fail, inspect the exact clip geometry and correct the implementation/test rather than weakening the checks.
- Once they pass, move on from this foundational clipping issue; defer further island art polish unless the actual visual evidence shows a blocking defect.

### Follow-up audit: finished bathymetry island clipping — 23 December 2026

- A wider cross-layer review found one additional gap before closing the clipping issue: the finished-scene lake-bed material layer had island cut-outs, but the finished-scene depth/bathymetry raster was still clipped only to the outer shoreline.
- Cause: the finished bathymetry renderer built its own water clip path independently from the construction editor and material renderer. It had not been updated to use the saved island geometry.
- Fix committed in `c0afaa2b412b8287cb051e913c9a544444989c4a`: the finished-scene bathymetry clip now appends the valid saved island footprints and applies the even-odd clip rule, matching the material layer's water/island boundary.
- This was caught by source inspection before CI verification; it is a confirmed code change, **not yet a verified passing fix**.
- Current verification gate remains: run both browser smoke and validation workflows on the latest exact branch head, inspect any failures, then record passing evidence before closing the issue.

- A further geometry review caught that the finished-scene compound clip paths were using unrotated ellipse holes, while saved islands and paint hit-testing support rotation. Updated both finished-scene bed and bathymetry clip paths to apply each island's saved rotation (`e19ef7060fa9602d14eada179ab980972fced209`). This closes a geometry mismatch found by inspection; exact-head browser verification is still outstanding.

### Regression-test audit — 23 December 2026

- Commit: `e2337f77b64d837b1d49afe383e46b074ca3d58a`.
- A review of the compound island-clip assertion found its regular expression was over-escaped in the JavaScript test source. As a result, the one-island case could pass without the assertion actually counting the island subpath.
- Corrected the expression to split on real whitespace before SVG move commands and explicitly require the clip path to retain the canonical shoreline prefix.
- The expected count is the number of island subpaths in the suffix (one per valid island); the leading first `M` is not preceded by whitespace after trimming.
- This is a test-quality correction, not evidence that the renderer passed. Exact-head Playwright CI is still outstanding; do not close the clipping issue until both workflows pass.
- No merge or deployment.

### CI failure analysis and compound-clip test correction — 24 December 2026

- Exact-head smoke run `51453253885` and validation run `51453253838` both failed on commit `0fd07546559ed6e9ae1fb9b2d83b6e9e934630b0`.
- HTML/inline JavaScript validation passed. Both browser suites failed because an older lake-bed assertion still required the material clip path to equal the shoreline path byte-for-byte. The renderer correctly contained the canonical shoreline followed by an island cut-out, so this assertion was stale.
- Updated both the ordinary material-clip audit and terrain-preset clip audit to require the canonical shoreline prefix plus the expected island subpaths, rather than equality to a single-path shoreline.
- Commit: `ed59b11a0a7d679e38e633e8b1d7d40596b935cd`.
- This is a regression-test correction based on the captured CI failure, not a passing result. The latest exact-head Playtest smoke and Playtest validation runs must both pass before the clipping work is considered verified.
- No merge or deployment.


### CI verification completed — 24 December 2026

- The corrected compound island clipping and regression assertions have now passed both GitHub Actions workflows on the latest working-branch commit `51d1188c475b07a4d2fbf8b95150a9419a2fefe1`.
- Playtest smoke tests run `51515874614`: **success**.
- Playtest validation run `51515874621`: **success**.
- The preceding code/test commit `ed59b11a0a7d679e38e633e8b1d7d40596b935cd` also passed both workflows: smoke run `51515860688` and validation run `51515860775`.
- The browser workflows exercised desktop, tablet and iPhone-sized Chromium profiles. This confirms automated regression coverage for the compound shoreline/island clip assertions; it is not physical iPhone/iPad Safari acceptance or visual sign-off of island art quality.
- The clipping issue can be treated as CI-verified. Remaining island work is visual naturalism and broader interaction coverage (placing a second island, undo/redo and lake-switch isolation), not a reason to reopen the passing clip fix absent new evidence.
- Current working branch: `work/management-only-ui-cleanup-2026-12-23`. PR #2 remains open/draft and must not be merged or deployed without explicit approval.


### Additional island interaction regression coverage — 24 December 2026

- Commit `46e7f8e0b9735a708b9e4bf7953e22742735e64a` extends the Playtest smoke suite beyond visible placement and save/reload.
- The new checks undo a newly placed island and require both in-memory and persisted island counts to return to the original state; then re-place it, switch to another lake and back, and verify that the second lake has no inherited island while the original lake restores its own saved island.
- These assertions are newly added and **awaiting exact-head CI**. They are not yet evidence that undo or lake isolation passes. No source behaviour was changed in this test-only commit.


### Island undo regression test correction — 24 December 2026
- Exact-head CI for `46e7f8e` failed because the new island regression test clicked `#shoreUndo`, the shoreline-point undo control, rather than `#cftUndo`, the global editor history control that records island placement.
- Corrected the test to assert global Undo is enabled and use it to reverse island placement. The undo count and persisted-save assertions remain unchanged; this is a test-control correction, not a relaxation of expected behaviour.
- Test correction commit: `b68b7ccd211c13fdccb3e34a78ee884bcea84d6a`. Exact-head CI is pending; island undo and per-lake isolation are not yet verified.


### Island undo test lifecycle correction — 24 December 2026
- Exact-head CI for `b68b7cc` showed the global Undo control was disabled after a page reload. This is expected because the editor history is session-local; the saved island data itself persisted.
- Reordered the regression: verify island placement undo before reload, re-place the island, then verify save/reload persistence and per-lake isolation. This preserves all three behavioural assertions without assuming undo history survives a reload.
- Test correction commit: `1fa561055667b0cb0b30a0f858e2168610bccbd4`. Await exact-head CI.


### Island regression fixture correction — 24 December 2026

CI for `4938ee5` showed two test-harness issues, not evidence of an island-rendering regression. After Undo, the island tool can remain active; blindly clicking its toggle turned it off, so the subsequent map click did not place a replacement. The test now checks the tool's active state before toggling it. The isolation test also assumed a second lake existed, although the fresh new-game fixture contains only one; it now creates a dedicated second lake through the registry before switching and checking per-lake isolation. Regression-test correction committed as `644d12f33de0645ed342cca58bc3e9b9a36b6845`; exact-head CI pending.


## Management-only realignment — implementation log, 28 December 2026

The following changes have been made on the working branch:

- `b7072380`: recorded the owner-confirmed product scope. This supersedes earlier construction-led requirements retained in the historical log.
- `669aab7d`: introduced a separate management-only Playwright suite covering the existing fishery, stock purchasing and cost, booking forecast, feeding, water testing, aeration, daily progression and save/reload.
- `aab9cf5f` and `b6737bcf`: changed both CI workflows and the isolated playtest instructions to run the management-only suite and describe the correct player journey.
- `22b4e20a`: removed player construction from the visible candidate UI: new-game/empty-plot entry, lake-add controls, shoreline/depth/landscape editor controls and editable map interaction are hidden. The map remains available as a read-only fishery view.
- `e85b3e5f`: added UI-scope assertions. The first run exposed an assertion bug (the test counted hidden navigation items); the assertion was corrected to count only visible controls.
- `67c9e354`: corrected the visibility assertion.

### Exact-head validation

Commit `67c9e3549b5a154e5edad468d7e9d77cdf6c007f`:
- Playtest smoke run `52270427612`: **SUCCESS**.
- Playtest validation run `52270427748`: **SUCCESS**.
- Automated profiles: desktop, tablet and iPhone 14 emulation.
- Coverage: visible management-only navigation/scope, loading an existing fishery, stocking and cost deduction, booking forecast, feeding, water testing, aeration, day progression and save/reload.

This is a verified automated management-flow baseline, not yet proof of physical iPhone/iPad Safari acceptance, production art quality, a real-world-referenced lake portfolio, or calibrated ecological/economic simulation.

### Immediate next work

1. Research and select real-world water references for the first completed fishery; translate the reference into an original, legally safe, pre-authored environment.
2. Audit the current Willow Meadow scenario against that quality standard; do not present a generic or unfinished placeholder as a completed real-world-inspired fishery.
3. Strengthen management gameplay and balancing using credible fishery/ecology references.
4. Keep all removed construction work out of the active backlog and release gates.

No merge, deployment or publication has occurred.


## Real-world fishery reference research — 28 December 2026

Research is for original design guidance only. Do not reproduce exact lake plans, branded names, photographs or other third-party assets. Build original venues informed by the broad physical and operational characteristics below.

### Day-ticket / high-activity reference

**Linear Fisheries — Oxlease Lake (official venue information).** The fishery describes Oxlease as a 26-acre water holding around 1,600 carp, with regular stocking and a mixed supporting fish population. This is useful as a reference for a large public day-ticket water: high total stock, active replenishment, a broad customer base and ongoing site operations. It is not a specification to copy literally. Source: https://www.linear-fisheries.co.uk/index.cfm?fuseaction=waters.waterinfo&watername=Oxlease+lake

**Les Quis — Bay Lake (official venue information).** The operator describes a 14.5-acre, heavily stocked water with around 700 carp, eight swims, an average depth around 10 feet, multiple bays divided by shallow bars, and overhanging trees/lily areas. This is a useful spatial/ecological reference for a high-activity water where bays, bars, margins and habitat create distinct zones. Source: https://www.lesquis.com/lake-category/bay-lake/

### Specimen-water reference

**Bluebell Lakes — Kingfisher Lake (official venue information).** The operator describes a roughly 7–8-acre specimen water with mature trees, weed, depth contours, clear water and established big-carp stock. Useful design implications: lower perceived pressure, carefully placed swims, mature marginal habitat, meaningful underwater features and a long-term stock/reputation proposition. Source: https://www.bluebell-lakes.co.uk/kingfisher/

**Les Quis — Elf Lake (official venue information).** The operator describes a 9.5-acre specimen lake with approximately 150 carp and a high proportion of large fish. Useful as a contrasting model for a lower-density, high-value specimen venue. Source: https://www.lesquis.com/lake-category/elf-lake/

### Match-water reference

**Makins Fishery — Phase 1 Lake 2A/2B (official venue information).** The operator describes a split match lake of around 3.5 acres with 45 pegs, high stocking, islands as defined fishing features and the ability to produce substantial match weights. This is useful for designing a compact, high-capacity competition water with clear peg allocation, sections, event schedules and result records. Source: https://www.makinsfishery.co.uk/fish-with-us

**Tunnel Barn Farm (official venue information).** The fishery describes nine pools, more than 300 pegs, day-ticket and match use, regular club matches, staff support, tackle shop and café operations. This is a strong operational reference for how match calendars, venue facilities, staffing and customer service can form a connected business system. Source: https://www.tunnelbarnfarm.co.uk/about-us.html

### Reference-to-game rules

- Use real waters to understand plausible geometry, scale, swim spacing, underwater structure, habitat, stock density and operational models.
- Each in-game venue must be an original composite, not a traced copy of one real lake.
- The lake's physical layout and starting data are authored and fixed for the scenario. Players manage the completed venue; they do not edit the shoreline or excavate the basin.
- Keep all quantities as scenario-balancing inputs until independently checked; operator website figures are descriptive public claims, not a scientifically validated ecology model.
- Record source, date accessed, extracted design insight and the original in-game interpretation for each authored fishery.

**Current conclusion:** the references support three genuinely different venue identities, not three cosmetic variants of one template. The first build should focus on one complete fishery before expanding the portfolio.


### First completed-water seed — 28 December 2026

- The fresh default Willow Meadow scenario now seeds from the authored Day-Ticket layout: a completed irregular water outline, ten fixed swims, one integrated island and a populated 80 × 64 bathymetry grid.
- Seeding is limited to a genuinely fresh Willow Meadow save. Existing saved construction data is not overwritten.
- The map is presented read-only in the management candidate; no player construction controls are exposed.
- Automated acceptance now verifies the authored layout data is present in addition to the management loop.

Exact-head commit `4a8e1be21571917424c8aae07cb6a363822d8cdd`:
- Playtest smoke run `52270825705`: **SUCCESS**.
- Playtest validation run `52270825706`: **SUCCESS**.
- Desktop, tablet and iPhone 14 emulation profiles passed.

This gives the project a more complete first authored water to manage. It remains an original prototype layout, not yet a finished, visually signed-off real-world-inspired production lake. The next step is content quality and real-world reference translation—not reopening player construction.


### Long-run management stability check — 28 December 2026

- Added a 90-day simulated management run to each desktop, tablet and iPhone-emulation smoke profile.
- The test verifies that cash, dissolved oxygen, water quality, organic load, average carp weight, individual fish weights and condition remain finite and within defined model bounds; it also checks that fish count remains reconciled.
- Exact-head commit `09ba5b136edc609dc8d9e5888fc68ee973acf9d3`:
  - Playtest smoke run `52271041902`: **SUCCESS**.
  - Playtest validation run `52271042006`: **SUCCESS**.

This is a useful one-season stability regression check. It does not validate the model scientifically or replace longer balance work against real fishery/ecology data.


## Management build audit — 28 December 2026

### Presentation corrections
- The authored Willow Meadow day-ticket layout contains ten swims. The management header and home overview previously displayed a stale hard-coded count of four. Corrected both visible counts to ten.
- The home overview previously described the lake as a player-saved/custom shoreline and suggested the lake was ready to design. Reworded this to **“Completed fishery · fixed layout”**, consistent with the locked management-only product.
- These are presentation/data-integrity corrections; they do not change player saves or management simulation logic.

### Current quality gap — not release-ready
- The default fishery seed is still generated through the legacy layout function and represented by vector/SVG styling. It is a functional spatial prototype, not yet the cinematic, detailed, authored environment approved as the visual benchmark.
- The current 90-day test demonstrates bounded values and persistence under a test journey. It does not validate ecological accuracy, realistic fish growth, balanced economics, meaningful seasonal decisions or a polished player experience.
- The app source still contains substantial legacy construction implementation hidden by the management-only scope lock. This is technical debt, not permission to resume construction work. Do not spend time refactoring it unless it creates a demonstrated management defect, save/data risk or security issue.
- A legacy active `cft_newgame` save may still resolve to an active lake whose status is `construction`. Safe migration is an outstanding data-integrity task; preserve all existing local saves and never silently delete or overwrite player data.

### External design evidence added — 28 December 2026
The following operator descriptions reinforce the need for distinct authored underwater profiles and habitat, not cosmetic variants:
- The Islands Carp Fishery describes a four-acre water with twelve swims, multiple islands, shallow-to-deeper swim holes, gravel spots, clay and gravel plateaus: https://cmfisheries.co.uk/the-lake/
- Seymour Fishery describes a mature tree-lined water with varied depths and seasonal weed habitat: https://seymourfishery.co.uk/the-lake
- Thorpe Lea describes gravel with weed patches, a cross-lake gravel bar and island-related swim differences: https://thorpeleafishery.co.uk/
- White Springs describes a specimen water with silt, gravel bars, variable depths, islands, lilies and weed beds: https://www.whitespringsfishery.co.uk/specimen-lake
- Makins describes distinct match and specimen waters, with different stocking, depth and peg characteristics: https://www.makinsfishery.co.uk/fish-with-us

These are design references only. Translate the patterns into original fictional fisheries; do not copy exact layouts, names, photography or assets. Operator-published figures are reference claims, not independent ecological validation.

### Next implementation gate
1. Build Willow Meadow as a coherent authored day-ticket venue: distinct water outline, ten logically placed swims, credible access/facilities, shoreline habitat, fixed bathymetry/substrate zones and an original visual identity.
2. Ensure every displayed operational number is derived from the active fishery/save or clearly labelled as illustrative; remove stale hard-coded overview metrics.
3. Add tests for legacy-save migration without data loss, authored layout completeness and cross-view consistency.
4. Only after the venue passes visual and management acceptance should the second and third venue content be expanded.


### Scope correction — remove obsolete construction controls from fishery view (28 December 2026)

**Problem observed in the live mobile preview:** the Fishery tab still exposed lake-layout presets, shoreline editing, bird's-eye pan/zoom, landscape object placement/rotation/duplication/deletion, and swim editing. This directly contradicted the locked management-only product direction. The prior scope lock hid some tools only when the map entered a special finished-lake mode; the default management view did not reliably enter that mode, so legacy controls remained visible. This was a product-scope integration failure, not a user error.

**Change made:** commit `51f0f0f54bdc5c1ca988cf2c70cc8963e0c95fea` adds a management-only UI scope lock to `index.html`. It hides the legacy construction/editor controls and makes the map display read-only, with a clear fixed-fishery explanation. No save keys, saved construction records, stock records, or management simulation data are deleted or migrated by this change. The underlying legacy code remains in the source but is no longer exposed in this view.

**Validation status:** code change committed to the existing development branch only. Automated CI and physical iPhone/iPad acceptance have not yet been confirmed for this exact commit. Do not describe this as a finished visual upgrade: the underlying map illustration remains a prototype and still needs a substantial realism/content pass. Next priority is to replace the flat schematic presentation with a cohesive, high-quality authored fishery scene and real carp reference imagery, then validate all management screens and save continuity.


## Product reset and competitor benchmark — 28 December 2026

### Owner assessment
The current playable preview is materially below the intended product standard. The flat schematic lake presentation, generic interface, visible legacy editor workflows and prototype-labelled systems do not establish a commercially credible fishery management game. Automated interaction tests and a working management loop are not evidence of competitive product quality. The current candidate must not be described as near-release or visually complete.

### Competitor evidence reviewed
This is a feature-positioning audit from current public store descriptions, not a hands-on device review of every competitor. Store descriptions are developer-supplied claims.

1. **Carp Tycoon: Lake Manager** — direct management competitor. Public listing describes fishery ownership, lake expansion, ticket pricing, costs, staffing, stock care, matches, auctions, Lake Atlas, career journal, difficulty and longer-term goals. Our current prototype has basic stocking, feeding, water testing, aeration, bookings and cashflow, but lacks comparable career depth, staffing/facility investment, event systems, clear goals and a finished fishery identity. Source: https://play.google.com/store/apps/details?id=uk.co.carp_tycoon.lakemanager
2. **Dexy Labs — Carp Fishing** — adjacent carp-specific benchmark. Its public listing describes detailed session flow, bottom features, bait/rig choices, fish fight/landing, individual catch records, trophies, albums, named legends, tournaments, championship leagues and multiple distinct waters. We are not copying its angling gameplay; the lesson is that fish identity, collection, progression, events and presentation must feel rewarding. Source: https://play.google.com/store/apps/details?id=com.dexylabs.carpfishing
3. **Carp Fishing Simulator** — adjacent realism benchmark. Public listing describes multiple waters, species, equipment, changing time/weather and multiplayer. This reinforces the expectation of distinct environments and a coherent simulation world. Source: https://play.google.com/store/apps/details?id=com.DDI.CarpFishingSimulator
4. **Fishing Planet** — high-end visual/simulation benchmark. Public listing claims photorealistic waterways, changing water graphics, environmental sound, dynamic weather, varied bottom topography and fish AI affected by environmental conditions. We should not attempt to reproduce its full 3D scope in a £0-first mobile web project, but our environments, fish representation and simulation feedback must be credible within our chosen scope. Source: https://play.google.com/store/apps/details?id=com.FishingPlanetLLC.FishingPlanet
5. **Fishing Clash** — mass-market polish/progression benchmark. Public listing describes 3D fishing locations, hand-crafted fish, tournaments, live events, leaderboards, clans, skill progression and collectible rewards. The relevant lesson is onboarding, readable feedback, event cadence and progression clarity—not copying its PvP/card economy. Source: https://play.google.com/store/apps/details?id=com.tensquaregames.letsfish2

### Product differentiation to protect
We remain a **fishery ownership and management tycoon**, not a fishing-session simulator and not a lake-construction sandbox. The player takes over authored, complete fisheries and grows a respected fishery business by balancing carp welfare, water quality, venue reputation, customer experience, staffing, facilities, events and finances. This is the gap to own; adding unrelated rod/casting mechanics would dilute it.

### Non-negotiable product quality pillars
- **Visual world:** authored, distinctive fisheries with believable shoreline composition, mature habitat, natural water, real-world-referenced underwater structure, and consistent lighting/seasonal presentation. Avoid flat vector maps as the primary player-facing environment. Use real carp photography as anatomical/colour reference and create original, coherent fish representations; do not pass off a photo pasted into a UI card as a living fish simulation.
- **Venue identity:** each fishery must have a recognisable layout, character, swim strategy, facilities, customer type, stocking profile and operational challenge. First prove one excellent complete fishery, then the day-ticket, specimen and match identities must be genuinely different—not palette swaps.
- **Management depth:** connect stock genetics/individual identity, biomass/carrying capacity, fish condition/growth, oxygen, temperature, nutrients, weed/habitat, feeding, disease/welfare events and seasonal risk into legible cause-and-effect decisions. Any ecological values must be sourced/calibrated or clearly marked as game abstractions.
- **Business simulation:** ticket pricing and demand, occupancy, operating costs, maintenance, staff roles, facility upgrades, match/event income, reputation, customer satisfaction, cash reserves and investment choices must interact. Decisions need trade-offs rather than isolated tap-for-bonus buttons.
- **Progression and goals:** a clear first-session tutorial, short daily objectives, medium-term venue improvements, career milestones, unlocks and meaningful records. No empty screens or decorative controls.
- **UX and accessibility:** mobile-first hierarchy, consistent navigation, strong visual feedback, readable metrics, clear action costs/results, undo-safe destructive actions, useful empty/loading/error states and one-handed iPhone usability; tablet layout must use available space deliberately.
- **Audio/atmosphere:** restrained environmental ambience and action feedback only where technically feasible and performant; no audio added at the expense of core gameplay.
- **Reliability:** preserve saves, validate migrations, handle refresh/offline/slow network states, prevent duplicated actions and reconcile all cross-screen metrics.
- **Performance:** optimise imagery and rendering for iPhone Safari and iPad; avoid giant uncompressed assets, layout jank and long startup waits.

### Reset execution order — do not spread effort thinly
**Gate 0 — establish truth:** freeze feature expansion; audit every screen and control against the management-only brief; identify which systems are real, which are mock/static, which are prototype models, and which are broken or untested. Maintain a single defect/decision log.

**Gate 1 — vertical slice, not broad catalogue:** build one production-quality Willow Meadow experience end-to-end: a convincing venue overview, detailed read-only fishery map, coherent swim detail, individual carp/stock records, operations dashboard, and one meaningful management day. Every screen must share the same source of truth. This is the acceptance benchmark for the rest of the product.

**Gate 2 — rebuild the visual foundation:** replace the current schematic map as the primary hero with a custom authored visual system. Establish an art direction sheet, real photo reference board, consistent asset pipeline, scene composition, water/shoreline/habitat layers and carp image treatment before adding more features. Use licensed, original or appropriately generated assets; record provenance. Do not use random stock imagery or inconsistent image collage as a substitute for an art direction.

**Gate 3 — deepen the simulation:** replace isolated prototype buttons with connected daily/seasonal management decisions, transparent feedback and consequence chains. Calibrate against credible fishery/ecology sources and clearly label any simplified game model.

**Gate 4 — complete the tycoon loop:** staffing, facilities, maintenance, bookings, events, reputation, customer satisfaction, cashflow, career objectives and venue progression.

**Gate 5 — acceptance and release readiness:** automated desktop/tablet/iPhone tests, visual screenshot review at real mobile sizes, manual iPhone and iPad testing, save/reload and migration tests, performance checks, accessibility pass and balance playtests. A green automated test alone does not pass visual/product acceptance.

### Current technical observations
- The active `index.html` is still a single large HTML/CSS/JS application (approximately 245 KB before assets), with many appended patch styles/scripts and legacy construction logic. This increases regression risk and makes it hard to reason about the real product surface.
- The assets directory contains repeated image files and base64 sidecar files (for example duplicate image hashes and `.webp.b64` files). Asset provenance, actual visual quality, dimensions, duplication and usage need a proper audit before a new visual pipeline is chosen.
- The playtest workflow runs Playwright desktop/tablet/iPhone-emulation checks and packages the candidate; its existence does not establish visual quality or physical-device acceptance.
- The most recent scope-lock and master-document commits have no workflow runs recorded against the exact commit. Their test status remains **unverified**. Do not claim the recent fix passed CI.
- No spending, production merge, production deployment or official publication is authorised by this reset.

### Immediate next deliverables
1. Screen-by-screen product audit with a status of working / incomplete / mock / broken / untested.
2. Asset inventory with thumbnails, dimensions, perceptual duplicates and provenance; identify which current images are genuinely suitable and which must be replaced.
3. A single visual target for Willow Meadow, then an implemented playable vertical slice—not another editor/map prototype.
4. A management feature matrix against Carp Tycoon: Lake Manager and an acceptance test for each meaningful loop.
5. Re-run automated tests on the current head and capture visual evidence at iPhone and iPad sizes before asking the owner to review another build.

**Decision:** pause expansion and cosmetic patching. The next substantial implementation must visibly improve the actual game experience and close a documented product gap. If a proposed change does not improve player value, visual credibility, simulation depth, usability or reliability, do not build it.
