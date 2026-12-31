# The Big Catch — Master Project Record

## Current build
- Working branch: `rebuild/birdseye-lake-prototype`
- Current focus: mobile-first bird's-eye fishing prototype.
- Release gate: visible fish, reliable fish inspection/tracking/casting, two-rod controls, iPhone and iPad browser validation, and a verified public preview.
- No production merge, paid service, or material product-direction change is authorised.

## Status — 30 December 2026
- Confirmed prior defect: fish were drawn through a temporary reassignment of the global lake canvas context to a separate `#fish2d` canvas. The prior smoke test inspected that canvas and reported zero fish pixels; the saved screenshot also showed no visible fish.
- Implemented correction: fish now draw directly through the primary lake canvas context; the unused `#fish2d` layer is hidden. Added a per-frame draw counter and exposed the fish list for automated interaction checks.
- Updated browser smoke test: checks all 13 fish enter the draw loop and exercises fish selection, tracking, targeted cast, rod 2 selection and rod 2 cast on iPhone-sized and iPad-sized viewports.
- First Playwright run failed in the iPhone smoke step at fish selection: the 2D draw-loop readiness check passed, but the tap did not open the fish-inspection panel. The earlier theory that the failure was caused by the optional WebGL readiness gate was incorrect; the runner log pinpoints the failure at the panel-open wait.
- Follow-up changes committed: the smoke test now uses touch input on mobile emulation and captures a diagnostic screenshot plus canvas/target details if selection fails. The diagnostic scoping bug was corrected. The next run completed browser installation and exposed the actual gameplay defect: fish positions were updated by accumulating tiny sine/cosine increments each frame, creating an unbounded random walk. The first fish had drifted to y=-12.39 (about 1,895 px above the iPhone viewport), so the test tapped empty space and selection could never succeed. Corrected the motion to oscillate around immutable spawn coordinates with bounded offsets. This correction is committed below but awaits a fresh iPhone/iPad run.
- Preview deployment remains failed/unverified. The latest deploy job was marked failed before any steps were reported; its job-log endpoint returned `BlobNotFound`, so the underlying Pages/environment/runner cause is not yet established. Do not share a preview URL until deployment completes and the URL is opened successfully.
- The managed development environment is not attached to this automation; repository changes are being made through the connected GitHub repository API. GitHub Actions is the available browser-test runner.

## Latest correction — 30 December 2026
- **Root cause:** fish motion mutated `x` and `y` by adding sine/cosine increments every animation frame. Because the increments accumulated, fish wandered off-screen over time; this is not a touch-event defect.
- **Change:** store immutable `baseX`/`baseY` spawn coordinates and derive each frame's position from bounded sine/cosine offsets. This keeps all fish visible and their hit targets aligned with the rendered positions.
- **Verification:** source correction committed; fresh mobile browser run not yet complete. Do not mark selection as fixed until both device checks pass.

## Next release gates
1. Confirm new Playwright run completes and inspect both device screenshots.
2. Fix any interaction/rendering failures revealed by the run; repeat until green.
3. Diagnose GitHub Pages deployment failure from job-level evidence and verify the resulting preview.
4. Continue gameplay reliability: bite state, reel/fight/catch resolution, rod-specific state, and persistence.
5. Upgrade visual fidelity only after the core mobile loop is demonstrably working.

## Evidence discipline
A code commit is not a passing test. A renderer initialising is not proof a fish is visible. A deployment workflow starting is not proof a preview is live. Record each separately.


## Latest gameplay-loop work — 30 December 2026
- Inspected the full Actions log and downloaded both screenshot artifacts from run 52738025136. Playwright passed at 390×844 and 834×1194: 13 fish draw calls, fish inspection, tracking, targeted rod-1 cast, rod-2 selection and rod-2 cast; no browser errors. Both screenshots were visually inspected and show the fish population on screen. These are Chromium device-emulation checks, not physical iPhone/iPad Safari tests.
- Identified an interaction gap in the existing cast code: a random bite replaced the cast button handler with a reset/lost-fish action, so there was no successful reel/catch outcome. Replaced it with a rod-specific bite state and explicit REEL action that resolves a landed catch; switching rods preserves which rod received the bite.
- Extended Playwright to wait for a rod-2 bite and verify the REEL action records a landed catch on both viewport sizes. Commits: gameplay 2abb95ee6f87b851362b003e98423ed47ac8d26e; expanded test fce105c73e006a0379090b2ec63c29c24702d21e.
- Verification: Actions run 52757178340 passed on both 390×844 iPhone and 834×1194 iPad viewport emulations. Logs confirm 13 fish drawn, fish inspection, tracking, targeted cast, rod-2 cast, rod-2 bite, REEL, and “Fish landed · catch #1 · rod 2”; browserErrors was empty. Downloaded and visually inspected both screenshots; each shows the 13-fish lake scene and landed-catch status. This is Chromium emulation, not physical Safari validation.
- Preview workflow retry (run 52738025146, attempt 2) still failed with no job-step payload; the job-log endpoint returned BlobNotFound. This is an infrastructure/workflow blocker with no verified root cause. Preview remains unavailable/unverified.

