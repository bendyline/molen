# Camera navigation

`@bendyline/molen-client/navigation` moves a camera through a world you render yourself with
`createViewer`: an orbit camera for map-style views, free flight, first-person walking with
collision against whatever geometry you stream, and a chase camera for vehicles or avatars. Input
comes from one model that spans keyboard, gamepad, mouse and touch gestures, and an on-screen
stick. Nothing here attaches to `window`; every listener goes on the element you pass, so the
controls embed cleanly in a larger page.

Controllers are plain objects. Each frame you read an input, call `update(dt, input, environment)`
and render the returned pose:

```ts
import { createViewer } from '@bendyline/molen-client';
import { NavigationInputSource, OrbitController } from '@bendyline/molen-client/navigation';

canvas.tabIndex = 0; // key events arrive once the canvas has focus; presses focus it
const viewer = await createViewer({ canvas, cameraFar: 500_000 });
const input = new NavigationInputSource({ element: canvas, profile: 'orbit' });
const orbit = new OrbitController({ target: [0, 0, 0], range: 3000, heading: 0, pitch: 0.6 });
const environment = { groundHeight: (x: number, z: number) => stream.sampleHeight(x, z) };

let last = performance.now();
function frame(now: number) {
  const dt = (now - last) / 1000;
  last = now;
  const pose = orbit.update(dt, input.read(dt), environment);
  stream.update({ position: pose.position, direction: pose.direction, verticalFov, viewportHeight });
  viewer.setCamera({ position: pose.position, lookAt: pose.lookAt });
  viewer.renderFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

`environment.groundHeight(x, z)` returns the ground height at a world position, or `undefined`
while that terrain has not streamed in. Terrain streams provide it as `sampleHeight`. Controllers
use it to settle onto ground as it loads and to keep the camera above it.

## Orbit

`OrbitController` frames a ground `target` from `range` meters away, looking along a compass
`heading` (0 north, `PI/2` east) and tilted `pitch` radians below the horizon. Drag to rotate and
tilt (the scene follows the pointer), use the wheel or a pinch to zoom, twist two fingers to
rotate, and pan with the secondary mouse button, shift-drag, two fingers, or WASD/arrow keys (Q/E
zoom). Motion eases toward a goal, so every change feels smooth.

Z/C (or a gamepad's triggers, `NavigationInput.ascend`) sink and rise straight down and up: the
camera keeps its place over the ground, its heading and its tilt, and the target slides along the
ground toward it or away. Height changes in proportion to itself, three times as high for each
second held (nine with Shift). Where a range limit would stop the move at this tilt, the tilt gives
instead: rising at `maxRange` tips the view down until it looks straight down, and sinking at
`minRange` flattens it to `minPitch`.

`flyTo({ target, range, heading, pitch }, { durationMs })` animates to a framing. It rises
mid-flight on long hops so the camera clears the scenery, and any direct input cancels it.
`set(state)` jumps immediately, and `state` reads the current framing. The target settles onto the
ground as finer terrain arrives, and the camera never dips below `minClearance`. `minRange` and
`maxRange` (default 20 m and 400 km) bound the distance; `setRangeLimits({ minRange, maxRange })`
changes them later, for example when the distance a scene draws changes, and a camera outside the
new limits eases back inside them. `rangeLimits` reads them.

## Fly

`FlyController` moves along the view with WASD or the left stick, changes altitude with Q/E or
Z/C, and looks by dragging or with the right stick. Its speed scales with height above ground, from
`minSpeed` near the surface to continental speeds high up, so one control scheme works at every
scale. Shift sprints.

## Walk

`WalkController` is a 1.8 m capsule with gravity, jumping, wall sliding and a 50° walkable-slope
limit, and steps up onto anything no more than `WALK_STEP_RISE` (35 cm) above its feet, a curb or a
doorstep, without a jump. It integrates at a fixed 120 Hz, so the same input produces the same path at any frame rate.
Its world position is `feet`; render the camera `WALK_EYE_HEIGHT` above it. Collision comes from
`WalkCollision`, which builds a small bounding-volume tree from the **visible** meshes under a root
(usually your terrain stream's object) within a neighborhood of the walker: 24 m by default,
rebuilt once the walker has moved 6 m from its center or the geometry inside it changed. It stays
correct across floating-origin rebasing.

```ts
const walker = new WalkController();
// Each scan visits every visible mesh under the root; 5 Hz still catches streamed changes.
const collision = new WalkCollision({ rescanIntervalMs: 200 });
walker.reset(x, z);
// each frame:
if (!walker.ready) collision.invalidate(); // placement must see geometry published this frame
collision.update(stream.object, walker.feet.x, walker.feet.z);
if (!walker.ready) walker.place(collision, sampleHeight); // finds open ground, not a roof
walker.update(dt, { forward, right, yaw, sprint, jump }, collision, sampleHeight);
```

`update` scans the scene when the subject leaves the neighborhood, when `rescanIntervalMs` has
passed (default 0: every call), or after `invalidate()`, and rebuilds the tree only when the nearby
meshes changed. Terrain tiles and building cells are walked through a per-geometry spatial index,
so a rebuild costs the triangles near the subject, not the whole tile. Faster subjects widen the
neighborhood and bound it vertically: `new WalkCollision({ radius: 48, rebuildDistance: 24,
verticalRadius: 40 })` with `update(root, x, z, y)` keeps ground far below an aircraft out of the
tree entirely. Queries reach at most `radius - rebuildDistance` from the subject. Leave
`verticalRadius` unset for a walker, whose placement ray scans the whole column.

Meshes opt out with `userData.walkIgnore = true`; world-generation ground cover does, so walkers
pass through ferns and moss. Meshes with all render layers disabled are skipped unless marked
`userData.walkCollisionOnly = true`, as with the smooth ramps beneath visible stair steps.
Water materials are never solid. Visible landcover provides walking support, including when it
replaces the bare terrain.

Soft meshes, marked `userData.walkSoft = true`, are solid for walkers but left out of a
neighborhood built with `ignoreSoft: true`. World generation marks the batches of soft plants
(`isSoftPlant` from `@bendyline/molen-worldgen/kernel`: shrubs, hedges, ground plants, crops and
sapling-thin broadleaves and conifers), and Earth view's cars, rides and aircraft pass
`ignoreSoft`, so a walker stops at a garden hedge while a car drives through it. Trees, palms,
bamboo, cacti, logs and rocks stay solid for everyone.

`WalkController.place` looks for the ground from above and takes anything more than three meters
over the terrain for a roof, landing the body in the open beside it. Mark an open roof over a
platform or a bus stop `userData.walkShelter = true` and build the `groundCollision` you hand
`place` with `ignoreShelters: true`, and the body stands under it, clear of its posts. Earth view
does so, and marks its [cableway](cableways.md) stations.

Set `walker.sampleWaterHeight = (x, z) => ...` to enable automatic surface swimming. Return the
water height in world meters, `null` on dry land, or `undefined` while water coverage is loading.
The walker wades on shallow ground, floats with its feet `walker.swimDepth` (default
`SWIM_DEPTH`, 1.25 m: the eyes 45 cm above the water) under deep water, and resumes walking when
it finds its feet again. `walker.water` reports `'dry'`, `'wading'` or `'swimming'`,
`walker.immersion` how deep the feet are under the surface, `walker.waterSurface` the surface
itself, and `walker.swimming` is true afloat (not wading). The walk input profile stays active,
with Shift swimming faster and jumping available again on land. A wader slows as the water
deepens, to a little over half walking speed at chest depth, and running fades to walking between
knee and thigh depth. In the water, speed glides toward the stick's over a quarter second instead
of starting and stopping dead.

Water whose bed is not geometry (map water, whose ground is cut away) also needs
`walker.sampleWaterDepth = (x, z) => ...`: the depth of the bed under the surface at that point,
`undefined` where the bed is real geometry, `Infinity` in open water. The walker stands on that
bed where it is shallower than `swimDepth` and swims where it is deeper, with 8 cm of hysteresis
(`WALK_WATER_HYSTERESIS`) either way, so walking out from a beach wades in and then swims, and
coming back stands up again, its height continuous throughout. `walker.float(x, z, surface, depth)`
puts the body in water a host knows is there (over a boat's side): afloat, or standing on the bed
where `depth` is shallow.

Solid walls and bridges still collide normally. In the water, pushing into a bank or a jump press
facing one climbs out onto the walkable surface ahead: the ground (a surface at the `sampleHeight`
the walker is given) however high the bank, from a ledge a hand's height above the feet, or, from
waist-deep water or afloat, anything else, such as a jetty, deck or boat, up to `CLIMB_OUT_RISE`
(3 m) above the surface. Shin deep in a creek, a jump press beside a wall or a parked car is a
jump. It takes the lowest upward-facing surface there with room for the body (the ground under a
crown overhanging the bank, never the crown's inside), and nothing overhead may be in the way: a
jetty is climbed from its edge, never up through its deck. A swimmer is held by the water, and a
wader by its made-up bed, so the recovery that lifts a walker onto finer ground streamed in above
them leaves them alone. Water also supports initial placement without a rendered lake bed, and
`place` keeps a walker asked onto dry ground out of the water nearby unless no dry spot fits.
Earth view and world explorer supply both callbacks automatically, from the terrain's water (its
made-up bed included) and the streams drawn as ribbons, excluding tunnels beneath water.

An aircraft can pass `instanceBounds: true`, which collides with each instance of an instanced mesh
as its bounding box rather than its triangles. A missing terrain tile pauses movement until it
arrives, rather than dropping the walker.

A host that stands its subject on the terrain's heights rather than on what is drawn there passes
`drapes`, a test for ground drawn over that ground (`isTerrainGroundDrape` from
`@bendyline/molen-terrain/client`: land cover 0.18 m above the terrain, paving, painted bands).
Those triangles stay in the tree, so a camera ray still stops at the drawn ground, and
`collision.isDrape(triangle)` tells them apart. Earth view's aircraft stand on the terrain and their
airport pavement, and hand `isDrape` to `aircraftObstacleContacts` as `passThrough`: a propeller
passes over the drawn grass its wheels roll beneath, and still strikes a post standing on it.

For tunnels, the `sampleHeight` callback passed to `walker.update` must return the bore floor
when the walker's feet are inside it, and the terrain height otherwise. Earth view does this
automatically. Returning the hill above a tunnel triggers streamed-ground recovery and lifts
the walker out of the bore. Initial placement still uses the surface height to land above ground.

## Follow

`FollowController` trails a subject, given its position and compass heading, at a set distance
and height. It eases after turns and bumps instead of welding to them. Look input swings the camera
around the subject, and it drifts back behind the subject after the input stops. Call `reset()`
after a teleport. It keeps `minClearance` above the ground and, where the environment's optional
`waterHeight(x, z)` knows of water, `waterClearance` (default 0.35 m) above its surface, so a
swimmer's camera tilted down stays out of the water. For the cockpit and chase views of a mounted vehicle, see
[vehicles](vehicles.md) (`vehicleCameraPose`).

## Flyby

`FlybyCamera` stands a camera beside the path ahead of an aircraft, a vehicle or a walker and
turns it to follow the subject as it approaches and goes by; once the subject is farther than when
the camera was placed (it has passed, or turned off), the camera moves ahead again to the other side
of the path. `pose(transform, velocity, size, groundHeight, sight?)` returns an absolute pose each
frame from the subject's base pose, velocity and `{ length, span, height }`. `AIRCRAFT_FLYBY`,
`VEHICLE_FLYBY` and `WALKER_FLYBY` tune where it waits. A `FlybySight` keeps a ground subject's
camera in front of walls and facades: `collisionObstruction(walkCollision)` is its ray against a
`WalkCollision` that `prepare` builds round the way ahead. Call `reset()` when the view is left
or its subject changes. The [Earth view](earth-view.md)'s V cycle uses it.

## View zoom

`ViewZoom` keeps a lens zoom for each view from a vehicle or an aircraft: `cockpit`, `chase` and
`flyby`. The flyby starts at 2× (`VIEW_ZOOM_DEFAULTS`), the chase at 1×, the cockpit at 0.75× (about
75°, the panel and the sky over it), and each stays between
`VIEW_ZOOM_MIN` (0.5×) and `VIEW_ZOOM_MAX` (8×). Each frame, call
`update(subjectId, view, input.zoom)` and draw with `zoomedFov(60, zoom)`. A zoom narrows the field
of view rather than moving the camera, so at 2× everything looks twice as large. Pass no view (a
crash camera, a cutscene) to draw at 1× and keep the zooms set. Another subject, or none, starts
every view at its default again. Pass the zoom to `AircraftVisual.updateView(camera, zoom)` too, so
a cockpit seen through a long lens keeps its parts.

## Input

`NavigationInputSource` combines an `InputMap` (keyboard, gamepad, software controls) with
`NavigationPointer` gestures into one `NavigationInput` per frame: `move` (forward/right/up,
-1..1), `ascend` (straight up, -1..1, present while held), `look`, `pan`, `zoom` (the wheel, a pinch and the held zoom keys), `twist`, `sprint`, `jump`, edge-triggered `interact`/`view` press
counts, and element-relative `taps` for picking. You can also build a `NavigationInput` yourself,
which is useful in tests, replays and agent-driven cameras (`idleNavigationInput()` is the neutral
value).

Default profiles come from `navigationInputProfiles()`:

| Profile | Keys | Gamepad (standard mapping) |
|---|---|---|
| `orbit`, `fly` | WASD/arrows move, Q/E down/up (orbit: zoom), Z/C straight down/up, Shift sprint | left stick move, right stick look, bumpers up/down, triggers straight down/up |
| `walk`, `drive` | WASD/arrows move ([progressive](#progressive-keys)), Space jump/brake, R or F interact, V view, Shift sprint. On foot Q/E step sideways as A/D do and X toggles the [autopilot](autopilot.md); in a vehicle Q/E lean a cycle's rider, Backspace recovers, C uncouples a train's cars or [digs in on skis](snow.md#what-the-rider-does-on-them), Z skids them, G switches a car's [handling](vehicles.md#sport-handling) and −/= zoom the view out/in | left stick move, right stick look, A jump, X interact, Y view |
| `pilot` | W/S or ↑/↓ nose down/up, A/D or ←/→ bank, Q/E rudder (all [progressive](#progressive-keys)), Z/C (or numpad −/+, Page Down/Up) power, −/= zoom the view out/in, I engine, G gear, F flaps, X [autopilot](autopilot.md), Backspace recover, Space brake, V view, R exit | left stick pitch/bank, right stick look, triggers power, bumpers rudder, A brake, B engine, X exit, Y view |

The left-stick bindings (axes 0 and 1) apply to any controller, so a flight stick moves and flies
without setup. The right-stick look bindings (axes 2 and 3) carry `device: { mapping: 'standard' }`
and apply only to a pad the browser lays out as a standard gamepad. On other devices those axes are
often a twist grip or a throttle slider. A throttle resting at its stop would otherwise turn the
view as soon as the page loads. Map such axes on the **Controls** screen, where a recognized
flight controller maps its levers itself (see [Controllers](controllers.md)).

In the `pilot` profile each `NavigationInput` also carries `pilot`: the held `throttle` and `yaw`
axes (-1..1) and edge-triggered `engine`, `gear`, `flaps` and `recover` presses. Pitch is
`-move.forward` and bank is `move.right`, so the touch stick flies too; hold-to-throttle buttons
can drive `NAVIGATION_ACTIONS.throttleUp`/`throttleDown` with `input.map.setVirtual(...)`.
While mapped hardware is connected, `pilot` also carries absolute levers (`power`, `propeller`,
`mixture`, `flapLever`, `vectorLever`, per-engine `engines`, a trim wheel's `trim`) and the
positions switches commanded since the last frame (`gearCommand`, `engineCommand`,
`parkingBrakeCommand`, `flapSteps`); see [Levers and switches](controllers.md#levers-and-switches).

In the `drive` profile a held Q or E adds `lean` (-1..1, right positive), Backspace adds
`recover` presses, C adds `uncouple` presses, which only [trains](earth-view.md#trains) use, and G
adds `handling` presses, which only cars use (`EarthVehicles.switchHandling(presses)` acts on them,
and the Earth view does it for you). The lean is for ridden machines, where the steering asks for a lean:
`EarthVehicles.update(dt, input, lean)` adds it to the steering of a cycle or a board and ignores
it in a car, and the Earth view passes it through. On skis or a snowboard it is a hard turn round a
planted pole instead (`VehicleInputData.pivot`). A mapped brake pedal adds `brakePedal` (0..1).

Two more are for [skis and a snowboard](snow.md#what-the-rider-does-on-them): `dig` is true while C
is held, and `skid` (0..1) is present while Z is. Pass both on in the vehicle's input; other
vehicles ignore them. Neither has a default gamepad or touch binding. Their actions,
`NAVIGATION_ACTIONS.digIn` and `NAVIGATION_ACTIONS.skid`, can be mapped on the **Controls** screen
or driven with `input.map.setVirtual(...)`.

A key pressed with Ctrl held is never read as its action, so chords stay the browser's and the
host's: the World Explorer ejects from an aircraft on Ctrl+J, where J alone moves a powered-lift
aircraft's nozzles.

Call `input.setProfile(mode)` when navigation changes. The walk profile also turns on pointer lock
for mouse-look, with drag-look as the fallback when pointer lock is declined. Replace any profile
with `input.map.defineProfile(name, profile)`. The action names are exported as
`NAVIGATION_ACTIONS`.

### Progressive keys

Movement keys push their axis to the stop and let it spring back to centre on release. With Shift
held in an aircraft, they work their control the way a hand does instead. Such a held key moves
its axis gradually (`PROGRESSIVE_KEY_RATE`, 0.8 of full travel a second) and the axis stays where
the key lets go. Such a tap, a press shorter than `PROGRESSIVE_TAP_MS` (200 ms) on either key of
an axis, eases it back to centre (`PROGRESSIVE_RECENTER_RATE`, 1 a second).

Shift counts only where the profile binds it to nothing (`PROGRESSIVE_MODIFIER_KEYS`): in an
aircraft, not on foot, where it runs, or in a vehicle, where it is the handbrake. A host or player
that unbinds Shift in one of those gets progressive keys there too. Each press keeps its kind until it is let
go, so Shift and the key can come up in either order, and Shift pressed after the key changes
nothing until the next press. A plain press on an axis the keys have left off centre pushes it to
the stop and then lets it go back to centre, so a plain tap also centres it, after a brief push.

| Profile | Progressive axes (`PROGRESSIVE_KEY_AXES`) |
|---|---|
| `walk` | the walk stick: W/S forward and back, A/D and Q/E sideways |
| `drive` | gas and brake (W/S), the wheel or handlebars (A/D), a rider's lean (Q/E) |
| `pilot` | the stick: W/S pitch and A/D roll; the rudder pedals (Q/E) |
| `orbit`, `fly` | none: the cameras' keys are unchanged |

Every axis latches. A car keeps its throttle once W lets go, like a cruise control, and a held
brake stays on, then backs the car up once it stops, until a tap or the other key brings it back.
A walker keeps walking until a tap. The keys are the arrows' and any other key bound to the same
actions too, so a remapped key works the same way.

Only keys are progressive. A gamepad, joystick or touch control that moves an axis takes it over:
the keys' position on that axis returns to centre. Focus loss, a profile change and
`InputMap.reset()` centre every axis, and so do the autopilot and recover keys (X, Backspace): the
autopilot lets go of an aircraft whose stick is pushed past a quarter, so the keys let go of it
first. `input.centreKeys()` does the same for a host. `NavigationInput.progressive` reports where
progressive presses hold their axes (`axes`) and which one is moving (`held`), present while one
is off centre, for a host that shows the stick or wheel they move (the
[vehicle console](vehicle-console.md#without-touch) does). A plain press is not in it.

Progressive keys are on by default. Pass `progressiveKeys: false`, so that Shift changes nothing
(and `progressiveTuning` for other rates or tap length), to
`NavigationInputSource`, or call `input.setProgressiveKeys(on)`; the
player's choice is saved with their controls (`keyboard.progressive` in
[`molen/input-settings@1`](../schemas/input-settings.md)), which a controls model applies when
it is created with `navigation: input` (see [Controllers](controllers.md)). `ProgressiveKeys` is
the DOM-free state machine, fed by `InputMap.onKey`, which reports each key going down or up with
its action and time, and told whether each press is progressive; `InputMap.keyValue` and
`deviceValue` split an action's value between the keyboard and everything else.

### Touch

One finger drags to look, two fingers pinch, twist and pan, and a quick tap is reported in `taps`.
The surface turns off text selection and the long-press callout (`preventTextSelection`), so a held
thumb steers rather than selecting the canvas. For movement on phones, add the on-screen stick:

```ts
import { createTouchJoystick } from '@bendyline/molen-client/navigation';

