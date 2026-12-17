# Carp Fishing Tycoon — Independent Quality Audit
Date: 17 December 2026
Branch reviewed: `fix/mobile-editor-feedback-2026-12-17`
Scope: player experience, implementation risks, browser test coverage and playtest readiness.

## Executive assessment

**Not ready for an external/player playtest.** The latest PR head (`7ae3151a12c4976f30aff0f17e3b6c37a92aa5f8`) passes both current GitHub Actions workflows: HTML/inline-JavaScript validation and the Playwright smoke suite. This supersedes the initial failing run recorded when this audit was first written.

The smoke suite completed on desktop, tablet and iPhone-sized Chromium profiles. It reported no uncaught page errors or console errors, and the migration reload scenario passed. These are automated browser results, not physical iPhone Safari acceptance.

## Previously confirmed failures — latest regression status

### P0 — Initial-load runtime JavaScript error
- Historical failure: `TypeError: Cannot read properties of null (reading 'style')`, previously observed across desktop, tablet and iPhone browser profiles.
- Latest regression status: **not reproduced** by the current smoke suite, which attaches page-error and console-error listeners to all three profiles.
- Evidence: Playtest smoke run `50083097334`, commit `7ae3151a12c4976f30aff0f17e3b6c37a92aa5f8`, completed successfully.
- Closure caveat: the original failing statement and definitive application root cause are not yet recorded in the incident register. Keep the historical incident open for root-cause documentation even though the current regression check is green.

### P1 — Migrated landscaping reload persistence
- Historical failure: an oak placed through the public landscape API was saved but absent after reload.
- Latest regression status: **the migration scenario now passes**. The test seeds legacy scenery, verifies migration behaviour, writes a new oak through the public API, reloads, and asserts that the object is still present.
- Evidence: the same latest smoke run `50083097334`, commit `7ae3151a12c4976f30aff0f17e3b6c37a92aa5f8`.
- Closure caveat: record the original application root cause and exact corrective commit before marking the historical incident fully closed. Do not infer the cause from the passing test alone.

## Player-experience findings / risks

### Construction flow
- Latest smoke coverage now selects a grass finish, enables painting, clicks a shoreline-relative land point and asserts that bank cells render. This is a useful end-to-end check, but it does not yet cover every finish type, erase, clear, reload persistence or immediate visual update after changing finish.
- Depth painting is tested through the visible Build-to-Depths route, with five choices present, visible painted cells, shoreline/background alignment, undo/redo, and per-lake persistence on switching. Still add explicit assertions that every selectable depth value paints correctly, cells remain clipped inside water, and depth survives a full page reload.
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

Latest suite status: **passed** on desktop, tablet and iPhone-sized Chromium profiles (run `50083097334`, commit `7ae3151a12c4976f30aff0f17e3b6c37a92aa5f8`). The initial-load error listener and migration save/reload scenario both passed. This does not establish physical Safari compatibility.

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
- the historical initial-load and landscape migration incidents have documented root causes and corrective commits, with their regression tests remaining green;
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