- Latest test evidence: run 52757178340 (commit fce105c) succeeded; artifact 18242983278 downloaded and both viewport screenshots inspected. The gameplay loop is now verified in Chromium emulation, not yet on physical Safari hardware.

- Preview blocker clarified: deployment run 52757178433 is waiting at the github-pages environment gate; GitHub's pending-deployments endpoint reports current_user_can_approve=false and no reviewers. The deployment job has no steps and no job logs. This connection cannot approve the environment, so no preview can be published from this run. No bypass or environment-policy change was attempted.


## Latest tablet visual correction — 30 December 2026
- Downloaded and visually inspected the actual Playwright artifact from run 52757178340 (artifact 18242983278): iPhone 390×844 and iPad 834×1194.
- The iPhone screenshot showed a clear, separated fish population. The iPad screenshot exposed a genuine layout defect: fish were scaled by the full viewport-short-side ratio, making several fish overlap heavily on the larger tablet viewport.
- Corrected both 2D fish and 3D common-carp scale calculations to cap the viewport scale multiplier at 1.35. The 390px iPhone scale is unchanged; the 834px iPad scale is reduced from 2.14× to 1.35×.
- Commit: 750eed0373b7eb0f1618ba7850d90c77aedaf101.
- Verification: source committed; a fresh browser run against this commit is pending. Do not mark the tablet visual correction as passed until a new iPad screenshot is inspected.
- The earlier gameplay test run 52757178340 passed its iPhone/iPad emulated interaction flow, but that evidence predates this visual correction and does not validate the new source commit. Physical Safari remains untested.


## Tablet scaling verification — 30 December 2026, 14:13 UTC
- Latest branch source commit under test: `750eed0373b7eb0f1618ba7850d90c77aedaf101` (fish scale multiplier capped at 1.35 for 2D and 3D carp).
- GitHub Actions run `52767272066` completed successfully. Its Playwright script exercised both 390×844 iPhone-emulation and 834×1194 iPad-emulation viewports against the updated commit.
- Both viewports reported 13 fish in the draw loop, rendererReady=true, rendererCalled=true; fish inspection, tracking, targeted rod-1 cast, rod-2 selection/cast, rod-2 bite and REEL/landed-catch path passed. Browser error list was empty.
- Two screenshots were generated and uploaded in artifact `rebuild-mobile-smoke` (artifact ID `18247881779`, 839,961 bytes). This automation connection can inspect logs and artifact metadata but cannot retrieve the artifact image bytes for visual inspection in this run; screenshot visual review therefore remains outstanding.
- This is Chromium device emulation, not physical iPhone Safari or iPad Safari validation.
- Preview workflow run `52767271710` failed; GitHub returned a failed deploy job with no steps, and the job log endpoint returned `BlobNotFound`. Do not infer a specific approval cause from this run's evidence. Preview remains unavailable/unverified.


## Screenshot inspection — 30 December 2026, 16:11 UTC
- Downloaded Actions artifact 18247881779 from run 52767272066 (840,531 bytes; two PNGs) and inspected both images directly.
- iPhone 390×844 screenshot: all 13 2D fish are visibly rendered and separated; bottom status confirms catch #1 on rod 2. iPad 834×1194 screenshot: all 13 2D fish are visible and spacing is materially improved versus the earlier overlap report; catch status is visible.
- Newly identified visual defect in both screenshots: the separate 3D common-carp overlay appears partly clipped at the lower-left edge, detached from the 2D fish population. The test's carp3dRendered/pixel readiness checks are insufficient to prove correct 3D placement. Do not describe the 3D model as visually validated.
- Run 52767272066 job record confirms completed/success; it exercised both viewports and uploaded the two screenshots. This remains Chromium emulation, not physical iPhone/iPad Safari.
- Latest verified repository commit inspected: e8b05ee56cfb6f5b536ce4e9cad46c950db9b599. Preview run 52767271710 has a deploy job conclusion of failure and no step payload. Public preview remains unavailable/unverified; this run did not establish a new approval diagnosis.
- Next: correct 3D overlay coordinate/orientation/viewport mapping or temporarily suppress the misplaced overlay while retaining the proven 2D population; add a screenshot-based position/bounds assertion for the 3D carp. Then rerun both viewports and inspect screenshots again.


