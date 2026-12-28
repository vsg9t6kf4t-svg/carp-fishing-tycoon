# Photograph-led common carp integration — progress

Date: 28 December 2026  
Active branch: `rebuild/birdseye-lake-prototype`  
Status: integrated in code; two automated iPhone-sized Chromium smoke tests passed, but screenshot inspection exposed a camera-plane issue. A geometry-orientation correction and pixel-visibility assertion are now committed; awaiting the stronger retest.

## Reference imagery used

The common carp geometry is based on the directly photographed adult common carp by USFWS Mountain Prairie / Sam Stukel, taken at Gavins Point National Fish Hatchery on 4 March 2021. Wikimedia Commons confirms the image as a public-domain USFWS work:
- Full side profile: https://commons.wikimedia.org/wiki/File:Common_Carp_(Cyprinus_carpio)_(2)_(51222524751).jpg
- Mirror carp reference: https://commons.wikimedia.org/wiki/File:Common_Carp_(Cyprinus_carpio)_Mirror_Variety.jpg

The full side-profile reference is used for the body silhouette, shoulder/belly proportions, head profile, mouth/barbels, scale direction and fin placement. The mirror reference is retained for the later mirror pattern variant. The image files are reference material; the game uses original 3D geometry rather than a photograph pasted onto a flat plane.

## Changes made

- Added `rebuild/carp-model.js`: original 3D common carp geometry with a photograph-led body profile, mouth and barbel details, eyes, dorsal/anal/pelvic/pectoral fins, a forked caudal fin, subtle scale treatment and coordinated swimming animation.
- Integrated a transparent WebGL overlay into `rebuild/index.html` for the common carp actor. The actor follows the same live position and facing direction as the in-game fish simulation; the other species remain on their own existing placeholder rendering until their models are ready.
- Kept a 2D fallback if WebGL or the Three.js module cannot initialise.
- Corrected the model orientation for the overhead camera: the body width and tail movement now sit in the visible lake plane rather than bending into the camera.
- Added an iPhone-sized Playwright smoke-test script and GitHub Actions workflow.

## Root cause addressed

The previous main-game fish were all 2D ellipse/polygon drawings. The previous 3D model existed only in a standalone lab and was not part of the game. Its side-view deformation also did not translate directly to the overhead gameplay camera. The new model is a separate reusable 3D actor integrated into the actual game, with the body wave and tail movement aligned to the overhead view.

## Verification

- Repository fetch confirms the model file and main-game integration exist on the active branch.
- Static source checks confirm the game calls the model update using the live fish position, the WebGL overlay exists, and the model exposes top-down body/tail deformation. Both the complete inline game script and the new model module pass JavaScript syntax compilation.
- A browser smoke-test workflow and Playwright test have been committed.
- A pre-existing script blocker was found during syntax validation: literal backslash-n sequences had been embedded between fish-shape statements, causing the entire main game script to fail parsing. Those were replaced with real line breaks in commit `f1e92cd`; the full inline script then passed syntax compilation.
- **Not yet verified:** no GitHub Actions run was returned for the new workflow commits; no hosted Chromium screenshot or physical iPhone/iPad test has been inspected. Do not report this as a passed visual or device test.
- No merge or deployment performed.

## Next acceptance gate

1. Get the mobile smoke workflow to run and inspect the captured screenshot.
2. Correct any rendering, scale, orientation or performance issues it exposes.
3. Compare the integrated model against the reference photograph at gameplay distance.
4. Only after that acceptance, create the mirror carp as a distinct scale-pattern variant using the same common-carp body plan.
5. Replace further placeholder species only with their own reference-led models.

## Relevant commits

- `c65e9bff2668b13240160c97612342a6c9930a4f` — add photo-led common carp model.
- `82d0b5b47a7bc2c38618553aed460498c1cabcbc` — correct top-down body/tail orientation.
- `e55807230c43a2ae760c4575bd60399ebd91d79d` — integrate 3D carp overlay into game and connect live fish position.
- `c863d967d5182f1db13e1fc64ebdf283e9771b35` — orient model for overhead lake camera.
- `82d0b5b47a7bc2c38618553aed460498c1cabcbc` — align body wave and tail flex to the overhead view.
- `f1e92cd7eeae6cb22f92fcde6307d2bc8e66ba5c` — fix pre-existing main-game script parse blocker.\n- `ab7b732163e4705e3985cae5483e598d72311fa9` — increase common carp display scale by 50% after screenshot inspection.\n- `98e279e1e032b60d081522857e2f697f12d1691e` — rotate body cross-section into the overhead lake plane and add WebGL pixel visibility readback.\n- `ce0975fb657c08941bc86b3275d0612c0f9effd7` — strengthen Playwright smoke test to assert visible non-transparent 3D pixels.\n- `83fd4747c3e8ea54600a6f21742941fae3da74ec` — correct actor Z placement for the overhead camera's screen-space orientation.
- `033410ec433c23674ccd330d5d05534196e61c34` — add mobile smoke workflow.
- `1e9d64abc6e5a1ec782a02ae5ff72165eedbf9f7` — add Playwright iPhone viewport test.
