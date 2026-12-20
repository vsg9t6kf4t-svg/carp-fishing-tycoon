# THE BIG CATCH — world regions and species framework

Status: product requirement approved; staged implementation.

## Product principle

THE BIG CATCH is a worldwide, free-to-play arcade fishing game, not a fishing simulator. Every destination needs a recognisable local identity: scenery, a small accurate fish roster and a signature trophy. Keep the systems simple, satisfying and quick to understand.

The first release remains a polished Willow Lake vertical slice. The code and content model must be designed so new destinations are added as data and art packs, not hard-coded rewrites. Do not delay the first playable release by attempting to build the whole world now.

## Destination structure

A destination is a lightweight content pack containing a named venue, its artwork, a short species roster and a signature trophy. Venue type gives the scene and fish a distinct feel:

- Stillwater lake / reservoir
- River / canal
- Estuary / tidal river
- Harbour / quay / pier
- Beach / rocky shore
- Offshore / open ocean

Each venue needs only a few player-facing differences: fish available, preferred bait/lure, simple water/environment effects and its trophy target. Avoid deep simulation or long setup screens.

## Initial world roadmap

These are candidate destinations and species to validate against local regulations and venue reality before release. Species are not interchangeable between freshwater, brackish and saltwater.

### 1. United Kingdom — Willow Lake (first vertical slice)
Freshwater stillwater: common carp, mirror carp, roach, rudd, tench, bream, perch and pike. Trophy carp are a signature target. Later UK rivers can add barbel, chub, dace, trout and salmon where locally appropriate.

### 2. Spain — Ebro river and Spanish reservoirs
Freshwater: common and mirror carp, European barbel, black bass, zander (introduced in some waters), catfish including wels catfish, and trout in suitable cooler rivers. Species roster must vary by actual venue; do not put every species in every Spanish water.

### 3. Canada — lakes and rivers
Freshwater: walleye, northern pike, yellow perch, smallmouth and largemouth bass, lake trout and other trout/salmonids where native and locally present, plus catfish and carp in suitable southern waters. Destination packs should distinguish provinces and cold-water versus warm-water fisheries.

### 4. Thailand — rivers and reservoirs
Freshwater: Mekong giant catfish, giant freshwater stingray, Siamese giant carp, snakeheads, climbing perch and locally present catfish/carp species. Distinguish native wild species from introduced or stocked sport-fishery species such as arapaima; do not imply introduced species are native.

### 5. Florida — quays, canals, inshore and offshore
Fresh/brackish: largemouth bass, peacock bass in established South Florida waters, snook and tarpon in connected systems. Inshore/coastal: red drum, spotted seatrout, snook, tarpon, sheepshead, mangrove snapper and jack crevalle. Offshore packs can feature grouper, mahi-mahi, tuna and sailfish where appropriate.

### 6. Caribbean — flats, beaches, reefs and offshore
Flats/inshore: bonefish, permit, tarpon, snook, barracuda, jacks and locally present snappers. Reef/offshore: grouper, snapper, kingfish, wahoo, mahi-mahi and tuna. Island-specific species, protected status and methods need local validation.

### 7. Global lake expansion
Add multiple named lakes across Europe, North America, Asia, Africa and Oceania. Each lake needs its own local fish roster, water colour/clarity, vegetation, bottom composition, shoreline silhouette, weather and signature trophy. A generic lake template may provide layout, never the species identity.

## Species and trophy data model

Every species record should stay compact:
- Stable ID, common name and optional scientific name
- Local presence and native / introduced / stocked label where relevant
- Typical weight range and destination-specific trophy threshold
- A small number of clear behaviour and bait/lure preferences
- Distinct visual sprite and swim style
- Simple fight personality (steady, fast runs, powerful dives, etc.)
- Any important protected-species or local catch restrictions

Trophy tables must be destination- and species-specific. A 30 lb carp, a 20 lb pike and a 100 lb Mekong giant catfish are not equivalent rarity tiers. Use locally credible records and venue context rather than one global weight ladder.

## Player-facing world progression

- Unlock destinations through play and achievements, not arbitrary menu clutter.
- Each destination introduces a different fishing challenge and visual identity.
- Give every region a signature trophy species and a small set of supporting species.
- Add a venue guide before the first cast: habitat, likely species, methods, bait/lures and local conditions.
- Catch cards record venue, region, species, weight, method, bait/lure, date and trophy status.
- Collection and trophy displays should show the actual species artwork and destination provenance.

## Architecture and art requirements

Build regions as small data packs using the same shared arcade fishing loop. Keep the same simple controls and core catch flow everywhere; vary scenery, fish roster, bait/lure choice and a few fish behaviours. Do not create separate complex simulation systems for every region.

Keep environment assets layered: background plate, water surface, underwater habitat, fish sprites, foreground tackle/angler and effects. Lakes, rivers and ocean venues need distinct water movement and visibility; a river must show current and seams, while coastal scenes need tide/swell/surge rather than a lake ripple shader.

Fish must be individually recognisable and animated according to body shape and behaviour. Do not reuse one generic fish silhouette with recoloured skins.


## Scoring and global competition

