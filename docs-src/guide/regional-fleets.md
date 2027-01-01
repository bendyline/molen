# Regional vehicle fleets

Earth traffic and parked cars share a small fleet catalog. It assigns relative weights to existing
vehicle type IDs and contains no models. China, Japan, Korea, South Asia, mainland and maritime
Southeast Asia, the Philippines, Taiwan, several European, South American and African markets,
and North America have separate mixtures, including motorcycles, scooters, mopeds and
auto-rickshaws where they are common. These are visual approximations, not sales or registration
statistics. Unknown areas use a global fallback. Harbor boats have a small catalog of their own
([below](#harbor-boats)); aircraft, ferries and ships on mapped routes keep their global pools.

## Content and selection

Publish `molen/fleet-catalog@1` documents through `provides.fleet` in a content pack. The stock
catalog is `content/entities/fleets/road.json`. Each has `id`, integer `version`, `description`,
`fallback`, atlas `regions` bindings, and named `profiles` with `title`, optional `extends`, and
`weights`. All parents and bindings in a standalone document must resolve. Positive weights are
relative prevalence; zero excludes an inherited model. Missing models are filtered against the
loaded type library. Cycles and duplicate profile IDs or region bindings are rejected.

```json
{
  "format": "molen/fleet-catalog@1",
  "id": "example.fleet",
  "version": 1,
  "description": "Illustrative road mix",
  "fallback": "global",
  "regions": { "library.china": "china" },
  "profiles": [
    { "id": "global", "title": "Global", "weights": { "example.compact": 1 } },
    { "id": "china", "title": "China", "extends": "global", "weights": {
      "example.seagull": 12, "example.qin": 10, "example.compact": 0.5
    } }
  ]
}
```

`createFleetLibrary` from `@bendyline/molen-ambient/kernel` resolves inheritance and makes a stable
weighted shortlist: default 16 distinct models per profile, retaining the four most common types
and sampling the rest without replacement. The profile name seeds selection; camera movement,
download completion and property order do not change it. Paint palettes add variety without more
geometry. A model can appear in many profiles through the same asset ID.

`loadEarthContent` reads fleet metadata and the Earth atlas even when architectural styling is
disabled. `createEarthFleet` from `@bendyline/molen-earth` resolves only fleet-bound atlas regions,
so a local architectural overlay cannot hide its country's fleet. Moving traffic chooses at its
spawn position. Parking chooses at the terrain tile center and passes weighted specifications and
colors into both synchronous and worker generation; border parking follows the tile's profile.
Existing traffic changes naturally through despawning, without replacing a car being watched.

`mountEarthView` wires this automatically. Set `fleet: { maxModels: 12 }` for a smaller shortlist
(valid range 1–128). Custom hosts pass `fleet.carsAt` to `EarthAmbient`/`installAmbient`, and
`fleet.parkedAt` as the third argument of `createTerrainSurfaceRenderer`. Hosts without fleet
content retain their original behavior.

## Harbor boats

The boats moored at docks and under way near them ([ambient life](ambient-life.md)) come from
`provides.harbor-fleet`: the same `molen/fleet-catalog@1` format, in a document of its own so its
regions bind apart from the road's. The stock catalog is `content/entities/fleets/harbor.json`. Its
one regional profile gives the Low Countries their canal launches (sloepen); everywhere else gets
the global mixture of speedboats, sailboats, fishing boats and tugs.

A weight multiplies the share a boat's size and rig already give it at each kind of dock. A type
that any profile weights is found only where the profile in force weights it. A type no catalog
mentions, such as a host pack's own boat, is found everywhere at its `ambientRole.weight` (0 leaves
it out). `loadEarthContent` returns the catalogs as `harborFleet`; `createEarthHarborFleet` resolves
them, and its `boatsAt` goes to `EarthHarbors`. `mountEarthView` and World Explorer do this. A tile's
berths take the mixture at its center, boats under way the one at the camera.

## Two- and three-wheelers

Motor two-wheelers and the auto-rickshaw are region-only: their `ambientRole` has a `weight` of 0,
so default traffic never picks them and the default parked list (`EarthContent.parkedVehicles`,
also used for garages) leaves them out. A fleet profile that weights them brings them in. Build
the fleet from `EarthContent.fleetParkedVehicles`, which adds seated motor two-wheelers and
region-only types to the parked candidates; `mountEarthView` does. Bicycles, kick scooters and
skateboards are never parked or in traffic: players ride them by choice.

Parked two-wheelers stand two or three to a car's bay, side by side and a little staggered, each
its own pick from the region's two-wheelers; an auto-rickshaw takes a bay like a car. At a
distance they draw as their own silhouettes, not as small cars. In traffic, a two- or
three-wheeler's driver is drawn on the saddle with the shared riding pose (hands on the bars,
which turn with the bend), and two-wheelers lean into turns up to their `cycle.maxLean`.
`ambientContentFromTypes` finds these riders (`EarthAmbientContent.riders`); custom hosts pass
them to `createAmbientRenderer` as `riders`. Riders share the skinned-figure budget with
pedestrians, so beyond it a two-wheeler draws riderless.

## Number plates

Vehicle models carry blank dark plate holders, listed in `vehicle.visual.plates`: each holder's
end, its center and lean, its size, and the node it moves with when it is on a tailgate. The
geometry has no plate face or lettering. The Earth view draws the standard plate of the region a
car is in on those holders, with a made-up serial in that region's format: a Washington plate in
Seattle, a plain U.S. plate in a state without its own design, and generic North American,
European or Japanese plates elsewhere. A car's serial comes from its seed (a traffic car's agent,
else its entity id), so the same car shows the same plate each time it is drawn, including after
a walker takes it from traffic.

