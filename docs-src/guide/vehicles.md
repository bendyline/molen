# Mountable vehicles and driving

Vehicles can carry authored [glass surfaces](glass.md). Collision impulses load each pane by
its mass and orientation: laminated windshields crack while retained, tempered panes fragment,
and frame/interlayer failure is independent of fracture.

Generic vehicles use the Bendy house brand, with stable asset/type IDs. The Bendy Bus and
Bendy Light Rail are also mountable through the vehicle API. World Explorer has buttons for
both at the practice area: W/S applies traction or reverse, Space brakes, V switches view,
and R exits after stopping. The bus steers with A/D. Locomotives, rail cars and light rail
follow real track when the host supplies a track network; see
[Trains and track-guided vehicles](#trains-and-track-guided-vehicles).
See the [close-view vehicle standard](medium-fi.md#controllable-vehicles-close-view-fidelity)
for the extra model detail expected around the operator.

Compare car colors and RV graphics in the [livery gallery](livery-gallery.md). The
[complete livery catalog](livery-catalog.md) lists selection ids and reference evidence.

World Explorer's parking cars are external entity types with stable IDs and metric dimensions.
The entity pack includes eleven Bendy road models and eighty U.S. market reference vehicles:
forty recent models plus forty varied models from 2005–2024. These range from the F-150,
Prius and Model 3 to the Smart fortwo, MX-5 and Sprinter. You can walk up to one, get in and drive it.
See the [entity catalog](entities.md#road-cycle-and-water-fleets) for IDs and authoring details.

Each type owns its GLB reference, complete physics configuration, seats, named visual bindings,
and optional deterministic scripts. Dormant cars use generic dimension-driven instance proxies;
approaching or entering one loads its independent GLB with its own interior and controls. See
[Vehicle interiors](vehicle-interiors.md). No concrete car model or handling catalog is compiled
into schema, kernel, or client. The P-51D Mustang and OH-6 share the same mount/seat foundation
and add separate flight controls, physics, assets and cockpit cameras; see [Aircraft](aircraft.md).

In **Walk mode**, approach a car and press **R** to enter its driver seat. **W/S** accelerate or
brake then reverse; **A/D** steer; **Space** brakes; **Shift** pulls the handbrake; **V** switches
cockpit/chase views. Mouse look works while seated. Stop and press **R** to exit.

Every car drives like itself. Each has its own engine and gearbox, weight and weight
distribution, tires, suspension and aerodynamics, fitted to what a real one of its kind does: a
911 reaches 100 km/h in a little over four seconds and tops out near 300 km/h, a city car takes
thirteen and runs out of breath under 150, a motorhome leans and takes half a minute. The engine
revs through its gears and changes up near the rev limit; lift off and it brakes on the engine,
floor it at a cruise and the gearbox kicks down. Electric cars pull from rest in one gear and
slow by regeneration. The status line shows the gear and engine speed.

Cars drive on their tires. A nose-heavy front-drive hatchback runs wide when pushed; a
tail-heavy sports car turns in sharply and wants care. Traction and stability control, where
the real car has them, hold wheelspin and catch a slide, so holding a key through a corner or
braking in the middle of one keeps the car in line; the handful of cars built without them (the
2005 Ford GT, for one) will spin on full power in a corner. The handbrake still throws the back
out for a handbrake turn, and letting go of the wheel in a slide lets it countersteer by itself.
Brakes are anti-lock, so you can still steer while stopping. Rain and snow from the Weather
setting make the road slippery (about 40% and 100% longer stops), and gusts push on the body and
turn its nose. Leave the pavement and the ground matters: grass, gravel, dirt, sand and snow
grip less, drag at the wheels and shake the body, less so on off-road tires. The body dives
under braking, squats under power and leans out of turns. Hitting a wall or another car bounces
you off it, and a corner hit spins you. The controller checks both sides and then the rear;
blocked exits leave the rider seated. Switching to Fly also requires a safe stopped exit.

Modified cars stay where they were left throughout the current explorer session, even when their
original terrain tiles are evicted or rebuilt. Unmodified cars stream with their tiles. A page reload
starts a fresh session. Rendering uses absolute metric transforms under the floating-origin root.

## Reusable simulation

Import from `@bendyline/molen-kernel/vehicles`. `Vehicle`, `VehicleInput`, `VehicleState`,
`Mountable`, and `Mounted` are registered, validated components. The kernel owns the generic
wheeled-vehicle solver; every `vehicle` component supplies its own `spec` and `visual` data. Units
are meters and seconds; +Y is up, +Z forward, and +X is the driver's left side. Positive steering
turns right.

The car itself is data. List the `molen.entities` content pack in `project.json` `packs` and
declare it in the scene as `{ "id": "car", "type": "molen.entities.vehicle.sedan", ... }`; the
type supplies its `vehicle`, `mountable` and renderable components. The setup adds the player and
the commands:

```js
import {
  installVehicles, mountEntity, driveVehicle, unmountEntity,
} from '@bendyline/molen-kernel/vehicles';

export function setup(world) {
  const environment = {
    // A third argument gives the vehicle's height, to tell stacked decks apart.
    groundHeight: (x, z) => 0,
    // Return undefined where terrain is unavailable.
    // Add canOccupy(position, yaw, spec, entity, pitch, roll) for static/dynamic collisions;
    // pitch and roll (when given) are the road's plane under the wheels: tilt the body with it.
    // Add canExit(position, actor, vehicle) for safe person-sized exits.
  };
  installVehicles(world, environment);
  world.spawnRaw({ transform: { pos: [1.6, 0, 0], rot: [0, 0, 0, 1] } }, 'player');
  world.registerCommand('enter', () => mountEntity(world, 'player', 'car'));
  world.registerCommand('drive', (_w, command) =>
    driveVehicle(world, 'player', command.payload));
  world.registerCommand('exit', () => unmountEntity(world, 'player', environment));
}
```

Outside a scene, resolve a type's components from the pack's type documents with
`createTypeLibrary(docs).components('molen.entities.vehicle.sedan')` from
`@bendyline/molen-kernel/content`, and spawn a copy.

Declare commands and input bindings in the scene using the normal input schema. Give `drive`
a payload schema with `throttle` and `steering` numbers in [-1,1], a boolean `brake` and an
optional boolean `handbrake`; a host with an analog brake or a driver who wants the bare car
adds `brakePedal` (0 to 1) and `controlMode` (`assisted`, `sport` or `direct`).
Run this setup through `buildWorld`, the Worker, or `molen sim run --setup`.

`mountable.seats` is reusable for passenger seats or non-car mounts. Each seat has a unique
`id`, a `driver` or `passenger` role, and a local camera/rider anchor `position`. `exits` are
ordered local foot positions; `reach` limits mounting distance. A seat accepts one rider, and
only the current driver can submit vehicle intent. Mounted actors bypass the kernel character
and kinematics solvers. When the mount disappears, the rider is detached.

Passenger seats: every stock car carries a `passenger` seat beside the driver, mirrored across
the centreline, and the OH-6 one on the pilot's left; the P-51D has a rear `passenger` seat behind
the pilot, like the TF-51D trainer. Only the `driver` seat controls the vehicle.

On the road the solver moves the car in the plane of the road (forward speed, sideways speed
and yaw), substepped at 120 Hz or finer, on the forces of its tires; a car that leaves that
plane becomes a [free body](#off-its-wheels).  A tire turns slip into force up to
the road's grip, then lets go to about 85% of it as it slides: sideways slip (the slip angle,
`corneringStiffness` per unit load per radian) into side force, and lengthwise slip (the wheel
turning faster or slower than the road passes under it) into drive or braking. Side grip is
`grip` (m/s², so `grip / 9.81` is the friction coefficient; `rearGrip` where wider rear tires
differ); straight-line grip is 15% higher, and the two share one grip, so a car braking or
under power at the limit steers less. `drive` picks the front, rear or all wheels. State
carries the forward `speed`, the sideways `lateralSpeed`, `yawRate` and a 0–1 `skid` for tire
sounds or effects.

### Four wheels

A car whose spec has `wheels` (every calibrated road vehicle does) stands on four of them, each
on its own strut. Each wheel carries its own load, meets its own patch of road (the host's
`surface` is sampled under each, so two wheels on ice and two on asphalt is exactly that, and
so is its `groundHeight`: see [Uneven road](#uneven-road)) and turns at its own speed:
`vehicleState.wheelSpin` in rad/s, `wheelLoad` in newtons, `wheelTravel` in meters and
`wheelSlide`, how fast the tire slides over the ground in m/s (absent while none does), front
left, front right, rear left, rear right.

- **Wheelspin and lock-up are what the wheels do.** Engine torque reaches the driven wheels
  through a differential that gives both the same torque: when the lightly loaded inside wheel
  breaks loose in a corner it runs away with the engine and its partner gets only what it can
  hold, unless `limitedSlip` drags them together. More brake than a tire can take stops the
  wheel, and a locked, sliding tire steers almost nothing. `handbrake` clamps the rear pair.
- **The controls are controllers.** Anti-lock brakes (`wheels.antiLock`, default true) hold
  each wheel just short of its tire's peak, keep the rear pair to what the worse-placed of
  them can take on a road that grips one side better, and ease off a wheel that has gone past
  the peak until it turns again. Traction control (`tractionControl`) does the same for each
  driven axle's torque. Stability control (`stabilityControl`) brakes the outside front wheel
  when the tail slides.
- **Weight moves through the springs.** See the next section.

Without `wheels` (cycles, and any hand-written spec that leaves it out) the same solver runs on
two axles, each a pair of tires, with wheelspin and lock-up as limits on the force and no
per-wheel state.

`vehicleInput.controlMode` picks how much help the driver gets. `assisted` (the default) is
as described under Controls: the lock is held to what the tires can use, a slide countersteers
itself, and the car has whichever of the three controllers its spec gives it. `direct` is the
bare car: `steering` is the wheel angle up to `maxSteer` at any speed, and anti-lock, traction
and stability control are off. `sport` is in between, and is what an Earth view gives a player's
car: see the next section. `brakePedal` (0–1, default 1) is how hard the pedal is pressed while
`brake` is true.

### Sport handling

`assisted` keeps every car in line, which is right for an autopilot or a test, and dull to drive.
`controlMode: 'sport'` is the same car with its controllers set to let the tires slide and to step
in before the slide is lost. It needs `wheels`; a vehicle without them drives as `assisted`.

- **Launches.** Traction control lets the driven wheels ask for 1.3 times what the tires hold, so
  a powerful car spins them up and lays two stripes off the line, and reaches 100 km/h as soon as
  it did without. A family car has not the power, and pulls away as it always did.
- **Power slides.** Traction control no longer takes the rear tires' power away for cornering, so
  full throttle in a bend steps a rear-drive car's tail out to 15–30°. The driver's hands unwind
  the lock as the slide grows, and let go of the keys and the car straightens. Stability control
  waits until about 22° and does all it can by 43°; past that the car goes round. On ground with
  less grip those angles are smaller. A front-drive car runs wide on power instead, and slides its
  tail on the handbrake.
- **The handbrake** locks the rear tires in about a tenth of a second: a tap steps the tail out
  and it comes back, a second of it turns the car round.
- **Brakes.** The anti-lock holds the tires just past their peak instead of just short of it, and
  the tires bite 4% harder in a straight line. The stock sedan stops from 100 km/h in 35 m instead
  of 39. Holding the stick or key against the way the car rolls brakes by how far it is held.
- **Burnouts.** Brake and throttle together at a stand hold the front wheels and spin the rear
  ones, for a car driven by those alone.
- **No aids at all.** A car whose spec has no traction or stability control has none here either:
  a 2005 Ford GT spins on full throttle in a corner.

Steering away from a slide, easing the throttle and tapping the handbrake all do what they would
in a car. The calibrated figures (`VEHICLE-DYNAMICS.md` in the source tree) are for `assisted`.

### Tire loads and balance

Weight moves between the wheels through the suspension. On four wheels the body heaves,
pitches and rolls on its springs under the tire forces at the road, and each wheel's load is
what its strut carries: spring and damper rates follow from `suspensionFrequency` and
`suspensionDamping` and the load each corner bears at rest, anti-roll bars make up the roll
stiffness `rollStiffness` (radians per g) asks for and split it between the axles by
`rollBalance` (the front's share, default 0.6), and `pitchStiffness` does the same in pitch.
A wheel can unload completely; the body meets a bump stop at `wheels.travel`; a car that
drops onto the road lands on its springs (`bodyHeave`). Without `wheels` the body's pitch and
roll are springs driven by the acceleration, with the same parameters. Either way braking
loads the front tires and cornering loads the outside ones, each axle taking the share its
roll stiffness gives it. A tire's friction falls as its load rises (`tireLoadSensitivity`, the
share lost when the load doubles; default 0.25), so two unevenly loaded tires grip less than
two evenly loaded ones. That is what gives a car its balance: the heavier axle and the
stiffer-sprung axle give up first. A nose-heavy car (`centerOfMass` ahead of the wheelbase's
middle) with a stiff front end pushes wide and is stable; a tail-heavy or rear-stiff one
rotates. It also means a car corners at less than its tires' rated `grip`: the nose-heavy
sedan holds about 0.85 g on tires rated 1.0. Set `tireLoadSensitivity` to 0 for grip proportional to load, which
makes every car neutral at any weight distribution.

`bodyPitch` and `bodyRoll` add to the terrain `pitch` and `roll` in the transform, and
`bodyHeave` to its height, so the cockpit view feels them too. Passed to the car visual as signals, they become suspension
travel: the wheels move against the lean and stay on the road. At walking pace the car simply
rolls where its wheels point, so it never turns in place and parks exactly.

### Uneven road

Each strut stands on the road under its own wheel. A car on four wheels is solved in a plane
laid through the road under all four (`pitch`, `roll` and the transform's height follow that
plane), and its body rides on its springs above it. Where the road under one wheel stands
above the plane, or below it, that wheel's strut closes or opens by as much, and the body is
moved only by what its springs and dampers pass on:

- A bump under one wheel closes that wheel's strut and barely lifts the car. A sedan crossing a
  6 cm hump with its left wheels at 30 km/h closes each left strut about 4 cm in turn, rises
  about a centimeter and leans a degree.
- A speed bump is taken by the front axle and, a wheelbase later, the rear.
- A wheel over a pothole drops into it on its strut. Over a hole deeper than the strut is long
  it hangs at the end of it, carrying nothing, while the other three hold the car up.
- Standing with one wheel on a curb, the car is twisted onto it: that strut and the one
  diagonally opposite close, and the other two open.
- A crest unloads the springs and a dip loads them, as the road falls away or comes up faster
  than the body follows. On a steady grade the car rides at its ordinary height.

`vehicleState.wheelTravel` is how far the road holds each wheel up its strut from the ride
height, in meters: positive closed, negative open, and never further open than the spring's
own static deflection, where the wheel hangs clear. It is there in the air too (all four hang)
and through a landing. `wheelRoad` and `wheelRoadRate` are the road under each wheel against
the plane and how fast it is rising there; both are absent on a level road.

A strut closes to one and a half times `wheels.travel` and no further, and past that its tire
squashes by 9% of the wheel's radius more: about 3 cm on a car, 4 on a truck. From there the road
carries that corner of the car directly, as it would a car with no springs, so the foot of a
ramp met far too fast still lifts the car up the ramp. A 15 cm curb met square at 36 km/h
closes the front struts solid and the tires take the rest: the car stays on its wheels, where
without the tires' give it left the road for most of a second. A strut that was closed solid
has spent its travel: it opens again slowly, against several times its usual damping, instead of
throwing the car off the road it has just been carried up (`wheelSpent`, present only while
one is opening). The edge that closed it pushes back as well as up, so the blow costs the car
forward speed: a pickup that meets a 28 cm edge at 22 km/h leaves it at about 14. The blow
itself lifts that corner of the body at no more than half a meter a second, however fast the edge
was met: the springs and tires carry the car up from there. Over a 25 cm edge at 15 to 30 km/h
that is a lurch of 8 to 15°, with the whole car never more than about 10 cm clear of the ground.

Each wheel follows the road under it on its tire, at about 12 Hz. Below about 35 km/h it climbs
an edge over the ground it covers instead, about half a meter for most of a curb's height, so a
15 cm curb taken at walking pace is a jolt the springs take, not a blow that throws the car off
it. A car on struts climbs an edge up to three quarters of its wheel's radius above the bottom
of the tire, whether it stands on its wheels or is hopping on them: about 30 cm for a pickup,
27 cm for a compact SUV, 24 cm for a sedan. That holds whatever its `maxStepHeight`, which for
such a car only limits how far the ground under all four wheels together may rise in one step.
Anything higher on the tire is a wall. A vehicle without struts (a cycle, or a car with no
`wheels` block) climbs an edge only under both `maxStepHeight` and 0.6 of its wheel's radius. A
low body panel still meets an edge as a panel: a sedan's sills, 15 cm up, stop it at a 21 cm
edge its tires would climb.

The host's `groundHeight` is asked under each wheel, every step. Answer with what a tire
would rest on: a tire spans a crack between two road meshes and rolls over the lip of a
painted line, and a host that reports them as steps will have them felt as steps.

Draw the travel with the car visual: among its signals, `wheelTravelSignals(state.wheelTravel)`
from `@bendyline/molen-client/vehicles` moves each wheel node up or down its strut by its own
travel, and a wheel that stands between the corners (a third axle) by the travel of the struts
beside it. Without those signals the wheels are placed from the body's lean alone.

### Off its wheels

A car with `wheels` is in the plane of its road only while the road holds it there. It
becomes a free rigid body, six degrees of freedom on the same four struts and tires, when:

- it is in the air: off a ledge, a ramp or a crest taken too fast;
- one whole side of its wheels, or one end, has come off the road and the body has leaned
  past about 5° on the other pair;
- the road has dropped out from under its struts, or leans away from the body further than they
  reach: it falls from there as anything falls, and is not drawn down after the road;
- the ground falls away ahead more steeply than `maxSlope` (the car goes over the edge, where
  it used to stop at it; a slope that steep rising ahead is still a barrier).

Free, each wheel finds its own ground and pushes along the body's own up axis, the tires,
differentials, brakes and controllers work as they did, and where no wheel reaches, the body
meets the ground itself: on its sills, the corners of its roof and its bottomed wheels, with
friction and very little bounce. The ground is met square to its own slope: a car running down a
hill is not struck by it for the height it is losing. What follows is not scripted:

- **A jump.** A car leaves a ramp with the climb the ramp gave it, flies a ballistic arc
  (the player's travel boost carries it four times as far), pitches nose-down off a ledge
  because its rear wheels are still on it as the front falls, and lands on its springs.
- **A rollover.** A vehicle tips when its tires grip harder than its track and the height of
  its center of mass can stand. On a tilting table it goes over near the angle whose tangent
  is half its track over the height of its mass. On flat, dry pavement none of the shipped
  fleet does on its own tires; every one slides first. The motorhomes, the box truck and the
  bus come closest (half the track over the height of mass is 0.68 to 0.8, on tires that
  hold 0.5 to 0.8 g), and go over with a little help: a side slope, or stickier tires.
  Stability control works against it (see below).
- **A tumble.** Down a bank it rolls and slides without gaining energy, and comes to rest on
  its wheels, its side or its roof.

It is a car on the road again once it is back on at least three wheels, upright, nearly
still in roll and pitch, and on ground it could drive on. A car that has stopped off its
wheels stays there: its driver can get out beside it, and `rightVehicle(world, id, env)` from
`kernel/vehicles` sets a stopped car back on its wheels where it lies. Earth view and World Explorer do that on **Backspace**, with
the repair; `placeVehicle(world, id, env, x, z, yaw)` sets a stopped car down upright and at rest
somewhere else (Earth view puts a stuck or wrecked car on the nearest road lane with it: the caller
checks the spot is clear). `vehicleState.freeBody` carries the body's velocity and angular velocity while
it is free, and is absent on the road, so a keyframe taken in mid-air resumes there. A free
body the host's `canOccupy` blocks stays at its last free pose and keeps no vertical speed, so a
wreck caught in a tree reports the stillness it has. A
vehicle without `wheels` (the two-axle model, cycles, rail) is never released.

Not modeled: one vehicle pushing or tipping another (other vehicles are static obstacles to
the free body as they are on the road), tripping over a curb as a cause of rollover, and
body deformation.

### Engine and gearbox

`vehicle.spec.powertrain` gives a car an engine: `power` in watts at `peakPowerRpm`, a
`redline`, and a torque `curve` (`gasoline`, `turbo`, `diesel` or `electric`). `gears` lists the
overall ratios (gearbox × final drive), lowest first. Wheel force is engine torque through the
selected gear, less what it takes to spin the engine itself up (`inertia`), so a car pulls
hardest in first and runs out of power, not into a wall, at speed; `maxSpeed` remains a
governor. The automatic holds a gear to the rev limit under full throttle, short-shifts under a
light foot, kicks down when the pedal goes down, and drops most of the drive for `shiftTime`
seconds as it changes. Off the throttle the engine brakes the car (`engineBraking`); an electric
motor regenerates. `continuous: true` is a CVT ranging between the first and last ratios, which
holds the engine at its power peak. Delivered torque follows the pedal at the engine's own
pace (`response`: a turbo lags, a motor does not).

```json
"powertrain": {
  "power": 272000, "peakPowerRpm": 6500, "redline": 7500, "curve": "turbo",
  "gears": [13.73, 9.36, 6.87, 5.17, 3.95, 3.04, 2.36], "efficiency": 0.9
}
```

`vehicleState` carries the `gear` (-1 in reverse), the engine `rpm`, the delivered `engineLoad`
(0–1) and `shift`, all in keyframes and replays. Without a powertrain a vehicle keeps the
constant `engineForce` up to `maxSpeed`, as cycles and off-track rail vehicles do.
`powertrainWheelForce(powertrain, wheelRadius, speed, gear)` and `engineTorqueCurve(curve, x)`
are exported for tools that plot or check gearing.

Drive reaches the road through a differential. An open one (`limitedSlip` 0, the default)
pushes no harder than the unloaded inside wheel can hold, so a powerful car wastes its power
there out of a corner; toward 1 (locked) both wheels push, and both can spin.

### Traction control, stability control and brakes

Drive beyond the grip spins the wheels, which then hardly hold the car sideways: that is how a
rear-drive car without aids comes round on power. `tractionControl` (default on) backs the
engine off to hold the tires at their limit instead, and brakes a spinning inside wheel.
`stabilityControl` (default on) watches the rear tires: when they slide past their peak it
brakes the outside front wheel, which turns the car back into line, slows it and cuts the
engine. It also stops a car tripping over its own tires: with both wheels of one side in the air it
lets go of nearly half the grip of the other two, so a car sliding sideways goes on sliding on them
instead of rolling over. `controlMode: 'direct'` has none of this, and there a slide across a slope
can still turn a tall car over. `vehicleState.assist` reports how hard either is working, for a dashboard light. Set
them to `false` for a car built without them. The handbrake suspends stability control so a
handbrake turn still works.

Anti-lock brakes split by `brakeBias` and stop just short of the tire limit, leaving the front
some side grip to steer with. The rear brakes ease off a cornering tire (brake-force
distribution), so the lightly loaded tail keeps its side grip: braking hard in the middle of a
corner runs the car wide and slows it, where it used to spin it.

### Steering

The driver's hands are part of the model. Steering lock fades with road speed
(`steeringFadeSpeed`), down to the angle that turns the car as hard as its tires can corner.
Turning in takes the same time at any speed (`maxSteer / steeringRate` when parking, half as
long again on a highway), so a tap on a key nudges the car across its lane and a held key
builds to the limit over about a second: past the lock the turn itself needs, the driver winds
on more only slowly, up to the slip angle where the front tires have all but their last percent
of grip, and no further, because more lock only slides them. In a slide the tires pull the
wheel toward the way the car is traveling, as caster does: let go and it countersteers by
itself; steer against the slide and the wheel goes to the opposite lock the tires can use.
Below a jogging pace the wheels simply point where they are turned.

### Air and weather

`aerodynamicResistance` is drag as an acceleration per (m/s)², `0.5 × air density × drag area /
mass`: with a real drag area a car's top speed comes from its power. `aerodynamicLift` (1/m,
negative for downforce) takes load off the tires at speed, or adds it. The wind field, gusts
included, pushes on the body's long side and, acting ahead of the center of mass, turns the
nose downwind. `installVehicles` reads the world's `weather`: rain takes up to 30% of the grip
and snow up to 60% (`weatherGrip(weather)`).

### Surfaces

Give the vehicle environment a `surface(x, z, y)` callback and the ground matters. It returns
a `VehicleSurface`: `grip` relative to dry pavement, `drag` (extra rolling resistance in m/s²),
`roughness` (0–1, which works the springs as the car moves and costs speed), `bumpLength` (meters
between the bumps it is rough with) and `loose` (0–1, how far the ground gives way under a tire).
`VEHICLE_SURFACES` holds stock values by the names map data uses, and `vehicleSurface(name)`
looks one up (undefined, which is pavement, for names it does not know). The last column is how
fast the stock sedan goes flat out on each:

| Surface | Grip | Drag (m/s²) | Roughness | Bumps (m) | Loose | Sedan, flat out |
|---|---|---|---|---|---|---|
| `asphalt`, `concrete`, `paved` | 1 | 0 | 0 | | 0 | 214 km/h (its top speed) |
| `stone` (cobbles, setts) | 0.9 | 0.05 | 0.35 | 1.1 | 0 | 126 km/h |
| `wood`, `metal` | 0.85, 0.75 | 0.05, 0 | 0.2, 0.1 | 1.2, 1 | 0 | |
| `dirt` | 0.68 | 0.3 | 0.5 | 3.2 | 0.5 | 93 km/h |
| `gravel` | 0.62 | 0.35 | 0.45 | 1.6 | 0.9 | 97 km/h |
| `lawn` (mown turf) | 0.6 | 0.45 | 0.45 | 6 | 0.35 | 95 km/h |
| `grass` (rough grass, a meadow) | 0.55 | 0.6 | 0.6 | 5 | 0.4 | 69 km/h |
| `field` (ploughed or in a crop) | 0.5 | 0.9 | 0.8 | 1.8 | 0.8 | 30 km/h |
| `scrub` (brush, heath) | 0.5 | 0.9 | 0.85 | 3 | 0.7 | 27 km/h |
| `leaves` (forest floor) | 0.5 | 0.7 | 0.75 | 2.6 | 0.8 | 38 km/h |
| `sand` | 0.5 | 1.6 | 0.4 | 8 | 1 | 59 km/h |
| `mud` | 0.42 | 1.4 | 0.55 | 4 | 0.9 | 32 km/h |
| `snow` | 0.35 | 0.6 | 0.3 | 6 | 0.8 | 123 km/h |

On a road a tire grips to its peak and then lets go. On loose ground it ploughs: it has up to 45%
less stiffness, needs more slip to give its best and keeps nearly all of it while it slides. So a
car on gravel answers the wheel late, slides early and gently, and is steered as much with the
throttle as with the wheel. `bumpLength` gives each kind of rough ground its own shake: washboard
and a field's rows drum at the wheels, a meadow or a dune heaves the body. Every wheel meets the
ground under it: with two wheels on the verge the car is dragged that way, shaken on that side and
grips on the other.

Rough ground also drags in proportion to the speed: `roughGroundDrag(roughness, spec)` m/s² for
each m/s, `ROUGH_GROUND_DRAG` (0.35) times the roughness squared. That is the springs' and
dampers' work over the bumps, which comes faster the faster the car goes: nothing at a crawl, and
the cap on its speed off the road, where a constant drag only shaved a powerful car's. Small wheels
suffer more of both drags (`surfaceWheelScale(wheelRadius)`, √(0.33 / r) between 0.8 and 3): a
skateboard stops in grass a car rolls through.

```js
import { installVehicles, vehicleSurface } from '@bendyline/molen-kernel/vehicles';

installVehicles(world, {
  groundHeight: (x, z) => 0,
  // The road is a 7 m strip along z; everything else is a field.
  surface: (x) => vehicleSurface(Math.abs(x) < 3.5 ? 'asphalt' : 'grass'),
});
```

A surface may also carry `snow`, the share of the weather's lying snow it keeps: 0.3 for the
paved stock surfaces (ploughed and packed down), 1 for the rest. With a `weather.snowCover` the
solver adds the snow itself, whatever the surface: grip falls toward the `snow` row's, depth
drags at the wheels, and deep enough it holds the car fast (`vehicleState.snowDepth`, `stuck`).
[Snow cover](snow.md#on-wheels) has the numbers.

`looseSurfaceGrip` (0–1, off-road tread) wins back up to half the grip a loose surface takes,
40% of its drag and half of the drag its bumps add: the stock off-road truck does about 90 km/h
on grass and 80 on a forest floor. Surface and weather multiply: wet grass is worse than either.
The callback is asked once per step for each moving car; `vehicleState.surfaceGrip` reports the
result, and `vehicleState.surfaceRoughness` the ground's unevenness (with lying snow blended in;
absent on pavement). The sound pack's car voices read it: tires squeal and roar only on pavement
(on grass a car held at full throttle spins its wheels at `skid` 1 the whole time), and rough
ground rumbles instead. In an Earth view the ground drawn under the car answers it (see below).

Top and reverse speeds, rolling resistance, mass, wheel geometry and terrain tolerances come
from `vehicle.spec` as before, and `yawInertia` defaults from the body size.

Collision probes run at 120 Hz or finer through the host's `canOccupy` adapter. When it refuses a
move, the solver finds which way is open by probing around the car, and answers with an impulse at
the corner that struck: a bounce that grows with impact speed (none below walking pace, so a car
can rest against a wall), scraping friction along the obstacle, and a spin. A car whose moves are
refused for longer than a hit takes to bounce or scrape it away (`HELD_STILL`, a tenth of a second)
is pressed against what refuses them, at an angle or into a corner, and keeps no speed, so its
speedometer reads zero however hard it is driven at the wall; `vehicleState.held` counts that time,
and back down as the car moves freely. `installVehicles` emits
`vehicle-impact` (5 m/s or more) and `vehicle-bump` (1.5 m/s or more) with the car's `entity` and
the closing `speed`; the Earth soundscape plays a metal impact for each. World explorer uses an
oriented chassis against other cars and nearby triangles for walls, fixtures and buildings; the
car it hits stays put. Terrain gaps pause motion; abrupt steps stop the car, and so do slopes
above 35 degrees rising ahead of it (falling away, it goes over). Cockpit views use the full
chassis quaternion; chase views shorten at obstructions.

This is a driving model with assisted steering. It does not implement crash deformation,
pushing other cars, manual gear selection or a clutch, tire temperature and wear, fuel,
passenger animation, multiplayer ownership, or disk persistence. Background traffic is a
separate package: [ambient life](ambient-life.md) moves NPC cars along lanes without this solver,
and they stop for a car someone is driving. Without collision hooks, the reusable kernel solver
supplies terrain driving only. Do not attach a second physics body to the same vehicle; the
vehicle solver owns its transform.

### Breakable parts

The ground-vehicle catalog (cars, buses, cycles and rail vehicles) binds independent wheels and
exterior panels to `spec.collisionParts`.
Hard contact reduces the struck part's joint integrity; a broken joint releases its named GLB
geometry as debris with its own velocity, spin, gravity and collisions. Other parts stay attached.
Lost wheels reduce grip and drive force on their axle; front-wheel loss also reduces steering.
Hard landings can break wheel joints, and so can the ground when a car rolls onto them. A
lost wheel's strut still carries its corner: suspension collapse is not simulated.

Each part declares `id`, `role` (`frontWheel`, `rearWheel`, `panel` or `engine`), model-space
`center`, sphere `probes` and `radius`, `massFraction`, `breakSpeed` in m/s, and exact GLB `nodes`.
An optional `hinge` has a `pivot`, unit `axis`, full-travel `angle` and `actuator` name; it moves
door, hood and trunk probes with the panel. Joint strengths are gameplay tuning. Hosts supply
`VehicleEnvironment.contacts(probes, entity)` for detailed obstacles alongside `canOccupy` for
the chassis. On its wheels a car meets a contact in the plane of its road: what its horizontal
motion closes on the surface is stopped by the horizontal share of the impulse, so a wall stops
it, a face leaning back to 45° takes half of it, and a panel brushing a surface it lies on
slides over it. Chassis impacts also load nearby joints using the inferred contact point, even
with only `canOccupy`. `vehicleObstacleContacts` from `client/vehicles` adapts resident triangle geometry
and nearby vehicles. Detailed contacts additionally detect parts extending beyond the chassis.

`vehicleState.damage` and `debris` survive keyframes. Debris expires after 20 simulation seconds;
the part stays missing. Pass the state as the sixth argument to `VehicleVisual.update` to apply
damage after animation; Earth view and World Explorer do this automatically. Press **Backspace** once
stopped to repair parts in place, and to set a car that has come to rest off its wheels back
on them. Hosts can call `EarthVehicles.recover()`, `EarthView.recover()` in drive mode, or
`repairVehicle(world, id)` and `rightVehicle(world, id, env)` from `kernel/vehicles`. Glass has its own fracture
state and is not repaired by this operation. Other vehicles remain static collision targets;
debris-to-debris collisions and damage transfer into the struck vehicle are not simulated.

All durable simulation state and mount relationships live in ECS components and survive keyframes
and replay. Install the same systems/environment when restoring. Host streaming and render resources
are separate from those checkpoints.

### The fleet's figures

The `molen.entities` cars are not tuned by hand. In the engine repository,
[`vehicle-dynamics.json`](https://github.com/bendyline/molen/blob/main/content/entities/source/vehicle-dynamics.json)
lists one common trim of each of the 124 road vehicles: curb mass, power and engine speeds,
gearbox, driven wheels, front weight share, top speed, 0–100 km/h time, skidpad grip, drag area
and whether it has stability and traction control. A calibration step turns each row into a
complete spec (gear ratios, tire stiffness, suspension, roll balance, brake bias, drag and
lift) and then runs the production solver to fit the two things a driver knows a car by: it
adjusts driveline efficiency (or a motor's peak-power speed) until the simulated 0–100 km/h
time matches, and the tires' `grip` until a simulated skidpad does.

```sh
# in the engine repository
pnpm vehicles:calibrate   # ledger → source type documents → aggregate catalog
pnpm vehicles:bench       # what each car does beside its reference figures
```

The figures are representative, compiled from general knowledge of published specifications
and typical road tests without per-row sources: treat them as estimates. All 124 cars corner
within 2% of their skidpad figure and 117 reach 100 km/h within 10% of their time; the rest
are traction-limited rear-drive pickups and muscle cars whose published times assume four-wheel
drive or a prepared launch. Adding a car is one row in the ledger.

## In an Earth view

`mountEarthView` drives the parked cars its street surfaces place, and can add one:
`view.setMode('drive', { vehicle: true })` puts the viewer in a car in the nearest mapped road
lane. `EarthVehicles` exposes the pieces for hosts that compose their own view: `spawn(kind,
position, yaw)` at an exact spot, `spawnNear(kind, x, z, yaw, { avoid })` on the nearest open
ground (under open sky, never a roof or deck), `board(id)` without walking to the door, and
`release()` to step out at once. A standing spawned car settles onto finer terrain as it streams
in. The entity's `vehicle.color`, when set, paints the model's `paintMaterial`; without one the
authored paint stays.

Cars feel the ground drawn under them. A road is its mapped surface out to the sidewalk or
shoulder its kind keeps (pavement unless tagged otherwise; a track or a trail dirt, a railway's
ballast gravel), and a street crossing a railway is the street. Off the road the land cover the
ground is painted with decides, topmost first: a forest floor, a field, scrub, sand, wetland, a
lawn, a car park. A broad land use (a residential area, a school's grounds) and unmapped ground
are the region's open ground: paving where the worldgen painter paves built-up ground, else grass
where the region paints it green (a lawn under a land use) and bare dirt where it does not. Inside
a tunnel's bore a car is on its road, whatever lies over it. `mountEarthView` wires this itself.
A host composing its own view passes `surfaceAt: (x, z) => ground.at(x, z)` to `EarthVehicles`,
where `ground` is an `EarthGroundSurface` observing the land-cover (classification) layer's
tiles, given `grassAt: createRegionalGrass(environment)` for a regional palette; lookups are
cached per two-meter cell, and until a fine tile covers a point it is pavement.
`EarthVehicles.driveline` reports the driven car's `gear` (of
`gears`), `rpm`, `assist`, `surfaceGrip` and `skid` for a HUD, and `view.vehicleStatus()` carries `gear`, `rpm`,
`assist` and `surfaceGrip` for a car with a powertrain.

A host can make boarding two presses, as the world explorer does: `openDoor(eye)` opens the shut
front door (`doorFrontLeft` or `doorFrontRight`) on the walker's side of the nearest car in reach
and returns false when there is none, so the next press falls through to `enter(eye)`.
`closedDoor(id, eye)` names that door for a prompt. The door shuts behind the driver, or once
nobody is within reach; calling `openDoor(eye, id)` after `exit()` swings it open as the driver
steps out.

A player's car handles as `sport` (see [Sport handling](#sport-handling)); the autopilot drives
`assisted`. `mountEarthView({ handling: 'assisted' })`, the same option of `EarthVehicles`, or its
`handling` field at any time, picks another, and an input that names a `controlMode` keeps it.
The player switches with **G** while driving, from `sport` to `assisted` to `direct` and round
again, at any speed. The Earth view says which with a `message` event and keeps the choice for every
car after it; another host passes `NavigationInput.handling` to `switchHandling(presses)`, which
returns the new mode, or undefined outside a car, and shows `vehicleHandlingLabel(mode)`.
World Explorer also starts in the one `?handling=assisted` or `direct` names.

Tires leave what they do on the ground: black rubber where they spin, lock or slide on pavement,
tread tracks and scars on soft ground and snow, smoke off a sliding tire and dust off dry dirt,
gravel, sand and fields. Rain keeps the smoke and dust down and thins the rubber. The oldest marks
fade as new ones need the room. `tireEffects: { marks, puffs }` sets how much of each is kept and
`tireEffects: false` (`?tires=0` in World Explorer) draws none. A host with cars of its own can
drive `TireEffects` from `@bendyline/molen-client/vehicles` directly: add its `group` to the
scene and pass `update(subjects, dt, { wet, wind })` each car's velocity and, for each wheel, where
it meets the ground, its `wheelSlide`, its load and the surface's name.

A stopped [ambient traffic](ambient-life.md#taking-a-stopped-car) car (slower than 0.5 m/s) is a
car in reach too, in `mountEarthView` and for these methods: `openDoor` or `enter` takes it out
of traffic, and a drivable car of its type and paint stands at its pose, after which the doors,
seats and exits work as for any parked car. `trafficSolids()` lists circles around the cars a
driver has left standing and the rail cars near the viewer, for `EarthAmbient.sync`, so traffic
queued behind a car keeps its gap until it drives off and ambient trains stop short of rail cars. A taken car nobody drove away rejoins traffic once its model unloads 65 m
away; one driven elsewhere stays parked. Moving traffic is never boardable.

Parked cars become simulation entities only within 300 m of the observer passed to `sync`, to
approach, board and collide with; farther ones that nobody moved are reclaimed and stay part of
their tile's merged mesh. Under an aircraft a town's parked cars were otherwise thousands of
dormant entities, spawned as each tile streamed in and visited every tick. The `vehicles` system
also passes over a dormant car after one lookup until a write replaces its state. A car goes
dormant once it has stopped and its body has come to rest on its springs, a second or so later: one
left right after hard braking rocks back level. Height counts
against that distance: it shrinks to nothing 100 m above or below a car, so an aircraft crossing a
town at a few hundred meters makes entities of none, and one landing meets them as it comes down.
`sync` remembers its observer for the passes `EarthVehicles` runs itself (after `enter`, and when
a model loads), which had no observer and made an entity of every parked car in every loaded tile
each time a car's model arrived.

Passengers use the same mount contract. A `mountable` lists seats with a role: `driver` seats
drive, `passenger` seats ride. `mountEntity(world, actor, vehicle, 'passenger')` seats someone
beside the driver (stopped vehicle, within `reach` of the seat), the `mounted-seats` system carries
them along, and `unmountEntity` lets any seat out by the exits once the vehicle has stopped. A
road vehicle (not a boat, rail car or aircraft) whose exits are all blocked is climbed out of on
the nearest open ground around its footprint that `canExit` accepts; standing on its wheels with
nowhere clear, it keeps its occupant, who can drive out. A wreck (lying off its wheels, or
`unmountEntity(world, actor, env, { wreck: true })` from a host that has watched it hold still
while its state reports speed) is left whatever: beside it on the ground when nowhere around it
is clear, and with `wreck` whatever speed it reports.
A passenger climbing in or out leaves the driver's controls alone; the driver leaving idles them.
`driveVehicle` accepts input only from a driver seat, and `self.occupied` engine sounds count only
non-passenger seats. The entities pack's cars and the OH-6 have a `passenger` seat and the P-51D a
rear one. In the Earth view, actors board and leave them (`{ kind: 'board', vehicle }` and
`{ kind: 'alight' }`; see [actors](earth-view.md#actors-companions-and-npcs)), and
`EarthVehicles.unmount(actor)` steps any mounted entity out by those rules.

## Trains and track-guided vehicles

A vehicle whose `spec` has a `rail` block runs on rails. With a track guide in the vehicle
environment it follows the track instead of steering; without one it drives straight with locked
steering, as before.

```json
"rail": { "truckCenters": 15.9, "couplerLength": 22.3, "power": 3100000, "gauge": 1.435 }
```

`truckCenters` is the distance between the two trucks (bogies): the body rides as the chord between
them on curves. `couplerLength` spaces cars in a train. `power` is the power at the rail in watts;
tractive effort is the spec's `engineForce` (the starting tractive effort) up to `power / speed`,
so a locomotive pulls hard from a stand and holds its power at speed. A car without `power` only
brakes. `brakeDeceleration` is the full-service brake, `rollingResistance` and
`aerodynamicResistance` the resistance terms, and grade pulls the train down hill. Wet or icy rail
from the weather reduces adhesion.

Controls are the vehicle input you already have. **W** (positive throttle) powers the train, and
**S** (negative throttle) brakes it to a stand and then backs it. **Space** applies the full brake.
**A** or **D** (steering) picks the left or right route at the next facing switch; the choice holds
until the train passes one, then returns to straight on. The end of the track stops a slow train
and [derails a fast one](#curves-and-the-end-of-the-track).

### Consists

A `coupled` component puts a car in a train: `{ "leader": "<lead entity>", "offset": 21.5 }`,
the distance in meters from the leader's center back to the car's center. The leader keeps a
trail of the track it ran over in `vehicleState.track.trail`. Its coupled cars ride that trail, so a
train leaving a siding keeps its tail on the siding until the tail passes the switch. Powered cars
add their traction to the leader's (multiple-unit control), and every car adds its mass and brakes.
`consistOffsets(specs)` gives the offsets for cars listed front to back. `"turned": true` couples a
car facing the rear of the train, such as the far cab of a push-pull set or of an articulated
monorail: its yaw is half a turn round from the trail's, and its speed and wheels run the other way.

```js
import {
  consistOffsets,
  Coupled,
  installVehicles,
  settleRailConsist,
  TrackNetwork,
} from '@bendyline/molen-kernel/vehicles';

const track = new TrackNetwork();
track.set('my-line', [{ points: [[0, -500], [0, 500]] }]);
const env = { groundHeight: () => 0, track };
installVehicles(world, env);
// ...spawn a locomotive 'loco' and cars 'car-1'..'car-n' with vehicle components, then:
const offsets = consistOffsets(specs);
cars.forEach((id, i) => world.set(id, Coupled, { leader: 'loco', offset: offsets[i + 1] }));
settleRailConsist(world, 'loco', env); // lay the trail and stand each car on the track
```

The front car always leads. A driver may sit in any car with a cab: throttle runs the train the way
that cab faces, so a locomotive can push cars ahead of it.

### Coupling, collisions and derailments

`installVehicles` compares rail cars every tick. What happens when two trains, or a train and a
standing car, meet depends on their closing speed:

| Closing speed | What happens |
|---|---|
| up to 3 m/s (7 mph) | They couple into one train, which keeps their shared momentum |
| 3 to 8 m/s | They bump: momentum is shared by mass, and a standing car is pushed off and rolls until it slows |
| 8 m/s (18 mph) and more | The cars that met leave the rails, and more of them on both sides the harder the hit |

A car struck from beside its track, at a switch or a crossing, leaves the rails from 5 m/s, and so
does a car that runs into a derailed one. What stays on the rails of a train that lost cars goes
into emergency braking. The limits are exported as `RAIL_COUPLING_SPEED` and `RAIL_DERAIL_SPEED`.
A travel boost does not count toward them.

#### Curves and the end of the track

A car taken too fast round a curve tips over to the outside. `railCurveSpeed(spec, radius)` is the
speed at which it goes, from its gauge and the height of its center of mass, with a well banked
curve assumed. On a 200 m curve that is about 31 m/s (70 mph) for a road locomotive and 28 m/s
(63 mph) for a loaded autorack, so a tall car in the middle of a train can go first and part it
there. Curves are measured over 35 m either side of a car, so the corners of a mapped line do not
count as sharp curves.

A train that reaches the end of its track at 5 m/s (11 mph, `RAIL_END_SPEED`) or more runs off it,
one car at a time, until the rest has slowed enough to stop. Slower, it stops with its coupler at
the end. A hard stop raises `vehicle-impact`.

`railHazard(world, id, track, reach)` gives the first curve or end of track within `reach` meters
that the train would leave the rails at, at the speed it has: its `kind`, the `distance` to it and
the `speed` to be under. Use it to warn a driver. `railSpeedLimit(world, id, track)` is the speed
at which the first car would tip over on the track the train is on now.

#### Derailed cars

A derailed car is on its own: it slides, turns, leans and pushes other derailed cars aside, with
`vehicleState.derailed` set. It does not take power and does not collide with buildings.
`rerailVehicles(world, ids, env)` lifts cars that have come to rest back onto the nearest free track
and returns the ids it placed.

#### Uncoupling

`uncoupleRail(world, id, 'front' | 'rear')` opens the coupler at one end of a car, standing or
rolling, and returns the car that now leads the part behind the cut (undefined when nothing is
coupled there). The two parts do not couple again until they have drawn 1.5 m apart, so a train can
push cars, let them go and brake while they roll on. `railConsist(world, id)` lists the train a car
is in, front to back.

#### Rail events

`installVehicles` emits an event when cars couple, part, hit each other or leave the rails:

| Event | Payload |
|---|---|
| `rail-coupled` | `entity` (the car that was met), `to`, `leader`, `speed` |
| `rail-uncoupled` | `entity`, `from` |
| `rail-struck` | `entity` (the car that was hit), `by`, `speed` |
| `rail-derailed` | `entity`, `speed` |

`rerailVehicles` emits `rail-rerailed` with the `entity`. Hits also emit `vehicle-bump` or
`vehicle-impact` as a car's do. The results are deterministic, so replays and networked worlds agree.

### Track guides

A `TrackGuide` needs two calls. `snap(pose, radius)` finds the nearest track point. `advance(pose,
distance, route)` walks along the track and reports whether it passed a switch. `railTop` is the
height of the rail heads above the surface `groundHeight` reports on the track. An optional
`elevation(x, z)` gives the rail head's absolute height where the guide itself models what carries
the track, such as a monorail's beam high over the street. It returns undefined on ordinary track,
which lies on the ground, and NaN on such a structure whose height is not known yet, where the
vehicle keeps the height it has. Rail cars' exits are judged at the door, so a monorail's
passengers step out onto a platform at its floor, never down to the street.

Two more optional calls decide where trains can derail. `endsAt(pose)` says whether the track
really ends where `advance` ran out of it. Return false where more of it may still load, such as
the edge of the streamed map, and a train stops dead there at any speed instead of running off.
Without the call every end is real. `captive(x, z)` returns true on track that holds its cars, such
as a monorail's beam, where nothing derails.

`TrackNetwork` is the stock guide over polylines. You hand it track centerlines in groups with `set(group, lines)`
and remove them with `delete(group)`, one group per streamed map tile for example. It continues
across the pieces map data splits a railway into. It treats near-identical copies (tile buffers,
coarser tiles under finer ones) as one track and follows the copy with the highest `rank`. It offers
a choice of route only where tracks really diverge. `nearest(x, z, radius, accept)` finds a
starting point by line tags and `tagsAt(pose)` reads a line's tags back.

### Trains in an Earth view

The Earth view wires all of this up itself when mounted with `trains: true`: see
[Trains](earth-view.md#trains) for `view.trains`. A host composing its own viewer does it by hand:

`EarthRailNetwork` observes the human-features tiles: wrap the features renderer with
`observeSemanticTiles(renderer, rail)`. It builds a `TrackNetwork` from their live railway lines
(not disused lines or platforms) and collects stations and platforms. Pass `rail.network`
as `track` to `EarthVehicles`. Then `EarthTrains` makes up and runs trains on it.

Track in a tunnel, and in the trough down to its portal, runs on the floor of the bore the
terrain draws (see [Tunnels](surface-rendering.md#tunnels)). `EarthTrains` hands the network
`rail.bores((x, z) => sampleTerrainTunnelFloor(vehicles.root, x, z))` unless the host already
gave it one, and calls `rail.admitBored()` twice a second. A tunnel line joins the network only
once a bore is found along most of it, and its rail heads stand the rail height over the bore's
floor (`rail.network.elevation`). Where the terrain draws no bore (a tile too coarse for bores, a
tunnel it could not follow to its portals), a train stops at the portal as at the end of the line
rather than run over the hill above.

```js
const rail = new EarthRailNetwork();
const vehicles = new EarthVehicles({ ...options, track: rail.network });
const trains = new EarthTrains({ vehicles, rail, types });
const train = trains.spawn('freight', x, z, { yaw }); // 'freight' | 'passenger' | 'light-rail'
trains.board(train, 'driver'); // or 'passenger': an engineer drives
// every frame, before vehicles.update(dt, input):
trains.update(dt);
```

`spawn` finds the nearest suitable track within 2.5 km, preferring running lines over yards.
Light-rail trains keep to tram and light-rail lines, and heavy trains keep off them. `EarthTrains.makeUp`
builds a consist from the entity library. A freight train is two road locomotives and a mixed
manifest in blocks of alike cars. A commuter train is a locomotive and bilevel coaches. A light-rail
train is two cars. You can also pass your own `cars`. Riding as a passenger, an engineer drives for
you. It keeps to line speed and slows for curves, stops with the middle of the train at each station
or platform, and waits and runs back the other way at the end of the line. Walking up to a stopped
train and pressing **R** takes the cab's driver's seat, or a free passenger seat in a coach;
`EarthVehicles.freeSeat` picks it. `trains.status()` describes the train the viewer is aboard for a
HUD: speed, mass, line name, route at the next switch and next stop.

A train you drive couples to, pushes or derails what it runs into, as described in
[Coupling, collisions and derailments](#coupling-collisions-and-derailments). That includes the cars
standing in the shown yards (`EarthVehicles.parkedRailCars()`, see
[rolling stock in yards](surface-rendering.md#railways)) and
[ambient trains](ambient-life.md): one that your train closes on becomes a real train, with an
engineer, shortly before they meet. Trains that engineers drive stop short of whatever is ahead, and
hold a curve's speed until their last car is through it.

Your train also derails in curves and at the end of the track. `status().hazard` warns of the next
one it is too fast for, in time to brake: its `kind` (`curve` or `end`), the `distance` to it and
the `speed` to be under there. `EarthRailNetwork` answers `endsAt` from the map, so a train runs off
the end of a siding or a spur. It stops at the edge of the streamed tiles, at a tunnel with no bore
yet and at a gap in the mapping. Monorails cannot leave their beam.

`trains.uncouple()` lets go of the cars ahead of the locomotives, the way the viewer's cab faces, or
when there are none the cars behind them. With only locomotives left it parts them behind the
viewer's. It returns false, with `trains.message`, when nothing is coupled there.
`vehicles.recover()` puts derailed cars within 500 m back on the track once they lie still. In
`trains.list()`, `loose` marks a train that nobody spawned, such as cars that were let go. Loose
trains are removed 1.5 km from the viewer, and yard cars then stand in their yard again.
`status().event` holds what just happened to the viewer's train for a few seconds (`coupled`,
`uncoupled`, `bumped` or `derailed`), and `status().derailed` says that the viewer's car is off the
rails.

`trains.yard(observer, { max, radius })`, called every frame, keeps up to `max` switchers (default
2) working yard and siding tracks within `radius` meters (default 1400). Each is a yard locomotive
with three to eight cars on a stretch clear of standing cars. Its own engineer runs it back and forth
at about 15 km/h in moves of 70 to 300 m, waiting between them, and never takes it onto the main
line. Switchers left far behind go. You can ride one: walk up and take the conductor's seat.

### Monorails

`EarthGuideways` draws mapped monorail lines as concrete straddle beams (0.9 m wide, 1.5 m deep) on
columns. It draws them on bridges, at grade and through the buildings they pass. Observe the
human-features tiles with it as with `EarthRailNetwork`. Set `monorails: 'host'` on the surface
details and on the road grading, so neither paints, grades nor banks up those lines (see
[surface rendering](surface-rendering.md)). Then `rail.carry(guideways)` runs monorail trains on
the beams' tops. A station placement pins its beams with `guideways` (see
[structure placements](../schemas/structure-placements.md)): inside its outline they run level at
its authored height, so its platforms meet the trains. Between two stations the line is graded
straight. Elsewhere a beam rides 6.5 m over the smoothed ground. Columns stand on a world grid
along the beams, one with a cross head under twin beams, and none inside a station. A buffer
block caps each line end.

```js
const guideways = new EarthGuideways({
  stations: (x, z, radius) => earthGuidewayStations(structures.query(bounds), metersPerUnit),
});
const rail = new EarthRailNetwork();
rail.carry(guideways);
// observeSemanticTiles(observeSemanticTiles(renderer, rail), guideways)
const train = trains.spawn('monorail', x, z); // a cab, two cars and a turned cab
```

A `monorail` train is the `alweg_monorail_cab` and `alweg_monorail_car` rail types, red or blue.
Its engineer runs from terminus to terminus at up to 18 m/s and stands 3 m short of a beam's end
inside a station. It waits there, then runs back. An end outside any station is track still
streaming in, so it waits there for the beam ahead. Light-rail trains, ambient trams and heavy
trains keep off monorail beams.

### World Explorer

In World Explorer, **Drive freight**, **Drive commuter** and **Ride commuter** put you on a train
on the nearest railway, and `?train=freight|commuter|ride|light-rail` does the same at startup.
Driving, **C** uncouples: the cars ahead of the locomotives, or else those behind them. Touch cars
slowly to couple to them again, and press **Backspace** to put derailed cars back on the track. The
status line warns of a curve or an end of track you are coming to too fast.
**Ride monorail** (`?train=monorail`) seats you on a monorail. Walking up to a monorail station is
enough, though. A train waits along the platform of the beam nearest you, and **R** by its door
boards it. It leaves a few seconds later, runs to the other station and waits there, and **R**
steps you out onto the platform. Seattle's two stations, Seattle Center and Westlake Center, have
an elevator (**R** at its door) and stairs between the street and the platform.
Yards fill with standing cuts wherever parked cars are drawn, and with ambient life on,
switchers work near the camera.
`?yard=0` leaves the switchers out, and `?railCars=0.5` (an occupancy) thins the standing cars.
**Bendy Light Rail** runs on a real light-rail line when one is within 3 km. The `molen.entities`
pack carries the rolling stock: road and yard diesels, a commuter locomotive, bilevel coaches and
a cab car, and seven kinds of freight car. See [Reusable entities](entities.md).

## Riding cycles

The entities pack includes eleven rideable types under `molen.entities.cycle.`: the
`standard_motorcycle`, `cruiser_motorcycle` and `motor_scooter`; the `city_bicycle`, `road_bicycle`
and `cargo_bicycle`; an `underbone_moped` (the step-through commuter of South and Southeast Asia)
and an `electric_moped`; a shared electric `kick_scooter`; and a push `skateboard` and an
`electric_skateboard`. Mount, drive and exit them with the same APIs as cars. In the Earth view
example, select one beside **Drive**, then press **Drive**. **W** supplies motor or pedal power (on
the skateboard, the rider pushes off), **S** and **Space** brake, **A/D** steer (**Q/E** lean the
rider, which on a ridden machine is the same request), **V** changes view,
and **R** steps off once stopped. None has powered reverse. Two more ride on runners over lying
snow, `skis` and a `snowboard`, beside the `molen.entities.vehicle.snowmobile`: gravity moves
them down a slope, and [Snow cover](snow.md#the-three-rides) describes them. On those two **C**
digs in to speed up, **Q/E** swing round a planted pole for a harder turn than **A/D**, and **Z**
throws them across the way to slow down. The Earth view API accepts the full type ID:

```js
view.setMode('drive', { vehicle: 'molen.entities.cycle.city_bicycle', force: true });
```

`vehicle.spec.cycle` opts into two centreline tire contacts and a rider. The steering input
asks for a lean, not a wheel angle: full input is the lean that uses about two thirds of what
the tires can hold on the road they are on, or `maxLean` if that is less. Above a jogging pace
the rider gets it the way riders do, by steering: the handlebar turns out of the turn first,
which tips the machine in (watch `vehicleState.steer` change sign), then into it to hold the
lean, and the lean is the balance between gravity and the turn (`bodyRoll`, about 0.7 s to
arrive on a motorcycle). The rider slows the lean as it arrives so that the grip left over can
stop it, works the bar until the machine is actually turning as hard as the lean needs, rolls
the throttle on and squeezes the brakes only as far as the lean leaves grip for, and stands
the machine up if the tail steps out. Nobody falls off: where the tires cannot deliver what
balance needs, the rider is taken to save it. Below a jogging pace the feet are down and the
bar simply points the wheel.

A leaned tire pushes sideways before it slips at all (`cycle.camber`, camber thrust per radian
of lean and unit of load, default 0.9), which is what carries a two-wheeler round a corner with
hardly any slip angle; the rear tire is the stiffer of the two, which keeps the tail behind
the front at speed. Reducing `maxLean` increases the minimum turning radius. Braking, tire
grip, weather, terrain gaps, collision hooks and safe exits use the same solver as cars. The
motorcycles, scooter and mopeds have a `powertrain` (gears and engine speed; a variator on the
scooter, one ratio on the electric moped); bicycles and boards keep a constant push up to their
speed limit and have lighter mass and lower limits.

Runners with a `sidecut` (the skis and the snowboard) carve: the rider sets the edge by moving
over it, and on edge the runner follows an arc of the sidecut's radius times the cosine of the
lean, so more edge is a tighter turn, down to what the snow will hold at that speed. Flat, it
runs straight. `cycle.pedals.ratio` specifies wheel revolutions
per crank revolution; snapshot-safe `vehicleState.pedalAngle` advances under forward power and
holds while coasting or braking. Wheel spin continues while coasting.

A cycle has no reverse gear: reverse (negative throttle) is its back-pedal brake. With
`cycle.paddle`, the rider can also walk it backward on their feet, as a rider backs a bicycle,
scooter or motorcycle out of a space. Reverse brakes until the cycle has stopped; held on, the
brake lets go, the feet come off the pedals or footrests to the ground beside it and push it
backward at up to `paddle.speed` m/s (about 1 for a bicycle, 0.6 for a heavy cruiser), with
`paddle.force` newtons (default 300, so a heavier machine takes longer to get going). An engine
idles in first meanwhile. Let go, the planted feet stop it. `vehicleState.paddle` eases from 0
(feet up) to 1 (feet down) and `vehicleState.paddleAngle` is the phase of the walk; brake lamps
go out while the feet push. The rider pose walks a seated rider's two feet half a step apart
beside the machine, coming down off a tall saddle as far as the legs need (`riding.afoot`), and a
standing or sideways rider's rear foot, the front one keeping the deck; a skier keeps both boots
in the bindings and pushes off the poles. The stock bicycles, mopeds, scooters, motorcycles, skis
and snowboard have it; the two skateboards do not.

The driver seat is a pelvis anchor. `cycle.riderLean`, `handlebarPivot`, `grips`, `footrests` and
optional `pedals` describe metric contact points in model space. The figures capability and
Earth avatar renderer share the same pose evaluator: hands follow the turning handlebars and
feet follow the pedals or footrests. At low-speed steering lock the rider counterweights at the
saddle and turns the shoulders to keep both grips within reach. The stock dimensions fit an adult human; unusually small
or large figures may not reach every contact point of a seated cycle. The cockpit uses `spec.driverEye` separately
from the saddle. `vehicle.visual.animation` binds the moving parts in Earth; `model.signals`
provides the same steering, wheel and pedal animation in ordinary Molen scenes.

### Standing and sideways riders

`cycle.stance` says how the rider stands: on a saddle (`seated`, the default), upright on a deck
facing the bars (`standing`, the kick scooter), or across a board with the left foot forward
(`sideways`, the skateboards). A standing or sideways rider's driver seat is where an adult's hips
go; the pose stands on the idle pose rather than the seated one and raises or lowers the hips to
each body's own legs, so shorter and taller riders keep their feet on the deck and their hands on
the grips. A sideways rider turns across the board, looks down it and leans with it; their
`grips` are free hand positions held out beside the hips, which do not turn with the steering.

`cycle.kick` makes a cycle push-powered. Under power a sideways rider turns forward and pushes off
the ground with the rear foot, one push per `kick.stride` meters (never slower than a push from
rest), then rides sideways again. `vehicleState.pedalAngle` is the phase of the current push and
`vehicleState.kick` eases from 0 (sideways) to 1 (turned to push); a push under way when the power
stops finishes before the rider settles.

A board steers through its trucks rather than a turned wheel: its `visual.frontWheelNodes` is
empty and `visual.animation` turns `truck-front` and `truck-rear` against each other, each by half
the steering angle, which matches the turning circle of the solver's single steered axle.

### Handlebar three-wheelers

`spec.handlebar` gives a vehicle that does not lean (the `molen.entities.vehicle.auto_rickshaw`)
the same rider contacts as a cycle: `riderLean`, `handlebarPivot`, `grips` and `footrests`, with
the driver seat as the pelvis anchor. It drives on the car solver with three wheel nodes, one
steered at the front. Its passengers sit as they do in a car. The auto-rickshaw also has
`headlights` and `wipers` actuators, so **L** and **K** work in it as in a car; its one beam
comes from the nose lamp named in `spec.headlamps` (see [Night lighting](night-lighting.md)).

Cycles use the existing `molenVehicle(types, id)` helper and are enumerated separately by
`MOLEN_CYCLE_ENTITY_IDS`; `MOLEN_VEHICLE_ENTITY_IDS` continues to enumerate cars, trucks and the
auto-rickshaw. Motor two-wheelers (the motorcycle, scooter and both mopeds) and the auto-rickshaw
carry an `ambientRole` of weight 0: they never appear in default traffic or parking, only in
regions whose fleet profile weights them (see [Regional vehicle fleets](regional-fleets.md)). In
traffic their riders are drawn on the saddle and two-wheelers lean into turns; parked, two-wheelers
stand two or three to a bay. Bicycles, kick scooters and skateboards never park or join traffic.
Balance is assisted; this is grounded riding, without falls, wheelies, jumps, gears or stunt
simulation.

For a repeatable mounted-rider review in the engine repository:

```sh
molen validate content/entities/scenes/cycles.scene.json
molen sim run content/entities/scenes/cycles.scene.json --setup content/entities/scenes/cycles.setup.mjs --ticks 120 --hash
molen shot content/entities/scenes/cycles.scene.json --setup content/entities/scenes/cycles.setup.mjs --ticks 60 --out content/entities/shots/cycles.png
```

## Engine sound

Every car and truck with a combustion engine carries an `audioSource`: petrol engines run
`vehicle.engine.car`, diesels `vehicle.engine.diesel`, pitched by engine size (a V8 lower than
a four). The engine plays only while someone drives (`self.occupied`), rises in pitch with
`vehicleState.rpm`, so it climbs through each gear and drops at every change, and grows louder
with `vehicleState.engineLoad`. Electric cars are silent; a hybrid's engine is quiet until it is
worked. Any host that plays audio from
the entity world, such as `mountEarthView` or a page with `createAudioLayer(...).attachWorld(world)`,
hears it with no extra code. Override the component on a type or entity to change the sound; see
[Sound and music](audio.md).

## Reusable views and parking data

`@bendyline/molen-client/vehicles` exports `createVehicleVisual`, `createParkedVehicleBatch`,
and `vehicleCameraPose`. `createVehicleVisual(loadedGlb, vehicleData)` binds wheel, steering, and
paint nodes named by `vehicle.visual`; dynamic visuals expose `update(steer, wheelAngle, signals)`
and `dispose()`. `signals` feeds the interior and `vehicle.visual.animation` bindings (see
[exterior animation](vehicle-interiors.md#exterior-animation)); `bodyRoll` and `bodyPitch` among
them keep the wheels planted. The camera helper accepts a transform, `vehicle.spec`, view, look offsets, and an
optional obstruction-distance callback. Its chase view stands the vehicle's length and three
meters back. Behind anything shorter than a compact car (a cycle, skis) it aims a few meters ahead,
so it looks down at a car's 14° and shows what the rider is heading for.

Behind a car the chase view answers the driving when given two more options. `road`, the rotation of
the road under the car, stands the camera on the road, so the nose is seen to dive and the body to
lean; without it the camera tips with the body and hides both. `chase` is the pose of a
`ChaseMotion`, stepped with `update(vehicleState, dt)`: it swings part of the way toward where a
sliding car is going, so the car shows its side, and falls back as the car pulls away and closes up
as it brakes. Driving steadily, neither moves the camera. `EarthVehicles` does both.

The driven vehicle casts its sun shadow from a map of its own, which travels with it: hosts pass
`EarthVehicles.shadowSubject` (the mounted vehicle's model and its measured sphere, `undefined`
on foot) to `renderer.setShadowSubject` each frame. The sun's main map is fixed to the ground, and
a car at speed lands on different texels of it every frame, so its shadow on the road changed
shape as it drove; from its own map the shadow holds still, in the chase view and in the cabin.
`EarthVehicles.subjectOf(id, riders)` is any vehicle's subject with bodies drawn elsewhere that
sit on it (a cycle's rider), cast into its map too. See [the sky guide](sky.md) for the map
itself. WebGL only: `setShadowSubject` returns false on WebGPU, and the rule below applies there
instead.

Without that map, while the view is from a vehicle's own seat (the cockpit view), hosts pass
`renderer.shadowTexelSize` to that vehicle's `visual.updateShadows(texel)` each frame, and
`undefined` for every other vehicle and view. From the seat the dashboard is under a meter away,
and the vehicle's roof, pillars and doors shaded it in blocks that jumped as it drove across the
sun shadow map's texel grid (a driving view's map spans hundreds of meters, 0.14 m texels on
High). Coarser than 0.027 m, the vehicle casts no sun shadow; at 0.025 m or finer it casts
again. It still receives shadows from terrain, buildings, trees, other vehicles and clouds.
`EarthVehicles` does this for the mounted vehicle from its `shadowTexel` field, which the Earth
view and the world explorer set each frame (to `undefined` while the vehicle has its own map).

### Screens and a moving map

A road dashboard's centre screen is a box of `display-glass` with a still map printed on it.
`findVehicleCenterDisplay(model, { eye: spec.driverEye })` finds its face in a loaded model: the
largest display face square to the vehicle's long axis, on its centre line, on the seats' side and
at least 15 by 8 cm, so a car with only a radio or only a driver's cluster has none.
`findCockpitMapDisplay(model, { eye: spec.pilotEye, bindings: spec.visual.interior?.bindings })`
finds an aircraft's map display: a glass NAV page's own map area (`avionics-terrain`) where it has
one, otherwise the largest screen within the pilot's reach that the cockpit's live parts leave
clear. A part a binding moves in front of a screen (a horizon card, a tape, an engine needle) is
cut out of it, and at least half the screen must be left (a quarter of a panoramic display, which
is used in portals), so a primary flight display is never covered and a G1000 MFD keeps its map
pane beside its live engine strip. Parts that only follow heading, or are shown only while their
system is available (a binding on a source ending `.available`), do not count. A black sheet counts as a screen only in a glass cockpit (one with a node named for a
display, such as `PFD` or `DDI`, or an airframe's own display material), so a cockpit of round
gauges has none. The F-15C shares its black panel backing with both left instrument faces.
The moving map leaves all three clear.

`findHelmChartDisplay(model, { eye: boatSpec.driverEye })` finds a boat's chart
plotter: the helm's screens facing its eye within 1.4 m, at least 15 by 8 cm (a sailboat's engine
heads and a VHF strip are smaller). They may lie off the centre line and in a sloped desk. Where
a ship's console stands several of one size (radar, chart and engine pages), the one whose
printed picture spans most of it is the chart.

All three return the face's middle, normal, up direction and size in the model's frame, the node its
mesh hangs from, and how far the printed symbology stands in front of the glass (`relief`).
`createVehicleScreen(model, display)` lays a slab that deep on the face, beside the screen's own
mesh so it moves and hides with the cabin: paint its `context` (a canvas of the face's aspect, 512
pixels on its long side) and call `refresh()`; `dispose()` takes it off again. It is unlit, casts
no shadow and is no obstacle to walkers.

`EarthMovingMap` (in `@bendyline/molen-earth/client`) paints a moving map there: observe the
human-features layer with `map.observer` and pass the map to `new EarthVehicles({ map, ... })` and
`new EarthAircraft({ map, ... })`. While a road vehicle is boarded, its screen shows the streamed
roads and water around it, turned so the way it is going is up, the street it is on along the
bottom and north in a corner, zooming out with speed (about 260 m across standing, up to 1.1 km).
A flown aircraft's display shows the same without the street, at 800 m across on the ground and
half a minute of flight across at speed, up to 25 km; side streets drop out past 4.5 km across.
A boarded boat's plotter is drawn as a chart (buff land, blue water, the boat with its course over
the ground drawn ahead), 700 m across lying still and wider under way, up to 6 km. A column on its
right reads the boat's speed over the ground on a dial in knots, numbered as the console's
speedometer is for that boat, with the speed in digits and the course over the ground (COG) in
degrees under it. They paint from the seat (the cockpit or helm view) only, at most 30 times a
second. `EarthMapScreen` keeps one map on whichever model a host of its own is in; its `update`
takes the view options for each model it fits (`{ zoom: 'sea', street: false, chart: { maxSpeed } }`
for a boat). `mountEarthView` does all this unless
`movingMap: false`; World Explorer takes `?gps=0`.

A map made with `new EarthMovingMap({ destination, frame })` draws the way to a place on every
screen: `destination()` is asked at each painting (a `{ latitude, longitude, label? }`, or undefined
for none), and `frame` places it in the view's metric frame (`toWorld`, and `toGeo` for its
great-circle distance). The screens draw a magenta line from the vehicle straight to it, a
waypoint where it lies on the map, else an arrowhead at the map's edge, and in the top left its
label, distance and, at the `'air'` and `'sea'` zooms, bearing. The view option `distanceUnit`
(`'km'`, `'mi'`, `'nm'`) sets the units: nautical miles at the air and sea zooms by default,
kilometres on the road. `mountEarthView` wires this to `view.setMapDestination`.

### The instrument cluster

A dashboard's dials have tick bars but no numerals. One of them, the speedometer, has a live
`speed-needle` that the interior's `speed` binding turns; the dial beside it (a tachometer on
most cars) never moves. `findVehicleCluster(model, { eye: spec.driverEye })` finds a car's
cluster from its loaded model:

- **Round dials** are found as discs about the needle. In a row of dials of one size, the
  speedometer goes to the leftmost and the tachometer to the rightmost. Beside a larger
  speedometer (a CTS, an Element, a BRZ), the largest smaller dial, at least 0.6 of its size,
  becomes the tachometer. A dial on its own is a speedometer only.
- **A digital cluster** is the display its needle sweeps or, with no needle, the largest
  display straight ahead of the driver. It gets the two dials side by side.

A car with only a centre screen (a Model 3) has no cluster.

`createVehicleClusterGauges(model, cluster, { maxSpeed, unit, powertrain })` lays the gauges on
and hides the model's own needle. Each dial gets a slab as deep as the printed marks stand, so
it covers them. Its painted face has numerals, minor ticks, the units and a red zone, with a
needle and a readout window in front. A digital display is painted at most 30 times a second.
`update({ speed, rpm, gear, load }, paint)` turns the needles: the speedometer's window shows the
speed in digits and the tachometer's the gear (R, N, a number, or D for a single or continuous
ratio). `dispose()` takes the gauges off and shows the needle again.

The speedometer is numbered as the console kit's is (`speedometerDial`, after
`speedometerScale`). The tachometer counts thousands of rev/min to a thousand past the redline,
red from the redline on (`tachometerDial`). An electric car gets a power meter in kW instead. A
car without a powertrain shows the speedometer only. `paintDialFace`, `paintDialNeedle` and
`paintDialReadout` draw these dials on any 2D canvas. In the engine's fleet, 59 cars have round
dials (53 of them with a tachometer) and 61 have digital clusters. `EarthVehicles` fits the
gauges to the car it drives, reading speed in its `speedUnit` option (`'km/h'` by default), which
`mountEarthView` passes from its own.

Surface objects expose `userData.vehicles: VehiclePlacement[]`; each record has an `id`, external
type `kind`, `color`, resolved `spec`, absolute metric `position`, and `yaw`, with optional
terrain-alignment `pitch` and `roll`. IDs derive from world-space bay positions rather
than tile IDs. Instance meshes retain `userData.vehicleIds` for promotion and duplicate suppression.
The worker transports the same placement records as synchronous generation. Surface objects with
parked cars are tagged `'parked-vehicles'` and water surfaces `'water'` (`tagTerrainObject`), and
Earth view's vehicles visit `taggedTerrainObjects(tag)` shown under their root instead of walking
the whole scene five times a second; a host building its own such objects tags them the same way,
and calls `retireTerrainObjects(root)` when it disposes them outside a terrain stream's tiles, so
that they leave the tag at once: a tag visited every frame otherwise keeps the browser from ever
collecting what is under it (see [graphics performance](graphics-performance.md)).

For repeatable visual review open
[World Explorer with `?synthetic=1&parking=1`](https://molen.dev/play/world-explorer/?synthetic=1&parking=1).
In the engine repository, the browser scenario
[`vehicles.play.json`](https://github.com/bendyline/molen/blob/main/examples/world-explorer/test/visual/vehicles.play.json)
visits a car, enters the cockpit, drives, turns in chase view, brakes, and exits; it is also a
working reference for scripting [`molen play`](experience-playback.md) against your own build:

```sh
# in the engine repository, from examples/world-explorer/
pnpm build
npx molen play dist --scenario test/visual/vehicles.play.json --out-dir .artifacts/vehicles
```

## Boats

[Boats and water](boats.md) use the same mounting, passenger seats and camera controls with a
separate hull solver. `mountable.entries` optionally locates a gangway away from the seat;
boat exits are checked against their local deck height. Earth view and World Explorer share
boat launching, driving and dry dockside exits through `EarthVehicles`.
