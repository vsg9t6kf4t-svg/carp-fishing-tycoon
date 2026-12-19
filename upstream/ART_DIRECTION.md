# The Big Catch — visual foundation specification

Status: approved direction, implementation in progress.

## Art direction

Realistic subject matter with a hand-painted finish. The target is a believable fishing scene with the warmth and material detail of a carefully painted illustration, not cartoon vector art and not photorealistic 3D.

### First environment: Willow Lake

Composition:
- Foreground: a small, believable fishing boat, seated angler, rod, reel, landing net and compact tackle.
- Midground: the float and fishing line, natural water reflections, small ripples, lily pads and reeds.
- Background: English woodland, distant bank and a modest fishing lodge, with mist and low-angle morning or evening light.
- Underwater layer: visible waterline transition, aquatic weed and gravel, with independently animated fish.

The fishing scene must remain the visual focus. UI should be restrained and placed in safe areas without obscuring the float, fish or angler.

## Rendering strategy

Use a layered 2D scene:
1. One painted background plate for the lake, bank and sky.
2. Separate transparent boat/angler/rod artwork where movement is needed.
3. Separate transparent fish sprites with simple swim cycles and horizontal movement.
4. Lightweight procedural overlays for water ripples, float movement, mist and subtle light shimmer.
5. Responsive HTML controls outside the canvas where possible.

Avoid a full real-time 3D environment. The goal is a painterly appearance with modest mobile GPU and memory requirements.

## Mobile performance budgets (initial engineering targets)

- Target device: iPhone Safari, with Android Chrome compatibility.
- Background plate: WebP, approximately 1200 x 675 or lower for initial mobile delivery.
- Initial environment artwork target: under 250 KB compressed where visual quality permits.
- Keep independently animated fish to a small visible number (roughly 4–8).
- Avoid large full-screen blur filters, expensive particle systems and continuous high-resolution redraws when the scene is static.
- Pause animation when the page is hidden.
- Prefer CSS transforms for simple sprite movement; use canvas only for effects that need it.
- Test on an actual phone for frame pacing, memory use, touch responsiveness and layout.

## Visual acceptance checks

Do not call the visual foundation complete until:
- Boat, angler, rod, reel and line read clearly at phone size.
- Water has convincing reflections and subtle movement.
- Fish are recognisable and visibly swim beneath the surface.
- The scene retains detail without UI covering the important action.
- The artwork is cohesive: lighting direction, perspective, scale and palette match.
- It loads quickly and remains responsive on an iPhone.

## Scope discipline

The first deliverable is one convincing lake scene. Rivers and oceans will reuse the scene architecture later but receive their own artwork, water behaviour and species sets. Do not build those environments before the lake passes visual and performance checks.

## Gameplay dependencies

The visual layer should support the agreed fishing loop:
- Fish move through the underwater environment.
- Bites are probabilistic and influenced by species, bait and conditions in later iterations.
- A bite is communicated through the float/line and water, not a generic popup alone.
- Trophy catches can be mounted; other catches can be released.
