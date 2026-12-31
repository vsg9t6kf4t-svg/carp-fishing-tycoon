# The Big Catch — Decision Log

## 2026-12-30 — Restore dependable fish rendering
- **Observed:** the mobile screenshot contained no visible fish. The previous test found zero visible pixels on `#fish2d`, while a separate WebGL pixel count was incorrectly treated as evidence of fish visibility.
- **Cause identified in source:** `fishShape()` temporarily reassigned the shared `ctx` variable to the separate fish canvas context. This split the main scene and fish rendering across two canvas layers and made the visibility assertion brittle.
- **Decision:** use the primary lake canvas context as the single dependable 2D fish rendering path for the current prototype. Hide the redundant fish canvas rather than maintain a second drawing target.
- **Change:** fish shapes and selected-fish highlight now render on the main lake canvas; added `window.carp2dDrawCount` and `window.carpFish` for deterministic smoke-test checks.
- **Test change:** Playwright now checks 13 fish draw calls and exercises fish selection, tracking, targeted cast, rod 2 selection and casting at iPhone and iPad viewport sizes.
- **Verification:** runner logs show the 2D draw-loop readiness check passed; the iPhone test then timed out waiting for the fish-inspection panel after the simulated tap. The previous WebGL-gate diagnosis was wrong and is explicitly withdrawn.
- **Follow-up changes:** switched the smoke test to mobile touch input and added a failure screenshot plus diagnostics for canvas bounds, fish position and the element at the target. The first touch rerun reached the failure handler but a `target` scoping bug prevented diagnostic output; that test-only bug is now corrected. A new Playwright run for commit `98677b2` is currently at browser installation; fish selection remains unverified. Corrected targeted-cast status to report the selected rod.
- **Deployment:** preview workflow remains failed before reporting any job steps; the job-log endpoint returned `BlobNotFound`. The precise Pages/environment/runner cause is unresolved; live preview is not verified.
- **Guardrails:** keep work on the rebuild branch; no production merge, spend, or material product-direction change.


## 2026-12-30 — Stop fish drift and restore selectable targets
- **Evidence:** the latest Playwright run (Actions run 28) installed Chromium successfully and reached the real iPhone interaction test. Its failure diagnostic reported first fish `y=-12.3929` and tap target `y=-1895.4px`, outside the 390×844 viewport. The prior failure was therefore not caused by the touch API or panel handler.
- **Cause:** every animation frame added a sine/cosine delta to the previous fish position. These deltas accumulated as a random walk, allowing fish to leave the visible lake and making hit-testing impossible.
- **Change:** each fish now stores immutable spawn coordinates (`baseX`, `baseY`); its animated position is recalculated from those coordinates with bounded oscillation each frame. Render and hit-test continue to use the same normalized `x`/`y` values.
- **Verification:** pending fresh iPhone/iPad Playwright run. No claim of successful selection or deployment until verified.
- **Guardrails:** no product-direction change, no paid service, no production merge.


## 2026-12-30 — Replace non-functional bite handler with a catch resolution
- Observed: the previous cast handler toggled cast state; after a random bite, it overwrote the button handler with a reset path that reported lost tension. There was no successful reel/catch outcome, so the central interaction was not a complete playable loop.
- Decision: retain the existing two-rod layout and simple prototype scope, but make each bite belong to the rod that was cast. A bite now exposes REEL; only the rod with the bite can resolve it, and tapping REEL records a landed catch. Switching rods does not silently transfer a bite.
- Change: replaced the mutable handler overwrite and random bite interval with a per-cast bite timer, rod-indexed bite state, explicit reel resolution, catch counter and button-state refresh. Extended Playwright to verify rod-2 bite and catch resolution on both iPhone and iPad viewport emulations.
- Commits: 2abb95ee6f87b851362b003e98423ed47ac8d26e (game loop); fce105c73e006a0379090b2ec63c29c24702d21e (test).
- Verification: Actions run 52757178340 passed on both iPhone and iPad viewport emulations. Logs confirm 13 fish drawn, inspection, tracking, targeted cast, rod-2 cast, rod-2 bite, REEL and “Fish landed · catch #1 · rod 2”; browserErrors was empty. Both downloaded screenshots were visually inspected and show the landed-catch status. Physical iPhone/iPad Safari remains untested.
- Deployment: retry run 52738025146 failed without job steps; job logs return BlobNotFound. Preview remains unverified.
- Guardrails: no production merge, no spend, no change to the approved product direction.

