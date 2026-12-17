# Carp Fishing Tycoon — Independent Quality Audit
Date: 17 December 2026
Branch reviewed: `fix/mobile-editor-feedback-2026-12-17`
Scope: player experience, implementation risks, browser test coverage and playtest readiness.

## Executive assessment

**Not ready for an external/player playtest.** The current branch passes HTML and inline-JavaScript syntax validation, but both browser workflows fail on the latest tested commit. The current failures are reproducible across desktop, tablet and iPhone-sized browser contexts.

This is a first-pass audit of the repository and automated browser evidence. It is not a claim that every feature has been manually exercised on physical iPhone Safari.

## Confirmed failures

### P0 — Runtime JavaScript error on initial load
- Reproduced in desktop, tablet and iPhone browser profiles.
- Error: `TypeError: Cannot read properties of null (reading 'style')`.
- The latest browser logs show the error in all three profiles.
- A previous defensive guard around the optional oxygen bar did not remove the failure.
- **Required:** identify the exact failing statement using source-mapped/annotated error logging, correct the missing-element assumption, and add a regression test that fails on any uncaught page error.

### P1 — Migrated landscaping does not survive reload
- The migration smoke test clears legacy demo scenery, places a valid oak object through the public landscape API, confirms it is stored, reloads the page, and then finds the object missing.
- The current key re-synchronisation patch did not resolve this test.
- **Required:** trace active site/lake selection and landscape key selection across first load, migration, save, reload and new-game restoration. Verify the exact localStorage key before and after each lifecycle event. Do not clear or overwrite existing user landscape data as a workaround.

## Player-experience findings / risks

### Construction flow
- The user's reported bank-finishing controls have not yet been covered by a meaningful end-to-end automated test. The existence of the injected panel is not proof that painting works.
- Depth painting has a browser test for a newly finished shoreline, but the test needs to verify depth values remain inside the water boundary, survive reload, and remain independent between lakes.
- Shoreline drawing, undo and clear have some coverage. The test must additionally verify vertex dragging, point deletion, reset, and that all dependent layers (swims, depth, bank finishes, lake-bed materials and landscaping) stay aligned.
- A freeform shoreline should be judged by the result it lets a player create, not only by whether it stores points. The current presets and editor need a visual quality review on a real touch device.

### Mobile usability
- Responsive browser profiles are useful but are not equivalent to physical iPhone Safari.
- The test logs show the editor canvas is positioned partly outside the viewport in some diagnostics before the test scrolls it into place. This is a warning to inspect actual navigation, scrolling and touch hit targets.
- The mobile acceptance pass must cover one-handed tap targets, scroll position changes after actions, pointer cancellation, accidental page scrolling during drawing, and whether the player can recover from mistakes.

### Gameplay and retention
- The current smoke test checks stocking, cash deduction, day progression and oxygen display. That establishes basic interactions, not a balanced or compelling management loop.
- A player-facing test still needs to establish that stocking, biomass, fish growth/health, oxygen, feeding, aeration, weather/seasons, bookings and revenue affect one another in understandable ways.
- The three-water starting venue is a stronger foundation than a single-lake game, but each water needs a distinct reason to exist and a meaningful progression role. At present, this is a design requirement, not something proven by the automated checks.
- The fishery must offer satisfying short sessions and longer-term goals; otherwise the management screen risks feeling like repetitive maintenance.

## Development and architecture risks

1. **Large single-file application:** most of the application is concentrated in `index.html` with many inline scripts. This increases coupling, makes error locations harder to diagnose and raises regression risk. Avoid a risky wholesale rewrite during the current stabilization pass, but progressively isolate core modules and define explicit interfaces.
2. **Multiple persistence layers:** construction, landscape, lake-bed, bank access, stock, operations, site registry and editor history use separate localStorage keys. Every subsystem needs one authoritative active-lake identity and a documented save/load contract.
3. **Cross-layer consistency:** shoreline geometry is a dependency for swims, depth painting, bank finishes, lake-bed clipping and landscape placement. A shoreline edit/reset must either update or deliberately preserve each dependent layer. Silent stale overlays are unacceptable.
4. **Undo/redo consistency:** there are separate shoreline undo and global snapshot history mechanisms. Test that they do not conflict, leak across lakes, or restore partial state.
5. **Persistence safety:** malformed or unavailable localStorage should not silently erase data. Migration must be idempotent and preserve user-created content.
6. **Simulation validity:** ecological and financial values are prototype rules. They need transparent balancing and boundary tests before being presented as realistic simulation.
7. **Performance:** test repeated drawing, large numbers of landscape objects, multiple lakes, long sessions and low-memory mobile browser behaviour. No reliable performance benchmark is currently evidenced by the latest smoke logs.

## Existing automated coverage observed

The current Playwright smoke suite exercises:
- desktop, tablet and iPhone-sized layouts;
- stock purchase/cash deduction and fish record display;
- day advancement and oxygen display;
- new-game creation and three starting lakes;
- blank-plot landscaping clear/undo;
- shoreline drawing, undo and touch-drag stroke;
- undo history isolation between lakes;
- shoreline persistence when switching lakes;
- depth painting and depth persistence on lake switching;
- clear/undo restoration of shoreline, swims, depth and landscape;
- four terrain presets and their distinct geometry/swim placement.

The suite currently fails on the runtime error and landscape reload persistence. A green syntax-validation step does not override those failures.

## Missing tests to add before playtest

- Bank finish enable/select/paint/erase/clear/save/reload.
- Access path start, finish validation, render, erase and reload.
- Lake-bed material painting, clipping, erase, clear and reload.
- Landscape placement constraints (trees on land, lilies in water, reeds at margins), move, rotate, duplicate, delete and reload.
- Per-lake save/load for every subsystem, including switching away and back.
- New-game reset isolation: existing lakes and their saves remain untouched.
- Browser reload at each stage of new-game setup and migration.
- Undo/redo across all supported edit types, including after lake switches.
- Zero uncaught page errors and zero console errors across all target profiles.
- Physical iPhone Safari acceptance checklist with user-visible pass/fail evidence.

## Prioritised remediation plan

1. Fix and regression-test the initial-load runtime error.
2. Fix landscape migration/reload persistence without deleting user data.
3. Add bank-finishing and path end-to-end tests, then verify the reported user workflow.
4. Add lake-bed and cross-layer persistence tests.
5. Run the full browser suite until clean on desktop/tablet/iPhone profiles.
6. Conduct physical iPhone Safari acceptance on the unmerged preview.
7. Only then invite a player playtest and assess game feel, progression and retention.

## Release gate

Do not merge this branch or replace the live build until:
- both current browser failures are resolved;
- all new critical subsystem tests pass;
- no uncaught page errors occur across the supported browser profiles;
- per-lake persistence and reset isolation are proven;
- the player can complete a fresh build-to-open-lake journey on physical iPhone Safari;
- the user has reviewed and accepted the resulting playtest build.

## Evidence references

- Pull request #2: https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/pull/2
- Master project document: https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/blob/fix/mobile-editor-feedback-2026-12-17/docs/MASTER_PROJECT_DOCUMENT.md
- Latest tested commit at audit start: `b071132a118de295aa4d33b3ca7b39327b5a59af`
- Latest browser smoke workflow: run `50074778578` — failed.
- Latest browser validation workflow: run `50074778803` — failed.
