# Boats, passengers and water

Boats use a dedicated deterministic hull solver and the same driver/passenger seat contract as
cars and aircraft. The entities pack supplies nine powered watercraft: speedboat, canal launch,
sailboat (using its auxiliary motor), fishing boat, tug, container ship, bulk carrier, passenger
ferry and car ferry. Their handling, draft, helm, boarding points and passenger seats live in their
types.

The canal launch (`molen.entities.watercraft.canal_launch`) is the open boat of Amsterdam's and
other Dutch canals, a sloep: a rope fender round the gunwale, varnished trim, cushioned benches round
the cockpit with a table, and quiet electric drive (no outboard; 3.6 m/s at most, gentle thrust and
turning). Its helmsman sits on the side bench aft at a small wooden console, so a first-person ride
looks over the cockpit and the bow. Liveries: navy, red and white hulls.

## In Earth view and World Explorer

Earth view's **Boat** button launches a speedboat on nearby mapped water. In World Explorer,
press **B** near water (or open it with `?boat=1`). **W/S** apply forward/reverse thrust,
**A/D** steer, **Space** applies opposing thrust, and holding **Shift** drops anchor once speed
falls below walking pace. Release Shift to weigh anchor. **V** changes helm/chase view. A boat
coasts when power is released; it has no road brakes. Reverse thrust takes time to stop it, and
steering reverses when backing up.

From the helm, the chart plotter is live: the water and shore streamed around the boat, drawn as
a chart, turned so its heading is up, with its course over the ground drawn ahead of it. A column
beside the chart reads the boat's speed over the ground (SOG) on a dial in knots and its course
over the ground (COG) in degrees. A ship's console keeps its radar and engine pages printed; only
its chart display comes alive. `?gps=0` in World Explorer, or `movingMap: false` in Earth view,
keeps the printed plotter.

Every boat lying in a harbor can be taken out too. Walk out along a marina's docks (they are
solid underfoot) or swim up to a moored speedboat, sailboat, fishing boat or tug, and the prompt
reads **R · Board** with its name: a boat is boarded from anywhere beside its hull (within 1.6 m
of it), off its bow at a bow-in slip as well as alongside. Pressing **R** puts a drivable boat of
the same type and paint at the berth and seats you at its helm; the berth's drawn boat gives way
once the real model shows, so the harbor never shows both or neither. Until then the boat is held
at its berth and the status line says it is loading; a download that fails is tried again, after
one second and then at longer waits up to 30. Back it off the berth with **S** and away you go.

Out on open water, the boats under way give way to you while you swim. One that comes within 30 m
of you heaves to: it stops and holds its heading (farther off, when it is coming straight at you
fast, by as much as it needs to stop; and it turns away if you are too close ahead to stop short
of). It lies there until you have swum some 15 m clear. Stopped, it is boarded like a moored boat:
swim up beside its hull and press **R**. The boat you take leaves the water, and the drivable one
stands in its place.

**R** leaves a stopped boat beside a reachable, clear shore or dock: down from the deck as far as
1.6 m onto a floating dock or a beach, or up as far as 1.2 m onto a pier. Earth view wants
something solid underfoot, standing at least 0.25 m above the water: a mapped shallow that only
just breaks the surface is no place to step off. When no authored exit
has a dock beside it, any dock touching the hull will do, along either side or off the bow or
stern, nearest your seat first. A boat you leave stays where you left it, keeping its model while
you are near, and boards again. Its berth stays empty for the session.

A sailboat motors on its auxiliary engine: its sails are furled at rest and set once it is under
way, and then trimmed to the wind. They follow the apparent wind, the true wind less the boat's
own way, as it comes over the bow. The boom and the self-tacking jib stand to leeward, the boom
eased about half the apparent wind's angle off the bow: a few degrees close-hauled, about 40° on a
beam reach, out to 75° on a run, with the jib eased less. Steer across the wind and the boom swings
over, the cloth emptying and filling again on the other side. How full the sails are says how they
are drawing: **slack** with too little wind over the deck to fill them (running before a breeze
at its own speed), **luffing** head to wind, where they flog on the centerline until the bow falls
off past about 42°, **drawing**, and **full** in a fresh breeze. Dead downwind the main blankets the
jib, which collapses. The wind is the weather's (`atmosphere.windVelocity`); with no weather wind the
Earth view sails by the prevailing wind for its latitude: trade winds from the east-northeast
(east-southeast south of the equator) within 30°, westerlies to 60°, polar easterlies beyond, about
12 knots, veering a little over minutes. Trim is for the eye: the sails move no boat, which goes on
under power wherever it points. The harbor's sailboats under way trim to the same wind and heel to
leeward as their sails fill.