- Follow-up verification: run 52757178340 passed; logs show the bite-to-reel-to-landed-catch path on both viewport emulations, and both artifact screenshots were inspected. Physical Safari testing remains a separate release gate.

## 2026-12-30 — Preview deployment approval gate
- **Evidence:** deployment run 52757178433 is pending the github-pages environment deployment gate. GitHub's pending-deployments API reports current_user_can_approve=false and reviewers=[]; the job has no executed steps and its log endpoint returns BlobNotFound.
- **Decision:** do not bypass or alter the environment protection. The connected GitHub identity cannot approve the pending deployment. Treat preview publication as blocked pending an authorised environment approval/configuration check.


## 2026-12-30 — Correct fish overlap on iPad viewport
- **Evidence:** independently downloaded and inspected both screenshots from successful run 52757178340. The 390×844 iPhone image had readable fish spacing; the 834×1194 iPad image showed large fish overlapping across rows.
- **Cause:** the fish renderer multiplied body size by the full `min(width,height)/390` ratio. At 834px this produced a 2.14× multiplier, excessive for the fixed normalized fish spacing. The 3D carp used the same unbounded multiplier.
- **Change:** cap the viewport scale multiplier at 1.35 for both 2D fish and the 3D common carp. iPhone-sized rendering remains at its existing 1× multiplier.
- **Commit:** `750eed0373b7eb0f1618ba7850d90c77aedaf101`.
- **Verification:** pending a fresh iPhone/iPad Playwright run and inspection of its screenshots. The prior test is valid evidence for the pre-fix build only; do not claim this correction passed yet.
- **Guardrails:** remain on rebuild branch; no production merge, spend, or product-direction change.


## 2026-12-30 — Verify capped fish scale on mobile/tablet emulation
- **Source under test:** `750eed0373b7eb0f1618ba7850d90c77aedaf101`.
- **Evidence:** Actions run `52767272066` passed. The workflow ran the full Playwright exercise at 390×844 and 834×1194; both reported 13 fish, WebGL renderer ready/called, selection panel, tracking, targeted cast, rod 2 selection/cast, rod-2 bite and landed catch. No browser errors.
- **Artifact:** `rebuild-mobile-smoke`, ID `18247881779`, 839,961 bytes, containing the iPhone and iPad viewport screenshots. Artifact image bytes were not available to this run for independent visual inspection, so visual review is still open.
- **Limit:** Chromium emulation only; physical Safari on iPhone and iPad has not been tested.
- **Preview:** run `52767271710` failed with no job-step payload; log endpoint returned `BlobNotFound`. Exact cause not established in this run. No preview URL claimed.


## 2026-12-30 — Inspect mobile/tablet screenshot artifact and identify 3D overlay defect
- Downloaded and inspected artifact 18247881779 from successful Actions run 52767272066. Both PNGs show the 13 2D fish population, and both show the landed-catch status from rod 2.
- iPhone 390×844: 2D fish are visible and separated. iPad 834×1194: fish spacing is visibly improved and all 13 are on-screen.
- New defect: the 3D common-carp overlay is visibly clipped at the lower-left edge on both screenshots, rather than aligned with its intended fish position. carp3dRendered and nonzero pixel count only prove that WebGL drew pixels, not that the carp is correctly placed. Treat 3D placement as failed visual validation.
- No source fix is claimed in this entry. Next action is to inspect Three.js camera/coordinate transforms and CSS/backing-store sizing, then either correct placement or suppress the overlay until its placement can be validated. Add an explicit screenshot/position bounds check to prevent recurrence.
- Test scope remains Chromium emulation; physical iPhone/iPad Safari has not been tested. Preview run 52767271710 remains failed with no job-step evidence; no public URL is verified.


## 2026-12-30 — Contain misplaced 3D carp overlay
- Reconfirmed the branch head and Actions history before editing. The latest green test (run 52767272066) targeted 750eed0; it does not validate later project-record commits or physical Safari.
- Screenshot evidence in the master record shows the Three.js carp partly clipped at the lower-left on both viewport captures. Its pixel-count test measured WebGL output, not correct screen-space placement.
- Chose a safe reversible containment: hide the optional Three.js overlay and stop initialising it. The existing 2D fish population remains visible and interactive; this removes the known detached/clipped decorative model from the playable scene while retaining the model source for later repair.
- Source commit: 69b1790c71e9d61108b75cafbbebfe1923322ea6. Updated Playwright smoke test to assert the overlay remains hidden and 13 2D fish are still drawn; test commit: ce273c99077c851b166710dcd46c0c3e44c25181.
- Verification pending: push-triggered mobile/tablet workflow must pass and new screenshots must be inspected. This is a containment, not a 3D model fix.
- Preview publication and physical Safari testing remain open. No deployment approval bypass or protection changes.


