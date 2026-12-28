# Fish visual reference standard — The Big Catch

Status: approved production requirement for the active rebuild  
Applies to: `rebuild/birdseye-lake-prototype`  
First implementation target: one common carp, then one mirror carp variant.

## Non-negotiable source rule

The fish models must be modelled against **real photographs and real fish footage**. Procedural proportions, hand-drawn ellipses, generic fish primitives and invented scale patterns are not acceptable as the anatomical source of truth.

Reference photographs are used to measure and validate anatomy. Reference footage is used to validate swimming, turning, fin movement, feeding posture and reactions. The final deliverable remains an original, performant 3D model; do not simply place a photograph on a flat plane, and do not use an unlicensed photograph as a model texture.

## Initial verified photographic reference set

These are real photographs with a source/licence page that can be checked. Use them as the initial reference set, not as the only references.

| Subject | Reference | Use |
|---|---|---|
| Common carp, full body | [USFWS Common Carp — Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Common_Carp_(Cyprinus_carpio)_(51022534501).jpg) | Full-body proportions, back-to-belly profile, head/body relationship, scale field, fin placement and natural colour. Direct photograph by Sam Stukel, USFWS; Commons page confirms public-domain status. |
| Mirror carp, full body | [USFWS Mirror Carp — Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%22Mirror_Carp%22_(Cyprinus_carpio)_(51022632707).jpg) | Irregular large-scale distribution, scale-free areas, body proportions and fin placement. Direct photograph by Sam Stukel, USFWS; Commons page confirms public-domain status. |
| Common carp, anatomical profile | [USFWS / Duane Raver Common carp — Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Common_carp.jpg) | Secondary profile reference for silhouette and fin arrangement. Public-domain USFWS illustration; use as a supplementary diagram, not as a substitute for photographs. |

## Required reference coverage before a model is accepted

For each species, gather and review:
- Full side profile, both sides where possible.
- Front / head-on and three-quarter head views.
- Top view and underside/belly view.
- Close-ups of mouth, barbels, eye, gill cover and fin attachment points.
- Dorsal, pectoral, pelvic, anal and caudal fins spread and at rest.
- Multiple adult sizes and body conditions; do not assume one body shape represents every fish.
- Real underwater footage showing cruise, acceleration, braking, turning, hovering, bottom-feeding, surface-feeding, spooking and recovery.

Prefer original field, hatchery, fisheries or underwater footage with known species identification. Record source, creator, URL, access date and licence/permission for every item. Do not put copyrighted reference images into the shipped game or repository as textures unless the licence explicitly permits that use. References may be linked in the research log; production textures and scans must be original, licensed or generated from an authorised workflow.

## Modelling acceptance criteria — common carp

The first carp must be checked directly against the photographs at matching views:
1. A recognisable carp silhouette: deep, robust body; gently arched back; broad shoulder; tapered caudal peduncle; believable head-to-body transition.
2. Correct mouth orientation and fleshy lips, with two pairs of barbels in the correct positions and visible at close range.
3. Correct eye size, placement and head profile; visible gill-cover boundary without a hard, artificial seam.
4. Dorsal fin follows the real long carp dorsal profile, with a credible base and ray structure. Pectoral, pelvic, anal and tail fins must attach to the body rather than float as detached cards.
5. Tail is a flexible, two-lobed caudal fin with a natural central notch and membrane, not a flat triangular silhouette.
6. Scale pattern follows the real overlapping scale direction and curvature. Scale size, relief, spacing and irregularity must not look like a repeated tiled grid.
7. Natural colour variation: darker dorsal region, lighter flank/belly, subtle scale-edge variation and translucent fin membranes. Avoid metallic gold/plastic gloss.
8. Body, tail and fins deform together. Tail beat must travel through the caudal peduncle; fins must flex/steer rather than remain rigid while the body waves.
9. Test at the actual in-game camera distance and at close inspection. The fish must remain readable at the bird's-eye gameplay scale and convincing in close-up.
10. Species-specific size and body-condition variation must preserve carp anatomy; do not scale one generic model indiscriminately for all species.

## Mirror carp is a distinct pattern variant, not a different species

Mirror carp share the common carp body plan. The model must retain the same underlying carp anatomy while using realistic irregular large scales and mostly bare skin areas. Do not cover the mirror carp in a regular common-carp scale grid.

## Implementation gate

The standalone `rebuild/fish-motion-lab.html` is a technical experiment, not the game. The current `rebuild/index.html` still draws simplified 2D fish. A model is not accepted when it only looks better in the lab.

The next acceptance sequence is:
1. Build and inspect one photograph-led 3D common carp against the reference views.
2. Correct body profile, head, barbels, fin anatomy, tail and surface detail.
3. Add coordinated body/tail/fin deformation based on real footage.
4. Integrate that same model into `rebuild/index.html`; remove the placeholder fish for the integrated test.
5. Capture matching side, three-quarter and gameplay-distance views.
6. Test rendering and frame rate on the supported mobile baseline before adding a second species.

No scenery, boat or angler polish should displace this gate. Do not claim the model is photo-led until the references have actually been reviewed and the resulting model has passed the comparisons above.
