# Ambient life: traffic, pedestrians, trains and aircraft

`@bendyline/molen-ambient` fills a world with background life: cars that keep to their lanes and
stop at signals, pedestrians on footways, trains that dwell at stations, and aircraft crossing
overhead. Agents spawn in a ring around an observer, out of its line of sight, and are removed
once it moves away. The same simulation runs in a scene with a hand-drawn street grid and in the
[Earth view](earth-view.md) on mapped roads.

The package has a **kernel half** (`/kernel`: the transport network, the spawner and the agents,
all deterministic) and a **client half** (`/client`: instanced vehicle proxies, pooled full models
near the camera, and animated figures for pedestrians). There is no root export.

## Quick start

Add an `ambient` block to a scene. This one draws a crossroads with a signal and a footway, and
spawns traffic around the `camera-rig` entity:

```json
{
  "format": "molen/scene@3",
  "name": "crossroads",
  "tickRate": 60,
  "ambient": {
    "network": {
      "format": "molen/transport-network@1",
      "ways": [
        { "id": "main", "class": "road", "subclass": "primary", "points": [[-300, 0], [300, 0]], "lanes": 4 },
        { "id": "cross", "class": "road", "subclass": "residential", "points": [[0, -300], [0, 300]] },
        { "id": "walk", "class": "path", "subclass": "footway", "points": [[-300, 12], [300, 12]] }
      ],
      "signals": [{ "at": [0, 0], "kind": "light" }]
    },
    "observer": "camera-rig",
    "classes": ["car", "pedestrian"],
    "density": { "car": 16 }
  },
  "entities": [
    { "id": "camera-rig", "components": { "transform": { "pos": [30, 0, 30], "rot": [0, 0, 0, 1] } } }
  ]
}
```

```sh
npx molen validate scene.json
npx molen sim run scene.json --ticks 600
npx molen shot scene.json --ticks 600 --camera 40,25,45 --look 0,0,0 --out crossroads.png
```

`sim run` reports what the block produced:

```text
tick: 600
events: 0
ambient: 58 car, 17 pedestrian on 14 lanes (75 spawned, 0 removed)
```

Tooling installs the capability for any scene with the block, and the capture page draws the
agents, so `validate`, `sim`, `replay` and `shot` need nothing else. A scene without the block
pays nothing and has no `molen.ambient` namespace.

## The transport network

Agents move on a `molen/transport-network@1` document: polylines called ways, plus optional
stations, signals and aerodromes. Coordinates are scene metres, `[x, z]` or `[x, y, z]` where `y`
is the road surface height.

| Field | What it holds |
|---|---|
| `ways[]` | `class` (`road`, `rail`, `path`, `air`, `water`), `subclass` (the OSM kind, for example `primary`, `residential`, `service`, `footway`, `tram`), `points`, and optionally `oneway`, `lanes`, `width`, `speed` (m/s), `layer`, `bridge`, `tunnel`, `parking` |
| `stations[]` | `id`, `at: [x, z]`, `kind` (`rail`, `bus` or `ferry`), `dwell` in seconds. Trains stop at the rail station nearest their track |
| `signals[]` | `at: [x, z]` and `kind`. A `light` signalises the junction nearest the point. A `stop` or `yield` sign makes the arm it stands on give way |
| `aerodromes[]` | `id`, `at: [x, z]`, `heading`, `length`. Some aircraft fly its approach and departure |
| `drivingSide` | `right` (default) or `left`; individual `ways[].drivingSide` can override it |
| `sidewalks` | Infer walk lanes along streets that have no mapped path nearby (default false) |

The network is built into a lane graph when it is added:

- **Lanes.** A way carries `lanes` in total, split between directions (all forward when `oneway`).
  Without `lanes`, the count follows the width. Lanes sit to the right of travel for right-hand
  traffic and to the left for left-hand traffic. One-way point order is unchanged; only lateral
  lane order and turn permissions mirror. Mixed-side networks retain each road's rule on export.