## 2026-12-30 — Verify reversible 3D overlay containment
- Actions run `52810293902` (run #34) passed on the exact branch head `ce273c99077c851b166710dcd46c0c3e44c25181`. Full job logs confirm 13/13 fish draw calls at 390×844 and 834×1194; the 3D overlay computed style is hidden; fish inspection, tracking, targeted cast, rod 2, bite and landed catch all passed; browserErrors was empty.
- Downloaded artifact `18265122152` and inspected both screenshots directly. Both show all 13 fish, with no misplaced 3D carp overlay, and the landed-catch status. This verifies the temporary 2D fallback only; the 3D model is still not fixed.
- The test is Chromium emulation, not Safari on physical iPhone/iPad.
- Deployment run `52810293900` failed before runner startup (job has zero steps and runner_id 0). Current pending-deployments and approvals endpoints are empty; job logs return BlobNotFound. Do not infer an approval gate from this run; root cause remains unresolved.
- No product-direction change, production merge, paid service, or protection bypass.


## 2026-12-30 21:11 UTC — Retry existing verification jobs
- Reconfirmed live branch `rebuild/birdseye-lake-prototype` is unprotected at HEAD `28167d22ec22355971fbd5e8cd0e39f6429cf886`; no unrecorded source change was found. Last tested gameplay source remains `ce273c99077c851b166710dcd46c0c3e44c25181`.
- GitHub accepted reruns for the successful mobile-smoke job (run `52810293902`, attempt 2) and failed preview deploy job (run `52810293900`). At check time, mobile job `163573934942` was queued and deploy job record had not yet appeared. Result pending; no success inferred.
- Re-fetching the previous deploy job log again returned `BlobNotFound`; the job record had `runner_id=0` and no steps. The deploy workflow source was inspected and contains normal GitHub Pages checkout/configure/copy/upload/deploy steps. This evidence does not identify the underlying pre-runner failure and does not support attributing it to an approval gate.
- No source changes, product-direction changes, production merge, or protection bypass. Physical Safari testing remains outstanding.


## 2026-12-30 22:12 UTC — Complete queued mobile retry and inspect screenshots
- Confirmed the preceding branch commit `f4479e83b341fca979f8d6c3661a3dad0799c067` using GitHub commit metadata; no intervening source commit was identified. The current smoke-test file blob is `50748477697c209812c769b536be67d8507f01ec`.
- Re-run of mobile job `163573934942` in Actions run `52810293902` completed successfully. Logs show both 390×844 and 834×1194 runs with 13 fish in the draw loop, overlay hidden, fish inspection, tracking, targeted cast, rod 2 selection/cast, rod-2 bite, and landed catch; browserErrors empty.
- Downloaded artifact `18276614193` and independently opened `rebuild-iphone-smoke.png` and `rebuild-ipad-smoke.png`. Both screenshots show 13 on-screen fish, no misplaced 3D overlay, and `Fish landed · catch #1 · rod 2`. Fish spacing is clear at both viewport sizes. This verifies the 2D fallback only.
- Test is Chromium emulation, not physical Apple Safari. Do not describe these as actual iPhone/iPad Safari tests.
- Deployment retry job `163573951476` completed with failure, runner ID 0 and no steps. Steps endpoint returns an empty array; logs endpoint returns Azure `BlobNotFound`. Exact pre-runner cause remains unavailable; no current approval evidence was returned. Preview remains unverified.
- No source change or code commit in this run. Next: diagnose Pages/Actions pre-runner failure using repository-owner Actions settings and GitHub service/runner evidence; then verify a public preview and test physical Safari devices. Keep 3D overlay suppressed until placement is independently corrected.


## 31 December 2026 — fish viewport boundary
- Evidence: inspected actual iPhone and iPad smoke PNGs. Rightmost fish tails are clipped on the narrow iPhone screenshot; this was not caught by the existing 13-fish draw-count assertion.
- Decision: constrain shared animated fish centre coordinates using conservative viewport-relative margins so rendering and pointer hit-testing remain aligned. Source commit: `7acf8fff9e80c82f6a7d82a7ef88543d2bb91a25`.
- Verification state: pending. Prior run `52810293902` passed before this change and is not evidence for the correction.
- Deployment: run `52810293900` failed with zero runner steps and unavailable job logs; no root cause can yet be confirmed.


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


## 31 December 2026 — run #39 evidence review
- Accepted the responsive 3-column phone / 4-column tablet layout for the current prototype baseline: downloaded screenshots at 390×844 and 834×1194 show all 13 fish and no obvious body overlap in these captures. Keep screenshot inspection alongside the centre-boundary test; a centre-only assertion is not a full collision test.
- Run `52921535795` passed its mobile-smoke job, including Playwright installation, local server startup, iPhone-sized browser test and artifact upload. The artifact includes both iPhone and iPad viewport captures. This is not physical Safari certification.
- Do not claim the public preview is available. Deployment run `52921535786`, job `163842579003`, failed; job steps and logs were unavailable (`BlobNotFound`). Do not change Pages permissions or bypass environment controls without actionable diagnostics/approval.
- No gameplay source change in this run. Next decision gate: obtain actionable Pages deployment diagnostics; then test full fishing interaction and screenshot overlap on both viewports before further visual tuning.


## 31 December 2026 — fish touch hit-area decision
- Decision: selectable bounds should follow the rendered fish silhouette rather than a universal 42px radius. Implemented species-specific ellipse bounds from the renderer's morph/scale values, including tail length and body depth. If two hit areas overlap, choose the lowest normalized ellipse distance.
- Source commit: `d922369146b06cfed461b965e1a41c9d6870da8a`.
- Regression test: every fish centre must hit its own fish; commit `ef966c6fea75cc99ac0a1b320157b1acfab60523`.
- State at record time: Actions mobile run `52945813191` queued; source-triggered mobile run `52945809705` queued. Source-triggered preview run `52945809719` failed; latest preview run `52945813204` pending. No test/deployment outcome inferred.


## 31 December 2026 — verify hit areas and review screenshots
- Confirmed mobile workflow run `52945813191` succeeded; all job steps passed. Downloaded artifact `18322022560` and inspected both viewport captures.
- Centre-point hit testing passes for the 13 fish in Chromium emulation. This is narrower than silhouette non-overlap and does not equal physical Safari validation.
- Screenshot review: upper fish group still has close tail/body intersections, most visible at 390px width. Keep spacing work open; next implement pairwise rendered-silhouette overlap assertions before changing coordinates.
- Deployment run `52945813204` failed before useful steps; logs endpoint returns `BlobNotFound`. No verified preview and no established root cause.


## 31 December 2026, 13:12 UTC — verify fish hit areas and deployment blocker
- Re-read source and smoke test from the rebuild branch. Source blob: `014618bd3c145d4debcd189b905b0449a656ed75`; test blob: `268835ebcdc57ce575fc0903b08f2783aae1fa5a`.
- Actions run `52945813191`, job `163922998619`, passed all steps. Logs confirm 13 rendered fish and all 13 fish-centre hit tests resolving to their own index on both 390×844 and 834×1194 Chromium viewports. Fish inspection, tracking, targeted cast, rod 2, bite, landed catch and empty browser-error list also passed. Artifact `18322022560` was successfully uploaded with both screenshots. This does not establish full silhouette collision freedom or physical Safari compatibility.
- Deployment run `52945813204`, job `163923000216`, remains failed with no executed steps; job-log retrieval returns `BlobNotFound`. Cause is not diagnosed by available evidence. No preview URL claimed and no approval bypass attempted.
- Decision: do not change the fish layout based solely on centre-spacing proxies. Next visual task is rendered-body/tail overlap measurement and screenshot inspection; delivery task is obtaining owner-level Pages/Actions diagnostics for the pre-runner deployment failure.
- No gameplay source change in this check. No production merge, paid service, or material product-direction change.


## 31 December 2026, 14:11 UTC — mobile evidence confirmed; Pages retry queued
- Authoritative branch ref at start of run: `5d0c639dcad08d676440b297d5234b24ab226bf3`. The head's only change from its parent was a decision-log record; no source changes since the tested hit-area commit.
- Re-fetched source/test/workflow. Existing smoke test exercises 13 fish centres and the full scripted touch-select → inspect → track → targeted cast → rod 2 cast → bite → land path on 390×844 and 834×1194 Chromium viewports. Latest mobile run `52945813191` job `163922998619` succeeded; logs show no browser errors and artifact `18322022560` upload success. Do not label this physical Safari testing or full silhouette collision verification.
- Deployment run `52945813204` attempt 1 failed before steps (runner ID 0, no logs). Explicit rerun request was accepted by GitHub. Attempt 2 is queued, job `164034516701`; outcome pending. No public preview URL yet verified.
- Decision: leave the standard Pages workflow unchanged until retry produces actionable diagnostics. If retry fails pre-runner again, the missing evidence is repository-owner-level Actions/Pages runner/environment diagnostics; do not infer an approval gate or bypass controls. Next visual engineering task is a rendered-body/tail overlap measurement, replacing the existing 78px centre-distance proxy.
- No gameplay source change, production merge, paid service, or product-direction change in this run.


## 31 December 2026, 14:12 UTC — retry failed without runner steps
- Deployment run `52945813204` attempt 2 completed with failure. Job `164034516701` returned an empty steps list; job-log download again returned `BlobNotFound`. The retry was accepted but did not produce actionable runner diagnostics or a Pages URL.
- This confirms the deployment blocker persists across retry. Exact cause remains unknown. Required next input is repository-owner-level GitHub Actions/Pages diagnostics (service status/runner provisioning and environment settings); no approval is shown pending by current evidence. Do not modify permissions or bypass controls on this evidence.
- No source/test changes in this run. Mobile run `52945813191` remains green on Chromium viewport emulation only. Project record updates: master commit `de1fe479139c9353b0b3c3f2f8b2afa60dec07b4`; this decision-log update records the retry outcome.


## 31 December 2026, 16:11 UTC — authoritative ref and current Actions status
- Resolved the earlier branch-HEAD lookup issue by reading GitHub's exact Git ref endpoint. Branch HEAD at start of this run: `eb6318ccf531b3e56392c6c5ca64ee714aad9155`. Repository permissions report admin and push; branch is not the default branch (`main`).
- Re-read game source and smoke test. No source change: 13-fish 2D renderer, three-column phone/four-column tablet layout, geometry-aware ellipse hit test, two independent rods and scripted bite/land flow remain. Optional 3D overlay remains hidden. Current smoke test still asserts centre-distance >=78px, so it does not establish rendered-silhouette non-overlap; add a pixel-mask/body-tail assertion next, and do not treat the centre-distance proxy as conclusive.
- Mobile run `52945813191` / job `163922998619` remains green; all workflow steps passed, including both Chromium viewport test paths and screenshot artifact upload. This is not physical iPhone/iPad Safari validation.
- Pages run `52945813204` attempt 2 / job `164034516701` is failed with no steps and no retrievable logs. A further single-job retry request was accepted at 16:11 UTC; immediate poll returned no jobs/steps, so outcome is pending. Do not infer success or publish a preview URL.
- New public check of GitHub Status (31 Dec 2026) shows the runner-start-delay incident resolved at 00:19 UTC and current Actions/Pages components operational. This incident therefore cannot be asserted as the cause of the deployment job's 14:11 UTC pre-step failure. Exact cause remains unknown; next action is inspect the accepted retry and, if still runnerless, obtain owner-level Actions/Pages diagnostics. Reference: https://www.githubstatus.com/.
- Master record update committed as `671049667882de6b6290001e8e568218f8097dfe`. No source/test change, production merge, paid service, permissions bypass or product-direction change in this run.


## 31 December 2026, 16:12 UTC — second retry after public status recovery
- Retry request for prior failed Pages job was accepted. New job `164094107421` completed with failure; steps endpoint returned `[]`; log endpoint returned `BlobNotFound`. No diagnostic and no preview URL.
- Public GitHub Status lookup reported the runner-start-delay incident resolved at 00:19 UTC and current Actions/Pages operational. The 16:12 failure therefore cannot be attributed to that resolved incident on available evidence. Root cause unknown; obtain repository-owner-level Actions/Pages diagnostics rather than modifying workflow permissions or guessing.
- Master record update: `0f9d1bda49940217d6aefe5c756113fb2381d682`. No source/test change, production merge or spending.
