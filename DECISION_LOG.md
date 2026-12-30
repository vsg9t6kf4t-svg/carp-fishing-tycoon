# The Big Catch — Decision Log

## 2026-12-30 — Restore dependable fish rendering
- **Observed:** the mobile screenshot contained no visible fish. The previous test found zero visible pixels on `#fish2d`, while a separate WebGL pixel count was incorrectly treated as evidence of fish visibility.
- **Cause identified in source:** `fishShape()` temporarily reassigned the shared `ctx` variable to the separate fish canvas context. This split the main scene and fish rendering across two canvas layers and made the visibility assertion brittle.
- **Decision:** use the primary lake canvas context as the single dependable 2D fish rendering path for the current prototype. Hide the redundant fish canvas rather than maintain a second drawing target.
- **Change:** fish shapes and selected-fish highlight now render on the main lake canvas; added `window.carp2dDrawCount` and `window.carpFish` for deterministic smoke-test checks.
- **Test change:** Playwright now checks 13 fish draw calls and exercises fish selection, tracking, targeted cast, rod 2 selection and casting at iPhone and iPad viewport sizes.
- **Verification:** automated workflow was observed running after the changes. Pass/fail and screenshot review remain pending; no claim of a verified fix yet.
- **Deployment:** preview workflow remains failed; live preview is not verified.
- **Guardrails:** keep work on the rebuild branch; no production merge, spend, or material product-direction change.
