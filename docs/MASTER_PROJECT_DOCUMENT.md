# Carp Fishing Tycoon — Master Project Document

**Document status:** Reconstituted master reference  
**Last updated:** 17 December 2026  
**Repository:** `vsg9t6kf4t-svg/carp-fishing-tycoon`  
**Working branch:** `fix/mobile-editor-feedback-2026-12-17`  
**Purpose:** Single source of truth for the game's vision, decisions, implementation history, current validation state and next priorities.

> This document consolidates decisions and project state recovered from previous work. It distinguishes confirmed decisions from implemented prototypes and planned features. Where a detail has not been verified against the current code, it is explicitly marked as unverified.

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
- Current head at 17 December 2026: `741ffc88b0c00b7f0f2205b785487e77998f68fa`
- State: open, draft; not merged or deployed.
- Base: `main`.
- The branch includes the bank erase implementation correction from `e6f71757ef49966e44ff61d7989f6110feed4475` and the test viewport correction in `741ffc88b0c00b7f0f2205b785487e77998f68fa`.

### Latest validation status — 17 December 2026

Both current GitHub Actions workflows pass on commit `741ffc88b0c00b7f0f2205b785487e77998f68fa`:
- Playtest smoke run `50108533139`: **success**.
- Playtest validation run `50108533187`: **success**.
- HTML and inline JavaScript validation passed.
- Desktop, tablet and iPhone-sized Chromium browser suites passed, including bank finish paint, access-path creation and reload, bank erase, clear, and clear-after-reload.
- These are automated Chromium profiles, not physical iPhone/iPad Safari acceptance.

The bank erase failure was investigated rather than suppressing the assertion:
1. **Application root cause:** the same shoreline-distance limit used to constrain new finish painting was also applied to erasing. A valid saved finish cell could therefore be outside the 48-unit painting band and could not be erased. The erase branch now removes an occupied grid cell directly, before the new-paint shoreline-distance check.
2. **Test-harness root cause:** after tapping the Erase control below the map, the page had scrolled the SVG partly or wholly outside the viewport. The test then derived coordinates from the transformed SVG and clicked offscreen. It now scrolls the map back into view after entering erase mode and only then calculates fresh screen coordinates.
3. The regression asserts both saved-cell count and visible rendered-cell count decrease. It then checks Clear removes finishes and paths and that neither reappears after reload.

Earlier failures on commit `57f0d10342f715c4f93ec3a80d0483552400cd07` and `e6f71757ef49966e44ff61d7989f6110feed4475` are historical and were caused by the erase workflow above. Do not use those failed runs as the latest status.

### Immediate priorities

1. Continue construction acceptance coverage for lake-bed material painting, erase, clear, reload and per-lake isolation.
2. Review every bank-finish mode from the player's perspective: clear active-mode feedback, safe exit from erase, readable status, and reliable touch interaction.
3. Verify shoreline edits update all dependent layers: swims, depth, bank finishes, lake-bed materials and habitat.
4. Investigate and document the historical initial-load JavaScript error and landscaping migration/reload incident root causes; current green tests alone do not close historical incidents.
5. Run full desktop/tablet/iPhone Chromium checks after each related change, preserving page-error and console-error assertions.
6. Complete physical iPhone Safari and iPad Safari acceptance before any external playtest.
7. Keep the branch open and draft; do not merge, publish or deploy without the user's acceptance.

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
| Bank path test intermittently produced zero draft points | The test computed SVG screen coordinates before clicking the path tool. That click scrolled the page, invalidating the coordinates; the pointer then landed away from the intended map point. This was a stale-coordinate test-harness defect, not evidence that the path algorithm itself was broken. | Scroll the SVG back into view and recompute screen coordinates after entering path mode. Keep the regression test for all three viewport profiles. | Corrected; subsequent run passed. |
| Depth editing was confusing from Build | Build exposed a generic “Paint depth” mode while exact depth selection lived in a separate Depths pane. The UI allowed the player to enter a mode without making the required depth values available there. | Rename the Build control to “Depths · paint”, route it to the Depths pane, and test that the five depth choices are visible. | Implementation and visible-route regression test pass in the latest desktop/tablet/iPhone Chromium smoke run (run 50083097334, commit 7ae3151). Physical Safari still untested. |
| Depth shortcut regression test failed with “Element is not visible” | The test tried to click a Build-only control while the Depths pane was active and the Build pane was hidden. The test did not follow the real player route. | Navigate to the Build pane first, then activate the depth shortcut and assert the Depths pane and five choices. Do not force-click hidden UI. | Corrected; latest smoke and validation workflows pass on commit 7ae3151. |

| Initial-load runtime error (historical P0) | Earlier smoke logs reported `TypeError: Cannot read properties of null (reading 'style')` across device profiles. The exact original failing statement/root cause is not yet documented in the incident record. | Keep pageerror/console-error regression listeners on all profiles; investigate historical commit/log evidence before closing the incident. Do not infer a cause from a green run. | Not reproduced in latest smoke run 50083097334 (commit 7ae3151); regression check green, historical root cause documentation still open. |
| Landscape migration/reload loss (historical P1) | Earlier migration test saved a landscape object but did not find it after reload. The exact original application root cause is not yet documented in the incident record. | Keep the migration test that creates an object via the public API, reloads, and checks it is restored. Preserve user data; document original corrective commit/root cause before closure. | Latest migration reload regression test passes in run 50083097334 (commit 7ae3151); historical root cause documentation still open. |

| Bank finish Erase failed to remove an existing cell | The application applied the 48-unit shoreline-distance restriction before branching into erase, so valid painted cells outside the new-paint band could not be removed. Separately, the test scrolled to the Erase control and then clicked using an SVG coordinate above the viewport. | Application fix: erase occupied cells before applying the new-paint shoreline-distance check (`e6f7175`). Test fix: scroll the map into view after entering erase mode and recalculate screen coordinates (`741ffc8`). Keep assertions on stored and rendered cell removal plus clear/reload. | Both causes corrected; smoke run 50108533139 and validation run 50108533187 pass on 741ffc8 across desktop, tablet and iPhone-sized Chromium. Physical Safari remains untested. |\n| Depth clipping regression check reported outside-water cells and no remaining test points | The test constructed an SVG path off-document and called `isPointInFill`; that detached geometry did not provide a valid boundary check in the browser test. The test also initially calculated screen coordinates before selecting the next depth and scrolling the SVG, creating a stale-coordinate risk. This was a test-harness defect; the failure did not establish a product clipping bug. | Use the editor's actual point-in-polygon rule over the active lake vertices to audit stored cells; separately assert the rendered depth layer uses `#depthWaterClip` and that the clip path exactly matches the visible shoreline. Select the depth and scroll the SVG before calculating screen coordinates. | Corrected test committed as 5a19909; current smoke and validation workflows pass on 741ffc8 (runs 50108533139 and 50108533187). Physical Safari remains untested. |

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