Plates are drawn only on cars shown with full models (within 45 to 65 metres, or 12 to 18 for
curbside and garage cars; farther for traffic from Medium up and for parked cars at Ultra, see below). They use the storefront signs' glyph atlas and material, so they add no
texture and no shader. Each car's plates are one object of two draws, and the letters stop
drawing once they are smaller than 3 pixels. The plates cast no shadow.

The designs are a `molen/vehicle-plates@1` document, provided as `vehicle-plates` by the
`molen.earth` pack. A design is flat shapes, lines of text from the glyph atlas and serial formats,
and it is bound to the road-sign regions: lowercase ISO country codes, and `us-xx` for U.S.
states. Region bindings, inheritance between designs and the serial syntax are described in
[the plate catalog's README](https://github.com/bendyline/molen/blob/main/content/earth/plates/README.md).
`mountEarthView` draws plates when the packs carry the document and a glyph atlas. Pass
`plates: 'off'` to leave the holders blank. Custom hosts make the plate system with
`createEarthPlates` and pass it as `plates` to `EarthVehicles` and `EarthAmbient`.
`EarthRoadSigns.regionAt` gives it the region of a point.

## Downloads and residency

World Explorer builds an entity archive for distribution and a versioned directory manifest for
browser use. The index points to `molen-pack.json`, so even a static server without HTTP Range
downloads only requested GLBs. Opening the catalog fetches no GLBs; distant traffic and parking
use lightweight proxies with shaped hoods, sloped windows, painted roofs and visible wheels.
The shared car silhouette uses 148 triangles and one material, with no model download.
Explicit player selection may load any vehicle. Node pack hosting also accepts a hosted directory
index. Content hashes identify shared files in the Earth byte cache.

Directory reads share transfers. Cancelling one reader preserves another reader's request; when
the last reader cancels, queued or active work is aborted. Failed/aborted reads can retry. The
directory pack's byte cache defaults to 16 MiB with least-recently-used eviction. Browser HTTP and
IndexedDB storage are separate from decoded Three.js models.

The ambient detailed vehicle pool defaults to four idle instances, two concurrent loads and
32 MiB of estimated geometry/decoded-texture buffers. Active count also respects `detailedCars`.
Cars and boats have separate bounded pools. Idle instances are evicted least recently used first;
a model that would exceed the byte budget stays a proxy. Eviction disposes geometry, material
clones and textures; late loads after cancellation or disposal are discarded. GPU bookkeeping,
JS object overhead and temporary decoding allocations are outside this estimate, so it is a
residency budget rather than a process-wide memory ceiling.

Configure `idleVehicleModels`, `vehicleModelBytes`, and `vehicleLoads` on `EarthAmbientSettings`
or `AmbientRenderBudget`. Zero idle retention is supported. Parking independently loads at most
eight nearby detailed cars with two background requests. Both parking and traffic request full
car models within 45 metres and retain selected models out to 65 metres, subject to their count
and residency budgets. This hysteresis prevents repeated swaps at the approach threshold. Cars a
tile offers only near the player (`userData.vehiclesNear`: a garage's stalls,
[curbside cars](surface-rendering.md#curbside-parking)) load their models within 12 metres and
keep them out to 18, until a player has used one. An authored car is dozens of meshes, each drawn
again for every shadow cascade it falls in: along a street parked up on one side, eight models
within 45 metres were 600 to 900 draws more at High.

From Medium up, the Earth view makes the change from proxy to model farther off, where a car is
smaller on screen: traffic within 70 metres at Medium, 90 at Balanced, 120 at High and 160 at Ultra
(`EarthAmbientBudget.detailedCarReach`, kept out to 1.45 times that), with at most 10, 14, 22 and 30
traffic cars drawn in full (4 at Low, 2 at Minimum), and room for their models in the pool (2 MiB a car, unless
`vehicleModelBytes` is set). Traffic's models are merged, under 50 draws each
([graphics performance](graphics-performance.md)); a parked car can be boarded and is not, so only
Ultra reaches farther for those: lot cars within 100 metres (`parkedCarReach`) and curbside cars
within 22 (`curbCarReach`). Another host sets the same with `AmbientRenderBudget.detailedCarReach` and `EarthVehicles.setModelReach`.
Driven cars retain simulation state but release their model outside the near set. The mounted car
and explicitly host-owned cars are
exceptions, owned until removal. Aircraft keep their existing budget.

## Coverage and authoring

The initial expansion adds 24 shared models, predominantly 2024 plus the 2025 four-door Wuling
Hongguang MINI EV. Profiles also reuse older and US-market models. Generic two- and three-wheelers
(an underbone moped, an electric moped, the motor scooter and standard motorcycle, and an
auto-rickshaw) stand in for each region's many local makes. Country-specific trim,
steering variants, fleet age distributions and local commercial coverage remain approximate.
The atlas groups the Korean peninsula; that fleet profile primarily represents South Korea.
Some shared models use export-market bodies or steering layouts. Road driving side comes from
Earth's country sign geography, shared by traffic, markings and signals; an explicit ambient
`drivingSide` overrides it. Fleet prevalence does not change traffic rules. Unbound regions fall back.

Add a model once and reference its ID in appropriate profiles. Preserve older cars and several
body classes. Every drivable model follows [Medium-fi](medium-fi.md) close-view requirements:
clear driver sightlines, modeled cabin and controls, named moving wheels/steering, glazing,
coherent lamps and panel details. Keep bulk captures local. The entities pack's
`REGIONAL-VEHICLES.md` and `regional-vehicles-review.json` hold the roster and hash-bound review.
