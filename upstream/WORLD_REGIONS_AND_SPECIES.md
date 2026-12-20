# THE BIG CATCH — world regions and species framework

Status: product requirement approved; staged implementation.

## Product principle

THE BIG CATCH is a worldwide fishing game, not a UK lake game with different backdrops. Every destination must have a credible local identity: habitat, water, weather, fishing style, species, bait/lures, tackle, seasonal behaviour and trophy targets.

The first release remains a polished Willow Lake vertical slice. The code and content model must be designed so new destinations are added as data and art packs, not hard-coded rewrites. Do not delay the first playable release by attempting to build the whole world now.

## Destination structure

A destination is a region pack containing one or more named venues. Venue type controls the environment and fishing rules:

- Stillwater lake / reservoir
- River / canal
- Estuary / tidal river
- Harbour / quay / pier
- Beach / rocky shore
- Offshore / open ocean

Each venue defines its own species roster, water conditions, habitat layers, access/pegs, available methods, tackle restrictions and trophy table.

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

Every species record should support:
- Stable species ID and verified common/scientific names
- Freshwater, brackish or saltwater classification
- Native / introduced / stocked status for the destination
- Venue and habitat compatibility
- Typical size and weight distribution, plus credible trophy threshold by region
- Depth, temperature, time-of-day and seasonal preferences
- Feeding behaviour, movement style and bait/lure preferences
- Fight profile (runs, dives, head shakes, stamina) and suitable tackle
- Visual asset references: side profile, scale range, colour variants and swim animation
- Catch handling: release / keep / protected / seasonal restrictions

Trophy tables must be destination- and species-specific. A 30 lb carp, a 20 lb pike and a 100 lb Mekong giant catfish are not equivalent rarity tiers. Use locally credible records and venue context rather than one global weight ladder.

## Player-facing world progression

- Unlock destinations through play and achievements, not arbitrary menu clutter.
- Each destination introduces a different fishing challenge and visual identity.
- Give every region a signature trophy species and a small set of supporting species.
- Add a venue guide before the first cast: habitat, likely species, methods, bait/lures and local conditions.
- Catch cards record venue, region, species, weight, method, bait/lure, date and trophy status.
- Collection and trophy displays should show the actual species artwork and destination provenance.

## Architecture and art requirements

Build region content as configuration/data packs, with shared gameplay systems and destination-specific overrides. Avoid conditionals scattered throughout the fishing loop.

Keep environment assets layered: background plate, water surface, underwater habitat, fish sprites, foreground tackle/angler and effects. Lakes, rivers and ocean venues need distinct water movement and visibility; a river must show current and seams, while coastal scenes need tide/swell/surge rather than a lake ripple shader.

Fish must be individually recognisable and animated according to body shape and behaviour. Do not reuse one generic fish silhouette with recoloured skins.

## Delivery sequence

1. Finish and validate Willow Lake as the first complete venue.
2. Prove the region-pack data structure with one additional freshwater destination (Spain's Ebro is the proposed first expansion).
3. Add river current and region-specific species/behaviour.
4. Add a saltwater venue (Florida quay/inshore) and tide/current systems.
5. Expand to Thailand, Caribbean and global lakes after the venue framework is proven.

## Accuracy and research gate

Before a region is released, verify species distribution against authoritative local fisheries/science sources and check protected species, seasons, size limits and local terminology. Where a species is introduced, stocked, restricted or protected, label it correctly. Do not present speculative species as confirmed local catches.
