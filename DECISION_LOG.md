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
