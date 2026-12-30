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
- Follow-up changes committed: the smoke test now uses touch input on mobile emulation and captures a diagnostic screenshot plus canvas/target details if selection fails. The first touch-based rerun reached the failure handler but exposed a `target` scoping bug in the diagnostic itself; that diagnostic bug is now corrected. A new Playwright run for commit `98677b2` is currently in progress at the browser-install stage. Targeted cast feedback now names the actually selected rod. No fix is yet verified.
- Preview deployment remains failed/unverified. The latest deploy job was marked failed before any steps were reported; its job-log endpoint returned `BlobNotFound`, so the underlying Pages/environment/runner cause is not yet established. Do not share a preview URL until deployment completes and the URL is opened successfully.
- The managed development environment is not attached to this automation; changes so far are being made through the connected GitHub repository API.

## Next release gates
1. Confirm new Playwright run completes and inspect both device screenshots.
2. Fix any interaction/rendering failures revealed by the run; repeat until green.
3. Diagnose GitHub Pages deployment failure from job-level evidence and verify the resulting preview.
4. Continue gameplay reliability: bite state, reel/fight/catch resolution, rod-specific state, and persistence.
5. Upgrade visual fidelity only after the core mobile loop is demonstrably working.

## Evidence discipline
A code commit is not a passing test. A renderer initialising is not proof a fish is visible. A deployment workflow starting is not proof a preview is live. Record each separately.