- **Parked cars.** A road way's `parking` keeps that many metres of its width along one curb for
  parked cars: positive the curb right of the points' direction, negative the left. The lanes
  share the rest of the width, so they move off the parking curb and none drives through a parked
  car. In map tiles, residential streets keep the 2.1 m lane along the curb where the terrain
  surface parks cars ([Curbside parking](surface-rendering.md#curbside-parking)): each edge's
  `parking` comes from molen-terrain's `curbParkingReserve`, and its side from
  `curbParkingEdgeSide` where the whole joined line parks (`curbParkingLineSide`, as the surface
  asks), so a street that changes curb along its length keeps its lanes centred. A baked document
  keeps it. Each lane keeps at least `CURB_TRAFFIC_LANE` (2.5 m), room for a full-size pickup: on
  an 8 m two-way street the two lanes share the 5.9 m beside the parking lane.
- **Junctions.** Ways that share a point, cross, or end on another way at the same `layer` are
  joined. Different layers, and bridges over roads, never connect mid-way. Each lane gets a curved
  connector to every exit it may take, and movements that cross each other take turns.
- **Bends.** A way is a polyline, but a lane does not turn at its vertices. It rounds each one with
  a curve as long as the straight road either side allows, up to 8 m each way for a road lane, that
  passes about 0.4 m inside the mapped corner at most (0.1 m for a track). Two ways that meet end to
  end at an angle are joined by the same curve. At a dead end the lane turns back onto the one
  beside it through a shallow loop, and so does a junction turn too sharp for its two lanes to meet
  at a corner.
- **Control.** A junction is signalised when a `light` is near it, or when four or more arms meet
  and one is a major road. An arm with a `stop` or `yield` sign gives way, and so does a service
  road or a link where it joins a street. Elsewhere cars take the junction in arrival order, one
  conflicting movement at a time.
- **Airports.** In map tiles, traffic keeps off an airfield's own roads, which maps draw as service
  roads beside, across and along the taxiways. A service road, or a minor road whose `access` is
  closed to the public (`no`, `private`), carries no lanes within an aircraft's clearance of a
  runway (`terrainRunwayStripHalfWidth`) or a taxiway (`terrainTaxiwayReach`). Nor do the closed
  roads it leads to, or any part no public road reaches. Terminal loops, car parks and public roads
  keep their traffic, even a street that crosses a taxiway at grade, and so does a tunnel under one.
  `network.airsideRoadAt(x, z, radius)` still finds the nearest airside road for a host's own car.
- **Tunnels** keep their traffic. A tile's `tunnelFloorAt(x, z)` gives the floor of the bore the
  host draws for a tunnel way (the Earth view passes `sampleTerrainTunnelFloor`): that way's
  edge is `bored`, its heights are the bore's floor, and its agents are drawn in it like any
  others, so a train is in view all the way through and not only at the mouth. A tunnel the host
  draws no bore for (no `tunnelFloorAt`, or fewer than half of the way's points answered) keeps
  the ground's heights, and its agents are simulated but flagged `hidden` and not drawn.

### Baking a network from map data

For a scene on real terrain, bake the roads, railways and paths of a terrain package into a
document:

```sh
npx molen network bake terrain/terrain-package.json --tile 15/5247/11439 --radius 1 --out network.json
npx molen validate network.json
```

`--bbox west,south,east,north` takes an area in degrees instead of a tile. `--classes road,rail`
keeps only some classes, and `--heights` adds surface heights from the package's elevation. The
document's `origin` records the latitude and longitude it was baked at. The MCP tool
`network_bake` does the same.

Reference the file from the scene by path, relative to the scene:

```json
{ "ambient": { "network": "network.json", "observer": "player" } }
```

## The scene block

Every field is optional. [`molen/scene@3`](../schemas/scene.md) lists them with the rest of the scene.

| Field | Meaning |
|---|---|
| `network` | A path to a transport-network document, or the document inline |
| `observer` | The entity the spawn ring follows |
| `classes` | Which classes run: `car`, `pedestrian`, `train`, `aircraft`, `boat` (default `["car"]`) |
| `density` | Target agents per kilometre of lane near the observer, per class. For `aircraft` it is the number in the sky |
| `drivingSide` | `right` (default) or `left`, when the network does not say |
| `radius` | Outer spawn radius for cars in metres (default 350) |
| `despawnRadius` | Distance beyond which cars are removed (default 1.3 × `radius`) |
| `templates` | A prefab name per class. Every spawned agent of that class receives its components |
| `seedSalt` | Mixed into the scene seed, to vary the traffic without reseeding the scene |

Templates are how agents join the rest of the game. The
[City Courier](https://molen.dev/play/city-courier/) sample gives its traffic a prefab with a box
`renderable`, a `collider` and an engine `audioSource`, so the courier can bump into cars and hear
them pass:

```json
{
  "prefabs": {
    "npc-car": {
      "extends": "box",
      "components": {
        "renderable": { "primitive": { "size": [1.45, 0.7, 2.6] }, "materialRef": "palette:#df735e" },
        "collider": { "shape": "circle", "radius": 1.3, "layer": 1, "mask": 2 },
        "audioSource": { "sound": "vehicle.engine.car", "gain": 0.6 }
      }
    }
  },
  "ambient": { "templates": { "car": "npc-car" } }
}
```

Without a template, vehicles get the `ambient-vehicle` renderable and pedestrians a procedural
`figure` dressed from a built-in wardrobe: 20 adult, 6 elder and 5 child outfits that vary height,
build, skin tone, body form, hair style, facial hair, sleeves, and trousers, shorts or skirts.
Walkers share these bodies, so a crowd costs a bounded set of generated meshes.

## Components

| Component | Where | What it holds |
|---|---|---|
| `ambientAgent` | Every agent | Class, content type, colour, lane, distance along it, speed, state and seed. The kernel owns it: read it, never write it |
| `ambientObserver` | Optional, on the observer | Per-observer `radius`, `despawnRadius` and a `density` multiplier |
| `ambientRole` | Entity types in a content pack | Which pool a vehicle type joins and how it drives. See [NPC content](#npc-content-and-ambientrole) |

Agents also carry a `transform` that the kernel writes every tick, so scripts, audio and physics
see them like any other entity. `molen component ambientAgent` prints the full field list.

## The observer and the spawn ring

The spawner follows one observer. It takes, in order:

1. the scene's `observer` entity, or an entity carrying `ambientObserver`;
2. the last `ambient.observer` command, `{ "pos": [x, y, z], "forward": [x, z] }` or
   `{ "entity": id }`;
3. a host's `setObserver` call.

With no observer, nothing spawns and existing agents keep moving.

Each class has three radii around the observer. Agents spawn between `near` and `far`, weighted
by lane length, and never inside the view cone within 150 m ahead, so traffic appears out of sight
and fades in beyond that. Anything past `keep` is removed, as is an agent whose road left the
network or one stuck for 90 s out of sight.

| Class | `near` | `far` | `keep` | Density | Cap |
|---|---|---|---|---|---|
| `car` | 60 | 350 | 450 | 12 per lane-km | 200 |
| `pedestrian` | 25 | 140 | 180 | 25 per lane-km | 60 |
| `train` | 150 | 1200 | 1500 | 0.4 per lane-km | 2 consists |
| `aircraft` | 800 | 5000 | 6000 | — | 4 |

The spawner runs every 6 ticks and places at most 4 agents per run, so a busy street fills over a
few seconds instead of in one frame.

## What agents do

- **Cars** follow the car ahead with the Intelligent Driver Model, slow for curves, stop at red
  lights and for crossing traffic, and pick a turn at each junction from a seeded draw. They also
  stop for a vehicle someone is driving and for pedestrians on a crossing.
- **Pedestrians** walk `path` ways and inferred sidewalks at 1.15 to 1.65 m/s, pause now and then,
  and cross roads only on a pedestrian phase or when no car is close.
- **Trains** run `rail` ways as consists, two cars by default or made up from a `consist`,
  that follow the lead around curves. Yards, sidings, spurs and crossovers carry no ambient trains. They dwell at stations for the station's `dwell` or 20 to 40 s, and reverse at the end
  of the line. They stop short of other trains and of rail cars passed to `setSolids` with
  `rail: true`, whichever way those run. After 45 s facing a standing one, a train backs out.
- **Aircraft** fly straight corridors a few hundred metres up, or the approach and departure of an
  aerodrome within 6 km.

A host closes ground to cars and pedestrians with
`handle.setClosures([{ points: [[x, z], …], width }])`, for a street held for a race. Nobody spawns
on it, those on it leave at once, drivers choose another turn, and the rest wait at its edge as at
a red light. An empty list opens it. The Earth view offers the same in geographic points
(`view.setTrafficClosures`).

An agent's `transform` is where its body is, which is not always a point on its lane. A car rides
its route on two points, where its axles are, and a rail car on its two trucks. The body lies along
the line between them, so its front turns into a bend first and its middle passes a little inside
the corner. Where a lane's own direction jumps, the body turns over its own length instead.
Walkers and boats are placed the same way.

## Scripts: `molen.ambient.*`

| Call | What it does |
|---|---|
| `stats()` | Agent counts per class, lanes, spawned and removed totals |
| `setObserver(entity \| { pos, forward? } \| null)` | Move the spawn ring |
| `setPolicy(patch)` | Override radii, densities, caps or driver parameters. Recorded in world state |
| `laneAt(x, z, { class?, radius? })` | The nearest lane, the distance along it, and how far away it is |
| `laneSample(lane, s)` | Position, direction and grade at a distance along a lane |
| `agentsNear(x, z, radius, kind?)` | Agent ids within a radius |
| `addRoad(points, opts?)`, `addPolyline(line)` | Extend the network at run time |
| `despawnAll(kind?)` | Remove every agent, or every agent of a class |

```ts
molen.on('tick', () => {
  if (molen.tick % 60 !== 0) return;
  const player = molen.get('player', 'transform');
  if (player === undefined) return;
  const cars = molen.ambient.agentsNear(player.pos[0], player.pos[2], 30, 'car');
  molen.patchState({ carsNearby: cars.length });
});
molen.on('rush-hour', () => molen.ambient.setPolicy({ car: { perLaneKm: 24 } }));
```

Scripts cannot register map tiles: that belongs to the host.

## Browser hosts

A Worker-hosted scene adds the capability in the worker and the renderable kinds on the page:

```ts
// worker.ts
import { ambientCapability } from '@bendyline/molen-ambient/kernel';
import { figuresScriptApi, installFigures } from '@bendyline/molen-figures/kernel';
import { startKernelWorker } from '@bendyline/molen-kernel';

startKernelWorker({
  scene: scene(),
  capabilities: [
    ambientCapability(),
    (world) => ({ figures: figuresScriptApi(installFigures(world)) }), // animates pedestrians
  ],
});

// main.ts
import { ambientVehicleKind } from '@bendyline/molen-ambient/client';
import { mountExperience } from '@bendyline/molen-client';
import { figureKind } from '@bendyline/molen-figures/client';

await mountExperience({ link: worker, scene: scene(), canvas, kinds: [ambientVehicleKind(), figureKind()] });
```

A scene whose `network` is a path needs the document handed over, because the worker cannot read
files. Pass it keyed by the path as written in the scene:

```ts
ambientCapability({ networks: { 'network.json': await (await fetch('/network.json')).json() } });
```

A host that steps its own `World` on the main thread installs the kernel directly and draws with
`createAmbientRenderer`, which instances every vehicle of a shape into one draw call:

```ts
import { createAmbientRenderer } from '@bendyline/molen-ambient/client';
import { installAmbient } from '@bendyline/molen-ambient/kernel';

const ambient = installAmbient(world, { classes: ['car', 'pedestrian'] });
ambient.addDocument(network);
const renderer = createAmbientRenderer({ world, parent: scene });

function frame(dt: number) {
  ambient.setObserver({ pos: camera.position.toArray(), forward: [viewX, viewZ] });
  world.step();
  renderer.update(camera.position.toArray(), dt);
}
```

`installAmbient` takes `traffic`, `classes`, `policy`, `types`, `templates`, `ground` and `seed`.
For streamed maps, `registerTile` and `unregisterTile` add and drop one tile's transportation
features. Changes queue until a tick applies them, so a tile never changes the network mid-step;
unregistering a key drops its registration if that is still queued. With `registrationsPerTick`
a tick applies at most that many registrations, and with `removalsPerTick` at most that many
removals, in queue order (the defaults apply all); a key's registration waits behind its own
removal when that is left for a later tick.
A registration's `bounds` (`[minX, minZ, maxX, maxZ]`, world metres) builds only that part of the
tile, so a large tile can join in parts, each under its own key; part edges stitch like tile edges.
`EarthAmbient` registers displayed tiles up to 3 km across, and a package's finest tiles whatever
their size (a basemap ending at zoom 13 has nothing smaller than 3–5 km, and the size limit alone
left its streets without traffic). It registers one tile per sync, and none while the
observer moves faster than 80 m/s or did in the last 3 seconds: a coarse tile beneath a climbing
aircraft carried a whole town's roads, and a jet passes a tile's traffic too quickly to see it, for
a dropped frame per tile. One speed sample between syncs is noisy; a dip let tiles through at 300 m/s.
It registers tiles of 500 m and more in parts at least 125 m wide, nearest first, handing the
kernel one part per sync (a frame) to apply at its next tick: a dense Kyoto tile of 1-2 km built
its network in 20-95 ms at once, and a part a tick let a late frame's catch-up ticks build several.
Only the parts within the traffic's reach of the observer join, and parts left more than half as
far again behind leave, so a 4 km tile's thousand parts cost a couple of hundred at a time.
A departing tile's parts leave four a tick. The street sounds underfoot and wildlife habitat take
a package's finest tiles as fine enough to read in the same way.
`blocks(box)` answers whether an ambient car overlaps a box, for a vehicle solver's obstacle test.
`addPedestrian({ lane, s, type?, seed?, figure? })` puts one walker on a walk lane (find one with
`laneAt(x, z, { class: 'walk' })`), for someone who steps out of a car or a doorway. They take
the next agent id, walk on from there and leave like any other; with no `figure` their template
dresses them for `type` and `seed`. It returns undefined off a walk lane or with pedestrians off.

To take a body of your own along the network, such as a player's walker or a guided tour,
`LaneFollower` from `@bendyline/molen-ambient/kernel` answers each step with the direction that
keeps it on the route an ambient pedestrian would take from where it stands; see
[Autopilot](autopilot.md#the-parts-for-your-own-hosts).

`createAmbientRenderer` draws pedestrians with `AmbientFigures`, which a host can also use for its
own characters: `update(walkers, camera, tick, tickRate)` takes `WalkerView`s (`id`, `figure`,
`pos`, `rot`, `speed`, `since`, `hidden`), pools a skinned body per descriptor and poses it from
its speed. Five optional fields go beyond walking: `mode` (`'run'`, `'sit'` for a seated pose, or
`'swim'`), `anchor: 'eye'` (the position is the eye point, as a vehicle seat names it), `floor` (how
far below that point the seat's floor is: legs too long to hang above it rest on it, stretched out
in front), `water` (`swim` 0..1 eases the figure from standing to swimming, its position moving from
its feet to the water's surface by the same share; `depth` holds a wader's hands clear of deep
water) and `lookAt` (a world point the head turns toward). A seated, swimming or eye-anchored figure
is drawn only at the animated detail tiers. The Earth view draws its actors and the walker's avatar
this way. `bodyOf(id)` is a walker's body as drawn now (its root under `group`), `undefined` while
it has none on show; the Earth view passes the player's to `Renderer.setShadowSubject` as a rider of
the vehicle they sit on. A change of detail or look swaps the root, so read it each frame.

## In the Earth view

`mountEarthView` runs ambient life by default on the roads, footways and railways of the streamed
map:

```ts
const view = await mountEarthView({
  canvas,
  terrain,
  content,
  camera,
  ambient: { density: 0.6, pedestrians: true, rail: true, aircraft: true },
});
trafficButton.onclick = () => view.setAmbientEnabled(!view.ambientEnabled);
```

`density` scales how busy the streets are, from 0 to 1. `cars`, `pedestrians`, `rail`, `aircraft` and `boats` switch classes.
Earth resolves driving side from its road-sign country atlas at each terrain tile's centre,
including Japan, Australia and other left-driving regions. The same rule places road markings,
signals and signs. `drivingSide` explicitly overrides this selection; missing geographic content
defaults to right. Custom hosts pass `drivingSideAt` to `EarthAmbient`, or `drivingSide` on each
`AmbientTileInput` to a streamed network. Water traffic still keeps starboard.
`ambient: false` turns the
layer off entirely. `stats().ambient` reports the counts on screen and the tiles in use.

The quality tier caps the numbers:

| Tier | Cars | Pedestrians | Trains | Aircraft | Full-model cars | Activity radius |
|---|---|---|---|---|---|---|
| Minimum | 8 | 1 | 0 | 0 | 2 | 250 m |
| Low | 16 | 2 | 1 | 1 | 4 | 350 m |
| Medium | 32 | 4 | 2 | 1 | 6 | 450 m |
| Balanced | 54 | 6 | 3 | 2 | 8 | 600 m |
| High | 80 | 9 | 4 | 3 | 12 | 800 m |
| Ultra | 108 | 13 | 6 | 4 | 16 | 1000 m |

Ambient cars share the view's vehicle world, so the car you drive stops against them and traffic
waits for you, for the view's [actors](earth-view.md#actors-companions-and-npcs) on foot and for
cars a driver left standing. They
follow the rendered ground and bridge decks, and they rebuild when the view re-anchors after a long
trip.

### Promoting a pedestrian

Ambient pedestrians come and go with the spawn ring; a host that wants one to stay (someone the
player stopped to talk to, a fare at the kerb) promotes it to an [actor](earth-view.md#actors-companions-and-npcs):

```ts
const view = await mountEarthView({ /* … */ interaction: { pedestrians: true } });
view.on('interact', ({ kind, id, claim }) => {
  if (kind !== 'pedestrian' || id === undefined) return;
  claim();
  const actor = view.actors.adopt(id, { behaviour: { kind: 'follow', target: 'viewer' } });
  if (actor !== undefined) startConversation(actor);
});
```

`interaction.pedestrians` makes the interact key offer the nearest pedestrian in reach
(`kind: 'pedestrian'`); `interaction.pedestrianPresets` narrows that to bodies of the listed
figure presets (`['human.adult', 'human.elder']` leaves children out of a game's strangers), and `view.actors.adopt(id, { id?, behaviour?, interactable? })` keeps it
where it stands with the same body. The agent leaves ambient life for good: it stops, the spawner
no longer counts or removes it, and the actors draw it from then on, looking at the viewer and
interactable unless the spec says otherwise. `adopt` returns undefined when the pedestrian has
already gone. It is one-way; an actor never returns to the pool.

### People in cars

Traffic cars carry people: always a driver, in about a third of cars someone beside them, and in
one car in ten a third person in the back. They are drawn from the chest up behind the car's
glass, and only in the cars that hold their full model: within 45 m of the camera (70 m at Medium,
90 m at Balanced, 120 m at High, 160 m at Ultra), and no more cars than the tier's full-model count. A view from the air draws none.

Each is a husk: the top of a figure as one rigid mesh of 400 to 500 triangles, with no skeleton
and no pose (`figureHusk` in `@bendyline/molen-figures/client`). The people who ride in cars are
fifteen of the pedestrian looks, and each look is one instanced draw, so a street of occupied
cars adds at most fifteen draws.

Who is in a car is not stored. `carOccupants(seed, seats)` from
`@bendyline/molen-ambient/kernel` works them out from the agent's `seed` and its type's seats, so
a car carries the same people every time it is drawn, in a replayed clip too. The Earth view takes
a type's seats from its `mountable` and adds the ones most types leave out: a front passenger
mirrored across the car from the driver (which puts them on the correct side of a right-hand-drive
model) and, for saloons, hatchbacks, estates, SUVs and vans, a row behind. Two-wheelers keep their
riders. Nobody is drawn in trains, or in a bus beyond the seats it authors.

`ambient: { occupants: false }` leaves the cars empty. A host with its own renderer passes the
seat lists as `createAmbientRenderer({ occupants })`, and the render budget's `occupantsPerCar`
(default 3, 0 for nobody) caps the people in one car. The glass of a car with people in it is
drawn at most 62% opaque (`occupantGlassOpacity`) so that they show through it.

### Taking a stopped car

A walker can take over a traffic car that has stopped (slower than 0.5 m/s), such as one waiting
for them at the kerb. `EarthVehicles` counts it as a car in reach: `openDoor` and `enter` take it
out of traffic and stand a drivable car of the same type and paint at its pose, and the agent
leaves in the frame that car's model shows. That car stands where one is already drawn, so only
other cars can refuse it (with 0.1 m to spare on each side), never the scene: a lane can run a
wide car's side over the kerb or past a mailbox, where a new car would not be placed. Pass `vehicles.trafficSolids()` to `ambient.sync`
with your other solids, so the cars queued behind it keep their gap until it drives off. A taken
car nobody drove away rejoins traffic where it stopped once its model unloads (65 m away); one
driven elsewhere stays parked there. Moving traffic is never boardable.

The people in the car step out in that same frame. Each becomes an ordinary pedestrian on the
footway nearest their side of the car, looking as they did in their seat, and walks on from
there; a motorcycle's rider does the same. `mountEarthView` wires this up. A host composing its
own view passes `occupants: () => ambient` to `EarthVehicles`, which asks `EarthAmbient` who is in
the car (`occupantsOf`) and hands them back to step out (`alight`). They are allowed over the
tier's pedestrian cap, six at a time at most, so the lowest tiers do not remove them at once.
Where no footway lies within 14 m (a motorway, or `pedestrians: false`) nobody appears. A car
that rejoins traffic after its people have left carries other people.

## NPC content and `ambientRole`

An entity type joins the ambient pools with an `ambientRole`:

```json
{
  "format": "molen/types@1",
  "namespace": "my.pack",
  "types": {
    "my.pack.transit.tram": {
      "components": {
        "transform": { "pos": [0, 0, 0], "rot": [0, 0, 0, 1] },
        "renderable": { "kind": "gltf", "ref": "my.pack.transit.tram" },
        "ambientRole": {
          "role": "rail",
          "length": 30,
          "width": 2.65,
          "height": 3.6,
          "cruise": 14,
          "cars": 3,
          "colors": ["#c8102e"],
          "visual": { "paintMaterial": "tram-livery" }
        }
      }
    }
  }
}
```

`role` is `car`, `bus` (drives with cars), `rail`, `aircraft`, `boat` or `ferry`. A type with a `vehicle`
component takes its dimensions and wheels from the vehicle spec, so its role can be as short as
`{ "role": "car" }`. Other types give `length`, `width` and `height`, and `visual` names their
wheel, paint, rotor and landing-gear nodes. `weight` sets how often a type spawns within its pool,
and `cars` how many cars a train has.

Rail types take two more fields. `track` keeps a type on `light` lines (tram, light rail and
metro ways) or `heavy` ones (the rest); a type without it runs anywhere, and when no type suits
a line every type may run there. `consist` makes up a mixed train led by the type: `units` copies
of it, then `length` cars drawn from the `cars` pool, in blocks of `block` alike. Ranges are
inclusive `[min, max]`. Each car type comes from the same library and takes its size from its own
vehicle spec. A car can carry its own `colors`.

```json
"ambientRole": {
  "role": "rail",
  "track": "heavy",
  "consist": {
    "units": [1, 3],
    "length": [12, 24],
    "block": [2, 5],
    "cars": [
      { "type": "my.pack.rail.covered_hopper", "weight": 3, "colors": ["#b9b7ad"] },
      { "type": "my.pack.rail.tank_car", "weight": 2 }
    ]
  }
}
```

The `molen.entities` pack's road and yard diesels lead mixed freight trains and its commuter
locomotive leads bilevel coaches, on heavy rail; its light-rail car keeps to light lines. It also
gives roles to its eleven road vehicles, a city bus, an airliner
the P-51 and OH-6 aircraft, and eight watercraft. See [Reusable entities](entities.md). Near the
camera the Earth view draws cars, trains and vessels with their full models, painted in the
agent's colour. Their glazing (a transparent material named like `glass` or `glazing`) is tinted
dark and glossy, at least 62% opaque, so a passing car does not read as an open frame of pillars
and seats. A car with [people drawn in it](#people-in-cars) has it at most 62% opaque, so they
show; a car the player drives keeps its authored glass. Further
out, and without content, every vehicle is a proxy shape built from its dimensions. Proxies on the
road, on rails and on the water cast sun shadows as the models do, except into a shadow map that
stands between drawings ([sky](sky.md)): from the air, where the car would leave its shadow behind.

## Water traffic

Enable the `boat` agent class and supply **navigation routes**, not water polygon boundaries:

```json
{
  "ambient": {
    "observer": "player",
    "classes": ["boat"],
    "density": { "boat": 1 },
    "network": {
      "format": "molen/transport-network@1",
      "ways": [
        { "class": "water", "subclass": "ferry", "width": 60, "speed": 8,
          "points": [[-800, 0, 0], [800, 0, 0]] },
        { "class": "water", "subclass": "channel", "width": 120, "speed": 7,
          "points": [[-1200, 0, 250], [1200, 0, 250]] }
      ],
      "stations": [{ "id": "harbor", "kind": "ferry", "at": [0, 0], "dwell": 20 }]
    }
  }
}
```

The boat pool serves `water` lanes only. Ferries use `ferry` routes; other vessels use `channel`
routes. Two-way routes keep to starboard regardless of the road driving side; `oneway: true`
uses the centreline. `width` is the whole navigation corridor: a vessel must fit its half on a
two-way route, and its length must fit the segment. Junction choices also reject narrower or
shorter branches. Roads crossing a water route never create road/water connections.

Two-coordinate points default to sea level, **never seabed terrain height**. Use explicit
`[x, y, z]` surface heights for inland/elevated water. Author broad curves and clear channels:
there is no depth, shoreline or obstacle planner. Mapped `ferry` transportation lines and
`ferry_terminal` POIs are retained by streamed Earth networks and `network bake --classes water`.
Mapped routes currently assume sea level; inland ferry elevation needs an authored network.

Vessels accelerate and brake slowly, follow the vessel ahead, and keep a generous gap. Ferries
dwell at terminals (`dwell` seconds, default 30), then resume; an unannotated route end also
receives a 30-second turnaround stop. Boats return along a two-way route at its end. No routes
means no boats: the engine does not invent shipping lanes across arbitrary water.

Defaults are near/far/keep radii of 100/1800/2400 metres, 0.8 vessels per lane-km and a cap of
12. `setBudget({ boats })` caps the kernel population. `createAmbientRenderer` uses vessel
proxies without content and up to four full vessel models within 1.2 km when a model provider
is available; `detailedBoats` controls that separate render budget. Earth quality tiers cap
boats at 0/2/4/6/8/12; `ambient: { boats: false }` disables them, and stats report `boats`.

### Moored boats and boats under way (Earth)

The Earth view and World Explorer also draw boats the kernel does not route. `EarthHarbors`
reads the fine feature tiles for water polygons, `pier` land-use outlines and pier paths, and
marina, yacht-club and boating POIs, and moors boats at every dock edge that faces open water:
side-tied along fingers and side-tie docks, bow- or stern-in in rows of slips along a long marina
walk, and squared into the gaps between mapped fingers. A marina or yacht club within 450 m fills
about 85% of the berths, a boat rental or slipway within 160 m about 55%, a private dock about a
third, and a wide commercial pier about a fifth, with tugs and fishing boats there. No hull may
overlap a dock, a building standing in the water (a floating home) or another boat. A dock
outline with three or more fingers, or a pier path three or more others branch from, fills like a
marina's even where no marina point reaches it. Berths are hashed from world positions, so they
are the same on every visit and across tile edges. Docks mapped as outlines on the water, which
the land cover would draw on the ground beneath the water surface, get a deck: 0.45 m above the
water for a floating dock, 1.8 m for a pier wider than 10 m. Which boats are found where follows
the packs' [harbor catalog](regional-fleets.md#harbor-boats): canal launches keep to the Low
Countries.

The same tiles give each tile a clearance field (meters of open water around each cell). Boats
under way (speedboats planing, sailboats under sail, fishing boats and the odd tug) appear
220 to 1,500 m from the camera on open water, steer by looking ahead through the field, turn
toward the nearest open bearing when the way closes, and leave beyond 2.1 km. They leave a foam
wake. A sailboat trims its sails to the wind and heels to leeward as they fill (see
[boats](boats.md#in-earth-view-and-world-explorer)); hosts pass the wind as `wind`. Moored and
cruising boats both block a boat the player drives. A boat under way gives way
to a swimmer (`swimmers` given to `EarthHarbors.update`): within 30 m of its hull, or ahead of it
within its stopping distance, it heaves to and holds its heading (turning away from one too close
ahead to stop short of), and goes on once they are 15 m farther off.

A moored boat can be boarded: hosts pass `moorings: () => harbors` to `EarthVehicles`, as the Earth
view and World Explorer do, and a walker beside one presses **R** to take it out (see
[boats](boats.md#in-earth-view-and-world-explorer)). So can a boat under way that has hove to for
a swimmer, once it is at rest. The dock decks are solid, for walkers and for the boats that meet
them.

Every boat is an instance of the shared vehicle-proxy material: the nearest moored boats and the
boats under way within 700 m as their content model's hull and deck (interior and lettering left
off, a moored sailboat's sail furled, the livery's paint as an instance colour), the rest as a
proxy of about a hundred triangles. Quality tiers cap moored boats drawn at
0/300/600/900/1400/2000, of them as models 0/24/48/96/144/200, and boats under way at
0/1/2/3/4/5 (`mooredBoats`, `mooredBoatModels` and `cruisingBoats` in the tier's `ambient`).
`ambient: { boats: false }` turns them off with the ferries; World Explorer accepts `?boats=0`.
`stats().harbors` reports berths, boats drawn and boats under way.

Content hosts populate `types.boat` with `AmbientVehicleType` entries whose `waterway` is
`"ferry"` or `"channel"`, and supply full models through the existing renderer vehicle adapter
(with empty wheel lists). The Earth content adapter derives these from `ambientRole` automatically.
A scene may instead use `ambient.templates.boat` for a vessel prefab, as the engine repository's
harbor scene does. Without a type pool the capability uses dimensioned ferry/boat proxies.

This is ambient route following. It does not model buoyancy, waves, maritime crossing priority,
ship schedules, passenger boarding or player helm controls. Cycles are player-rideable through [vehicles](vehicles.md#riding-cycles); ambient cycle riders are not spawned.

## Determinism and cost

Agent state lives in components: lane, distance along it, speed, and the seed behind every choice.
It is hashed, keyframed and replayed like the rest of the world. The network itself is derived
data outside the state hash, so a restored world needs the same network added back. Occupancy,
junction grants and signal phases are recomputed from components each tick, and a signal's colour
is a pure function of the junction and the tick.

`ambient.observer` and `ambient.policy` are commands, so replays reproduce where the ring was and
how busy it was. A host's `setBudget` caps are not recorded; hosts reapply them after a restore.
`addPedestrian` and `despawnAll` are a host's own changes to world state, not commands: a replay
of the command log has them only if the host makes the same call at the same tick. Who sits in a
car adds no state at all.

The simulation is kinematic: agents follow lanes instead of running the vehicle solver. On a
laptop, 300 cars, 60 pedestrians, four trains and four aircraft step in 1 to 2 ms per tick.
Building the lane graph for a dense downtown map tile takes about 10 ms, and the Earth view adds at
most one tile every 200 ms. In the engine repository,
`node packages/ambient/bench/agents.bench.mjs` measures both.

## Limits

- Map data has no turn restrictions or speed limits. Speeds follow the road class, and lane
  counts follow the width when OSM does not give them.
- Aircraft fly straight lines. They do not taxi, circle or land beyond the approach. A host that
  needs an aircraft to take off from or land on a particular runway stages it: see
  [Earth staging](earth-staging.md#runway-departures-and-arrivals).
- Pedestrians keep to their lane and follow the walker ahead. They do not step around each other.
- A lane keeps to the mapped line, so where the map folds a road back on itself there is no room
  to turn in. On the inside lane of a hairpin of 150° or so, or round a roundabout a few metres
  across, a car still swings round almost on the spot.
- Agents do not open doors, board, or park. A walker can take a stopped car out of traffic (see
  [Taking a stopped car](#taking-a-stopped-car)); a parked car in the Earth view is a separate
  entity.
- The people in a taken car appear on the footway beside it. They do not open a door or walk
  there from the car, and the people drawn in cars do not move: no hands on the wheel, no turning
  heads.
- A back row is drawn only for body styles that always have one. A coupe, a pickup or a city car
  carries two people at most, whatever the model seats.
- A promoted pedestrian keeps its body but nothing of its walk: it stands until its actor
  behaviour moves it, and it never rejoins ambient life.

## Read next

- [Earth view](earth-view.md)
- [Figures: humans, bipeds and quadrupeds](figures.md)
- [Mountable vehicles and driving](vehicles.md)
- [Authoring a capability package](capability-authoring.md)