Keep scoring easy to understand and rewarding without turning the game into a complicated simulator.

### Catch points

Each landed fish earns points from three simple factors:
- **Species value:** a small base value reflecting the species and its challenge.
- **Weight:** points increase with the fish's weight relative to a credible species-and-region benchmark. Use a diminishing curve so one unusually heavy fish does not make every other catch irrelevant.
- **Trophy bonus:** a clear bonus when the fish reaches the venue's trophy threshold.

Show the player a short breakdown on the catch card, for example: species points + size bonus + trophy bonus = total. The exact values should be tuned through playtesting. Do not publish a single universal points-per-pound formula: a small rare fish and a large common fish should both have a reason to matter.

### Leaderboards

Use three simple global leaderboard categories:
1. **Most points** — primary overall competition.
2. **Heaviest single catch** — the biggest verified fish, ranked within species and optionally as an overall headline record.
3. **Most fish caught** — total successful catches in the selected period.

Provide all-time and weekly views. Weekly resets create a fresh reason to return; all-time records preserve long-term achievement. Add regional and venue filters later if they do not clutter the first version.

### Fair play and implementation

- The first playable build can record points and personal bests locally; do not block the fishing game on online services.
- A real global leaderboard requires an online backend and server-side validation. Never trust client-submitted scores or weights as authoritative.
- Keep leaderboard names moderated and provide reporting/blocking controls before public launch.
- No paid score multipliers or pay-to-win leaderboard boosts. Rewarded ads must not increase competitive scores.
- Avoid adding social feeds, clans, chat or complex tournament systems to the initial release.


## Weekly live event: Friday Fish-Off

A recurring, lightweight weekly tournament is a core retention feature for the global game, but it should be introduced after the basic fishing loop, scoring and secure leaderboard are stable.

### Player experience

- A clearly visible **Friday Fish-Off** tile appears on the home screen during the event window.
- One weekly event runs Friday to Sunday (use one clearly stated global event window, displayed in the player's local time).
- Each event features a small selection of eligible venues from different unlocked regions. Start with 2–3 venues, not every region.
- Players fish normally at those venues. Eligible catches automatically count towards the event; no separate complicated tournament mode.
- Show a live event leaderboard, remaining time and the player's best event catch/score.
- At the end, publish final standings and award prizes automatically.

### Event formats (rotate weekly)

1. **Biggest Catch:** highest qualifying weight, with species-specific records where appropriate.
2. **Species Slam:** points for catching a selection of named species.
3. **Points Rush:** highest event points from eligible catches.
4. **Regional Challenge:** compete across two or three featured regions; catches in each region contribute.

Use one format per week. Keep the rules readable in one short panel.

### Rewards

- All participants who make a valid catch receive a modest participation coin reward.
- Top-ranked players receive bonus points and event coins.
- The winner receives a unique cosmetic item or trophy display piece, plus a winner badge for that event.
- Special gear should initially be cosmetic or have no competitive advantage. Never let a tournament prize create pay-to-win or permanently stronger leaderboard tackle.
- Keep previous event trophies and badges in the player's collection as long-term achievements.

### Fairness and anti-cheat

- Event scores must be calculated and validated server-side from verified catch records.
- Define eligible venues, species and catch window before the event starts.
- Reject catches outside the event window and impossible weights/scores.
- Prevent duplicate submissions and replayed catch records.
- Publish clear tie-break rules (first verified qualifying catch, then next-best catch).
- Do not allow paid boosts or rewarded adverts to increase tournament scores.

### Build order

1. First implement local event preview and scoring rules only after the core catch score is stable.
2. Add server-verified event submissions and global leaderboard before calling an event competitive.
3. Run a short internal test event.
4. Launch Friday Fish-Off with 2–3 venues and one format; expand only if it is fun and reliable.

Do not build chat, clans, complex brackets, live multiplayer or a large tournament calendar for the first event.

## Free-to-play product guardrails

- A new player should understand the controls and make a first cast within seconds.
- A typical session should be enjoyable in roughly 5–10 minutes, with optional longer sessions.
- Use a simple soft currency earned by fishing to unlock venues, basic tackle and cosmetic upgrades.
- Optional rewarded ads may offer a clearly disclosed bonus (for example, extra coins or a temporary bait boost); never force an ad to complete a catch.
- No pay-to-win tackle, energy timers, punishing wait timers or complicated upgrade trees.
- Keep menus short: choose venue, choose bait/lure, fish, view catch, collect reward.
- Add depth through new fish, locations and trophy goals rather than layers of management systems.

## Delivery sequence

1. Finish and validate Willow Lake as the first complete venue.
2. Prove the region-pack data structure with one additional freshwater destination (Spain's Ebro is the proposed first expansion).
3. Add river current and region-specific species/behaviour.
4. Add a saltwater venue (Florida quay/inshore) and tide/current systems.
5. Expand to Thailand, Caribbean and global lakes after the venue framework is proven.

## Accuracy and research gate

Before a region is released, verify species distribution against authoritative local fisheries/science sources and check protected species, seasons, size limits and local terminology. Where a species is introduced, stocked, restricted or protected, label it correctly. Do not present speculative species as confirmed local catches.
