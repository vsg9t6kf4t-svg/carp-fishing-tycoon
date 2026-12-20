# THE BIG CATCH — delivery priorities

Status: active execution plan. This file is the source of truth for build order. Features below are not complete until implemented and verified in the deployed game.

## Release objective

Deliver one reliable, enjoyable, mobile-first fishing game on Willow Lake. A player must be able to open the game on an iPhone, understand the controls, complete repeated fishing sessions, land catches, and retain progress after closing or refreshing the page.

Do not expand to more venues, regions, tournaments, monetisation, or social features until this release objective passes.

## P0 — Core gameplay reliability (release blocker)

- [x] Cast, wait, bite, strike, hold-to-reel, tension response, line-snap risk and controlled landing covered by automated desktop/iPhone-emulation smoke tests.
- [x] Bait selection and catch log interaction covered by automated tests.
- [x] Catch records saved locally and reload persistence covered by automated test.
- [ ] Verify all phase transitions and recovery paths: cancel/recast, missed bite, line snap, landed fish, repeated casts.
- [ ] Verify touch and pointer handling on iOS Safari, including press/release when finger leaves the reel button or browser loses focus.
- [ ] Prevent duplicate catch awards and corrupted local save data; handle unavailable storage safely.
- [ ] Ensure the interface communicates what to do at each phase without relying on hidden knowledge.
- [ ] Actual physical iPhone playtest and fix findings.

## P1 — Visual quality and mobile performance (release blocker)

- [ ] Integrate the painterly Willow Lake background as an optimized, versioned asset.
- [ ] Integrate a genuinely transparent, separate boat/angler/rod cutout; do not use artwork with a baked-in background.
- [ ] Rework composition so the angler, rod, line, float, hook and underwater fish are all legible at phone size.
- [ ] Replace placeholder fish shapes with recognisable painted fish sprites.
- [ ] Add independent fish movement and readable bait investigation/nibble/bite behaviour.
- [ ] Add satisfying float dip, water ripple, rod bend and catch feedback.
- [ ] Check image sizes, loading performance, responsive crop and reduced-motion behaviour.

## P2 — Minimum complete player progression

- [ ] Persistent player profile and currency.
- [ ] Reward calculation for landed fish, with clear feedback.
- [ ] Catch collection with species, weight, bait and date/time.
- [ ] Personal bests and species records.
- [ ] A small, balanced set of bait/tackle unlocks that do not create pay-to-win pressure.
- [ ] Clear new-player guidance and first-session onboarding.

## P3 — Playtest release gate

- [ ] All automated checks green on the exact release commit.
- [ ] Pages deployment successful for that exact commit.
- [ ] Independently verify the deployed page and asset loading.
- [ ] Physical iPhone test covering a complete session, refresh persistence and touch controls.
- [ ] No known blocker, broken button, clipped critical control or misleading status message.
- [ ] Publish the playtest link only after these checks pass.

## P4 — Expansion (blocked until P0–P3 pass)

- [ ] Additional venues and regions with locally accurate species.
- [ ] Server-validated leaderboards and anti-cheat.
- [ ] Friday Fish-Off event.
- [ ] Optional rewarded ads and monetisation, with no competitive score advantage.

## Working rules

- One release blocker at a time; fix and verify before adding another.
- Automated browser emulation is not a substitute for physical iPhone testing.
- A specification, generated image, commit, or green unrelated workflow is not proof of a working feature.
- Do not claim artwork is integrated until the asset is in the repository, referenced by the live page, and loaded successfully in the deployed build.
- Do not send a new playtest link until the P3 release gate passes.