const stick = createTouchJoystick(container, input.map); // bottom-left, style with className
// Any coarse pointer: phones, tablets and touchscreen laptops.
stick.setVisible(matchMedia('(any-pointer: coarse)').matches);
```

The stick drives the same `nav-forward`/`nav-back`/`nav-left`/`nav-right` actions through
`InputMap.setVirtual`, so a phone moves exactly like a keyboard or gamepad. `TouchStick` is its
DOM-free geometry, if you want to draw your own; `appearance: 'none'` leaves the zone invisible
under a stick you draw. A walker's stick also runs: with `run: true` (or `setRun(true)` while the
player is on foot) a knob pushed past `runThreshold` of the way up the screen (default 0.7) holds
`nav-sprint` too, and the walk reaches full speed at that line rather than at the rim. Leave it
off where sprint means something else, such as a car's handbrake. The vehicle console turns it on
for its `walk` subject. `setIndicator({ forward, right })` sits the knob where no thumb holds it:
the vehicle console shows a walk that [progressive keys](#progressive-keys) hold there.

For levers, handles and switches, `createTouchLeverZone` and `createTouchButtonZone` put an
invisible zone over a rectangle you draw: a lever follows the thumb's travel from where it landed
(so a touch never makes it jump), optionally springing back or settling on notches, and each zone
captures its own pointer so two thumbs work two controls at once. `TouchLever` is the lever's
geometry. The [vehicle console](vehicle-console.md) builds a whole set of them, drawn as the
vehicle's own controls.

## Streaming alongside the camera

Terrain selection is usually throttled (for example to 10 Hz). `viewNeedsImmediateUpdate(previous
position, previous direction, position, direction, moveThreshold, turnRadians)` reports when a
move or turn is large enough to outrun the selector's guard band, so you can update the stream
before rendering that frame.
