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
- First automated run failed in the iPhone smoke step after Playwright setup and local server startup. Source inspection found the test gated the playable 2D scene on `window.carp3dReady`, an optional WebGL overlay that can be unavailable in headless Chromium. This made a WebGL capability a false prerequisite for the 2D fallback.
- Corrective change committed: the smoke test now waits for the primary 2D fish draw loop rather than requiring WebGL initialisation. Targeted cast feedback now names the actually selected rod instead of always reporting Rod 1. These changes are committed but the new run has not yet passed.
- Preview deployment remains failed/unverified. Do not share a preview URL until deployment completes and the URL is opened successfully.
- The managed development environment is not attached to this automation; changes so far are being made through the connected GitHub repository API.

## Next release gates
1. Confirm new Playwright run completes and inspect both device screenshots.
2. Fix any interaction/rendering failures revealed by the run; repeat until green.
3. Diagnose GitHub Pages deployment failure from job-level evidence and verify the resulting preview.
4. Continue gameplay reliability: bite state, reel/fight/catch resolution, rod-specific state, and persistence.
5. Upgrade visual fidelity only after the core mobile loop is demonstrably working.

## Evidence discipline
A code commit is not a passing test. A renderer initialising is not proof a fish is visible. A deployment workflow starting is not proof a preview is live. Record each separately.