With nothing to step off onto, **R** says so ("Come alongside a dock or the shore to step off —
again to swim"); pressing it again within six seconds puts you over the side into the water,
beside your seat, or across the hull when a dock, a wall or another boat lies on that side. The
boat must be at rest. It stays where it lies, anchored, and you can swim back and board it. Close
in to a beach, where the water is shallow, you stand in it instead.

The hull samples water across its footprint, preventing its bow and sides from crossing land.
Missing water tiles pause it. Known depth below its draft grounds it. Earth uses the rendered
water polygons and their actual elevations, including inland lakes. Elevation DEMs are not
bathymetry: when depth is unavailable, the host checks water coverage without inventing a depth
for the boat. (Someone on foot is given a bed shelving from the shore, so they wade in and swim;
boats never see it, or they would ground on every shelving beach.) A host can supply measured
depths through `waterAt`.

Swells lift, pitch and roll the hull, and turns produce a small bank. Currents carry an unanchored
boat; the helm needs forward motion or propeller wash to turn. Rendered water uses the same
analytic swell slopes and simulation time as the hull, with smaller visual wind ripples layered
over them. Still water is drawn without the swell and with gentler ripples: canals, rivers,
ditches and docks, and any water under about 60 m from bank to bank (a hull there still rides
the swell). Those ripples drift in several directions and scales, with varying local strength;
both the base reflection and clearcoat follow their normals. Mip filtering smooths the fine
detail at a distance, and subpixel swells fade to avoid shimmering bands. The shoreline polygons
stay flat: this version adds moving normals, not displaced surf, breaking waves, tides or a fluid
simulation.
Sail-driven propulsion (the sails are trimmed but push nothing), heeling the driven hull to the
wind, capsize/damage, deck walking, and carrying loose cars/cargo are not included.
Nor is boarding a boat while it moves: a boat crossing open water is taken once it has stopped
for a swimmer, and the ferries on their routes are scenery.

## Host API

`mountEarthView` accepts `water: { waves, current }`. Empty `waves` removes hull swells while
keeping fine visual wind ripples. `current` is `[east, south]` in meters per second. Each swell
has `amplitude` and `wavelength`
in meters, `direction` in radians (zero towards +Z/south), and propagation `speed` in m/s.
The default is mild coastal chop with no current. A host can author stronger seas and currents
for a route or challenge; these are authored conditions, not live ocean observations.

```ts
const view = await mountEarthView({
  canvas, terrain, content, camera,
  water: {
    waves: [{ amplitude: 0.4, wavelength: 22, direction: 0.7, speed: 4 }],
    current: [0.5, 0],
  },
});
view.setMode('drive', { vehicle: 'molen.entities.watercraft.speedboat', force: true });
```

Boats use the existing `drive` navigation mode. `vehicleStatus()` distinguishes `kind: 'boat'`
and includes `anchored` and `grounded`, alongside speed, heading, camera view and streaming status.
A sailboat adds `sails`: their `state` (`furled`, `slack`, `luffing`, `drawing` or `full`), the
apparent wind (`apparentWindAngle` off the bow in radians, positive over the port side, and
`apparentWindSpeed`) and the true wind (`windFrom`, a compass bearing in radians, and `windSpeed`).
For a persistent boat, call `view.vehicles.spawn({ type, latitude, longitude, heading })`, await
`whenPlaced(id)`, and call `board(id, { force: true })`. It survives release and frame re-anchoring.
Use `view.actors.setBehaviour(actor, { kind: 'board', vehicle: id })` for a passenger, and
`{ kind: 'alight' }` to leave by the same stopped, dry-exit rules. See [actors](earth-view.md#actors-companions-and-npcs).

Hosts composing a viewer directly can use `EarthVehicles.spawn`, `spawnNear`, `board`, `unmount`
and `boatTypeIds`, with the same `water` settings and optional `waterAt` callback. `EarthWater`
provides the rendered-water sampler. Its `sync()` refreshes visible mesh coverage after streaming.
The callback receives absolute metric X/Z in the current terrain frame, not longitude/latitude.

To let walkers board harbor boats, pass `moorings: () => harbors` (an `EarthHarbors`, or any
`EarthMooringSource`) to `EarthVehicles`. `nearest(position)` then offers a moored boat in reach
under the id its drivable stand-in will take (`earth-moored-<berth>`); `pose`, `label`, `typeOf`
and `isBoat` answer for it before it exists, and `enter(position)` takes it. The stand-in is
retained (`isOwned`) until `remove(id)`, which puts its boat back at the berth.
`EarthHarbors.mooredNear(x, z, radius)` lists the boats lying still near a point, and
`setBerth(key, 'moored' | 'boarding' | 'away')` says what lies at a berth: a berth being boarded
is still drawn but neither offered nor an obstacle; one whose boat is away draws nothing.
`EarthVehiclesOptions.wind` (and `EarthHarborsOptions.wind`) supplies the air velocity
`[x, y, z]` the sails trim to, read every frame; `EarthVehicles.sailStatus(id)` reports the trim.
A model trims when it has the rig: a `sail-main` node (the boom and mainsail) and a `sail-jib`
node, each with its origin at its pivot (the gooseneck, the jib's tack), its luff running from
there to the sail's highest point, and its cloth (`sail-cloth` material) bellied along +x. The
pure rules are exported as `sailTrimTarget`, `SailTrimmer` and `earthPrevailingWind`.
`EarthHarbors.update(dt, camera, swimmers)` takes the people in the water (`{ x, z }`, absolute
metric) that boats under way give way to; the Earth view and World Explorer pass the walker
while it swims. A boat under way at rest is listed too, under the berth key `under-way:<n>`: being
boarded, it lies still; once away, it has left the water for good.
`WalkController.float(x, z, surface)` puts a walker afloat, as the hosts do when **R** puts the
driver over a boat's side.

## Headless simulation

Import from `@bendyline/molen-kernel/boats`; no DOM or three.js is required.

```ts
import { installBoats, driveBoat } from '@bendyline/molen-kernel/boats';
import { mountEntity, unmountEntity } from '@bendyline/molen-kernel/vehicles';

export function setup(world) {
  installBoats(world, {
    waterAt: (x, z) => ({ height: 0, depth: 8 }),
    conditions: { waves: [], current: [0.3, 0] },
  });
  // Scene entities supply 'launch' (a boat type) and 'person' (with a transform).
  world.registerCommand('board', () => mountEntity(world, 'person', 'launch'));
  world.registerCommand('helm', (_world, command) => driveBoat(world, 'person', command.payload));
  world.registerCommand('alight', () => unmountEntity(world, 'person', {
    groundHeight: (x, z) => dockHeightAt(x, z), // undefined where there is no dry exit
  }));
}
```

Declare the commands normally. Helm payloads contain `throttle` and `steering` in [-1,1] and
`anchor: boolean`. A passenger cannot change the helm. `mountEntity(world, actor, boat, seatId)`
reserves an exclusive seat, and shared seat following carries the rider through the full hull
rotation. Optional `mountable.entries` allow boarding at a gangway far below a raised helm;
`exits` specify local deck-height foot positions. Passenger entry/exit preserves driver input.
Beyond its entries, a boat can be boarded from anywhere within 1.6 m of its hull's footprint,
from 2.2 m below its deck (a swimmer, or a floating dock under a high deck) to 3.6 m above it.
`unmountEntity` steps off at an exit whose ground lies at most 1.6 m below the deck or 1.2 m
above it, and when no exit has ground there, wherever ground meets the hull: a stride past either
side or off the bow or stern, nearest the rider's seat first. The deck height is the exits' mean.

`waterAt` returns `{ height, depth?, current? }`, `null` for dry ground, and `undefined` for
unloaded coverage. Surface height is the mean datum; the solver adds waves. Per-point current
replaces the global current. `canOccupy(position, yaw, spec, id)` adds collision checks against
docks, bridges and other boats. Without it, only water coverage and depth constrain motion.
`conditions` may instead come from a world's registered `water` component. `boat`, `boatInput`
and `boatState` are registered components, saved with seats and transforms in snapshots. Restore
the same environment and systems to replay. Ambient vessels keep their route solver until a host
explicitly turns one into a player vessel; the hull system skips `ambientAgent` entities.

`stepBoat`, `boatSupport`, `initialBoatState`, and `sampleWaves` are also public for custom hosts.
Only one motion solver should own a boat's transform; do not attach a car solver or rigid body too.
