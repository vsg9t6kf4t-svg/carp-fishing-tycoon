# Carp Fishing Tycoon — Daily Build Plan
Date: 18 December 2026
Repository: vsg9t6kf4t-svg/carp-fishing-tycoon
Working branch: fix/mobile-editor-feedback-2026-12-17
PR: https://github.com/vsg9t6kf4t-svg/carp-fishing-tycoon/pull/2

## Product objective
Move the candidate toward a reliable, enjoyable iPhone/iPad playtest without sacrificing the agreed realistic-but-stylised Direction C. The environment and freely shaped lake remain the game's differentiator; short-session fishery management and distinct waters provide the return loop. Keep the live homepage untouched, PR #2 draft, and all spending at zero.

## Prioritised work and outcomes

### P0 — Make curved shoreline containment consistent in every supported rendering path
**Player value:** depth, habitat, swim placement and bank/lake-bed layers must agree with the visible water edge. A mismatch creates obviously broken placements and erodes trust in the editor.
- Player/angler: no invisible boundary where an object appears to be in water or dry land incorrectly.
- Designer/product owner: valid coves and points remain usable for strategic swim/habitat placement.
- Visual/art director: all layers follow the same smooth natural edge rather than a polygon approximation.
- Mobile UX: fallback geometry remains consistent on Safari and other browsers if SVG hit-testing throws or is unavailable.
- Developer/architect: one shared sampled-path cache now backs both curved-path fallback containment and shoreline-distance sampling.
- Independent QA: a regression searches for a point where the rendered smooth curve differs from the control polygon, forces SVG hit-testing to throw, and asserts fallback containment still matches the curve.
**Status: COMPLETE in code; CI evidence pending.**
- Root cause: insideLake used the unsmoothed control-point polygon when isPointInFill was unavailable/failed, while visible shoreline and closestShorePoint used the smooth SVG path.
- Fix: sample the authoritative canonical SVG path and use those samples for fallback point-in-water tests; share the cache with distance calculations.
- Commits: 98e281c8bd9875429350aee23b9375fdb73b274f (fix), 8938209a8faa4d862caaf5d52ff11e5f7fde8713 (regression).

### P0 — Preserve visual evidence from every automated device profile
**Player value:** lets the team inspect whether the generated waters actually look attractive and readable instead of treating geometric validity as visual quality.
- Player/angler: supports review of natural shoreline flow, water-edge clarity, finished-lake composition and tool clutter.
- Designer/product owner: exposes whether the four presets offer meaningfully different fishery identities.
- Visual/art director: creates comparable desktop/tablet/iPhone captures for each preset and finished-lake mode.
- Mobile UX: makes layout/crop issues visible at the exact emulated viewport.
- Developer/architect: CI owns reproducible screenshots, retained briefly as workflow artifacts.
- Independent QA: evidence is captured on success or failure; screenshots do not equal physical-device acceptance.
**Status: COMPLETE in pipeline changes; first artifact run pending.**
- Smoke test captures initial view, all four preset map views and finished-lake map for desktop, tablet and iPhone Chromium profiles.
- Both workflows upload artifacts for seven days.
- Commits: e041b47dff48b7a76d9ca130c38822ef41f8d461 (test capture), 3c3aa7080706b0c95a7fa37bf2a87fe9d6fa2eae (smoke workflow), 31987b26748dda58ce4fd0cafb44c560abbb96a0 (validation workflow).

### P1 — Lock down weekly match-event boundaries
**Player value:** a clear weekly rhythm gives the match water a reason to return to and makes its higher event income understandable.
- Player/angler: schedule text and entry price change predictably at the event boundary.
- Designer/product owner: match water differs from public and specimen waters through event cadence, not just naming.
- Visual/art director: schedule and finance labels remain consistent with the restrained interface.
- Mobile UX: existing player-facing forecast is tested at adjacent dates, avoiding stale schedule text after advancing.
- Developer/architect: the same forecast function remains the single source for UI and day-advance economics.
- Independent QA: day 6/7/8 and the following cycle are checked, alongside existing day-7 revenue assertions.
**Status: COMPLETE in regression coverage; CI pending.**
- Existing implementation: match event every seventh day, practice bookings on other days; match-day entry price and demand differ.
- Added boundary assertions for days 6, 8, 13 and 14.
- Commit: e041b47dff48b7a76d9ca130c38822ef41f8d461.