## 3D overlay containment — 30 December 2026, 18:12 UTC
- Re-inspected live branch head and latest Actions records. Branch head before this change was 95cb0f591375d9320953de985e95eb1e457d9e8e; the latest successful mobile run was still against 750eed0, not the branch head.
- Screenshot review already recorded in this file identifies the Three.js carp overlay clipped and detached on both mobile/tablet captures. The 2D population and fishing loop are the dependable playable path.
- Routine containment decision: temporarily hide and disable the optional 3D overlay rather than leave a visibly misplaced fish in the playable scene. No change to product direction; this is a reversible visual fallback while coordinate mapping is investigated.
- Source commit: 69b1790c71e9d61108b75cafbbebfe1923322ea6. Smoke test commit: ce273c99077c851b166710dcd46c0c3e44c25181. A new Actions run has been triggered by the smoke-test source update; its result is pending.
- Added an explicit assertion that the 3D overlay is hidden while all 13 2D fish remain in the draw loop. This does not claim the 3D model is fixed; it prevents the known defect from appearing in the playable fallback.
- Physical iPhone/iPad Safari and public preview remain unverified. Deployment failures remain unresolved; no approval bypass or protection change attempted.


## Latest fallback verification — 30 December 2026, 18:12 UTC
- Branch head at start of verification: `ce273c99077c851b166710dcd46c0c3e44c25181`; this is the test commit and includes the reversible 3D overlay suppression.
- GitHub Actions run `52810293902` (run #34) completed successfully. The job log confirms both 390×844 and 834×1194 Chromium device-emulation cases: 13 fish in the draw loop, overlay hidden, fish inspection, tracking, targeted rod-1 cast, rod-2 selection/cast, rod-2 bite and landed catch; no browser errors.
- Downloaded artifact `18265122152` and independently opened both PNGs. Both screenshots visibly show all 13 fish and the landed-catch status. The fish are on-screen and separated at both sizes; the optional 3D overlay is absent as intended. This validates the fallback, not a 3D repair.
- Physical iPhone Safari and iPad Safari remain untested; Playwright used Chromium emulation despite the device labels in the script.
- Preview workflow run `52810293900` failed in a job with zero steps and runner_id 0. The pending-deployments and approvals endpoints now return empty arrays; the log endpoint returns BlobNotFound. This run does not prove a currently pending approval, and the precise pre-runner failure remains unknown. Do not claim a Pages preview or attribute the failure to approval without new evidence.
- Next: establish the deployment failure's actual cause or an authorised preview path, then perform real Safari-device checks. Keep the 3D model disabled until screen-space placement is independently tested.


## Scheduled verification retry — 30 December 2026, 21:11 UTC
- Re-read the live branch reference: branch is unprotected and current HEAD is `28167d22ec22355971fbd5e8cd0e39f6429cf886`. No source changes have landed since the previously recorded fallback verification; HEAD contains project-record updates after the tested source commit `ce273c99077c851b166710dcd46c0c3e44c25181`.
- Re-ran the existing mobile-smoke job from run `52810293902` (attempt 2) and the failed preview deploy job from run `52810293900`. GitHub accepted both rerun requests. At 21:11 UTC, the mobile job was queued (job `163573934942`); the deployment run had not yet exposed a job record. No new test result or deployment is claimed.
- The prior mobile evidence remains run #34 on Chromium emulation only; no physical Safari validation has occurred.
- The preview deploy job's prior record was failure with `runner_id=0` and zero steps; fetching its job log again returned Azure `BlobNotFound`. The deploy workflow file itself is structurally straightforward (checkout rebuild branch, configure Pages, copy `rebuild/` to `_site`, upload and deploy). Exact pre-runner cause remains unavailable from GitHub's job/log response. No environment approval was pending at the previous check. Do not claim the issue is an approval gate.
- Next: inspect rerun attempt status/logs; if the deploy again fails before runner startup, escalate as GitHub Actions runner/job infrastructure or repository Actions configuration needing owner-level inspection. Do not bypass environment protection.


## Scheduled verification result — 30 December 2026, 22:12 UTC
- Re-read the branch files and verified the previously recorded branch head commit `f4479e83b341fca979f8d6c3661a3dad0799c067` via GitHub commit lookup. The branch remains `rebuild/birdseye-lake-prototype`; current `rebuild/index.html` blob is `ef97473c609f7a96c76a8bbb2ed1f0259708dbf9` and smoke-test blob is `50748477697c209812c769b536be67d8507f01ec`.
- The queued retry of Actions run `52810293902` completed successfully (job `163573934942`). Downloaded artifact `18276614193` (831,000 bytes) and inspected both PNGs directly: iPhone 390×844 and iPad 834×1194. Both show all 13 fish, the 2D fallback with the defective 3D overlay hidden, and the landed-catch status. The fish remain on-screen and separated at both sizes.
- Full job log confirms both viewport exercises passed fish inspection, tracking, targeted rod-1 cast, rod-2 selection/cast, rod-2 bite and landed catch; `browserErrors` is empty. This is Chromium Playwright device emulation, not physical iPhone Safari or iPad Safari.
- Preview retry remains failed: job `163573951476` has completed/failure, runner ID 0, and no steps. GitHub job-step response is empty; log retrieval again returns Azure `BlobNotFound`. No deployment URL is verified. Current evidence does not identify whether the cause is workflow configuration, GitHub Actions service/runner infrastructure, or environment setup; do not infer an approval gate.
- No gameplay source changes were needed. No production merge, spending, protection bypass or product-direction change. Next priority: owner-level inspection of Actions run/runner diagnostics and Pages environment/repository configuration, then establish a verifiable preview and arrange physical Safari checks.


## Status — 31 December 2026 (screenshot review and boundary correction)
- Retrieved and visually inspected the actual iPhone (390×844) and iPad (834×1194) smoke screenshots from the latest successful mobile run. Both showed all 13 fish, but the far-right fish tails were clipped by the viewport edge on the iPhone and one was close to the edge on iPad.
- Root cause: fish centres were constrained only by their nominal spawn coordinates; body/tail width was not included in the horizontal boundary. Hit testing uses the same `f.x`/`f.y` values, so the correction must update the shared positions rather than only clipping the draw operation.
- Committed `7acf8fff9e80c82f6a7d82a7ef88543d2bb91a25`: apply a conservative 56px horizontal and 30px vertical safe margin (capped at 18% of each dimension) to animated fish centres before both rendering and hit testing. This is implemented but not yet regression-tested; do not mark as passed until the next Playwright run and screenshots confirm it.
- Latest prior automated mobile run remains `52810293902` (success) against `ce273c99077c851b166710dcd46c0c3e44c25181`; it predates the boundary correction. Physical Safari remains untested.
- Preview workflow `52810293900` remains failed before runner startup (job `163573951476`, no runner/steps/log). Workflow YAML uses the standard Pages environment and actions; exact platform failure reason remains unavailable. No protection bypass attempted.
- Next: run the mobile smoke workflow against the new source commit, inspect fresh screenshots, then continue deployment diagnosis.


## Scheduled development run — 31 December 2026, 01:11 UTC
- Reconfirmed branch `rebuild/birdseye-lake-prototype` is unprotected; initial HEAD was `0a689085654fd3afb9d74e9e802014da4f4936f4`. Re-read source and smoke test. The earlier mobile retry (Actions run `52868345100`) completed successfully; its mobile-smoke job `163667171013` reports checkout, Node setup, Playwright install, server start, iPhone-sized browser smoke test and screenshot upload all successful. The script also executes an iPad Pro 11 viewport after the iPhone viewport. This is Chromium emulation, not physical Safari.
- Source review found the existing 56px horizontal fish-centre margin was smaller than the maximum common-carp tail extent at the narrow viewport (approximately 69px using the renderer's current scale/size/morph constants). Increased the horizontal safe margin to 76px (capped at 22% of viewport width) in `rebuild/index.html`; source commit `eff64ddcb059f8647fda30d7a6c9faf8c5e52e8d`.
- Strengthened `rebuild/smoke-test.mjs` to assert every fish centre remains at least 76px from horizontal edges and 30px from vertical edges at both viewport sizes; test commit `8db296ecbdb28637c41f9138c170e22399eac1cd`. This is a conservative centre-bound check, not pixel-perfect tail segmentation; screenshot inspection remains required. New commit's Actions result is not yet available, so the change is pending verification.
- No physical iPhone/iPad Safari test is available in this run. Preview deployment remains unresolved from previous evidence: the deployment job repeatedly failed before runner startup with runner ID 0, no steps, and unavailable job logs. No public preview is claimed; no protection bypass or production merge.
- Next: inspect the Actions run triggered by the two commits, download and visually inspect fresh screenshots, then investigate the Pages pre-runner failure using owner-level Actions/Pages diagnostics.


## Actions follow-up — 31 December 2026, 01:12 UTC
- Push of source commit `eff64ddcb059f8647fda30d7a6c9faf8c5e52e8d` triggered mobile run `52876630365`; push of test commit `8db296ecbdb28637c41f9138c170e22399eac1cd` triggered mobile run `52876638386`. At last poll, run `52876638386` was still in progress at Playwright installation; no result or fresh screenshots yet. Run `52876630365` was also still in progress at last recent-runs listing. Await both results before treating the new 76px safe-margin assertion as passed.
- Each source/test push also triggered preview runs `52876630375` and `52876638425`; both ended failed. Latest deploy job `163694960232` is completed/failure with no steps or logs. Pending-deployments endpoint returned an empty array. This still does not establish the failure cause; it is not evidence of a pending environment approval. Public preview remains unavailable/unverified.
- Branch head after record updates: `41cbd16c9491e1151124953448f5d55ab2cbe879`. No production merge, spending, or protection changes.


## Scheduled development run — 31 December 2026, 02:11 UTC
- Re-read the live branch ref: current HEAD is `ec442202e02bb633c39aa67da213e7f83430dcb5`. This supersedes the earlier note in this file naming `41cbd16c9491e1151124953448f5d55ab2cbe879`; the latter was not the current branch ref at this run.
- Confirmed Actions run `52876638386` (head `8db296ecbdb28637c41f9138c170e22399eac1cd`) completed successfully. Job `163694960192` executed all steps, including Playwright install, local server, iPhone and iPad viewport smoke tests, and screenshot upload. Logs report `fishDrawCount: 13`, `fishCount: 13`, overlay hidden, renderer not initialised, and `browserErrors: []` for both 390×844 and 834×1194. Existing test script checks fish safe bounds and fishing interactions; these are Chromium emulation, not physical Safari.
- Downloaded artifact `18292164428` (833,154 bytes) and inspected both PNGs. iPhone capture shows 13 fish within viewport; some fish remain visually close/overlapping, so spacing is still a presentation issue despite boundary assertion passing. iPad capture shows 13 fish distributed across the larger lake viewport. The iPhone screenshot visibly includes two rod lines/float and landed-catch status; the iPad screenshot includes two rod lines and landed-catch status. Do not describe images as physical-device captures.
- Latest preview run `52876638425` initially failed with job `163694960232`, runner ID 0, no steps, and `BlobNotFound` on job-log retrieval. Requested one explicit retry via GitHub Actions; API accepted it and run now reports `queued`, attempt 2. This is not yet a deployment success. No root cause established and no public preview URL verified.
- No source change in this run: the 76px horizontal safe-bound correction (`eff64ddcb059f8647fda30d7a6c9faf8c5e52e8d`) and regression assertion (`8db296ecbdb28637c41f9138c170e22399eac1cd`) both passed the latest mobile/iPad emulation run. Physical Apple Safari remains untested. Next: poll deployment retry; if it starts, inspect step-level failure/success and verify published URL. Then address fish crowding using a spacing-aware layout rather than increasing edge margins again.


## Scheduled development run — 31 December 2026, 05:11 UTC
- Re-read the live Git ref endpoint: `refs/heads/rebuild/birdseye-lake-prototype` currently points to `eb8caf8d3524d9d0653b30c63fff7bd60bcc1df9` (parent `adbbe235d5a48f1003a4b44e8c31102e7c27b9f2`). This is the authoritative branch head for this run; earlier entries naming `ec442202...` or `41cbd16...` are stale and must not be treated as current.
- Re-read `rebuild/index.html`; current blob SHA is `c4f83d16dd63afd872d04f06d0f7576708368f89`. No gameplay source was changed in this run.
- Latest recorded mobile smoke run `52876638386` completed successfully on Chromium emulation for 390×844 and 834×1194. The saved screenshots show 13 fish and the basic rod/float/catch UI; crowding remains a visual issue. This is not physical iPhone/iPad Safari validation.
- Rechecked preview run `52876638425`, attempt 2: completed with failure at `2026-12-31T02:12:16Z`. Job `163720906598` has runner ID 0 and no executed steps; its job-log URL is null. The deployment workflow source (`.github/workflows/deploy-preview.yml`, blob `6b44b6180d470bb01f6d64618ca533bc01da7dd1`) is a conventional Pages workflow. Available evidence does not identify whether GitHub infrastructure, environment provisioning, or another account-level setting caused the pre-runner failure. Do not claim a Pages configuration fix or a public preview.
- The Pages endpoint could not be inspected through the connected GitHub fetch allowlist. No approval is shown as pending. No retry or workflow modification was made because there is no diagnostic evidence to justify changing the deployment workflow.
- No physical Apple-device test, source fix, or new automated test was performed in this run. Next highest priority: obtain owner-level Actions/Pages diagnostics for the zero-runner job; independently address fish crowding only after a reliable test can quantify rendered fish overlap.


## Scheduled development run — 31 December 2026, 07:11 UTC
- Re-read `rebuild/index.html`, `rebuild/smoke-test.mjs`, and the Pages workflow from the live rebuild branch. The source still used four fixed fish columns at every width; at 390px the 66px nominal column pitch was smaller than the largest carp's rendered body/tail width. The prior test only asserted a 76px centre-to-edge margin and therefore could pass while fish overlapped.
- Changed fish placement to use three columns below 600px and four columns at wider widths, with five evenly spaced rows on narrow screens. Per-fish oscillation was reduced to 0.009 normalized units so fish keep gentle movement without crossing into adjacent slots. Existing viewport edge constraints and the shared render/hit-test coordinates remain in use. Source commit `41b5f6b67fd1f5ef85fcee0c196ea01c8d11f025`.
- Extended the Playwright smoke test to calculate pairwise centre distances and fail when any fish centres are closer than 78px, in addition to existing edge, visibility and fishing interaction checks. Test commit `7199ec3577ff6de5b4143c9a4b4ad40a24871d27`. This assertion is a spacing proxy, not pixel-level body-mask collision detection; inspect fresh screenshots before accepting the presentation.
- The latest previous mobile run `52876638386` remains a pass for the earlier fixed-column source, not this new change. A new run triggered by the test commit must complete before the responsive layout is called verified. Chromium device emulation is not physical iPhone/iPad Safari.
- Latest known preview attempt `52876638425` failed before runner allocation (runner ID 0, no steps, no job logs). Workflow file is conventional Pages setup; the integration does not expose owner-level Pages/Actions environment diagnostics. No public preview verified, no approval evidence found, and no deployment workflow change made.
- No production merge, paid service, product-direction change, or permission bypass. Next: inspect the new mobile test run and its screenshots; then obtain owner-level diagnostics for the pre-runner Pages failure.


## Actions result update — 31 December 2026, 07:12 UTC
- New mobile smoke run `52921535795` (run number 39) accepted the new source and test commits; checkout and Node setup passed. Playwright installation was still in progress at the last poll, so no browser result or screenshot is yet available. Do not mark the responsive spacing change passed until the job completes.
- Preview run `52921535786` (run number 26) failed before runner allocation. Deployment job `163842579003` has no steps and the job-log endpoint again returns `BlobNotFound`. This repeats the deployment-only pre-runner failure; exact cause remains unavailable through the connected GitHub integration. No Pages workflow change or approval bypass was attempted.


## Automated development check — 31 December 2026, 08:11 UTC
- Rebuild branch comparison from `7199ec3577ff6de5b4143c9a4b4ad40a24871d27`: branch is 4 commits ahead, 0 behind; the comparison reports only `MASTER_PROJECT.md` and `DECISION_LOG.md` changed after that test commit. The tested gameplay source therefore remains the source at the test commit.
- Playwright workflow run `52921535795` (run #39) completed successfully. Job `mobile-smoke` passed setup, Playwright install, local server, iPhone-sized browser smoke test and screenshot upload.
- Artifact `18311369222` downloaded and both PNGs visually inspected: iPhone 390×844 and iPad 834×1194. 13 fish visible on both; current 3-column mobile / 4-column tablet arrangement shows clear row separation and no obvious body overlap in these captures. This is Chromium viewport emulation, not physical Safari.
- Preview workflow run `52921535786` failed in deployment job `163842579003`; job steps unavailable and log retrieval returned `BlobNotFound`. Root cause remains unverified; no preview URL confirmed.
- No gameplay source changes made in this check. Next priority: diagnose Pages deployment via repository owner/Pages settings diagnostics, then add/verify an interaction regression for the complete bite-to-land flow on both viewport sizes.


## 31 December 2026 — geometry-aware fish touch selection
- Confirmed branch HEAD before editing: `27ac53c87835bbaadb5bf89111dff15f47c11789`; source blob `89444e6adccc36d5d04c6dd583786f1bdda5125f`.
- Replaced the fixed 42px circular fish-selection radius with a per-species hit ellipse derived from the same body/tail morph and scale constants used by the renderer. Selection now considers the fish's rendered length and depth; nearest normalized hit wins where bounds overlap. Shared fish coordinates and pointer input remain unchanged.
- Source commit `d922369146b06cfed461b965e1a41c9d6870da8a`.
- Added smoke assertions that all 13 fish centres resolve to their own fish through the geometry-aware hit test. Test commit `ef966c6fea75cc99ac0a1b320157b1acfab60523`.
- Verification pending: mobile run `52945813191` queued. Source-push run `52945809705` also queued. Deployment runs `52945809719` (source commit) failed immediately; deployment run `52945813204` is pending at last check. Do not claim the new hit-testing change or preview passed yet.
- Existing latest completed mobile test `52921535795` passed on earlier commit `7199ec3577ff6de5b4143c9a4b4ad40a24871d27`; it does not verify this change. Both are Chromium viewport emulation, not physical Safari.
- No production merge, paid service, product-direction change, or permission bypass. Next: inspect the new Playwright run and artifacts; continue deployment diagnosis with accessible job-level evidence.


## 31 December 2026 — fish hit-area verification (run 41)
- Branch HEAD inspected: `60a08699b5830c226ee4df4f16a62284072c9517`; tested gameplay commit `ef966c6fea75cc99ac0a1b320157b1acfab60523` is an ancestor of this documentation head.
- Playwright run `52945813191` completed successfully. All job steps passed, including browser launch, smoke test and screenshot upload. Artifact `18322022560` was downloaded and both iPhone (390×844) and iPad (834×1194) screenshots inspected.
- The hit-area regression suite passed on Chromium viewport emulation. It verifies all 13 fish centres resolve to their own fish; it does not prove physical Safari compatibility or full silhouette separation.
- Visual review still shows close spacing/tail-body intersections in the upper fish group, especially on iPhone. Fish spacing remains open; next task is measured rendered-silhouette overlap testing and targeted layout adjustment.
- Preview run `52945813204` failed at the deployment job before steps were available; job-log endpoint returns `BlobNotFound`. Cause remains unknown and no public preview is verified.
- No physical iPhone/iPad Safari test, production merge, spending, or permission bypass.


## Scheduled development check — 31 December 2026, 13:12 UTC
- Re-read live `rebuild/index.html` (blob `014618bd3c145d4debcd189b905b0449a656ed75`), `rebuild/smoke-test.mjs` (blob `268835ebcdc57ce575fc0903b08f2783aae1fa5a`), and `.github/workflows/deploy-preview.yml` (blob `6b44b6180d470bb01f6d64618ca533bc01da7dd1`) from the requested branch. The source retains the 13-fish 2D renderer, three-column phone/four-column tablet layout, geometry-aware selection, two-rod cast/bite/land loop, and disabled optional 3D overlay.
- Re-verified Actions run `52945813191`, job `163922998619`: setup, Playwright installation, local server, iPhone-sized smoke, and screenshot upload all succeeded. Job log reports 13 fish, all 13 centre hit-tests resolving to their own fish, successful fish inspection/tracking/targeted cast/rod-2 cast/rod-2 bite/landed catch, and no browser errors. Artifact `18322022560` contains both 390×844 and 834×1194 captures. This is Chromium emulation, not physical Safari. It verifies centre-hit selection and a complete scripted bite-to-land loop; it does not prove full silhouette separation.
- Rechecked deployment run `52945813204`, job `163923000216`: failed with no steps; log retrieval returned Azure `BlobNotFound`. The exact pre-runner cause remains unavailable. No public preview URL is verified, no Pages approval is shown as pending, and no permission bypass was attempted.
- No gameplay source change or new gameplay commit in this check. Current verified gameplay/test commits remain `d922369146b06cfed461b965e1a41c9d6870da8a` and `ef966c6fea75cc99ac0a1b320157b1acfab60523`; branch record head at last confirmed commit is `60a08699b5830c226ee4df4f16a62284072c9517`.
- Next: obtain owner-level GitHub Actions/Pages diagnostics for the runner-zero deployment failure; then add body-mask/silhouette overlap evidence and test on physical Apple Safari. No production merge, spend, or product-direction change.


## 31 December 2026, 14:11 UTC — scheduled verification and deployment retry
- Re-read authoritative Git ref: `rebuild/birdseye-lake-prototype` HEAD was `5d0c639dcad08d676440b297d5234b24ab226bf3`; its parent is the prior master-record commit `6443410491a31ddac6ca48e6f51585c634b1980d`. The latest HEAD commit only adds the 13:12 verification entry to DECISION_LOG.md; no intervening gameplay source commit.
- Re-read source blob `014618bd3c145d4debcd189b905b0449a656ed75`, smoke test blob `268835ebcdc57ce575fc0903b08f2783aae1fa5a`, and deployment workflow blob `6b44b6180d470bb01f6d64618ca533bc01da7dd1`. Current prototype remains 13-fish 2D fallback, 3-column phone / 4-column tablet layout, species-aware ellipse hit test, two-rod cast/bite/land loop; optional 3D overlay remains hidden.
- Rechecked mobile run `52945813191`, job `163922998619`: all steps passed. Logs confirm both 390×844 and 834×1194 Chromium viewports, 13 fish, all 13 centre hits selecting the matching fish, tracking, targeted cast, rod 2 cast, rod 2 bite and landed catch, no browser errors; artifact `18322022560` uploaded. This is browser emulation, not physical iPhone/iPad Safari and not a full rendered-silhouette collision test.
- Rechecked deployment run `52945813204`: original attempt failed with runner ID 0, no steps and unavailable logs. GitHub accepted a retry of failed jobs; attempt 2 is currently queued as job `164034516701`. No deployment success or preview URL is claimed while queued.
- No gameplay source change this run. No production merge, paid service, product-direction change, or permissions bypass. Next: poll retry `164034516701`; if it starts, inspect exact failing/successful steps and verify the returned Pages URL. If it again fails pre-runner, request repository-owner Actions/Pages diagnostics. Then implement measured fish-silhouette overlap tests rather than further centre-distance heuristics.


## 31 December 2026, 14:12 UTC — Pages retry result
- GitHub accepted retry attempt 2 for deployment run `52945813204`, but it completed with failure. Job `164034516701` has no steps; fetching job steps returned an empty array and log retrieval again returned `BlobNotFound`. The retry did not expose a runner-level diagnostic. Public preview remains unverified. This is a repeatable pre-step deployment failure, not proof of an approval gate.
- The master blocker remains repository-owner-level Actions/Pages diagnostics. Keep workflow and permissions unchanged until evidence identifies a safe correction.


## Scheduled development check — 31 December 2026, 16:11 UTC
- Retrieved the authoritative Git ref directly: `rebuild/birdseye-lake-prototype` HEAD `eb6318ccf531b3e56392c6c5ca64ee714aad9155`. Repository connection reports push/admin permission. This resolves the earlier uncertainty about obtaining the current branch SHA.
- Re-read `rebuild/index.html` (blob `014618bd3c145d4debcd189b905b0449a656ed75`), `rebuild/smoke-test.mjs` (blob `268835ebcdc57ce575fc0903b08f2783aae1fa5a`), and both project records. Source still contains the 13-fish 2D renderer, mobile/tablet responsive layout, species-aware ellipse selection, two-rod cast/bite/land loop, and disabled optional 3D overlay. No source modification made in this check.
- Reconfirmed mobile Actions run `52945813191` and job `163922998619` succeeded; all listed setup, install, local-server, smoke-test and screenshot-upload steps passed. The recorded checks cover 13 fish, fish-centre hit tests, inspection/tracking, targeted cast, rod 2 cast, bite and catch landing, with no browser errors. This remains Chromium viewport emulation, not physical Apple Safari, and does not prove full silhouette separation.
- Rechecked Pages deployment run `52945813204`: attempt 2 job `164034516701` is recorded as failed with no steps and no downloadable logs. A further job retry request was accepted at 16:11 UTC, but an immediate jobs/steps poll returned empty arrays; outcome is pending and no preview URL is verified.
- Official GitHub Status search shows the 30–31 December Actions runner-start-delay incident was marked resolved at 00:19 UTC on 31 December; current status reports Actions and Pages operational. Therefore the earlier incident does not establish the cause of this 14:11 UTC deployment failure. Keep the cause explicitly unknown until a new retry produces evidence. Source: https://www.githubstatus.com/ (checked 31 December 2026).
- No gameplay source change, test change, or public preview this run. Next: poll the accepted retry and inspect job steps/logs; if it fails again without a runner, collect repository owner-level GitHub Actions/Pages diagnostics. Then implement actual fish silhouette overlap assertions before altering layout. No production merge, spending, permission bypass or material product-direction change.


## 31 December 2026, 16:12 UTC — Pages retry after status check
- The additional retry of failed deployment job `164034516701` was accepted, but GitHub created job `164094107421`; it completed with failure. The job-steps endpoint returned an empty array and log retrieval returned Azure `BlobNotFound`. No runner-level diagnostic and no Pages URL are available.
- This retry happened after the public GitHub Status page marked the 30–31 December runner-start-delay incident resolved. The incident is not sufficient to explain this later failure. Root cause remains unknown and requires repository-owner-level Actions/Pages diagnostics.
- No source or test changes. Branch remains on rebuild only; no production merge, spending or permission bypass.