### P1 — Verify cross-layer shoreline edits under difficult shapes
**Player value:** the lake should remain coherent after a player reshapes a narrow cove or peninsula; swims, depth, bank finish, lake-bed and habitat must not drift or disappear unexpectedly.
- Player/angler: edits feel safe and reversible.
- Designer/product owner: players can create distinctive, non-template lakes without hidden restrictions.
- Visual/art director: coves, peninsulas and near-touching banks remain legible and natural.
- Mobile UX: drag/undo/redo interactions remain usable without accidental page scroll.
- Developer/architect: dependent layers are refreshed from the active canonical geometry and persisted per lake.
- Independent QA: add seeded narrow-cove, acute-peninsula and near-touching-edge fixtures; test vertex drag, undo/redo, clear, reload and lake switch.
**Status: PARTIAL — general curve fallback regression added; dedicated complex-shape/dependent-layer matrix still outstanding.**

### P1 — Screenshot-based art/player review
**Player value:** avoid another cycle of technically passing but unattractive or confusing builds.
- Review four presets and a hand-shaped lake at phone/tablet ratios for water readability, bank transitions, habitat density, swim positions, visual hierarchy and naturalness.
- Confirm the finished-lake view hides editor controls without flattening the environment.
**Status: BLOCKED pending first CI screenshot artifact; physical device screenshots also unavailable in this run.**

### P1 — Physical Safari acceptance
**Player value:** confirm real touch, scroll, zoom, pointer cancellation, persistence and layout on the actual target devices.
- Run a clean new-game journey, draw/edit shoreline, paint all depth values, finish banks, place swims/habitat, undo/redo/clear, save/reload, switch lakes, stock fish, advance days and view the finished lake.
- Record device model, iOS/iPadOS and Safari versions.
**Status: BLOCKED — no physical iPhone/iPad Safari access in this run. Smallest next action: open the isolated candidate on both devices and follow the acceptance journey; no source change can substitute for this.**

### P2 — Deepen progression and economic balance
**Player value:** make 10–15 minute sessions meaningful and create reasons to return beyond repetitive maintenance.
- Match water already has a weekly event forecast and event-day pricing; role-specific stocking guidance and first-pass booking economics exist.
- Still needed: actual match event resolution/reward, reputation feedback, clear multi-day goals, upgrades that create trade-offs, and balanced capacity/stock pressure across day-ticket, specimen and match waters.
- Keep mortality/disease deferred; do not add uncalibrated ecology complexity.
**Status: PARTIAL — first-pass loop exists; balance and longitudinal progression are not proven.**

### P2 — Integration review
**Player value:** keep the candidate aligned with the isolated preview and avoid surprise regressions when the PR is eventually considered.
- Three commits on main absent from this branch (17 Dec 2026): 95910c5, a5626f3, bd7c702. Inspection shows they change only preview/ content/assets, not index.html or test source. No live homepage file was changed by those commits.
- Do not merge/rebase blindly. Reconcile preview assets only in a separate controlled change if needed; keep PR draft.
**Status: REVIEWED — divergence understood; no integration mutation made.**

## Run constraints
- No merge, deploy, publish, spending, paid APIs or paid services.
- Do not claim automated Chromium profiles are Safari/device acceptance.
- Do not weaken/delete tests.
- CI is authoritative for code/test changes; any failure must be investigated and fixed before marking the related item complete.


### Additional visual finding and correction — 18 December 2026
A screenshot-based review of the first CI artifact exposed a clear player-facing issue that geometry-only tests had missed: the photo-based finished-lake view kept the editable dashed shoreline drawn over a fixed aerial fishery photograph. The overlay did not share that photograph's georeferencing, so the outline visibly crossed banks/islands and falsely suggested that the lake boundary extended onto land. The photo already provides the shoreline; the editable overlay is not a valid boundary in that mode.

- Fix: hide the editable shoreline only in photo-based finished-lake mode; preserve it in the blank new-game land view where it defines the player's actual water shape.
- Regression: finished-view smoke assertion requires the non-new-game photo view to hide the non-georeferenced editable outline.
- Source commit: 6a3e2e3227a02e0b477d524d1a78f0db84c31679.
- Test commit: 2b650f905f6ad6c71a404df904e842663f141e97.
- Visual evidence reviewed: artifact from validation run 50232350684, containing 18 screenshots across desktop/tablet/iPhone-sized Chromium. The presets remain simple flat geometric previews and still need art polish; the photo-based finished view has a much stronger natural environment, but is not a physical-device or custom-lake visual sign-off.

### QA harness correction in progress
The failing CI logs showed habitat taps being sent to negative screen Y coordinates after the page scrolled, despite valid world coordinates. The test calculated screen positions before selecting the tool and some scroll helpers were subject to the page's smooth-scroll CSS. This is a test-harness coordinate/timing defect, not evidence that the app rejected valid geometry. The harness now selects the tool first, centres the SVG, forces instant scrolling and waits for the SVG to be inside the viewport before calculating screen coordinates. It also applies deterministic centring before the cross-layer material fixture. Source test commit: adb4e81f42316acfd61424b3f9823aae2d6fb90c. Await a fresh CI result before calling this resolved.
