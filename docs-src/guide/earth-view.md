# Earth view

`@bendyline/molen-earth` turns a canvas into an explorable real-world 3D view with one call. It
composes:

- streamed terrain from a `molen/terrain-package@1`;
- worldgen buildings, seeded infill for streets with missing outlines, street surfaces, trees and parked cars from content packs;
- laid-out golf courses, cemetery headstones and marked sports pitches where the map names them (see [worldgen](worldgen.md#golf-courses-cemeteries-and-sports-pitches));
- container stacks and quay cranes on a port's yard, named by the map or read from built-up evidence by deep water (see [worldgen](worldgen.md#container-terminals));
- traffic, pedestrians, trains and aircraft that come and go around the viewer;
- orbit, walk, drive and fly navigation, with cars and aircraft the host can put the viewer in;
- markers placed by latitude/longitude;
- sky, haze and adaptive quality.

You speak latitude and longitude; the view keeps its metric world frame internally.

[Night lighting](night-lighting.md) follows the sky’s Sun position: occupied windows and street
lamps fade in through dusk. Existing model glass can opt in with material lighting metadata.

[Boost mode](boost-mode.md) makes your own walking, driving and flying four times faster, while
traffic, pedestrians and other aircraft keep their normal pace: press **T**, or
call `view.setBoostMode(true)`. Pass `boostMode: true` at mount to start enabled; read
`view.boostMode` and listen for `boostchange` to keep a host's toggle in sync.

The [autopilot](autopilot.md) travels for you: on foot it walks the footways, at the wheel it
drives the streets, and in an airplane it holds a heading and a height above the ground. Press **X**, or call `view.setAutopilot(true)`;
read `view.autopilot` and listen for `autopilotchange`.

```ts
import {
  loadEarthContent,
  mountEarthView,
  openPacksFromIndex,
} from '@bendyline/molen-earth/client';

const manifestUrl = new URL('/terrain/terrain-package.json', location.href);
const terrain = await (await fetch(manifestUrl)).json();
const content = await loadEarthContent(await openPacksFromIndex('/packs/index.json'));

canvas.tabIndex = 0;
const view = await mountEarthView({
  canvas,
  terrain,
  baseUrl: manifestUrl,
  content,
  camera: { latitude: 47.6205, longitude: -122.3493, range: 1500, heading: 0.8, pitch: 0.55 },
  workers: {
    elevation: () => new Worker(new URL('./elevation.worker.ts', import.meta.url), { type: 'module' }),
    worldgen: () => new Worker(new URL('./worldgen.worker.ts', import.meta.url), { type: 'module' }),
  },
  touchJoystickContainer: canvas.parentElement ?? undefined,
});

view.setMarkers([{ id: 'needle', latitude: 47.6205, longitude: -122.3493, image: pinCanvas }]);
view.on('markerclick', ({ id }) => openArticle(id));
view.on('camerachange', (camera) => syncMap(camera.latitude, camera.longitude));
creditsElement.textContent = view.credits.map((credit) => credit.label).join(' · ');
```

Each worker file is one line, for example `import '@bendyline/molen-earth/workers/elevation';`.
There are entries for `elevation`, `landcover`, `surface`, `worldgen`, `material` and `semantic`
(map tiles decoded off the main thread, where a town tile took 10-18 ms of a frame; hosts using
`createProfiledTerrainPackageSemanticLayers` directly pass such a worker as `decoderWorker`). Any
worker you omit does its work on the main thread instead.

Buildings appear with vertex colors while shared material textures bake in the background.
Completed textures update the existing materials without regenerating buildings. Terrain detail
refines in small groups, retaining visible detail during camera turns while replacements load.
With worldgen content, distant tiles retain broad landcover colors and bounded building silhouettes;
trees and street detail remain nearby. Water appears independently of those slower layers and also
warms just outside the camera view. Byte-cache prefetch includes distant landcover at every available
map level, so revisiting an area can reuse that coverage as well as its elevation and water.

Metal and glass use a shared procedural sky/ground reflection environment by default. The viewer
reuses its filtered texture until lighting changes; camera movement does not regenerate it.
Pass `reflections: false` for the legacy light-only appearance. A host-assigned
`view.viewer.renderer.scene.environment` takes precedence if you supply your own HDR environment.

Without a `style`, the view uses the shared medium-fi look: a strong warm sun over a sky fill,
ACES filmic tone mapping, and haze in the sky's horizon color. Its values are exported as
`EARTH_SKY_PALETTE`, `EARTH_LIGHTING`, `EARTH_TONE_MAPPING`, `EARTH_EXPOSURE` and
`EARTH_WATER_COLOR`, so a host that builds its own viewer can match it. `earthHazeColor` converts
a sky color into the fog color for the backend. Terrain and landcover share one ground material
from `createTerrainGroundMaterialAsync` (`@bendyline/molen-terrain/client`) with world-space
variation; a custom host passes it to the terrain stream's `material` and to `createEarthWorldgen`
as `groundMaterial`, and calls `setTerrainGroundOrigin` with the world origin each frame (and
`setTerrainGroundSnow` with the weather's `snowCover`, where it draws [lying snow](snow.md)). The
view also draws distant land cover as one texture a tile (see [terrain](terrain.md)); a custom
host passes `farLandcover: { material: await createTerrainGroundTextureMaterialAsync({},
renderer.backend) }` to `createEarthWorldgen` and keeps that material's origin current the same
way. Roads,
sidewalks and lots take `createTerrainPavementMaterialAsync` through the surface renderer's
`setMaterial`, with the same origin call. A custom host can call
`setTerrainPavementRain(material, rainIntensity, simulationSeconds)` each frame with rain
intensity from 0 to 1, or zero in dry weather and snow. The first call sets the wetness at
arrival. Further calls let water collect and dry, with the same clock as the simulation.
Wet road paint keeps its light color and catches passing lamps. Use the same rain intensity as
the optional fourth argument to `setTerrainWaterTime(material, seconds, originXZ, intensity)`
to roughen the existing ripples. Sheltered banks and exposed beaches take different tints from
the same regional water color. These visual effects leave tyre grip and wave physics alone.
Trees, shrubs and props take
`createScatterMaterialAsync` (`@bendyline/molen-worldgen/client`) as `createEarthWorldgen`'s
`modelMaterial`, and generated buildings `createBuildingWeatheringAsync` as its
`buildingDecorator`; `mountEarthView` passes both. The [medium-fi style guide](medium-fi.md) explains the look and the rules
models follow inside it.

`style` sets the look: `sky.sunElevation` and `sky.sunAzimuth` (degrees; the azimuth is a
compass bearing, 0 north and clockwise) place the sun, and unless `environment.sun.direction` is
given the sunlight comes from the same point, so lit faces agree with the glow in the sky. `fog`,
`background` and the rest of `environment` (ambient light, tone mapping, exposure) follow.
Without a `water` color, water takes the colors of the region under the camera, easing across a
region boundary: the regional catalog's `surface.water` for lakes and the sea, and `surface.river`
for still water between banks (rivers, canals, docks: water's calm near a bank decides),
`surface.pond` for standing water up to 500 m across, and
`EARTH_WATER_COLOR`, a deep teal, where the region names none. They are measured from satellite
reflectance or orthophotos in every habitat. A catalog's named `waters` answer before the habitat
beside their course, so the Mississippi is brown among dark olive rivers
([Regional ground and water](regional-world.md#measured-ground-water-and-roofs)). Water is one
material, so all the water in view takes the camera's region. A `water` color applies everywhere
instead.
`ground` recolors the terrain package's bare-ground surface layers by name (for example
`{ lowland: '#8b9e70' }`), and `landcover` sets landcover class colors (forest, grass, park,
residential, commercial…) over the style pack's palette; an unlisted class falls back to a
neutral olive. Those colors apply everywhere, so a palette that paints wild ground green paints a
desert's scrub as a lawn; `landcoverByBiome` replaces `landcover` on ground of the listed RESOLVE
biomes (the ecology atlas's numbers, first entry naming a biome first). An entry for biome 13
(deserts and xeric shrublands) that names only built and watered classes leaves wild ground there
to the region's own palette:

```ts
style: {
  landcover: { scrub: '#7c9161', grassland: '#86a764', park: '#6f9b58', commercial: '#c3bfb3' },
  landcoverByBiome: [{ biomes: [13], landcover: { park: '#6f9b58', commercial: '#c3bfb3' } }],
}
```

A region can keep some of its classes from any host palette: the regional catalog's
`surface.fixed` names the classes whose color there is what the ground is made of, not a shade of
the usual material. A palette written for lawns paints a pitch, a cemetery and a yard as turf;
in Japan's warm evergreen lowlands (Tokyo, Kyoto, Osaka) unmapped ground and residential yards
are paving, field-sized pitches are school grounds of bare earth (`sports_turf`, the class molen's
pitch layout gives a field) and cemeteries are stone, so that region fixes `open_ground`,
`residential`, `sports_turf` and `cemetery`. Every habitat also fixes the wild and farmed ground
measured for it from satellite reflectance (`scrub`, `grassland`, `meadow`, `farmland`, `crop`,
`barren`): a host's one palette would paint the Sahel's red earth and Britain's pasture as the
country it was tuned in. Lawns (`grass`, `park`, `garden`, `cemetery`, `pitch` and the like) are
measured for each region too, but stay the host's to restyle, like every other class: a host that
wants the region's own leaves them out of its palette.
A region's ground seasons (`surface.seasons`, such as the straw of unwatered grass in a dry
summer) hold the same way in their months, when the view is mounted with a `vegetationMonth`
([Seasonal appearance](regional-world.md#seasonal-appearance)).

`sky.model: 'dome'` draws molen's own sky dome (the [sky guide](sky.md)'s custom sky) in place of
three's physical sky, lit by the same sun. `sky.palette` and `sky.lighting` take the sky guide's
palette and lighting fields over the Earth rig's (`EARTH_SKY_PALETTE`, `EARTH_LIGHTING`), and
`sky.domeBrightness` scales the drawn dome against them (default `EARTH_SKY_DOME.brightness`). The
sunlight, the sky's light on the ground and its reflections then all come from that one sky, and
the fog takes its horizon color. A host that keeps the rig and leans on it this way keeps the
medium-fi guide's [signature](medium-fi.md#the-signature); see `earthDomeSky`.

On both backends, haze builds with distance, thins with height and warms
toward the sun, so a far ridge stands clear of the valley under it and an airliner's view of the
ground is veiled far less than its distance alone would say. `style.haze` tunes it (`EARTH_HAZE`:
`density` per meter at sea level, `scaleHeight` in meters, `warmth` 0 to 1), and `false` leaves only
the linear fog. With haze on, that fog closes only the last 30% of what streams, to hide its edge.
WebGPU mixes haze before tone mapping and can draw brighter distant surfaces.
Humidity brings the onset closer without extending the streaming distance.
`earthWeatherHaze(weather)` adjusts the default density for
humidity and sunward warmth for temperature. A host's explicit `style.haze` fields take
precedence. Custom hosts can pass the result to `Renderer.setHaze` at weather changes.

Buildings, trees and landmarks cast sun shadows onto everything around what the camera frames:
the orbit target (sized to the view), or a little ahead of the walker, car or aircraft. The
shadow map follows that focus in whole texels anchored to world coordinates, including through
floating-origin rebases. Its coverage changes in small steps with hysteresis, so camera bob and
minor altitude changes do not resize the texel grid every frame. Adaptive quality
turns shadows off at its two lowest levels; `shadows: false` turns them off entirely. Only layer
parts taller than `EARTH_SHADOW_CASTER_HEIGHT` (3.5 m) cast: shrubs, brambles and saplings stay
out of the shadow pass, where their shadows would mostly fall inside the canopy's.

In flight the shadow footprint widens with height above the local ground: its half-width is
four times that height, capped at 5 km. The renderer rounds coverage up
to a stable size (and holds it through small changes). This pushes
the shadow boundary farther into the distance in aerial views, trading some shadow sharpness
for coverage at the same map resolution. Walking and driving keep their tighter footprints,
160 and 280 m to each side.

Close to the ground WebGL nests a finer map in front of the camera (`near`; see the
[sky guide](sky.md)): 20 m to each side on foot, 32 m at the wheel, and for a free or flying camera
below about 30 m, 24 m plus its height or the distance to its aircraft. The footprint around it is
then never narrower than a walker's. A custom host gets both from `earthShadowFocus` by passing
`true` for its last argument, `nested`, where `renderer.backend` is `'webgl'`. Without it (WebGPU)
a camera below 8 m has one map, 24 m plus its height to each side: sharp on the runway, and past it
only what the far map below gives.

On WebGL a wider shadow map covers what lies past that footprint: around the camera
itself, four times the focused map's half-width and between 2 and 6 km. It is drawn from the
terrain stream's scenery only, about once a second, and surfaces beyond the focused map read
it, so buildings no longer gain their shadows in a ring around a low aircraft. Trees past
their near levels read no shadow map; their crowns are shaded as trees among neighbours
instead, so they match the shadowed trees near the camera. They cast no shadows of their own,
so from the air the ground carries tree shadows only around the aircraft: the LOD policy's
`distantShadows` extends them, at a cost the [worldgen guide](worldgen.md) gives. A custom
host gets the far map from `earthShadowFocus` (its `far` square) and
`renderer.setFarShadowCasters(stream.object)`.

Also on WebGL, the car being driven and the aircraft being flown cast from a small map of their own
that travels with them (`renderer.setShadowSubject(vehicles.shadowSubject)`, and
`aircraft.shadowSubject` in flight), so a shadow on the ground and in its own cabin holds still
at any speed; see the [sky guide](sky.md). The viewer's body casts into it with the vehicle where
it is drawn (a cyclist seen from outside: `vehicles.subjectOf(id, [body])`). A playback (a
replay, an exported video) gives the player the same map: the vehicle or aircraft they ride with
their seated body, or their body on foot. Before, a replay cast them into the focused map, and a
cyclist's shadow changed outline every frame of an exported video.

The same car or aircraft reflects its real surroundings on its metal, glass and clearcoated paint,
as does the aircraft whose pilot's eye the walker is within 30 m of. A small cube map is drawn
around it (`renderer.setReflectionSubject`; see the [sky guide](sky.md)) from Balanced up
(`EarthPerformanceTier.reflections`). `vehicleReflections: false` keeps the shared sky map for
everything, and `reflections: false` turns both off.

Earth viewers reserve a 4096-pixel sun map before preparing materials. WebGPU retains that
allocation across quality changes, so High really uses 4096 pixels even after starting at a
lower tier; WebGL can resize it with the tier. A chase camera 10 m above ground has an 80 m square of
roughly 2 cm shadow texels on High for wings, propellers and landing gear (the near map's on WebGL).
Chase views also reserve at least the camera-to-aircraft distance as their half-width, keeping
large airliners and their shadows inside the tighter runway footprint.

`touchJoystickContainer` adds an on-screen movement stick while walking, driving or flying. By default it
appears only on touch devices; pass `touchJoystick: 'always'` to show it everywhere.

`console: { container }` adds the [vehicle console](vehicle-console.md) instead: touch controls
drawn as the vehicle's own, the flown aircraft's stick, rudder pedals, throttle, gear and flap
handles and dials, or a car's wheel and pedals, in a see-through strip along the bottom. It shows
on touch devices (`touch: 'always'` everywhere), follows the mode, and is `view.console`. A page
lays out around it with the `--molen-console-height` CSS property it sets on the container. On a
device without touch, the same container shows the stick, wheel or pedals
[progressive keys](navigation.md#progressive-keys) move, only while they move it and a couple of
seconds after it is back at centre ([Without touch](vehicle-console.md#without-touch)); pass
`keys: false` to leave that out. The player's progressive keys switch is part of `inputSettings`.

`view.setViewInsets({ top, right, bottom, left })` tells the view which parts of the canvas the
page's own interface covers, in CSS pixels from each edge: a toolbar along the top, the console
or a map sheet along the bottom of a phone held upright. The view then centres on the rest, so
the car or aircraft of a chase view, the walker and the orbit target stand in the middle of what
can be seen instead of behind the panel. It is a lens shift (three's view offset, through
`Renderer.setLensShift`): the picture moves without being scaled or cropped, the whole canvas
still draws, and markers, taps and `markerScreenPosition` follow it. A change eases in over
`transitionMs` (default 250 ms, `0` jumps), so a page can pass its panels' sizes as they open and
close; `setViewInsets(undefined)` centres on the whole canvas again, and `view.viewInsets` reads
what was last set. The view does not measure the page: its own console covers the bottom only
where the page says so. Clip playback and exports draw centred.

```ts
// A phone held upright: the toolbar over the top 70 px, a map sheet over the bottom 60%.
view.setViewInsets({ top: 70, bottom: Math.round(canvas.clientHeight * 0.6) });
```

## Modes

- **orbit** (default): the map camera from [camera navigation](navigation.md). `flyTo(target)`
  animates and `jumpTo(target)` moves at once. The target takes `latitude`, `longitude`, and
  optionally `range` in meters, `heading` (a compass bearing in radians) and `pitch` (radians of
  tilt below the horizon). The camera stays within `earthOrbitMaxRange(viewDistance)` of its target
  (45% of the current performance tier's terrain view distance, at least 2 km), so it cannot pull
  back past where the scene still draws; a farther `range` is clamped, and the limit follows
  adaptive quality.
- **walk**: `setMode('walk')` drops a walker at the view center. It has capsule collision against
  terrain, buildings and props, WASD or the touch stick to move (Q/E step sideways as A/D do),
  Shift or the touch stick pushed more than 70% of the way up to run, mouse-look with pointer
  lock, and Space to jump. The camera is first person until the host gives the walker a body; then V
  switches to a camera behind it (see [Walking](#walking-place-pose-avatar-and-third-person)).
- **drive**: while walking, press R (or `setMode('drive')`) next to a parked car to get in. W/S
  drive, A/D steer (Q/E lean a cycle or a board the same way; [on skis](snow.md#the-three-rides)
  they turn harder, C digs in to speed up and Z skids to slow down), Space brakes, V steps through the
  cockpit, chase and flyby views (see **Flyby view** below), and R gets out. G switches how the car
  handles, from [sport](vehicles.md#sport-handling) to assisted to direct and round again, and a
  `message` event names the new one; the `handling` mount option sets the first. A car
  at rest with no throttle holds itself, even on a slope. Cars come from the entities content
  pack. `message` events explain when entering or leaving is blocked, for example "Move closer to
  the door". From any mode, `setMode('drive', { vehicle: true })` puts the viewer in a car in the
  nearest mapped road lane (or `vehicle: '<entity type id>'` for a particular car).
- **fly**: `setMode('fly')` starts an aircraft from the entities pack (the P-51D, or
  `{ aircraft: 'molen.entities.aircraft.oh6' }` for the helicopter) already flying: engine
  running, gear up, heading the way the view faced. From orbit it starts a little behind the view,
  flying toward it, at a height matched to the orbit camera; `airborne: { altitude, speed }`
  chooses meters above the ground and m/s, and `airborne: false` parks it on the ground with the
  engine off. `airborne: { altitude, configuration: 'landing' }` starts an airplane on an approach:
  wheels and flaps down, on a 3 degree path at its approach speed and power, ready to be flown onto
  a runway ahead. The `pilot` input profile flies it (see [navigation](navigation.md)); V steps
  through the cockpit, chase and flyby views, Backspace recovers after an impact (`view.recover()`), and R leaves once it
  has landed, stopped and shut down, or after a crash (see below). Ctrl+J ejects (see **Ejecting**).
  See [aircraft](aircraft.md) for the flight model.
- **observe**: a camera the host moves from outside the view, for a connected flight or driving
  simulator, a phone's location or a recorded track. See **Observer** below.

### Observer

`setMode('observe', { observe: pose })` turns the view into a camera with no walker, avatar,
vehicle, touch stick or console; `view.observer.set(pose)` moves it, as often as the source reports
(a few times a second or less). A pose is a place and an attitude, angles in radians:

```ts
view.setMode('observe', {
  observe: { latitude: 47.53, longitude: -122.3, altitude: 450, datum: 'ground', heading: 0 },
});
// Each time the simulator reports:
view.observer.set({
  latitude, longitude,
  altitude: 2_400, datum: 'sea', // or meters above the ground under the point ('ground', the default)
  heading,                       // compass bearing: 0 north, PI/2 east
  pitch, roll,                   // nose up and right side down positive (default 0)
  speed, verticalSpeed,          // m/s along the heading and up (default 0)
});
```

Between poses the camera is carried on along `speed` and `verticalSpeed` (for at most 2 s past the
last one), a new pose's difference from where it was carried is eased out over a fraction of a
second, and a pose more than 1.5 km from the camera is a cut (an `observercut` event), as is the first
one. The camera never goes below 1.5 m over the view's ground: give `altitude` above the ground
(`datum: 'ground'`) near the ground, where a simulator's terrain and the view's differ, and above sea
level high up. A pose outside the view's metric frame (a new place, or a long trip carrying it past
a degree of latitude) re-anchors the frame there first, the orbit camera holding over the place
meanwhile; the observer cuts to it once the frame is up. `readiness().viewer` is true once the
camera has a pose.

A drag turns the viewer's head away from the fed heading and pitch (the scene follows the pointer,
as in a street-level photo viewer: the observer takes the orbit camera's input bindings, and keys do
nothing); `view.observer.look` says how far, `view.observer.looking` whether at all, and
`view.observer.recenter()` faces the fed view again. Without a pose fed, entering observe starts
where the camera is. `view.observer.clear()` forgets the fed pose (the camera stays where it is).
Leaving observe for walk or orbit starts from the ground under the camera.

Drive and fly take `livery: '<variant id>'` to dress the car, boat or aircraft they add in one of
its type's [liveries](liveries.md) (an id the type does not carry is ignored).
`vehicleStatus().livery` names the variant the vehicle aboard wears, and
`view.setVehicleLivery(id)` repaints it in place, an owned vehicle for good; it returns false on
foot, while boarding, or for a variant the type lacks.

Drive and fly need the ground under their start, and drive a road lane, so `setMode` switches at
once and boards when that has streamed in, keeping the orbit camera on the spot meanwhile. Fly also
waits for the aircraft's model, which loads while the ground streams: the aircraft appears, and the
pilot boards it, only once it can be drawn, so nothing flies, sounds or answers the controls
before, and no pilot sits alone in the sky (`vehicleStatus()` stays undefined until then; after 45
seconds it boards anyway and the model shows when it arrives). With no
lane after a few seconds the car takes the nearest open ground, never a roof, deck or catalogued
landmark. Leaving follows the vehicle's rules (stop, land, shut down); a host control such as a
mode menu passes `{ force: true }` to step out at once, which also removes a vehicle `setMode`
added. A crashed car can always be left: with both doors blocked (a wall, a tree's crown) the
driver climbs out on the nearest open ground around it, a car lying off its wheels is left beside
it even with nowhere clear, and a car that has held still for three quarters of a second counts as
stopped whatever speed its state reports (a wreck caught in a tree). A stopped car on its wheels
with nowhere clear around it is climbed out of on a second press of R within six seconds
("Doors blocked — try again to climb out"). A crashed aircraft can always be left too, whatever
its engine is doing and however it lies: R (and a mode switch) climbs out of the wreck and stands
the pilot on open ground beside it, cutting its engines and leaving it where it lies. A wreck still
reporting speed is climbed out of on a second press ("The wreck is still moving — try again to
climb out"); a host mode switch with `force` climbs out of one at rest instead of removing it.

**Ejecting.** Ctrl+J (`view.eject()`) leaves the flown aircraft by whatever way is open: the normal
exit when it is landed, stopped and shut down, climbing out of a wreck at rest, and otherwise, in
flight or from a wreck still moving, the ejection seat. The seat fires the pilot clear with the
airframe's velocity and the view switches to walk (`modechange`); a steerable ram-air parachute
opens a couple of seconds later and glides down at about 4.5 m/s, landing on terrain, a roof or
water, where the walker takes over. The walk profile flies it: forward and back trim the glide (full
glide, brakes), left and right pull the toggles, jump flares before touchdown, and the view key
switches between a chase camera and the pilot's eyes. The aircraft flies on without a pilot,
running its own ejection mechanism if it has one (a helicopter's blades), until it comes down, and
stays where it does. The pilot is the walker's avatar (`walker.setAvatar`), strapped in the seat and
then hanging from the risers by both hands, the lines running down to its fists whatever its
height; without an avatar, or with one that has no arms (an animal), a suited stand-in rides down
instead. `view.parachute()` reports the descent for a HUD (`EarthParachuteStatus`:
phase, height above the landing surface, ground speed, sink rate, compass heading, whether the
canopy is still opening or the ground below has not streamed) and is undefined once down; a
`message` says "Landed" or "Hard landing". Any mode switch, or `walker.place`, takes the viewer out
from under the canopy. While an aircraft is flown or its pilot is under the canopy, the view keeps
Ctrl+J from the browser (its downloads list in Chrome, Edge and Firefox on Windows), and in flight
R's refusal adds "· Ctrl+J ejects". The input profiles leave Ctrl to hosts for chords, so Ctrl+J is
not a bindable action: `mountEarthView({ ejectKey: false })` leaves the chord to the host, which can still call
`eject()` (a game whose passengers would ride the wreck down might offer neither).
`vehicleStatus().ejectable` says whether the seat would fire now (in flight, or in a wreck still
moving), so a host's own control (a touch button held to eject, say) shows only when it would. The
chord was Ctrl+R until December 2026: wherever the view did not claim it, a slip reloaded the page. The pieces are
exported for hosts with their own aircraft: `EarthAircraft.eject()`/`climbOut()`/`ejectable` and
`EarthParachute` (`setFigure` gives it the pilot's body).

**Flyby view.** While driving or flying, V steps cockpit → chase → flyby → cockpit. The flyby is a
camera standing beside the path ahead that turns to watch the car, ride, boat or aircraft come and
go by, then moves on ahead to wait again on the other side: an aircraft's a few seconds of flight
ahead (up to 600 m) and a little below its path, a road vehicle's at a bystander's eye height at
the roadside, in front of facades, walls and cut slopes rather than behind them. The vehicle is
drawn whole with its driver aboard, as in the chase view, and heard from where it is, approaching
and passing. `vehicleStatus().view` says `'flyby'`, so a HUD can name it and keep the dials it
shows beside a chase view. A mode switch, or boarding another vehicle, ends it. On foot and under a
parachute V keeps its own views. `mountEarthView({ flyby: false })` keeps V to cockpit and chase.
The camera is exported for hosts with their own vehicles: `FlybyCamera` in
`@bendyline/molen-client/navigation`, with tunings for aircraft, road vehicles and walkers.

**View zoom.** While driving or flying, hold = or − (`nav-zoom-in`, `nav-zoom-out`) or turn the
mouse wheel to zoom the view in or out. The zoom narrows or widens the lens, from 0.5× (about 98°)
to 8×. The cockpit, chase and flyby views each keep their own zoom until you leave the vehicle. The
cockpit and chase start at 1× and the flyby at 2×. The crash camera and staged shots draw at 1×.
The ground and landmarks stream for the zoomed lens, and a recording keeps it (`EarthClipCamera.fov`).
The zoom is `ViewZoom` in `@bendyline/molen-client/navigation`.

**Crash camera.** `mountEarthView({ crashCam: true })` (off by default; `{ seconds }` sets the
shortest shot, 4 by default, half as long again for an aircraft) cuts to a camera beside the
vehicle's path, a little ahead of it, when a part breaks off the car being driven or the aircraft
being flown (an aircraft's crash counts too). The camera follows the wreck with a slow push in,
dollies after it if it runs on, and gives the view back once it has come to rest, at least
`seconds` and at most that again past the last part to break. The view key (V) cuts back at once,
and `view.setCrashCam(false | true | { seconds })` changes it live (off mid-shot cuts back);
`view.crashCam` reads the settings and whether a shot is on screen. The `crash` event reports each
break (`{ id, kind, parts, broken }`) whether or not the camera is on, and `crashcam` reports the
cuts (`{ active }`), for a HUD that names the shot or holds its own impact card back. The pieces
are exported for hosts with their own vehicles: `CrashCam` takes the vehicle each frame and
returns the camera.

**Strikes.** Nothing in the scene answers a car that runs into someone: an ambient pedestrian
has no body a vehicle's physics meets, so the car passes through them and they walk on, and an
actor walking with collision is a solid the car stops against. While a handler listens, the
`strike` event reports each person the car being driven runs into (`{ vehicle, kind: 'pedestrian'
| 'actor', id, speed }`): the car's body on the ground (its length and width round its middle)
reaching their feet at 1.5 m/s or more, on their level. Each contact counts once, and the same
person again only after the vehicle has drawn a meter clear of them. Nothing happens to the person;
what a strike costs or scores is the host's to decide. Only in drive mode (cars, buses, cycles).

Gates to ski, drive or fly through, turn signs and landing targets are `view.courses`, and
`coursecrossing` reports each one passed: see [Courses](courses.md). Chairlifts, gondolas, trams
and funiculars to ride are `view.cableways`: see [Cableways](cableways.md). Smoke,
fire and water are `view.emitters`: see [Emitters](emitters.md).
`StrikeWatch` is exported for hosts with their own vehicles.

`view.vehicleStatus()` describes the car or aircraft the viewer is in for a HUD: speed and
heading for a car, with its gear, engine rev/min, traction or stability control at work
(`assist`) and the grip of the surface under it (`surfaceGrip`); airspeed, altitude and height
above ground, vertical speed, attitude, load factor (g), sideslip, power, engine, gear, flaps,
fuel remaining and burn, reheat for an afterburning jet, stall buffet, the pilot's `greyout` and
`redout` under g, and stall/impact flags
for an aircraft (SI units, compass radians). A sailboat adds `sails`, how its sails are drawing
and the wind they trim to (see [boats](boats.md#host-api)). Both carry the type's `label` and entity `type`, and, where the type declares them, its name-free
`genericLabel` (`Full-size pickup`) and `bodyStyle`, so a HUD that must not show a real
manufacturer or model name has something to show instead. An airplane started in flight is trimmed for level flight at its launch speed.
`view.setThrottle(power)` sets an aircraft's throttle or collective from an on-screen lever.

`view.setInstrumentCanvas(canvas)` draws the flown aircraft's own airspeed and altitude
instruments into a host canvas, side by side: close-ups of the dials (or a glass cockpit's
readouts) in its cockpit, with the faces, units, needles and calibration the model has, for a HUD
beside a chase view. `vehicleStatus().instruments` lists them (`{ kind: 'speed' | 'altitude',
unit? }`, empty until the model loads or for a cockpit without them); give each a square cell of
the canvas's width. They draw about 20 times a second while flying, not while the canvas is
hidden, through a small WebGL context of the canvas's own. `undefined` stops and releases it; the
canvas cannot draw again, so show them later on a new one. The pieces are in
`@bendyline/molen-client/aircraft` for hosts with their own aircraft:
`createAircraftInstrumentViews({ model, spec })` crops the instruments out of a loaded cockpit
and `createAircraftInstrumentDisplay(canvas)` draws them.

Driving, the same canvas shows the vehicle's speedometer, and a car's or boat's
`vehicleStatus().instruments` lists it (`[{ kind: 'speed', unit }]` once the model has loaded). It
is a dial of the console kit for every vehicle (a cycle or boat has no dial of its own),
numbered a little past the vehicle's top speed in the `speedUnit` the view was mounted with
(`'km/h'` by default, or `'mph'`; a boat's reads knots), with the speed in digits under the hub.
It draws in every view. The car's own cluster comes alive too. The dashboard's speedometer is
numbered the same way, in the same units, and stands on the driver's left. A working tachometer
on the right shows the gear in its window (an electric car's shows power in kW). A digital
cluster shows both dials on its display. See [Vehicles](vehicles.md#the-instrument-cluster).

From the driver's seat, a car's centre screen shows a moving map in place of the still one its
dashboard prints: the streamed roads and water around the car, turned so the way it is going is up,
with the street it is on along the bottom. It zooms out as the car speeds up. From the pilot's
seat, one of an aircraft's displays shows the same map, zoomed out with its ground speed: a glass
NAV page, a G1000's MFD, an airliner's navigation display, a fighter's MFD. At a boat's helm, its
chart plotter shows the map as a chart, with the boat's speed over the ground on a dial in knots
and its course over the ground beside it. Cars with only a radio or a driver's cluster, and
cockpits of round gauges, show none. `mountEarthView({ movingMap: false })`
keeps the printed displays; see [Vehicles](vehicles.md#screens-and-a-moving-map) for the pieces.

`view.setMapDestination({ latitude, longitude, label })` points every one of those screens at a
place, as a GPS's direct-to: a magenta line from the vehicle straight to it (as the crow flies, not
a route along the roads), a waypoint mark where it lies on the map or an arrowhead at the map's edge
when it lies beyond, and in the top left the label, the distance and, in the air and at sea, the
bearing. A car reads the distance in the view's `speedUnit` road units (miles with `'mph'`), an
aircraft or boat in nautical miles. It holds across vehicles and re-anchored frames until changed;
`view.setMapDestination(undefined)` clears it, and `view.mapDestination()` reads it. A game sets
it to its current objective.

```ts
const view = await mountEarthView({ canvas, speedUnit: 'mph' /* ...content, workers */ });
const status = view.vehicleStatus();
// An aircraft's dials beside a chase view; a vehicle's speedometer in any view.
const instruments =
  status === undefined || (status.kind === 'aircraft' && status.view !== 'chase')
    ? []
    : status.instruments;
if (instruments.length > 0) {
  gauges.style.aspectRatio = `${instruments.length} / 1`;
  view.setInstrumentCanvas(gauges);
}
```

Listen for `modechange`. The input profile, clip planes and touch stick follow the mode
automatically.

## Hooks for game hosts

A game built on the view needs to know where the viewer is every frame, put the walker somewhere,
give it a body, keep a few vehicles and characters of its own, and hear the interact key. These are
the generic pieces; what they mean (missions, scores, dialogue) stays in the host. Short scripted
scenes played over the map while the walker waits (an airliner taking off, a cut between cameras)
are [staged sequences](earth-staging.md), `view.stage`.

### Per-frame hook and coordinates

```ts
view.on('frame', ({ dt, now, mode, viewer }) => {
  // viewer: { latitude, longitude, altitude, heading, speed } — the walker's feet, the car, the
  // aircraft, or the orbit target; altitude in meters above sea level, heading a compass bearing in
  // radians, speed in m/s (0 in orbit).
  needle.pointAt(bearing(viewer, destination));
});
const [x, z] = view.toWorld(47.6205, -122.3493); // world meters in the current frame
view.toGeo(x, z);                                 // { latitude, longitude }
view.groundHeight(47.6205, -122.3493);           // m ASL, or undefined until that ground has streamed
view.waterAt(47.6205, -122.3493);                // water's surface (m ASL), null on dry land, undefined until streamed
view.groundAt(47.6205, -122.3493);               // 'paved', 'lawn', 'grass', 'leaves'…; undefined until streamed
```

`waterAt` answers from the water the view draws (or the `waterAt` option), the same water a walker
swims in, so a host can keep a walk start, a picnic or a parked car out of a lake. It reads the
drawn surfaces: ask a few dozen places when choosing a spot, not every frame. `groundAt` names
what a car's wheels roll on there, by the surface names of the [vehicles guide](vehicles.md#surfaces):
the road out to its sidewalk, else the land cover drawn there, else the region's open ground.

`frame` fires once per rendered frame, after the world has stepped and before the camera is set,
so markers and objects placed from it appear in the frame being drawn. World meters are relative to
the metric frame: they stay valid until the next `terrainchange` (a re-anchor), while everything
geographic (`viewer`, poses, places) is stable across re-anchors.

### Walking: place, pose, avatar and third person

```ts
view.setMode('walk', { at: { latitude, longitude, heading } }); // start here, facing heading
view.walker.place({ latitude, longitude });                       // teleport (enters walk mode if needed)
view.walker.pose();   // { latitude, longitude, altitude, heading, speed, grounded, swimming, water, immersion } | undefined
view.walker.ready;    // placed on streamed ground or water
await view.walker.whenPlaced({ signal, timeoutMs: 30_000 });   // the pose, once standing
```

A place inside the current frame drops the walker at once (it lands when the ground there has
streamed, as a walk start always does). A place more than about a degree of latitude away, or in
another terrain region with `terrainSource`, re-anchors first: the mode is `walk` immediately, the
orbit camera holds over the destination while the frame rebuilds, and the walker lands when it is
done. `whenPlaced` resolves with the pose on the frame the walker lands (at once when they already
stand), across that re-anchor; it rejects when `signal` aborts or after `timeoutMs` (60 s) of wall
time, whether or not frames are drawn.

The walker lands on open ground within 16 m of the place. Where there is none (the middle of a
station, the ground under the Eiffel Tower, a tower's plaza) the view looks farther out, to 250 m,
for the nearest ground that is open, dry and drawn as finely as the place itself, and turns them to
face the place. It begins behind it, as they would face, and takes a spot with 7 m of room around it
before a gap between walls. Where nothing is open they stand on top of what is there: a dam, a
factory under one roof. `walker.pose()` says where they are. (`WalkController.place` takes the same
choices as options: `rings`, `water`, `room`, `roofs`.)

Walking into water wades, and swimming starts where it is deeper than the walker's chest; finding
the bottom again stands them up. Map data carries no depth, so the view makes up a bed from the
distance to the shore: 5 cm at the waterline (or at the foot of a beach's sloping face), then a
tenth of a metre deeper a metre out from a beach and about a sixth off any other bank. Walking out
from a beach wades for 13 m or so before it swims, and water narrower than about 15 m bank to
bank (a creek, a small river, a pond) is waded all the way across. Some kinds of mapped water have
beds of their own: fountains, reflecting and paddling pools stay under knee deep wherever you
stand, basins, ditches and drains about knee deep, a swimming pool is deep from its wall, and a
canal or dock a stride from the quay. Streams drawn as lines are waded on the ground beneath them.
A model's own pool keeps its real floor.

`view.walker.pose()` reports `water` (`'dry'`, `'wading'` or `'swimming'`) and `immersion` (how
deep the feet are under the surface, meters); `swimming` stays true only afloat. None of this
changes the `walk` navigation mode, and the same movement controls apply: a wader slows as the
water deepens, Shift swims faster, and in the water speed glides rather than stopping dead. The
viewer's figure wades with its hands lifted clear of deep water, and afloat it treads water when
still, swims a head-up breaststroke, and a head-up front crawl with Shift, easing between them
and back onto its feet. Rings spread around a swimmer, its strokes and a wader's steps, a wake
trails a swimmer under way, and going in from above splashes (with the sound pack: splashing
steps, the swim itself, the splash and the drips of climbing out). Afloat in first person the eye
rides low over the water, and a third-person camera tilted down stays above it. On a touch screen
the stick swims and the Jump button reads "Climb out" while afloat.

A bank never keeps a swimmer in: swimming into it, or the jump key facing it, climbs out onto the
shore's ground however high the bank stands (the shore wall the view draws where a lake's bank
stands above it is often taller than a jump, metres tall where the elevation runs over a forest
canopy), and onto a jetty, deck or boat up to 3 m over the water. A walk start on dry ground is
never moved into the water to make room. Water coverage comes from rendered water surfaces or the
`waterAt` option, including lakes above sea level; a `waterAt` that gives a `depth` sets the bed
there. The view's actors wade and swim by the same rules, and their poses report `water` too.

```ts
view.walker.setAvatar({ figure: { preset: 'human.adult', height: 1.7, palette: { top: '#2f5a3b' } } });
view.walker.setAvatar({ type: 'my.app.character.guide' }); // an entity type with a `figure`
view.walker.setView('third');   // or 'first'; V toggles while walking with an avatar
view.walker.view;               // 'first' | 'third'
view.walker.setAvatar(undefined); // no body (the default)
```

The walker has no body by default, and the view is first person. `setAvatar` gives it one: a
[figure](figures.md) descriptor (for a player's own look, `figureFromLook` from
[figure looks](figure-looks.md)), or `{ type }` naming an entity type from the content packs with a
`figure` component. The mount options `avatar` and `walkView: 'third'` start with a body and behind
it, and calling `setAvatar` again re-dresses the body on screen. In the third-person view a chase camera sits 4.5 m behind the feet, pulled in
front of any wall between it and the walker. Mouse-look turns the walker's heading and the camera
with it; vertical look tilts the camera and eases back. Movement stays relative to the camera, and
the body faces the way it walks (the camera's heading while standing). The avatar is drawn on foot
in the third-person view, seated at the wheel in a car's or aircraft's chase view, and under the
canopy after an ejection (see **Ejecting**); never in first person or a cockpit. Seated, its eye is at the seat's and its feet rest on the floor of the car or
cockpit, however tall it is.

Set `figureStyle: 'stylized1'` on `mountEarthView` for rounded faces on the walker, actors,
pedestrians, riders and people inside traffic cars. A figure with its own `style` keeps that
choice. See [figure styles](figures.md#figure-styles) for the two treatments.

### Owned vehicles

```ts
const car = view.vehicles.spawn({
  id: 'car-1',
  type: 'molen.entities.vehicle.sedan',
  latitude, longitude, heading, color: '#b8362d',
});
await view.vehicles.whenPlaced(car);     // the ground under it has streamed and the entity exists
                                         // (an aircraft's model has loaded too: board it at once)
view.vehicles.pose(car);                 // { kind, type, latitude, longitude, altitude, heading, speed, occupied, placed, damage? }
view.vehicles.board(car);                // within reach of the door; { force: true } from anywhere
view.vehicles.release();                 // step out at once; the car stays
view.vehicles.setColor(car, '#123456');  // cars only: the type's paintMaterial
view.vehicles.setMarkings(car, [         // a host's own artwork by role, over any livery
  { role: 'title', graphic: lockup },    // (see "Roles" in the liveries guide)
  { role: 'emblem', graphic: mark },
]);
view.vehicles.markingRoles(car);         // [{ role, aspect, copies }]: where the worn livery leaves room
view.vehicles.repair(car);               // damaged and at rest: whole again where it is
view.vehicles.remove(car);
view.on('vehiclechange', ({ id, change }) => save(id, view.vehicles.pose(id)));
```

A crash leaves its mark on an owned vehicle: `pose(id).damage` is `{ broken, crashed, overturned }`
(parts broken off it, an aircraft that has come down, a car off its wheels) while anything is
wrong, and absent while it is whole. `repair(id)` makes it whole where it is, with whoever is
aboard still aboard: parts back on, a car set on its wheels, a crashed aircraft standing at rest
on the ground under it with its engine off (`recover()` instead puts a crashed aircraft back in
the air). It returns false while the vehicle is still moving, for an aircraft in flight, and when
nothing is wrong. A game that charges for repairs listens for `vehiclechange`: `repaired` comes
from `repair()` and from the recover key (Backspace) or `recover()` on a car, which rights and
repairs it and, when it was a wreck or is stuck, puts it on the nearest road lane within 80 m
(see Stuck cars below), and `recovered` from the recover key or `recover()` on an aircraft. A
re-anchor places every owned vehicle again whole.

**Stuck cars.** A car whose driver has pushed (throttle or reverse) for a few seconds without it
moving, against a wall or a kerb, in a ditch, is `blocked` in `vehicleStatus()` (beside `stuck`, held
by deep snow): a host can offer the recover key then. The recover key, or `recover()`, sets such a
car, or one that was a wreck, down on the nearest road lane of the ambient network (within 80 m,
at the lane's point or a few meters along it where the car fits under open sky, clear of walls and
other cars), nose along the lane, upright and at rest. Righted where it lay, a car wedged against a
wall drove off nowhere. A whole car already on its lane stays where it is.

A host that keeps its vehicles between visits keeps their damage too: `damage.parts` names each
damaged part (the type's collision part id) with its `integrity` (0–1) and whether it is `detached`.
Hand it back, with an aircraft's `crashed`, as `spawn`'s `damage` and the vehicle is placed as it
was: parts that broke off are left off (no debris falls), the rest keep their integrity, and a
crashed aircraft cannot fly until it is recovered or repaired. A car is placed on its wheels. Part
ids the type does not have are ignored, and the damage is put on once, when the vehicle is first
placed.

```ts
const saved = view.vehicles.pose(plane)?.damage;   // { broken, crashed, overturned, parts }
// … a reload later
view.vehicles.spawn({ id: plane, type, latitude, longitude, heading,
  damage: saved && { parts: saved.parts, crashed: saved.crashed } });
```

Owned vehicles differ from the car `setMode('drive', { vehicle: true })` adds: they survive
stepping out, forced exits and re-anchors, and they are never removed by the view. The registry
is geographic: a vehicle whose ground has not streamed (parked out of view) is placed when the
viewer gets there, and after a long trip rebuilds the frame every owned vehicle is placed again
from its last known place. An aircraft spawned `airborne` flies once; after a re-anchor it is parked
where it was. `vehiclechange` reports `placed`, `boarded`, `left` (read `pose()` then to persist
where it was parked), `painted`, `removed`, `repaired`, `recovered` and `blocked` (no room within
30 m of the spot; the view retries every few seconds). `type` must be a car (`vehicle`) or aircraft type from the content
packs; `spawn` throws otherwise, and when the id is already taken. `setMode('drive' | 'fly', {
board: id })` is the same boarding through the mode API. The entities pack's cars and the OH-6
carry a `passenger` seat and the P-51D a rear seat, so a companion can ride along (see
[Actors](#actors-companions-and-npcs)).

### Trains

Mounted with `trains: true`, the view reads the railway lines of the feature tiles into a track
network as they stream (`EarthRailNetwork`, the one [trains](vehicles.md#trains-in-an-earth-view)
run on in World Explorer), and `view.trains` puts trains on it. Without the option `view.trains` is
undefined.

```ts
const view = await mountEarthView({ ...options, trains: true });
view.jumpTo({ latitude: 35.2078, longitude: -118.5405, range: 600 });
// Ask again until the track there has streamed: undefined, with `message`, until then.
const id = await view.trains.spawn({
  kind: 'freight',
  latitude: 35.2078,
  longitude: -118.5405,
  heading: Math.PI / 2,
  radius: 400,
});
if (id) view.trains.ride(id); // as a passenger: an engineer drives
view.trains.status(); // the train ridden: speed, line, next stop
```

`spawn` takes the nearest suitable track within `radius` meters (default 2,500) of the place, the
way along it nearest `heading`, and makes up a consist for `kind` (`freight`, `passenger`,
`light-rail`), or takes `cars` front to back (`{ type, color }`, rail entity types). Rolling stock a
lazy type library has not read yet is read first. `ride(id)` switches to drive mode in a passenger
seat while the train's engineer drives at line speed, slowing for curves, stopping at stations and
turning back at the end of the line (a freight train's passenger rides in the lead cab);
`ride(id, { role: 'driver' })` puts the viewer at the controls. The director films the train the
viewer rides like any vehicle (`view.stage.film`), framed by its lead unit, and recordings keep
every car.

Trains [couple, push and derail](vehicles.md#coupling-collisions-and-derailments). Touch cars at up
to 3 m/s (7 mph) to couple to them. Faster, they are knocked along the track, and from 8 m/s (18 mph)
cars leave the rails. So do trains that take a curve too fast or run off the end of a line at 5 m/s
(11 mph) or more; `status().hazard` warns the driver of either. At the controls **C**, or `view.trains.uncouple()`, lets go of the cars the
locomotives push, or when there are none the cars behind them. **Backspace**, or `view.recover()`,
puts derailed cars around the train back on the track once they lie still. `status().event` says
what just happened, for a HUD, and `message` events explain a key that did nothing.

`remove(id)` takes a train away. Trains are not kept through a re-anchor of the view to a
far place.

### Actors: companions and NPCs

```ts
const guide = view.actors.add({
  id: 'guide',
  figure: { preset: 'human.adult', height: 1.66, palette: { top: '#b0553a' } }, // or { type }
  latitude, longitude, heading,
  behaviour: { kind: 'follow', target: 'viewer' },
  interactable: true,
});
view.actors.setBehaviour(guide, { kind: 'goTo', to: { latitude, longitude, heading } });
view.actors.lookAt(guide, 'viewer');      // a place, 'viewer', { actor: id }, or null
view.actors.setIk(guide, { 'hand.r': [-0.25, 1.9, 0.2] }); // a raised hand; null lets go
view.actors.setExpression(guide, 'happy'); // or { smile: 0.4, browsUp: 0.2 }; null lets go
view.actors.pose(guide);                  // { latitude, longitude, altitude, heading, speed, mode, behaviour, mounted?, placed }
view.on('actorchange', ({ id, change, reason }) => {
  // added | arrived | boarded | alighted | stuck | teleported | removed
});
```

Actors are characters the host keeps: a companion who follows the viewer, a guide waiting at a
door, a passenger. Each is a [figure](figures.md), placed by latitude and longitude once the ground
there has streamed (`pose().placed`), and kept, like owned vehicles, through drives and re-anchors
until `remove(id)`. A behaviour decides what it does:

| Behaviour | What the actor does |
|---|---|
| `{ kind: 'idle' }` | Stands, turning toward its `lookAt` target when that is behind it. The default. |
| `{ kind: 'wander', around, radius?, on? }` | Strolls within `radius` (default 20 m) of a place, pausing between walks: along the mapped footways (it stands when ambient life is off or no footway is near), or with `on: 'ground'` to spots anywhere on the open ground, as a dog in a park or sheep in a field do; a ground stroll that runs into something picks another spot. An override's actors take `on` where `view.overrides.features.groundWander` is true. |
| `{ kind: 'follow', target, distance?, jogBeyond?, teleportBeyond? }` | Keeps `distance` (2.5 m) behind the viewer on foot or another actor (`{ actor: id }`), jogs past `jogBeyond` (8 m), and teleports behind the target past `teleportBeyond` (60 m; `Infinity` never). |
| `{ kind: 'goTo', to, arriveWithin?, pace? }` | Walks to a place, emits `arrived` within `arriveWithin` (1 m), then idles facing `to.heading`. `pace` is how fast, m/s: a walk (1.5) unless given, 4 at most, and a jog above a walk. It goes in a straight line: a host that knows a way round sends it point by point. |
| `{ kind: 'board', vehicle, seat?, force?, running? }` | Walks to the door nearest the seat and sits: `seat` names one, otherwise the first free `passenger` seat. An aircraft is boarded with its engine stopped, or with `running` while it stands on the ground with its engine on (a helicopter under a turning rotor). `force` seats it at once, from anywhere and whatever the vehicle is doing. |
| `{ kind: 'ride', seat? }` | Sits on a [ride](rides.md)'s seat at once (rides never stop): `seat` names one (an `EarthRideSeat.id`), otherwise the free seat on the viewer's own mount when the viewer rides, then the nearest on that ride, else the free seat nearest the actor. |
| `{ kind: 'alight' }` | Steps out by the vehicle's exits once it has stopped, then idles; off a ride, stands on the ground under the seat. |

`setIk(id, goals, bend)` holds a hand where the host says, in the actor's own frame (metres, +x its
left, +y up from its feet, +z ahead), with the way each elbow bends, until it is given `null`: the
figure's IK, as a set piece's gestures use it (`gestureFrame` in `@bendyline/molen-stage`). Not on an
actor that sits.

`setExpression(id, expression)` has an actor's face show something, by name or as weights per movement
([Expressions](figure-looks.md#expressions)): it eases in over about a third of a second, on foot or
seated, and the actor blinks now and then from then on. `null` eases back to the face its body was
built with. The face is drawn while the actor is near the camera (within about 100 m), on a body of its
own with morph targets, about 1 MB each, so give it to whoever the viewer is talking to rather than to
everyone. A replay shows the faces as built.

`lookAt` a place turns the head toward eye height over the ground there, or to the place's `altitude`
(metres above the sea) where it has one: up at a tower. Only a point within 30 m turns it, so for
something across town name a point nearer by on the way to it.

Actors step up curbs and the edge of a lawn beside a pavement, as the viewer does
(`EARTH_ACTOR_FEATURES.stepRise`, 0.35 m). `EARTH_ACTOR_FEATURES` says what actors can do before a view
exists: `expressions`, a `goTo`'s `pace`, and that.

`stuck` carries a reason: `blocked` (a goal and no progress for three seconds), `target-mounted`,
`no-vehicle`, `no-seat`, `moving` (the vehicle has not stopped) or `unreachable`. Each is reported
once when it starts; the actor keeps trying. A follower whose target climbs into a vehicle stands
still and reports `target-mounted`, which is the host's cue:

```ts
view.on('actorchange', ({ id, change, reason }) => {
  if (change === 'stuck' && reason === 'target-mounted') {
    const vehicle = view.interactable().id;   // aboard, the vehicle the viewer is in
    if (vehicle) view.actors.setBehaviour(id, { kind: 'board', vehicle });
  }
  if (change === 'alighted') view.actors.setBehaviour(id, { kind: 'follow', target: 'viewer' });
});
view.on('modechange', ({ mode }) => {
  if (mode === 'walk' && view.actors.pose('guide')?.mounted)
    view.actors.setBehaviour('guide', { kind: 'alight' });
});
```

A seated actor rides along in the vehicle's seat (`mode: 'sit'`, `mounted: { vehicle, seat }`) and
is drawn sitting there. It waits in its seat whatever its behaviour until `alight`; boarding another
vehicle needs an `alight` first. When the vehicle is removed it stands where the vehicle was
(`alighted` with reason `vehicle-gone`). An actor seated in an owned vehicle is seated again when a
re-anchor places that vehicle again. A passenger never drives and does not start an engine sound.

On a ride the viewer's followers stand and report `target-mounted` too (the viewer's `vehicle` is
then its seat id), and `{ kind: 'ride' }` sits them beside the viewer. A riding actor's pose has
`ride` (its seat id) and `mode: 'sit'`, and its figure sits by its pelvis on the seat as it moves;
when the ride's scene goes away it stands on the ground under the seat (`alighted` with
`ride-ended`).

Actors walk straight at their goal; there is no pathfinding, so a building between an actor and
its goal leaves it `stuck`. The few nearest the viewer walk with the walker's capsule collision
against buildings and props; the rest move over the bare terrain, through walls, until they come
close. `mountEarthView({ actors: { activeRadius, maxActive } })` sets how many and how near (60 m,
4). Actors do not collide with each other or the walker, and ambient cars stop for them like for the
walker. `actors.adopt(pedestrianId)` turns an ambient pedestrian into an actor (see
[Promoting a pedestrian](ambient-life.md#promoting-a-pedestrian)). `actors.figure(id)` returns an
actor's body as a figure descriptor (a copy): an adopted pedestrian's too, so a host can draw that
person elsewhere (a portrait in its UI, see [Figure looks](figure-looks.md#expressions)) or add
them again after a reload looking as they did.

### Interaction

```ts
const view = await mountEarthView({ /* … */ interaction: { reach: 2.5, pedestrians: true } });
view.setInteraction({ pedestrians: false }); // change it later, e.g. only while a game runs
view.setInteraction({ pedestrianPresets: ['human.adult', 'human.elder'] }); // grown-ups only (null: everyone)
view.interactable();   // { kind: 'actor' | 'vehicle' | 'pedestrian' | 'elevator' | 'door' | 'portal' | 'ride' | 'host' | 'none', id?, distance?, open?, title?, to?, riding? }
view.on('interact', (interaction) => {
  if (interaction.kind === 'actor') {
    interaction.claim();   // the view does nothing else with this press
    talkTo(interaction.id);
  } else if (interaction.kind === 'pedestrian') {
    const id = view.actors.adopt(interaction.id);   // stop them and talk
    if (id) talkTo(id);
  } else if (interaction.kind === 'door' && !interaction.open && !hasKey) {
    interaction.claim();   // keep this door shut until the player finds the key
    say('Locked.');
  } else if (interaction.kind === 'portal' && !ticket) {
    interaction.claim();   // no ride up without a ticket
    say('Tickets at the kiosk.');
  }
});
```

The interact key (R, or F, or the right mouse button) emits `interact` first with what it found. On
foot that is the nearest of: a car or aircraft within reach of its door (aircraft can be boarded on
foot too), a boat within reach of its hull (one moored in a harbor too, or one under way that
has stopped for the swimming walker, under the `id` its drivable stand-in takes when boarded), a
building's door within 1.8 m and in front of the walker (`open` says whether it is
open), a landmark's [portal](#portals-landmark-doors-and-lifts) stop the walker stands at (`title`
says where it goes, e.g. "Elevator to Observation level"), a free seat of a [ride](rides.md) in a
scene whose entry is within reach (`title` names the ride), an interactable actor within
`interaction.reach` (2.5 m) of the walker's eyes and in sight, and, with
`interaction.pedestrians`, an ambient pedestrian. Standing in a lift, it is the `elevator`. On a
ride, it is the ride (`riding: true`: the key gets off). Aboard, it is the vehicle the viewer is in;
otherwise `none`. A handler that calls `claim()` synchronously
takes the press, and nothing else happens. Unclaimed, the view boards or leaves a vehicle as it
always did (or explains why there is nothing to board), opens or shuts a door (away from the
walker, so it never swings into them), takes a lift up a floor, takes a portal to its next stop,
and does nothing for an actor or a pedestrian. A door opens onto rooms that are built, waiting for
them if need be; see [Doors](building-interiors.md#doors).

#### The host's own offer

```ts
view.on('buildingchange', ({ building }) => {
  const terminal = building?.use === 'terminal' && building.where !== 'beside';
  view.setInteraction({ offer: terminal ? { id: 'departures', title: 'Departures' } : null });
});
view.on('interactablechange', (found) => {
  prompt.textContent = found.kind === 'host' ? `R · ${found.title}` : '';
});
view.on('interact', (interaction) => {
  if (interaction.kind === 'host' && interaction.id === 'departures') {
    interaction.claim();
    openDeparturesBoard();
  }
});
```

`interaction.offer` is something the host offers on the interact key: `{ id, title }`, set at mount
or with `setInteraction` and withdrawn with `null`. While walking with nothing else in reach, the
key's target is `{ kind: 'host', id, title }`: it is the lowest priority, so a door, a lift, a
portal, a vehicle, an actor or a pedestrian within reach wins. The `interact` event carries it like
any other kind, and unclaimed a press does nothing (no "No vehicle within reach"). On a touch device
the vehicle console's Use button takes the offer's title (its label and tooltip) while the offer is
the target, and is "Use" again otherwise.

`interactablechange` reports a change of what the key would act on (its `kind`, `id`, door state
or `title`), looked at up to ten times a second while a handler listens, in every mode: on foot,
and aboard (where it is the vehicle). Call `interactable()` for the state when you start listening.

> [!WARNING]
> `kind` gained `'host'`. A `switch` over `EarthInteractable['kind']` that the TypeScript compiler
> checks for exhaustiveness (a `never` default) no longer compiles until it handles `'host'`; one
> without a default falls through as it did for `'none'`.

### Portals: landmark doors and lifts

A landmark placement can declare `portals`: a door or lift with two or more stops, such as the Space
Needle's elevator from its north entrance to the 520 ft observation room. On foot, R at a stop takes
the walker to the next one (with two stops, the other; with more, up a level, wrapping). The touch
console's **Use** button and the gamepad's interact button do the same.

```ts
const view = await mountEarthView({ /* … */ portals: { shade: shadeElement } });
view.portals.list();   // [{ id: 'seattle.space-needle/elevator', landmark, kind, title, stops }]
view.portals.travel('seattle.space-needle/elevator', 'observation');   // from anywhere near it
view.on('transit', ({ transit, outcome }) => {
  // transit: { id, title, from?, to, phase: 'out' | 'wait' | 'in', shade, elapsed } while under way
  // outcome on the end: 'arrived' | 'cancelled'
});
```

The walker is never moved before the destination can hold them. The trip darkens `shade` (an
element over the canvas whose `style.opacity` the view sets; without one the view cuts), pins the
landmark at its street level of detail and waits until its floor is drawn at the stop, then sets the
walker on it facing the stop's `facing` and lifts the shade. A destination still not there after
`portals.timeout` seconds (10) is called off with a `message`, and the walker stays where they were.
The interact key does nothing during a trip, and `view.portals.cancel()` calls one off.

While the walker stands on an elevated stop's `area`, a collision-only floor just under the authored
one (and, with `rail`, an invisible wall round its edge) holds them up if the model is swapped for a
coarser level or hidden for a moment, and the pin keeps its street level drawn. Both are let go once
the walker leaves the area, takes the portal down, or is placed elsewhere. The sun's shadow map
centres on the walker's feet while they are more than 20 m above the ground there.

Stops are in native model metres, so they follow the placement's anchor, heading, scale and
resolved elevation; the fields are in [structure placements](../schemas/structure-placements.md).
`snap: 'ground'` stands a stop on the drawn ground at its X/Z. A stop more than 3 m up needs an
`area`, and must stand inside it. `{ id: 'observation', title: 'Observation level', position: [0, 158.5, -3],
facing: [0, -1], area: { circle: { radius: 17.6 }, rail: 1.5 } }` is the Needle's.

#### Riding an elevator's cab

An elevator with a `car` is ridden in view before the shade falls: the view builds its cab (brass
and glass, or a clear `glass` finish, from its `size`) on the lift line at the stop the walker left,
and moves it to the next stop over `seconds` (16), eased in and out. Going up, the camera first
watches it climb from outside (from `vantage`, or out in front of the line), then cuts inside the
cab, at its `eye`, looking out its front, where the walker can look round; going down, inside first.
The landmark is held at its street level of detail meanwhile. Then the shade falls on the last view
and the trip arrives as any other. The view key or the interact key skips the rest of a ride
(`view.portals.skip()`). `transit.phase` is `ride` while it runs, with `shot` `outside` or `inside`.

```json
"car": {
  "path": [[0, 0, -3.4], [0, 158.5, -3.4]],
  "facing": [0, -1],
  "size": [2.7, 3.4, 1.9],
  "eye": [0, 1.6, 0.45],
  "seconds": 16
}
```

`path` holds the cab floor's centre at each stop, in stop order; `facing` is where its front looks
(its back, toward the shaft, is closed). A trip a host starts with `travel` rides the cab when it
names the stop it leaves from, `travel(id, 'observation', { from: 'base' })`, wherever the walker
stands. Without `from` it has no stop to leave and fades as before; so does an `instant` one.

`EarthPortals` in `@bendyline/molen-earth/client` is the same machinery for a host that runs its own
walk loop (World Explorer does): `bind` it to the stream's root and the worldgen renderers'
`structureFrames` and `pinStructure`, call `reach` for a prompt, `use` on the interact key, and
`update(dt, walker)` before walking each frame.

### Where am I: streets and places

```ts
let shown = '';
setInterval(() => {
  const camera = view.getCamera();           // in drive and fly, the vehicle's own point
  const here = view.locate({
    latitude: camera.latitude,
    longitude: camera.longitude,
    heading: view.vehicleStatus()?.heading, // the road along it wins at a junction
  });
  // { street?: { name?, ref?, class, subclass?, distance },
  //   locality?: { name, kind, population?, latitude, longitude, distance, extent, within },
  //   district?: { …the same } }
  const place = here.locality ? `${here.locality.within ? '' : 'Near '}${here.locality.name}` : '';
  const text = [place, here.district?.name, here.street?.name ?? here.street?.ref].filter(Boolean).join(' · ');
  if (text !== shown) hud.textContent = shown = text;   // "Seattle · Fremont · Aurora Avenue North"
}, 1000);
```

`view.locate` says where a place is in words, from the terrain package's own map tiles, with no
geocoding service behind it:

- `street`: the nearest road with a name or a route number within `streetRadius` meters of its
  edge (default 30; `distance` is 0 on the road). Railways, ferries, runways and tunnels are not
  streets. Pass the viewer's `heading` and, at a junction, the road running that way wins over the
  cross street, so a moving viewer's street holds steady past side streets. Pass `street: false`
  where no street is wanted (an aircraft in the air): the lookup then loads nothing.
- Basemaps drop minor streets' names below their last zoom: Protomaps' zoom 13 names main roads
  only, so a package whose feature tiles end there cannot name a side street. Give the package a
  `features.buildingDetail` level (see [Terrain](terrain.md)) and the street comes from that
  level's roads. Where the view draws tiles at that level (a pyramid declared down to it, near
  the camera), they carry those roads and answer directly. Elsewhere (a pyramid stopping short of
  the detail level, or an orbit camera far up) `locate` loads the detail level's tiles around the
  place, at most the 3 × 3 around it and 16 in all, keeping the most recently used. Those are the
  tiles the view read for buildings, so the bytes usually come from the byte cache, and only the
  roads are decoded, on the semantic worker. Until a tile arrives, or where the detail level has
  no roads, the finest rendered feature tile holding the place answers. Ask again a moment later;
  a HUD on a one-second timer picks the side street up on its next tick.
- `locality`: the settlement the place is in, or else the one whose edge is nearest (within three of
  its extents and 10 km), with `within` saying which. The map labels a settlement with a point, not an
  outline, so `extent` is an estimate from its kind and population (`placeExtent`: 1.2 km for a
  village, about 13 km for a city of 700,000). Inside more than one, the place belongs to the one it
  is most central to for its size. The labels are read around the place, wherever the camera looks:
  the first lookup in a new area loads the feature tiles at zoom 12 within 3 km, labels only (25-150
  KB each, one to four of them), and where none of those settlements holds the place, zoom 8 for a
  city labelled farther off. Until they arrive a place in no settlement known yet has no `locality`,
  rather than a guess at the one it is near, so ask again a moment later.
- `district`: the suburb, quarter or neighbourhood whose label the place is within, when the map has
  one.

Labels come with the terrain package's `poi` features (see [Terrain](terrain.md)); a package
without them gets streets only. The labels of tiles the view draws count too, and are remembered
after their tiles leave. A lookup takes well under a millisecond in a dense city, but it reads
map data: call it on a timer or a key press, not every frame. The view's frame changes on a
re-anchor; the remembered labels start again with it.

### Buildings: what stands here, and where the walker is

```ts
view.buildingAt({ latitude, longitude, radius: 6 });   // the nearest building or landmark, or undefined
view.buildings({ latitude, longitude, radius: 300, match: ['terminal', 'aeroway=terminal'], minArea: 1000 });
view.walker.building();   // { …hit, where: 'inside' | 'footprint' | 'beside' } | undefined
view.on('buildingchange', ({ building, previous }) => {
  if (building?.use === 'terminal' && building.where !== 'beside') showPrompt('R · Departures');
  else hidePrompt();
});
```

A hit (`EarthBuildingHit`) is the mapped footprint or placed landmark: `kind`, `id` (the map
feature's, stable while its tile streams), `name`, `class` (the map's finer class when it has one),
`outlines` and `bounds` in `[longitude, latitude]`, `height` and `levels` where the map has them,
`distance` (meters from the place asked about; 0 inside the footprint) and:

- `top`: how high what is drawn there reaches, in meters above sea level: the roof of the building or
  of its highest part, whether the map gives a height or worldgen chose one, or the top of a
  landmark's model, which has no `height`. Less `view.groundHeight(latitude, longitude)` it is the
  height over the ground at a place, for a marker or a label above a roof. Like `use`, it is there
  once the building's tile has been generated.
- `area`: the plan area in square meters, courtyards excluded, every piece of a footprint a tile edge
  cut counted.
- `tags`: the map tags the footprint kept, such as `building`, `building:use`, `aeroway`, `amenity`
  and `shop` (molen's own `molen:` tags are left out).
- `use`: what worldgen argued the building is for, from the map around it: `station`, `terminal`,
  `mall`, `hotel`, `school`, `office` and the other uses of the
  [building generator](worldgen.md). It is there once the building's tile has been generated.
- `land`: the land the building stands on, as worldgen read the map's land cover for it
  (`aerodrome`, `residential`, `commercial`, `industrial`…), the same reading the generator's styles
  and uses rest on. Like `use`, it is there once the tile has been generated, and only where land use
  is mapped. A host can tell an airside building from one across the road with it, even where the
  map does not say what the building is.
- `interior`: present only where a walker can go in, with the `profile` its rooms are laid out by,
  whether they are `loaded` (built as a walker comes near), and the `door` nearest the place asked
  about (`id`, `latitude`, `longitude`, `heading` of the way in, `open`, `locked`). See
  [Building interiors](building-interiors.md#asking-about-a-building).

`view.buildings(query)` keeps the buildings within `radius` meters (default 30, at most 2,000) whose
class, use or a tag value is one of `match` (case-insensitive; `key=value` matches a tag exactly; a
landmark matches by its title), at least `minArea` square meters, and enterable or not with
`enterable`, nearest first or largest first (`sort: 'area'`), at most `limit` (16). Answers come
from the tiles streamed now: before the map round a place has streamed, and without content packs,
they are empty.

`view.walker.building({ reach })` is the building the walker is in or beside, within `reach` meters
of their feet (6): `where` is `inside` in its rooms, `footprint` within its mapped plan where there
are no rooms (or they are not built yet), `beside` outside it. It is synchronous and cheap: each
tile's footprints are indexed the first time a tile is asked about, and the index goes with the tile.
While a handler listens, `buildingchange` looks about four times a second on foot and reports a
change of building, or of where the walker is in it, once, with the `previous` one; leaving walk
mode reports `building: undefined`.

#### Finding buildings before they stream

```ts
const [terminal] = await view.findBuildings(
  { latitude, longitude, radius: 2_000, match: ['terminal'], sort: 'area', limit: 1 },
  { signal, timeoutMs: 15_000 },
);
```

`view.findBuildings(query, { signal, timeoutMs })` answers the same query as `buildings`, but for
the map round a place the view has not built yet, such as an airport's terminal a kilometer or two
from where the camera is. It reads the terrain package's `features.buildingDetail` tiles round the
place itself (through the byte cache when the view has one, decoded on the semantic worker), finds
each building's plan area and tags, argues its `use` with the same rules the generated buildings
get (a `terminal` among them, from the land use in the package's feature tiles), and joins the
pieces a tile edge cut by their map id. Buildings the view has already generated at that level
come from the view, with their `interior`; the others have none, since doors and rooms exist only
once a building is generated. Without a building-detail level it answers as `buildings` does.

It waits out a re-anchor and answers for the view's current terrain region: after a far
`walker.place`, ask once `whenPlaced` (or `whenIdle`) resolves. A radius of 2 km reads a few dozen
tiles; the search rejects when `signal` aborts and after `timeoutMs` (20 s) of wall time, with a
`TimeoutError`.

A view that lacks an event never fires it: `view.on('buildingchange', …)` on an older engine
subscribes to nothing and returns its unsubscribe, so a host can listen without checking the version.

### Overrides: replacing mapped places

```ts
const warehouseYard: EarthOverride = {
  id: 'needle-yard',
  // The rectangle to replace: its center, and its width and depth in meters.
  area: { center: [-122.3493, 47.62051], size: [150, 110], heading: 0 },
  clear: { roads: false },             // what goes; see the table below
  surface: 'plaza',                    // the ground left behind
  buildings: [
    { id: 'shed', rect: { center: [-40, -20], size: [56, 36] }, height: 10, use: 'warehouse' },
    { id: 'office', outline: [[-59, 22], [-33, 22], [-33, 38], [-59, 38]], levels: 2, wall: '#d8d2c4' },
  ],
  models: [
    // Stood on the highest ground under its 12 m by 12 m base rather than at its origin.
    { id: 'tank', asset: 'my.host.tank', position: [-40, 44], ground: { footprint: [12, 12], fit: 'max' } },
  ],
  props: [
    { id: 'lamp', kind: 'street_lamp', position: [-70, -50] },
    { id: 'oak', kind: 'tree', position: [20, 48], height: 11 },
  ],
  ground: [{ id: 'lawn', surface: 'grass', rect: { center: [40, 0], size: [50, 40] } }],
  paths: [{ id: 'walk', kind: 'footway', points: [[-75, 10], [10, 10], [40, -30]] }],
  actors: [
    { id: 'foreman', figure: { preset: 'human.adult' }, position: [-8, -6] },
    { id: 'visitor', figure: { preset: 'human.adult' }, position: [0, 10], behaviour: { kind: 'wander', radius: 30 } },
  ],
  vehicles: [{ id: 'van', type: 'molen.entities.vehicle.sedan', position: [-22, 44], heading: Math.PI / 2 }],
  // A scene of the open content packs, by name; or { load: (signal) => loadMyScene(signal) }.
  scene: { ref: 'ferris-wheel', position: [40, 0], groundFootprint: [12, 6] },
};

const view = await mountEarthView({
  /* … */
  overrides: [warehouseYard],          // there from the first frame, or:
});
view.overrides.set(warehouseYard);     // add it, or replace the one with this id
await view.overrides.whenApplied();    // the replacement is on screen
view.overrides.remove('needle-yard');  // the mapped place comes back
view.on('overridechange', ({ state, ids }) => { /* 'pending', then 'applied' */ });
```

An override replaces one rectangle of the mapped world with a place of the host's own: the
rectangle is cleared, and the override's buildings, models and props stand there instead. Pass
overrides at mount, and add, change and remove them while the view runs with `view.overrides`
(`set`, `remove`, `get`, `list`, `clear`). They are geographic, so they stay through re-anchors.
`set` throws, changing nothing, when an override is invalid.

Everything inside an override is laid out in its own frame: meters from the rectangle's center,
`[x, z]` with +x east and +z south, turned by the area's `heading`. Every heading is a compass
heading in radians, clockwise seen from above, and each one inside the override adds to the
area's. `mapOverridePoint(frame, [x, z])` gives the `[longitude, latitude]` of a point of that
frame, for anything the host places beside the override itself. `area` may instead be
`{ bounds: [west, south, east, north] }`. A rectangle is 1 to 2000 m a side.

`area` may also be a corridor, `{ line: [[longitude, latitude], …], width }`: the ground within
half of `width` (1 to 200 m) of a line of 2 to 256 points, for a race course, a ski run or a
parade route (`features.corridors`). Everything the table below says about the rectangle then
holds for the corridor, corners rounded, and a line that ends where it starts is a loop that
leaves the ground inside it alone. Its frame is north up with the origin in the middle of the
line's bounds, which may be up to 5000 m a side; paths are cut at those bounds rather than at the
corridor's edge. Only the tiles along the line are built again when it is set or removed.

`clear` says what leaves the rectangle:

| Flag | Default | Removes |
|---|---|---|
| `buildings` | `true` | Mapped footprints at least half inside the rectangle. `'clip'` cuts every footprint at its edge instead. |
| `landmarks` | `true` | Catalogued landmark models anchored in it. |
| `vegetation` | `true` | Land cover, scattered plants and mapped trees. |
| `props` | `true` | Mapped street furniture. |
| `parking` | `true` | Parking lots, their aisles and driveways, and the cars parked there. |
| `roads` | `false` | Roads and paths whose center line is in it, cut at its edge. |

`surface` is the ground left behind: `ground` (the default), `grass`, `paved`, `plaza`, `gravel`,
`bare` or `sand`. With `vegetation: false` the mapped ground stays as it is.

What stands there:

- **`buildings`** are generated by the same generator as the mapped city, from a footprint
  (`rect`, or an `outline` ring) and a `height` or a number of `levels`. They get the city's detail
  levels, interiors and collision. `use` names what the building is as map data would
  (`warehouse`, `school`, `house`) and picks a look; `style` names an architecture style of the
  style pack outright; `wall` and `trim` are `#rrggbb` colors. At most 64 an override.
- **`models`** are placed whole. `asset` is either a structure asset id of the style pack (any
  catalogued landmark, streamed with its detail levels) or a ref of the host's own. A ref the
  packs do not carry is loaded as a GLB through the mount option `overrideAssets`
  (`{ load(ref), loadText(ref) }`), or through `content` when the model is in a content pack the
  host opened. A host's own model is drawn at one detail level, from tile level 13 by default: use
  static meshes in meters, +Y up, the origin on the ground and the front toward +Z, without Draco,
  meshopt or KTX2 compression, at most 32 MiB and 300,000 triangles. At most 16 an override.
  A model stands on the ground at its `position` (`ground: 'origin'`, the default). On sloping
  ground give it `ground: { footprint: [width, depth], fit }`: the view samples the ground nine
  times over that rectangle of the model's own x and z (its corners, edge centers and center,
  turned with the model) and stands it on the highest (`'max'`), the mean or the lowest
  (`'min'`). With `'max'`, author a buried plinth so its low side does not float.
  A model that draws something below its origin (a pool, a sunken bowl) gives `groundCutout`:
  1 to 64 rings in its own x and z (meters, turned and scaled with it) where the terrain is cut
  away while it is drawn (`features.modelGroundCutout`). Still water in a model is a material with
  the glTF extras `molenWater: true` (a flat surface): the walker passes through it, wades where
  the model's own floor is shallow and swims where it is deeper than the walker's chest (1.25 m
  for an adult), as in the terrain's own water (`features.modelWater`). Unlike map water, whose
  bed is made up from its shores, a model's water keeps the floor the model draws.
- **`props`** are small things drawn many at a time: a `kind` (`tree`, `street_lamp`, `bench`,
  `bike_rack`, `charger`) or a `model` ref with an optional `scale` and `color`. At most 1024.
  A plain box, `{ model: 'builtin:box', scale: [width, height, depth], color }`, stands on the
  ground at its position: a fence panel, a post, site hoarding, anything thinner than the 1.5 m a
  generated building needs on each side (narrower footprints are not built). It is as solid as it is
  drawn: walkers and vehicles stop at it, so a row of them is a barrier across a road.
  `features.boxProps` says a view takes it.
- **`ground`** patches lay another surface inside the cleared rectangle: a sandpit, a lawn, a
  plaza, or a sports pitch (`surface: 'pitch'`, `features.pitches`), drawn as molen draws a mapped
  pitch: its ground and the line markings of the game its shape gives away (a court 20 to 45 m
  long is tennis or basketball, a field from 45 m football, a quarter-circle fan with straight foul
  lines a ball diamond). Each has a `surface` (as `surface` above) and a `rect` or an `outline` ring; it is cut at
  the rectangle's edge, and a patch declared later lies over an earlier one. No plants are
  scattered on a patch. With `clear.vegetation: false` the mapped ground stays around the patches
  and gives way under them. At most 64.
- **`paths`** are laid as mapped ways are: `kind` is `footway`, `path`, `cycleway` or `service`,
  `points` its center line (2 to 256 points, cut at the rectangle's edge) and `width` meters
  (default 2.4 for a path, 4.5 for a service road). They are drawn, ambient walkers walk the
  footways and paths, and an actor that `wander`s strolls them. Like mapped ways, they join the
  network where they cross a way of their kind or end on one. At most 64.
- **`boards`** are free-standing signs, drawn as the map's roadside boards are: a panel with a
  face each way on a low frame (`mount: 'stand'`, the default), two legs (`posts`), a mast
  (`pole`) or a plinth (`pylon`), `size: [width, height]` (each 0.2 to 12 m), `clearance` (its
  lower edge above the ground, default by mount) and a `frame` color. `heading` turns the first
  face as a prop's front turns. Each face is a `BoardFace`: lettering (`text`, a `font` role or
  face id, `letterSpacing`, a `second` line), a pictogram (`icon`), an `accent` band, a `foot`
  strip with its own lettering, one large pictogram (`art`), or a host's own picture: `graphic`,
  colored polygons in a unit box with its `aspect` (the shape of a livery graphic, so one logo
  serves a sign and a vehicle), fitted to the panel without stretching and drawn as colored
  triangles, sharp up close. `mount: 'wall'` is a sign flat on a wall: a thin panel with one
  face and no structure, hung at its `clearance` (default 2.4 m). Place it a few centimeters out
  from the wall of one of the override's buildings, its `heading` looking away from the wall
  (`features.wallBoards`). Boards stand on the finest tiles only, like roadside boards, and
  need the view's sign lettering (the Earth pack's glyph atlas); a view without it draws none.
  At most 16. `features.boards` and `features.boardGraphics` say a view takes them.

  ```ts
  boards: [{
    id: 'gate-sign', position: [3.3, -13.2], heading: Math.PI, size: [1.6, 0.72],
    frame: '#1f7a7a',
    faces: [{ plate: '#fbf8f1', ink: '#1f7a7a', graphic: logo,
              foot: { text: 'Plateau Park', plate: '#1f7a7a', ink: '#ffffff' } }],
  }]
  ```

A change does not flash. The view goes on showing what stood there, emits `overridechange` with
`state: 'pending'`, builds the map tiles around the rectangle again, swaps them in, and emits
`applied`; `whenApplied()` resolves then. Ambient traffic on a rebuilt tile starts over, so its
cars are gone for a second. A walker who ends up inside a building that appeared is stood just
outside its nearest wall.

The bundles come and go with the override. `actors` become [actors](#actors-companions-and-npcs)
and `vehicles` become [owned vehicles](#owned-vehicles), each under the id
`<override id>/<its id>`, so `view.actors.setBehaviour('needle-yard/foreman', …)` and
`view.vehicles.board('needle-yard/van')` reach them. `scene` is registered as a
[diorama](dioramas.md) standing on the rectangle, as `<override id>/scene`. It names a scene of
the open content packs by `ref` (plain data: `ferris-wheel`, or `<pack id>/<name>`; see
[Scenes by ref](dioramas.md#scenes-by-ref)), with an optional `config` handed to it, or loads one
with the host's own `load`; give one of the two. `view.dioramas.scenes()` lists the refs the view
can play. `enterDistance`, `exitDistance` and `holdDistance` (loaded and drawn but paused from
afar, as a Ferris wheel seen across town) are the diorama's. It stands 0.15 m above the highest of
nine ground samples over `groundFootprint` (half-extents, default half the rectangle); `groundLift`
changes that height (`features.sceneGroundLift`). A scene drawn in the frame of one of the
override's models (a train on a model's track, a show on its stage) gives the model's ground
footprint halved and `groundLift: 0`, and then stands exactly where the model does with
`ground: { footprint, fit: 'max' }`. A ref the view cannot play (unknown, or a scripted scene in a view mounted with
`dioramas: { allowScripts: false }`) does not refuse the override: its scene fails as it would
load, reported through `onError` (context `diorama <override id>/scene`), and the rest of the
place stands. Setting an override
again keeps the entities whose declaration did not change as they are (a car that was driven off
stays where it is), replaces the changed ones, and replaces them all when the area moved or
turned.

`view.buildingAt({ latitude, longitude, radius })` answers "what building is here": the mapped
footprint or landmark at a place, or the nearest within `radius` meters (default 6), with its
outline, bounds, name and class (see [Buildings](#buildings-what-stands-here-and-where-the-walker-is)
for the rest of a hit). Use its `bounds` to size the rectangle that replaces it. A building an
override placed comes back with `override` set to that override's id.

Overrides are plain data apart from `scene.load` and `scene.active`, and
`molen/map-overrides@1` documents hold them, a scene by `ref` included:
`{ "format": "molen/map-overrides@1", "overrides": [ … ] }` validates with `molen validate` (see
the [schema](../schemas/map-overrides.md)).

A host that composes overrides as data and must also run against an older view reads
`view.overrides.features` (before mounting, `EARTH_OVERRIDE_FEATURES` from
`@bendyline/molen-earth/client`, and `content.dioramaScenes` for the refs):
`{ sceneRefs, ground, paths, modelGround, maxProps, boxProps, boards, boardGraphics, wallBoards,
groundWander, modelGroundCutout, modelWater, pitches, sceneGroundLift, corridors }`. A view
without the property takes none of those: no scene by ref, ground patches, paths or model ground
fit, and at most 256 props. Leave out what a view does not take, rather than have it refuse the
override.

Limits of this version:

- The terrain is not reshaped. Buildings are fitted to the ground as mapped ones are, and a model
  stands on the ground at its origin or on its footprint's highest, mean or lowest ground.
- Cleared roads leave their grading: the ground stays leveled where the road ran. Bridges,
  tunnels, railways, runways and taxiways are never cut, and traffic turns around at the new dead
  ends.
- An airport's stands and jet bridges go whole with the cleared buildings, with the aircraft and
  equipment round them. `view.survey` lists neither, so they do not keep a site from fitting.
- From high altitude a generated building is a plain block in a neutral color, as every building
  is at that distance.
- Vehicles the host owns elsewhere are not moved out of the way of a building that appears.

A host composing its own view from the pieces uses the same parts:
`createMapOverrideSet` and `withMapOverrideStructures` from
`@bendyline/molen-worldgen-earth/kernel`, `withMapOverrides` from
`@bendyline/molen-worldgen-earth/client` around the land-cover and feature renderers (inside
`withEarthAirports`, outside whatever observes tiles), and `bindMapOverrides` and
`bindMapOverrideEntities` from `@bendyline/molen-earth/client` to rebuild tiles
(`stream.refreshLayers`) and to add the bundles when the set changes. `EarthSiteSurvey` (a
feature-tile observer, chained inside `withMapOverrides`) with `surveyEarth` gives such a view a
`survey`, and `EarthOverridePreviews` its ghosts, both from `@bendyline/molen-earth/client`.

#### Fitting a site and previewing it

```ts
const fit = view.fitSite({
  seed: { center: [longitude, latitude], heading: walkerHeading + Math.PI },
  size: { min: [20, 20], preferred: [45, 35], max: [60, 50] },
  maxRelief: 3,
});
const ghost = view.overrides.preview(myPlace(fit.area), {
  state: fit.ok ? 'ok' : 'blocked',
  removals: fit.removes,
});
```

To put a place of the host's own in "the block ahead", `view.fitSite(request)` fits the largest
rectangle, up to a preferred size, inside one block around a seed point: it never crosses a road
or railway, covers no landmark, overlaps no other override, keeps off water and is refused on
steep ground. Its `area` is an override's `area`; `removes` lists the mapped buildings the
override would clear (by the map edit's own rule), `absorbs` the footpaths it takes in, and
`blockers` every reason it cannot stand. `view.survey({ latitude, longitude, radius })` is the map
it reads: every way as drawn, water, buildings, landmarks (loaded or not) and the overrides set.
`view.overrides.preview(override, options)` draws a translucent ghost of an override before it is
set: its rectangle on the ground, its buildings, models and props, and the buildings in `removals`
in red, never solid to walkers or vehicles. See [Site fitting](site-fitting.md); the fitter alone
is the pure `@bendyline/molen-earth/sites`.

A saved set of overrides may hold one that no longer validates. Mount with
`onInvalidOverride: 'skip'` to report such an override through `onError` (context
`map override <id>`) and mount with the others, rather than refusing the mount (`'throw'`, the
default); `validateEarthOverride(override)` checks one without setting it.

## Weather and snow

`weather` at mount, and `view.setWeather(data)` afterwards, set the one
[`weather`](weather.md) component the whole view shares. The sky draws its clouds, precipitation
and haze; vehicles feel its wind and its wet or snowy grip; and its `snowCover` lays snow above a
snow line (in meters above sea level): the ground, roofs and trees whiten, the walker and the
host's actors wade more slowly, cars bog down, and skis glide. `view.weather` reads it back, and
`setWeather(undefined)` clears it. Nothing is rebuilt, so a host can change it every frame.
Clouds drift and rain and snow fall on the view's own weather clock, which runs at real time
(whatever rate the [sky clock](#sky-clock-time-of-day) runs at), holds while the view is paused,
and is recorded in clips, so a replay shows the same clouds and the same fall.

```ts
view.setWeather({ ...weatherProfile('overcast'), snowCover: { level: 800 } });
```

See [Snow cover](snow.md) for the snow line, the depth and what each does to movement.

## Sky clock: time of day

Without a clock the sky is the style's, with its fixed sun. `skyClock` at mount, and
`view.setSkyClock(clock)` afterwards, show the sky at a host's instant instead: the sun, the
moon with its phase and the stars where they stood over the camera at `utcMs`, in the style's
dome palette and light. The haze takes the sky's horizon through dusk and night, and the street
lamps, lit windows, runway lights and night sounds come on as the sun goes down. The sky is
computed for the camera's place, in steps of about 100 m, so a long flight carries its own sunset
with it.

From then the view moves the sky on at `rate` sky seconds per second of its frame clock (default
1; 0 holds it): it holds while the view is paused or the page hidden. A host that keeps its own
time, a game day for example, calls `setSkyClock` again whenever its clock jumps or its rate
changes, and reads the view's back with `view.skyClock()` (`utcMs`, `rate`, and the sun's
altitude in degrees once the sky has been drawn). `setSkyClock(undefined)` goes back to the fixed
sun.

```ts
// A game day: four times real time from 6 pm in Seattle, held on the pause screen.
view.setSkyClock({ utcMs: Date.parse('2026-06-21T18:00:00-07:00'), rate: 4 });
pauseScreen.onOpen = () => view.setSkyClock({ utcMs: view.skyClock()!.utcMs, rate: 0 });
```

An instant outside 1901–2099 (`SKY_CLOCK_MIN_MS`, `SKY_CLOCK_MAX_MS`) or a rate below 0 or above
a day a second (`SKY_CLOCK_MAX_RATE`) throws a RangeError and keeps the clock as it was. Turning
the clock on or off swaps the sky's lights once (shadows come back at the current level), so a
host that knows at mount passes `skyClock` instead. A playback's clip carries its own sky and
ignores the clock while it plays.

## On the canvas, and in sight

```ts
view.project({ latitude, longitude, altitude: 1.8 });   // { x, y, visible } in canvas CSS pixels
view.lineOfSight(from, to);                              // true when nothing loaded stands between
```

`project` says where a point on the map (`altitude` metres over the ground there, default 0) is on
the canvas this frame, and whether it is in front of the camera and inside the picture: where a
host puts a label or a speech bubble over a head. `lineOfSight` tests the segment between two such
points (`altitude` default 1.7) against what the walker could collide with around it (buildings,
walls, vehicles, the ground); points outside that neighbourhood read as clear. `project` is
undefined where the ground has not streamed. [Directed scenes](./earth-staging.md#directed-scenes)
use both.

## Screen effects

At the High and Ultra levels, and never with `lowMemory`, the view draws four effects over the
finished frame (WebGL):

- **Ambient occlusion**: corners, ledges, window recesses and the feet of walls lose the sky's
  light. The sun's is left alone.
- **Contact shadows**: grass, curbs, ledges and distant cars stand in a short shadow of the sun's.
- **Bloom**: the low sun, glints, and at night street lamps, signs and lit windows glow a little.
  It follows the sky clock: faint by day, stronger after dark.
- **Grade**: a little contrast, warmer light and cooler shade. A [camera lens](#camera-lens) brings a
  stronger one, which then stands in for this.

All are on by default. `screenEffects: { bloom: false }` at mount leaves one out (`occlusion`,
`contactShadows`, `bloom`, `grade`), and `screenEffects: false` all. Markers are drawn after them, as
they are. A custom host has the same effects through `EarthViewEffects`, or through
[`Renderer.setAmbientOcclusion`](sky.md#ambient-occlusion),
[`Renderer.setContactShadows`](sky.md#contact-shadows), [`Renderer.setBloom`](sky.md#bloom) and
[`Renderer.setColorGrade`](sky.md#color-grade).

A fifth is off unless asked for: `screenEffects: { reflections: true }` has water, wet streets and
near windows reflect the buildings and lights in view
([`Renderer.setScreenReflections`](sky.md#screen-reflections)). It is a prototype, and does nothing in
browsers on Windows, which draw with Direct3D.

At the same levels the sun's shadows blur with distance from what casts them
(`Renderer.setShadowSoftness`, in the [sky guide](sky.md)).

## Camera lens

`cameraLens` at mount, and `view.setCameraLens(settings | false)` afterwards, put a lens on the
camera (WebGL): a shallow depth of field focused on what the Orbit camera looks at, a slight
vignette and one gentle grade, so a city seen from above reads like a photograph of a model (the
medium-fi guide's [signature](medium-fi.md#the-signature)). Depth of field and the vignette come in
over 0.7 s once the Orbit camera has rested for 0.4 s, looking at a place from 200 m or more, and
leave within 0.15 s when it moves, the mode changes or a flight begins. The grade stays in every
mode, so colors do not change as the camera does. Markers are drawn after the lens, sharp, and
still hide behind hills and buildings. The lens is drawn at the High and Ultra levels only, and
not at all where the renderer fell back to logarithmic depth.

`{}` takes `LENS_DEFAULTS`; every field can be set on its own:

| Field | Default | Meaning |
| --- | --- | --- |
| `blur` | 0.004 | The largest blur radius, as a fraction of the frame's height; 0 turns depth of field off |
| `falloff` | 1.2 | How quickly blur grows away from the focus: blur × min(1, falloff × \|1 − focus / distance\|) |
| `vignette` | 0.22 | How much the corners darken, 0 to 1 |
| `saturation` | 1.06 | 1 for none |
| `vibrance` | 0.22 | Extra saturation for muted colors only |
| `contrast` | 1.08 | An S-curve, 1 for none |
| `splitTone` | 0.5 | Warm light and cool shade, 0 to 1 |

```ts
view.setCameraLens({ blur: 0.006, vignette: 0.3 }); // stronger
view.setCameraLens(false); // off
```

`view.cameraLens` reads the lens asked for, with the defaults filled in. A value out of range
throws a RangeError and leaves the lens as it was. The lens runs after the world inside the
frame's float depth target, as screen effects do, so on a canvas whose own depth buffer is float
(Apple GPUs, SwiftShader) it draws the frame's buffers a second time while it shows. A custom host
has the same lens through `Renderer.setLens`, `Renderer.setLensFocus` and `Renderer.drawAfterLens`.

## Frames and long trips

Heights stay in meters. Horizontal distances are exact at the frame latitude and drift away from it
by about 1.75% × tan(latitude) per degree: 1% at 30°, 1.5% at 40°, 2% at Seattle's 47.6°, 3% at 60°
(see [terrain](terrain.md)). The view anchors its frame at the starting latitude. After a `flyTo`
of more than about a degree north or south, or after panning that far, it re-anchors: it rebuilds
the terrain stack in a new frame at the destination while keeping the viewer, input and markers.
Walking, driving and flying keep their frame, so a long flight north or south slowly stretches
distances by the same rule; return to orbit to re-anchor. With `terrainSource`, a longitude-only trip also checks
the destination's terrain region. `stats().frameLatitude` reports the current anchor.

## Content and packages

Without `content` the view still draws terrain, water, roads and extruded buildings. Content packs
add styled architecture, recognizable businesses, street furniture, trees and drivable cars:

- `openPacksFromIndex(indexUrl)` opens `molen.entities`, `molen.worldgen.default`, `molen.earth`,
  `molen.sky` and `molen.sounds` from a pack index you host.
- `loadEarthContent(packs)` reads them. A missing pack turns its feature off instead of failing.

Entity types come from every opened pack that provides `types` documents, merged into one
library with the entities pack first: pass your own pack's id in `ids` (for example
`[...Object.values(EARTH_PACK_IDS), 'my.app']`) and its figure or prop types sit beside the stock
cars and aircraft in `content.types`. A type id declared by two packs is an error that names both.
A type that fails its checks is left out, with any type that extends it, and reported through
`onWarning` (default `console.warn`); the rest still load.

Types are fully validated by default, which costs about half a second of main thread for the stock
aircraft and vehicles before a view can mount. A host that serves packs it built and validated
itself (`molen pack verify`, or `createTypeLibrary` in its build) can pass
`loadEarthContent(packs, { typeChecks: 'structure' })`: only what resolving relies on is checked,
and component fields this engine version does not know are kept instead of rejected.
`loadEarthContent` reads types, fonts, the style pack and the catalogs at once, so a large types
download does not hold up the rest.

**Packs built by a newer molen.** A pack outlives the engine that reads it: a page left open
across a deploy, an app that bundles this version, or a cached site meets packs a newer molen
built, and formats grow by adding optional fields. The view reads such packs rather than refusing
them. A key this version's schemas do not know is ignored, in pack manifests, the style pack
(styles, scatter, materials), landmark models, catalogs, fonts and atlases alike. A style, scatter
or material that still fails is left out with the rules that name it, and buildings fall back to
the default style. A pack that will not open at all (a network error, a newer manifest format) is
left out while the others open: `openPacksFromIndex` throws only when none of them opens. Each of
these is reported through `onWarning` (`openPacksFromIndex`'s and `loadEarthContent`'s; default
`console.warn`). A value this version does not know, such as a new enum member, still fails its
document, and a change an older engine would misread is published as a new format version, which
fails as it should. Authoring tools keep rejecting unknown keys, so a typo is still an error where
it can be fixed: in your own code, molen-schema's `validate(kind, doc, { unknownKeys: 'ignore' })`
and `parseIgnoringUnknownKeys(schema, doc)` read documents the same lenient way.

**Types are read as they are needed.** `content.types` is a library over a type catalog
(`molen/type-catalog@1`): every type's id, component names, small components and a summary (its
name, kind, size, seats, liveries: `earthTypeSummary(types, id)`), with each heavy type's
definition in a document of its own. Road vehicles, rail cars and boats (a few KB each, and the
specs that draw parked cars and yards) are ready when content loads; an aircraft's definition
(30–320 KB: livery graphics, flight model, signals) is read when one is about to be built. The
view does this itself: boarding, owned and airport aircraft wait on `EarthAircraft.stage`, ambient
traffic and staged shots load their type first. A host that reads an aircraft's components itself
calls `await content.types.ensure([id])` first (`isLoaded(id)` says whether it has;
`components(id)` throws for a type not loaded). Build a pack with its catalog by passing
`prepare: withTypeCatalog()` (from `@bendyline/molen-earth/type-catalog`, importable in Node) to
`buildPack`; a pack without one still loads, catalogued in memory. All 54 stock aircraft read up
front were 26 MiB of a page's heap in Chromium and several times that in WebKit; a flight now
reads two.

Storefront signs show the names the map gives their places, set from the `molen.earth` pack's
glyph atlas; Japanese names need the Kyoto glyph pack, `molen.glyphs.kyoto`, opened beside it (pass
its id in `ids`). Other scripts, and names no open pack can set, fall back to the map's English
name, then to a generic descriptor such as `EATERY`. `signNames: 'generic'` on `mountEarthView`
shows the descriptors everywhere, with no business name. On WebGL the view requests the
glyph pixels when it first renders the lettering. The backing faces can appear before the
letters. WebGPU loads the atlas while building the material. Custom hosts can use
`createStreamingSignMaterial` from `@bendyline/molen-worldgen/client` and dispose the
material to release its texture. See
[Names on signs](recognizable-places.md#names-on-signs).

`openPacksFromIndex(indexUrl, ids, fetchImpl)` accepts a host fetch implementation for the index,
archive opening and subsequent asset requests. Landmark model bytes are loaded as nearby
placements need them. Large packs require HTTP Range support to retrieve those bytes selectively:
serve range requests with `206 Partial Content` and a correct `Content-Range` header (expose that
header through CORS when hosting across origins). A server returning `200 OK` for a range request
uses the compatible whole-file fallback, which downloads the entire archive before models can
load. Packs below the small-pack threshold are intentionally fetched in one request.

The Earth pack's optional `landcover-patches` document applies reviewed ground cover within
bounded WGS84 outlines and colors. With worldgen enabled over geospatial vector land cover,
`mountEarthView` applies the patches to decoded tiles before host map overrides. Patches preserve
mapped water and physical cover by default. Within a generic park boundary, exposed rock can
override inferred park vegetation. A patch can also list the source classes its surface may
cover in `overlapClasses`, as the short grass on Monks Mound does. Elevation and navigation use the
host's data. The World Explorer uses the same adapter. The Gros Morne Tablelands use the native
plateau geometry with an ochre peridotite surface.

Use `nativePalettes` to adjust the appearance of an existing mapped land-cover feature.
Each entry matches an exact `featureId` and `class` inside WGS84 `bounds` in west, south,
east, north order. The `color` is sRGB hex. Optional `detail` gives brush and bare-ground
weights in the range [0, 1]. The original feature polygons, cover class and vegetation
remain in use. Samples outside the bounds follow the existing regional palette.

A patch with `vegetation: { kind: "wood" }` also supplies woodland to the worldgen plant renderer.
For an orchard, set `kind` to `"orchard"`, choose a `crop` from the ecology catalog, and give
`rowAngle` in degrees from east towards south in the range [0, 180). The renderer preserves the
field's identity across tile boundaries and uses the existing crop spacing and plant variants.
The patch cover's color is the planting's own, of its leaves rather than of the soil between rows.
List a generalized source class such as `garden` in `overlapClasses` to replace its cover only
within the planted outline. Keep the source footprint, photo date and planting approximations
in the site's review.

When a landmark models a plant inside a building, an authored vegetation patch can list its
exact source tree IDs in `suppressTreeIds`. The landcover layer skips these outdoor stand-ins
inside the patch outline. The feature layer retains the mapped tree records. The greenhouse
for Goethe’s Palm in Padua uses this to show the palm through the glass.

Use `vegetation: { kind: "authored" }` where a placed model supplies the crop or planting.
The patch paints the soil on the existing terrain and suppresses inferred planting for the
listed `overlapClasses` inside its outline. Stekník's hop trellises use separate soil covers
for the bare and planted fields within their mapped boundaries.

Planting rules match a cover's name word by word, so name a cover that must stay bare without
`garden`, `park`, `wood`, `grass` or another planted class: a cover called `book_garden_pavers`
is planted as a garden.
Paved classes match too: `plaza`, `square`, `pedestrian`, `pavement`, `footway`, `sidewalk` or
`parking` anywhere in the name lays that paving over the patch, whatever its color.

A patch's edge is drawn as natural ground's is, ragged over about 9 m. Set `edge: "crisp"` where
the real one is a line, as round a parterre's lawns or a raked court. Chenonceau's gardens are
laid this way: gravel first, then each clipped lawn on it.

The world-explorer sample builds the worldgen collection as a small style core plus regional
model archives. All material graphs, style documents, asset sidecars and catalogs remain in
`molen.worldgen.default`. Its `model-archives` document routes the existing model paths to
deterministic geohash2 archives, split at a256MiB source-byte budget. Larger individual models
use isolated archives with a hard512MiB limit. Generic models without a geographic anchor use
separate shared archives. The public documentation site uses the same builder and route format.
The build reads and compresses one shard at a time, avoiding the ZIP32 size limit and the
memory cost of assembling the whole world's models in one archive.

`openPacksFromIndex` recognizes the routing document automatically. It opens no regional archive
until a model is requested, sends its range requests through the same host `fetchImpl`, and
checks the archive identity and content hash plus each model's SHA-256. Seattle placements
therefore do not open Chicago's archives. Archive opens are deduplicated; failed opens can be
retried; idle archive handles and their byte caches are evicted after four open archives.
Active reads remain pinned. `content.packs.close()` aborts reads and closes all regional handles.
This is independent of the viewer's GPU model residency and tile unloading.

Existing monolithic packs work unchanged. Hosts opening cores from offline storage can call
`withModelArchives(core, async (id, contentHash, signal) => openYourPack(id, contentHash, signal))`
before `loadEarthContent`; its optional `maxOpenArchives` controls the idle cache. The wrapper's
manifest describes the physical core, while `has`, `paths` and reads also expose explicitly
routed model paths. Ordinary `pack:molen.worldgen.default/...` references continue to resolve.
The builder publishes the index after all shards and keeps the hash-named archives of the build it
replaced for viewers already using them; it removes older ones from its output directory, and
deployment storage may retire those versions after its cache lifetime.

The terrain package can reference split archive families (`pmtiles-set` sources), or you can pass
your own transports as `archives.elevation`, `archives.landcover` and `archives.features`. That is
how a host routes tiles through offline packs or a retrying reader.

For a viewer that can travel between separately hosted regions, provide `terrainSource` instead
of a fixed `terrain`. Molen calls it for the initial camera and after geographic travel. The host
returns a package manifest plus URLs or archive transports; Molen replaces the terrain stream,
semantic layers, and local frame while keeping the viewer and navigation alive. A stable `key`
identifies a region, so returning the same key for a nearby move keeps its resident tiles.

```ts
const view = await mountEarthView({
  canvas,
  content,
  camera: { latitude: 47.6205, longitude: -122.3493, range: 1500 },
  terrainSource: async ({ latitude, longitude }, signal) => {
    const region = chooseRegion(latitude, longitude);
    const url = new URL(`/terrain/${region}/terrain-package.json`, location.href);
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`Terrain ${region}: HTTP ${response.status}`);
    return { key: region, terrain: await response.json(), baseUrl: url };
  },
});
```

The host can return `archives` in the result to fetch tiles from its own PMTiles service
(`elevation`, `landcover`, `features`, and `buildingDetail` for a package's finer building tier;
see [terrain](terrain.md)). A building-detail archive that fails to open is reported as an error
and the view carries on with the feature tiles' own footprints. Keep
pack attribution visible through `view.credits`, which follows the active terrain source. Listen
for `terrainchange` to refresh an attribution panel when the package changes. Direct jumps and
completed flights resolve the destination immediately; manual panning rechecks the host source
after about five kilometers. A second jump while a region is loading follows the latest target.

A package's pyramid ends where its elevation does, which for a basemap-backed world package is
zoom 13: tiles 3.3 km a side in Seattle and 4.9 km at the equator, with the buildings carried
beside them at zoom 15 (`features.buildingDetail`). Everything the view builds for a tile is
budgeted for a tile about a kilometer across: its building vertices, the buildings it details and
opens, the houses it invents along unmapped streets, its plants, the grid its roads are graded on.
So the view streams such a package down to its building detail level, drawing each finer tile's
ground from the nearest elevation tile above it and overzooming the vector tiles the same way.
Near the camera a town is then built in zoom-15 tiles, as a regional package's is. Over Singaraja
at Balanced that finished a view from 40 m in 49 s instead of 170 s, with half the geometry and a
third of the draws, and a street that had been stand-in boxes had windows, doors, interiors and
lane paint; driving it ran at a median 12.6 ms a frame instead of 20.7 ms. A package that already
reaches its building detail level, or declares none, is streamed as it is. `detailLevels: false`
keeps a package's own finest level, and `earthDetailPackage(pkg)` is the same step for a host that
composes its own stream.

## Tile preparation, byte cache and prefetch

During flight and fast driving, nearby terrain is prepared ahead of travel automatically, even
without a byte cache. The view predicts camera positions 2, 4, 8 and 12 seconds ahead (up to 4 km),
following the measured turn rate through a bank as well as straight travel,
selects their tiles at the current detail budget, and builds terrain, enabled layers and GPU
resources into the hidden resident cache. Arrival reuses that work. Predictions reset after
teleports, re-anchoring and camera-entry animations, and follow turns with a short velocity filter.

Preparation is bounded to the larger of 16 tiles or a quarter of the selected-tile budget,
limited by spare residency, and shares the existing tile,
layer and memory limits. With three or more load slots, up to half can advance the predicted route
while visible work remains queued; smaller budgets use spare slots. Displayed coverage takes
priority under memory pressure. `view.stats()` reports `preloadingTiles` and `preloadedTiles` counts.
This reduces late detail but cannot guarantee readiness when downloads or generation take longer
than the available lead time. The separate byte prefetch below warms a longer route.

Terrain, landcover, feature and building tiles, content packs and the small documents that name
them can persist across visits in a byte cache from `@bendyline/molen-pack/cache`. Ground a viewer
has seen then streams from disk instead of the network, and a revisited city costs almost no
requests. The cache splits each archive into 64 KiB blocks held in memory and in IndexedDB,
merges neighbouring misses into one range request, shares a block between concurrent reads, and
evicts least recently used blocks past a byte budget.

```ts
import { createBlockCache, createIndexedDbByteStore, createMemoryByteStore } from '@bendyline/molen-pack/cache';
import { loadEarthContent, mountEarthView, openPacksFromIndex } from '@bendyline/molen-earth/client';

const store = createIndexedDbByteStore({ name: 'my-app-bytes', budgetBytes: 300 * 1024 * 1024 });
const byteCache = createBlockCache(store ?? createMemoryByteStore());

const packs = await openPacksFromIndex(indexUrl, undefined, undefined, { byteCache });
const view = await mountEarthView({
  canvas,
  terrain,
  baseUrl,
  content: await loadEarthContent(packs),
  byteCache,
  camera: { latitude: 47.6205, longitude: -122.3493, range: 1500 },
});
```

A read fetches whole blocks, and terrain and map tiles start anywhere in an archive, so block size
decides how much comes with each. Over Seattle, 32 KiB blocks
(`createBlockCache(store, { blockBytes: 32 * 1024 })`) fetched a seventh less than the default.
16 KiB ones saved a fifth, but four times as many requests and store records on the page's thread
made the view open later on a fast connection. Blocks are stored by their index, so a store belongs
to one block size: give it a new name when you change the size, and delete the old database.

The view opens the package's own archives through the cache, keyed by the SHA-256 that its
`files` list or archive sets give, or by URL when none is listed. Archives you pass in `archives`
are used as given, so route them through the cache yourself where you want them kept: wrap a
PMTiles source with `cachingRangeSource`, or open archive-set members with `cachingArchiveOpener`
from `@bendyline/molen-terrain/client`. A stable URL whose file is replaced in place needs
`keyBy: 'etag'`, so each server version becomes its own archive. Content packs are keyed by their
content hash, file and size. Pass the same cache to `openPacksFromIndex` and `mountEarthView` so
packs and terrain share one budget. `cachingDocumentFetch` keeps the small JSON documents (pack
index, archive sets, manifests) and revalidates them with `If-None-Match`, serving the stored copy
offline.

With a byte cache the view also prefetches. It follows the camera's own track, so it works for an
orbit pan, a car and an aircraft alike. It places virtual views 20, 40 and 60 seconds ahead,
selects their tiles the way the stream would, and reads those archive tiles into the cache. It
reads bytes only and decodes nothing, two reads at a time, only while the stream has a free terrain
load slot, and pauses when the page is hidden, offline or on Save-Data. The stream itself builds
the tiles the next 20 seconds of the track reach (see the terrain guide's moving cameras). It waits out camera animations
(a fly-to, getting into a vehicle), whose momentary speed is not travel, and never looks more than
15 km ahead. Tune it with `prefetch` (`horizonSeconds`, `stepsSeconds`, `maxConcurrent`,
`maxDistanceMeters`), or turn it off with `prefetch: false`. A host
that knows the route, such as a simulator's flight plan, queues places with
`view.prefetch([{ latitude, longitude, altitude }])`. Those go first and resolve once read. A
`flyTo` within the current frame queues its destination. `view.cacheStats()` reports block hits,
network requests, stored bytes and prefetch progress.

## Ambient life

Cars drive the mapped roads, pedestrians walk the footways, trains run the railways and aircraft
pass overhead. Ferries run their mapped routes, boats lie moored at mapped docks and marinas, and
boats under way cross open water. They appear out of sight around the viewer and leave once it
moves on. The layer is on by default:

```ts
const view = await mountEarthView({ canvas, terrain, content, camera, ambient: { density: 0.4 } });
view.setAmbientEnabled(false);
view.setAmbientDensity(1); // busier streets from now on (view.ambientDensity reads it)
```

`view.setTrafficClosures` keeps streets clear, for a race or a procession. Each closure is a line
of [longitude, latitude] points and a width in meters:

```ts
view.setTrafficClosures([{ line: route, width: 16 }]);
view.setTrafficClosures([]); // open again
```

It acts at once and builds no tile again. Cars and people on the ground are taken away, drivers
turn off before it where a junction offers another way, and the rest wait at its edge. `kinds`
limits it to `['car']` or `['pedestrian']`. A bridge or a tunnel is closed only where it runs along
the line, so a freeway over a closed street stays open. Where cars keep off, none stand parked: the
ones at the curb and in lots within its width go when it closes and are back in their places when it
opens, except a car somebody has driven. Cars inside a garage stay.

Earth favors nearby junction approaches. A pedestrian can take the next available spawn
slot to walk behind another on the same sidewalk. Some walkers pause at the curb before
checking a crossing. They use the existing visibility, spacing and population limits.
Custom ambient hosts opt in through the class policy's `preferJunctions`.

`density` runs from 0 to 1 (default 0.6). `cars`, `pedestrians`, `rail`, `aircraft` and `boats`
switch a class off, and `ambient: false` removes the layer. The quality tier caps how many agents run and
how many cars get full models. With the entities pack in `content`, vehicles use its car, bus,
light-rail and airliner models near the camera. The car you drive stops against ambient traffic,
and traffic waits for it. See [Ambient life](ambient-life.md) for the tier table and how the
simulation works.

## Airfields

`view.airfields` lists the runways the ambient layer's transport network holds and places things
on them. Everything it returns is latitude, longitude and a compass heading in radians, so a
result stays valid while the view re-anchors its metric frame as the camera travels; world
coordinates do not. A runway's id (`runway:<hash>` of its endpoints rounded to 1e-5°) is the same
each time its tile streams in.

```ts
const [runway] = await view.airfields.whenNear(47.53, -122.3, { radiusM: 3_000 });
if (runway !== undefined) {
  const start = view.airfields.placement(runway.id, 'threshold', { end: 'a' });
  // start: { latitude, longitude, heading, elevation }, 60 m in from end a, facing down the runway
  const parked = view.airfields.placement(runway.id, 'beside'); // 40 m to the right of the threshold
}
```

- `near(latitude, longitude, radiusM)` returns the runways whose midpoint lies within the radius,
  nearest first. Each has its `ends` (`a` then `b`), the `heading` from `a` to `b`, its geodesic
  `length` in metres, its `elevation` above sea level, and the nearest `aerodrome` point of
  interest within 3 km when one is mapped.
- `whenNear(latitude, longitude, { radiusM, timeoutMs, signal })` resolves as soon as `near` is
  non-empty, with `[]` after the timeout (20 s by default), and rejects only when the signal
  aborts.
- `placement(id, where, options)` gives a place with an `elevation`: `threshold` is 60 m in from
  end `a` (or `options.end: 'b'`) facing down the runway toward the other end, `midpoint` is the
  centre facing from `a` to `b`, and `beside` is the threshold moved `options.offsetM` (default
  40) metres to the right of the runway, facing parallel to it. It returns `undefined` once no
  registered tile carries that runway.
- `runway(id)` is the runway with that id, or `undefined` once no registered tile carries it.

An airliner taking off from or landing on a runway, watched from beside it, is a staged sequence:
`view.stage.runwayDeparture({ runway: runway.id })` writes one and `view.stage.play` plays it (see
[Earth staging](earth-staging.md)).

Runways exist only for the tiles the ambient layer has registered: those within its activity
radius plus 250 m of the viewer. Move the camera to the airport first (`flyTo` or `jumpTo`) and
keep the layer on: `ambient: { cars: false, pedestrians: false, rail: false, aircraft: false }`
still registers runways, while `ambient: false` removes the network. The map data carries no
aprons or taxiways, so `beside` is a parking approximation. Hosts composing their own view use
the same `EarthAirfields` class from `@bendyline/molen-earth/client`, built on an
`EarthAirfieldsSource` of callbacks (the network's runways, aerodromes and version, and the
world/geographic conversion) and ticked on their sync.

## Geographic structures and regional styles

The Earth pack may provide a regional `molen/structure-placement-index@1` directory, or a
legacy flat `molen/structure-placements@1` document. Each placement binds a
WGS84 `[longitude, latitude]` anchor to an asset ID from the style pack, with an optional
heading, scale, terrain or sea-level datum, and minimum tile level. The Earth viewer loads the
regional directory with the packs, then reads compact `molen/structure-placement-data@1`
regions as terrain tiles need them. Flat catalogs still load eagerly. Resident placements
are indexed by three-character geohash, and the viewer draws each `preview` model
in the terrain tile containing its anchor, from the level its `minLevel` names. The finest tiles
count as one level deeper, so a model that asks for one level more than the package has is drawn there. `draft` records remain queryable but are not drawn.
Long structures may supply `bounds: [west, south, east, north]`. Their extent is indexed across
geohash cells and geometry is clipped to each resident tile, so a bridge end stays visible when
its center is outside the view. Extended structures use either `datum: 'sea-level'` with an
absolute `elevation`, or a `terrainReference` sampled from the terrain source. Every
tile must resolve the same model origin, avoiding inconsistent ground samples between tiles.

These placements come with the content packs. A host that wants to take a landmark away, or put
its own buildings and models in a place, declares an
[override](#overrides-replacing-mapped-places) instead.

Models with `groundCutout` stay whole in each intersecting resident tile. Their floors and
openings therefore remain together while adjacent tiles load, including when the anchor tile
is absent. These instances share the library's geometry and textures and release with their
tiles. Ordinary extended bridges continue to use clipped geometry.

`replaceRoads: { length, width, deckHeight?, deckHeights? }` describes a model-local rectangle along +X:
mapped parallel bridge lines inside it are replaced only after the model loads successfully.
Outside approach fragments remain procedural. `deckHeight` joins those approaches to the
model's deck height above its origin, blending back over at most 100 m; include that margin in `bounds`.
For sloped decks, use `deckHeights: [negativeXEnd, positiveXEnd]` instead of `deckHeight`.
Both heights are native model Y and follow the model's Y scale, resolved origin and heading.
Each remaining bridge fragment uses its nearest authored endpoint and returns to the height
of a connected ground road at its far end. If a replaced bridge ends on the model boundary,
an outward ground approach sharing that endpoint receives a local height correction, fading
back to terrain within 20 m or the approach length. The painter and traffic graph use the same
profile. This does not generate a slab beneath ground roads or lift nearby perpendicular
crossings, tunnels or disconnected riverbank paths.
Skewed or curved structures may add `replaceRoads.outline: [[x, z], ...]`, a simple native
footprint polygon. It replaces the rectangle for suppression, including concave bends;
parallel road segments outside it remain intact. Connection stations use the outline's outer
intersections with native Z=0, ordered negative to positive X. Without an intersecting outline,
they fall back to X=-length/2 and X=+length/2. `deckHeights` keeps that endpoint order.
When a curved crossing's actual ends lie away from native Z=0, supply
`replaceRoads.deckEndpoints: [[negativeEndX, negativeEndZ], [positiveEndX, positiveEndZ]]`.
These native coordinates override the inferred connection stations and follow the model's
heading and X/Z scale. They require `deckHeight` or `deckHeights`, with the same endpoint order.
For side connections on a sloping or curved deck, add `deckProfile: [[x, y, z], ...]` in
increasing X order. Remaining bridge fragments join at their actual outline cut using the
nearest profile segment's interpolated height. The model's scale and resolved datum apply.
`includeTransverseBridges: true` also replaces bridge-tagged side connectors that terminate
inside the exact outline, such as paths covered by viewing pods. It requires an outline;
untagged ground crossings, tunnels, through crossings with both endpoints outside the model,
and bridge segments outside the outline remain independent.
Use `replaceRoads.bridgeFeatureIds` when other mapped overpasses cross or overlap the bridge
footprint. The selected IDs use the host tile decoder's feature IDs and constrain both bridge
replacement and approach matching. A model with separate carriageways can supply each deck's
outline, endpoints and heights in `replaceRoads.additionalDecks`. All decks use the same model
origin and orientation.
If the asset includes its retaining walls and approach pavement, set
`replaceRoads.includeConnectedApproaches: true`. A grade road is then clipped inside the outline
only if it shares a covered endpoint with a mapped bridge and continues outward along the bridge
axis. The remaining grade fragment receives a 20 m terrain blend. Nearby roads, transverse paths
and tunnels remain intact. This requires the source tile to retain the shared bridge/approach
endpoint; disconnected or generalized map geometry is left in place.
When an authored surface covers part of a known road, footway or staircase,
`replaceRoads.approachFeatureIds` selects the exact mapped feature even in tiles without a bridge.
Supply an exact outline for the cut. Add a surface profile when the retained ends should
rise or fall to a deck. Without the profile the retained segments keep their native grades.
With a deck profile, a retained mapped bridge tail up to 32 m can carry its deck height
to the connected street, including through one covered gateway up to 8 m long. The gateway
itself stays unchanged. Raised ground approaches receive retaining side and end faces down
to the original terrain; their paving supplies the top. These supports follow the model's
load and unload lifetime. They provide approximate continuity where coarse elevation data
misses a bank or quay; they do not establish surveyed ground levels.
If the map also draws the deck as a pedestrian plaza or paved area, list its mapped feature
IDs in `replaceRoads.pavingAreaIds`. The loaded landmark removes those areas from the road
surface pass. A failed load keeps the map paving, and nearby plazas stay in place.
Sunken structures can declare `groundCutout: { outline: [[x, z], ...], basis: 'source evidence' }` on a placement. The simple polygon uses native model metres and follows the same heading and scale as the model. It should bound the ground opening covered by the authored concourse or rim. The terrain pyramid subtracts the polygon from actual elevation and draped ground triangles across tile and LOD boundaries, preserving interpolated heights and surface attributes along its edge. The cutout becomes active only when its successfully loaded structure is visible, and the original ground returns on layer hiding or eviction. Failed or cancelled models leave the ground intact. Heights remain available for anchoring; an opening does not itself author walkable floors or collision. Separate excavations can add `additionalOutlines: [[[x, z], ...], ...]` to the same object (up to 64 total polygons). Ground between those outlines stays intact; every opening needs matching model geometry. Client integrations can register the same set with `setTerrainGroundCutouts(object, outlines)`. The singular `setTerrainGroundCutout` remains available for one polygon.

Bridge openings can set `groundCutout.minHeight` to a native model Y threshold. Only ground
above that threshold is removed inside the outlines and capped at the threshold; lower dry
riverbanks remain visible. This explicitly reconstructs a bounded rendered bank without changing
source height samples. It must be supported by the model's site-fit evidence.
When `preservePaving` is set, `groundCutout.pavingOutlines` can still name smaller explicit
paving areas that need the same treatment, such as a river walk passing below a bridge.
Approach roads outside those paving outlines retain their deck-connection heights and geometry.
Custom owners pass `{ minHeight }` as the fourth argument to `setTerrainGroundCutouts`.
The threshold follows the owner's vertical translation and scale, like the existing ceiling.

Bridge landings can set `groundCutout.preservePaving: true` to open coarse terrain and
generated shoreline walls while retaining native approach roads and sidewalks. The default
also removes covered paving, as required by sunken buildings. Custom paving adapters use
`markTerrainPavementSurface`; custom owners pass `{ preservePaving: true }` as the fourth
argument to `setTerrainGroundCutouts`. Water and source elevation samples remain independent.

For separated parts, `groundCutout.outlines` supplies the complete set of up to 64 simple polygons
and supersedes the single `outline`. Keep `outline` as the primary boundary for compatibility.
Each ring follows the same model pose and lifetime; ground in the gaps stays visible. This lets
a structure cover a main building and a detached component without clearing the ground between them.
For an extended structure, each resident tile clips these openings to its own rendered model
piece. Terrain outside that tile stays intact until the corresponding model piece loads.

A landmark that authors a lake or basin can separately declare
`waterCutout: { outlines: [[[x, z], ...], ...], basis: 'source evidence' }` with geographic
`bounds`. Up to 16 simple native model polygons replace only the covered native water. The
viewer keeps other polygons from the same map feature, and clips replacement to resident model
tiles. Native water returns when the model is hidden or evicted; failed or cancelled loads
leave it intact. Ground openings and water openings are independent, so a bridge's ground
opening does not remove the river underneath it. Custom water adapters can register their mesh
with `markTerrainWaterSurface`; `TerrainGroundCutoutController` coordinates both surface kinds.

When a map merges a landmark with neighboring buildings, declare
`buildingCutout: { outline: [[x, z], ...], basis: 'source evidence' }` and geographic `bounds`.
This simple native model polygon follows the placement's heading and scale. While the model is
loaded, the viewer subtracts only that area from mapped buildings and preserves their remaining
polygons, holes, heights and other attributes. It takes precedence over `replaceFootprint` for
that placement. Bounds ensure every overlapping tile receives the mask. Failed loads leave the
mapped buildings intact; eviction restores the original source data. This affects procedural
building geometry; use `groundCutout` separately when the model also covers the terrain opening.
For separated buildings or precincts, `buildingCutout.outlines` provides up to 64 independent
simple masks and supersedes `outline`. Keep the primary `outline` for compatibility. Separate
masks preserve intervening buildings without inventing connecting structure geometry.
`buildingCutout.holes` carves up to 64 simple rings out of that placement's masks, such as a
cloister court or the town inside a city wall. Mapped buildings in a hole keep their polygons and
count as uncovered for `minimumCoverage`; a building crossing a hole's edge keeps the part inside
it. Holes carve only their own placement's masks. Use them where the enclosed ground holds map
buildings the model does not represent. A courtyard of the landmark's own building needs none for
coverage, which already excludes that building's courtyards. On coarse tiles where the source
has filled a small courtyard in, a hole keeps that fill as well.

A map sometimes draws the ground a landmark stands on as a building part: the mound under Erbil's
citadel is one, 13 ha and 21 m tall. A mapped `building_part` at least 80% inside a placement's
`groundCutout`, and covering 60% of it, is the ground the model rebuilds: it is left out while the
model is loaded, and holes that keep the houses on top still do. It stood as a windowed block over
the modeled mound and every house on it.

Most mapped buildings carry neither a height nor a storey count, and the generator then draws the
district's usual. Beside a landmark that is often wrong: its neighbors are often its own small
outbuildings, guessed at the height of the town. `neighborBuildings` says what they are:
`[{ outline: [[x, z], ...], levels: 2, basis: 'source evidence' }]`, with geographic `bounds`.
While the model is loaded, a mapped building at least half inside the outline that has no height
or storeys takes `levels`. An area can also give a `use`, in the map's own terms (`temple`,
`house`), to buildings the map leaves without one. A building the map measures or names keeps its
own. Up to 16 areas apply in order, and the first one a building is in wins, so a smaller area can
come before the precinct around it. Use this for buildings that are really there; to remove one
the landmark stands in for, use `replaceFootprint` or a `buildingCutout`.

For an open carriage arch or similar at-grade passage, add `surfacePassageIds` and geographic
`bounds`. List exact transportation feature IDs from the map package. While the landmark is
loaded, the viewer paints those routes on the terrain through the model and skips their inferred
tunnel walls and ceiling. Failed loads retain the map's tunnel rendering.

For a whole landmark whose source footprint slightly overlaps a neighboring building, set
`buildingCutout.minimumCoverage` to a fraction in `(0, 1]`, for example `0.995`. This changes
the mask to whole-building replacement: a mapped feature goes only when the union of that
placement's masks covers at least that fraction of its occupied area. The calculation includes
all components and subtracts holes; overlapping masks do not count twice. Lower-coverage
neighbors keep their original polygons and attributes intact. Separate placements make separate
coverage decisions. Generalized tiles fall back to area subtraction so a coarse merged block
can retain the surrounding complex while the landmark occupies its part. Use ordinary
subtraction when only part of a precise map building should go.

### Bridge elevations and terrain fit

With the default `datum: 'terrain'`, a placement's origin Y is the sampled terrain height at
`anchor` plus `elevation` (default zero). That works for a model authored with its ground contact
at Y=0. A bridge authored from a riverbed or buried foundation needs a corresponding reference:
a coarse elevation grid may contain the road surface or smooth the gorge across several pixels.
Increasing tile zoom cannot recover relief absent from the source elevation data.

For a bounded site with several mapped levels, an Earth pack can supply `elevationProfile`
in its site grades. Supply two or more `[station, elevation]` pairs in increasing
local Z order. The terrain grade interpolates between the elevations and keeps the endpoint
levels outside the station range. The existing `bounds`, `blend` and `repairBelow` fields
control where the profile applies.

An Earth pack can also supply `grades` in its `road-alignments` data for a mapped bridge,
tunnel or ground route. Each grade identifies the archive tile, feature ID and route kind.
Supply every vertex of the mapped line as a station with a WGS84 `coordinate`, absolute
`elevation` in metres and `flatness` from 0 (terrain crossfall) to 1 (level across the route).
The viewer applies the grade when the entire line matches at the source archive's finest level.
At finer viewer levels the existing overzoom pipeline carries the profile forward.
For a ground route with absolute stations and `flatness: 1`, `cutGround: true` lowers the
graded terrain bench where it would otherwise bury the route. The surrounding slope blends
through the normal road earthworks, and stretches below the grade retain their existing fill.
The same document can supply `tunnelPortals` for modeled entrances. Each record matches a
completed bore's two WGS84 endpoints, `from` and `to`. Set `mouth`, `inside` (a point along the
authored tangent), floor `elevation`, longitudinal `grade` as a rise/run ratio, and the section's
`width`, `springHeight` and `archRise` in metres. Set `liningLength` and `transitionLength` to
bound the change to the entrance. An optional `liningPlacement` names the landmark that supplies
the walls and roof when loaded. Its `liningFloorWidth` reserves the center of the floor for the
model. The inferred bore supplies the section when the model is unavailable.
An optional `farElevation` preserves a known floor height at the opposite portal.
For measured terrain that varies along both axes, use `elevationGrid` in place of the profile.
Each row contains absolute elevations from minimum to maximum local X. The rows run from
minimum to maximum local Z across `bounds`. Adjacent samples are bilinearly interpolated and
the same `blend` tapers the perimeter into host terrain.
For a historical site grade, set `validFrom` and `validUntil` as calendar dates. The grade
applies when `viewingDate` falls on or after the first date and before the second date.
Set `beforeRoads: true` when the site grade corrects the provider's ground elevation. Roads
and bridge approaches in that area sample the corrected ground. A tunnel with an affected
portal uses consistent ground samples at both ends across tile boundaries. The default applies
the site grade after road grading, which preserves finished surfaces such as plazas and entrances.
Where two grades of the same kind cover the same ground, the one with the higher `priority`
(default 0) stands, and the first of two equals.

An Earth pack provides its grades in one of two roles. `site-grades` names a
`molen/earth-site-grades@1` document, whose `sites` list is read whole when the content loads; it
suits a pack with a few sites. `site-grade-regions` names a `molen/earth-site-grade-index@1`
directory of region files, which the view reads as ground near them loads, and is used when a pack
has both. The stock Earth pack is built that way: its grades were about 5 MB of every first visit, and a
view now reads an 11 KB directory and then, in most cities, 10 to 40 KB. The
directory gives each region's `bounds`, around everything its grades reach, and the coarsest grid
`spacing` any of them shows at, so open ground and distant tiles ask for nothing. A tile waits for
the regions under it, and one whose region cannot be read is retried like one whose elevation
cannot. About 4 MiB of regions are kept. `EarthContent.siteGrades` is either form, and
`createEarthSiteGradingStages` takes both. An engine from before the regions does not know their
role, and draws such a pack's ground ungraded.

For a measured model origin, use `datum: 'sea-level'` and set `elevation` to its absolute height
in the same vertical reference as the host terrain. This bypasses terrain sampling and gives every
clipped portion of a long bridge the same vertical position. The name `sea-level` selects the
world's absolute Y frame; it does not convert between EGM96, EGM2008, a local survey datum or an
ellipsoidal height. The host must perform that conversion before providing the value.

For a terrain placement referenced to another point, add
`terrainReference: { anchor: [longitude, latitude], modelHeight, basis }`. For example, a bank
at native Y=8 uses `modelHeight: 8`; the model origin becomes the reference elevation minus
`modelHeight * scaleY`, plus `elevation`. Record the source and meaning of that point in `basis`.
This field is incompatible with `datum: 'sea-level'`.

Hosts can supply `sampleStructureTerrain(coordinate, { entry, signal })` to `mountEarthView`,
`createEarthWorldgen`, or `createWorldgenSemanticRenderers`. It may return a height or a promise
and must use the same world height reference as the rendered terrain. Resolve the coordinate
from its own terrain tile or a surveyed source. Honor `signal` when fetching. Returning
`undefined` means coverage is unavailable: the model remains unloaded and procedural map
features remain visible. Absolute placements bypass this callback. By default, the terrain
pyramid samples an extended structure's reference from the finest available source tile,
before terrain grading. This gives all clipped pieces the same height even when that tile is
outside the view. A renderer used with a custom tile context needs either this source sample
or the host callback to place an extended terrain structure. A single-tile structure samples
the current tile when it contains the reference. A bank reference can place a landmark whose
anchor lies over unknown river elevation cells.
For loaded terrain, the pyramid stream's `sampleHeight` searches covering resident tiles
and returns `undefined` when none covers the point. A host that requires guaranteed cross-tile
references should retrieve those source tiles independently of the current visible tile set.

Check the approaches and channel in addition to the model origin. A bridge may have the correct
height while a host's elevation data still fails to represent its banks. Supply better local
elevation data through the terrain archives for that case. The reference hook changes model
placement; it does not modify a smoothed river channel. A `groundCutout` removes covered terrain
but does not reconstruct riverbanks, water levels, or a riverbed. The source repository includes a
repeatable real-terrain review: `build-bridge-terrain-evidence.mjs` preserves original Terrarium
samples, and `test/visual/capture-bridge-terrain.mjs` in the world-explorer example uses the
production terrain mesher and structure renderer, records approach ray measurements, and checks
model eviction. `build-copernicus-bridge-evidence.py` and the capture runner's
`--terrain-set=copernicus` option preserve a separate comparison with Copernicus elevations;
neither capture set substitutes altered heights to make a bridge fit. These reports are research
evidence and are excluded from the Earth runtime pack.

The Earth pack's optional `water-features` document supplies stable rendered elevations for
selected Protomaps water polygons. The viewer applies the same elevation to every tile that
contains the feature. A `hideLines` entry removes a redundant terrain-draped ribbon by feature
ID. Piva Lake and the downstream gorge at Mratinje use separate representative stages from
the retained terrain. Hosts composing their own renderer can provide `waterFeatureStyle` to
`createDefaultTerrainSemanticRenderer`. Its `elevation` is the final height in the terrain
frame, in meters. Unmatched features use the terrain sampler.

The optional `level-ground` document (`molen/earth-level-ground@1`) lists towns whose elevation
data measured their roofs, chiefly the Dutch canal towns. Each of its `towns` has a `center`,
`radius`, `ground` and, inland, a `water` level; `loadEarthContent` returns them as `levelGround`,
and the view passes them to the terrain stream and the water staging (see `levelGround` in the
terrain guide). In a listed town, give a landmark with a `sea-level` datum, and any site grade, the
town's `ground` rather than the height the raw elevation data has there.

If a Protomaps feature spans a dam or several river branches, add `stageOutline` to its
fixed-elevation entry. This ring of WGS84 `[longitude, latitude]` points limits the fixed
stage to the part of the mapped water inside it. Water outside the ring uses the terrain
sampler. Follow the dam or lock boundary where the ring crosses the water. Iron Gate II
uses this to bound its upstream pool at both crossings.

For an unmapped water area, the Earth pack can supply a local `shoreline` ring of WGS84
`[longitude, latitude]` points with a negative feature ID and a fixed `elevation`. The viewer
clips the ring at tile boundaries and uses the same water material as mapped rivers and lakes.
To fill a narrow gap beside a mapped water body, set `join` to its Protomaps feature ID.
The viewer joins the ring to polygons of that feature at the same fixed elevation, so their
shared edges do not draw banks in open water.
Set `exclude` on a water feature's entry to a local WGS84 ring. The viewer clips matched
water polygons and waterway centerlines to the area outside the ring. Pair a local exclusion
with a `shoreline` when the stock waterway ribbon overlaps the corrected water surface.
Use a separate ring on each side of the antimeridian.

If `replaceFootprint` is set, mapped buildings are suppressed only once the replacement model
has loaded; failed models keep the procedural building. At any zoom a polygon goes when at least
half of it stands on the model's own ground footprint (its triangles stamped on a 64-cell grid).
In exact data it also goes when the anchor falls inside it, or, for a model with no geometry
footprint, when it lies wholly inside the loaded model's horizontal extent around the anchor.
The footprint and extent rules catch a landmark's off-centre mapped parts: a tower's
legs and observation level, a grandstand, a ballpark's parked roof, and the shafts of a tower
mapped as parts with no outline, where the anchor falls in only one. Whatever lies at least half
inside a replaced polygon goes with it: map sources draw a tower as an outline plus separate
parts (a shaft, a spire), and those parts go even where an off-centre model covers less than
half of them. Buildings in a replaced ring's courtyard stay. The footprint also reaches
neighbouring tiles, so a stadium anchored near a tile edge clears its mapped stands there too.
Those tiles regenerate their buildings when the landmark loads, and again when its tile is evicted.
A ring polygon whose hole holds the anchor (a stadium bowl, a cloister) goes under the size rule
below. Generalized sources (Protomaps below zoom 15, and tiles overzoomed from them) merge
neighboring footprints, so there a polygon the model covers less than half of must contain or
ring the anchor, and is suppressed only when neither side exceeds the loaded model's horizontal
extent by more than 1.6 times plus 12 meters; a larger polygon is a merged block of other
buildings and keeps its procedural shell. Neighbouring tiles' footprints apply in exact data only.
A loaded `replaceFootprint` model also replaces the mapped footbridges that lie wholly on its own
footprint: an entry bridge or skybridge mapped inside a building's outline is the model's to draw
at the floor it serves, where the road painter would grade it down to the ground under the model.
A footbridge that reaches past the model, a road bridge, and any path at grade stay. Roads in a tile
with a footbridge within 250 m of such an anchor wait for the model before they are painted.
An Earth pack without a placement document still loads.

For unsurveyed orientation, `orientation: 'mapped'` requires an explicit
`mapIdentity: { wikidata: 'Q…', maxDistance: 150 }`. The viewer admits that model only after a
nearby matching building, directed POI, or bridge supplies an orientation. Exact name aliases
are supported only when the catalog supplies no Wikidata ID. A footprint's longest edge gives
an undirected axis, not proof of the entrance direction. `lengthAxis: 'x' | 'z'` identifies the
authored longitudinal axis. Entries with surveyed catalog headings use `orientation: 'fixed'`
(the default). No matching geometry means no speculative placement for a mapped entry.

### Reusable mapped categories

An Earth pack can list multiple `provides.structures` documents. Alongside geographic `entries`,
each document may contain `rules` for deliberately generic assets. The shipped
`structures/map-rules.json` recognizes windmills and wind turbines from class, subclass, or
explicit map tags. Unique named landmarks never become arbitrary category replacements.

Regional types can set `bounds: [west, south, east, north]` in WGS84 degrees. An optional
`match.names` array accepts exact category labels such as “Svan tower”; it requires regional
bounds and a class, subclass or explicit tag match. Partial names and business names do not
establish a type. Bounds use half-open east/north edges. With `fit: "footprint"`, an explicitly
typed point can use its sole complete containing building for size and the undirected longest
axis; the matcher never chooses the nearest house. Generalized, clipped or ambiguous footprints
do not establish that fit. A footprint axis alone does not establish the entrance's facing.

```json
{
  "id": "generic.windmill",
  "title": "Smock windmill",
  "asset": "molen.worldgen.structure.map_smock_windmill",
  "match": { "classes": ["windmill"] },
  "dimensions": [23.3, 30.6, 16.5],
  "orientation": "direction",
  "fit": "native",
  "minLevel": 14,
  "maxPerTile": 16,
  "source": "https://wiki.openstreetmap.org/wiki/Tag:man_made%3Dwindmill"
}
```

Match fields are AND conditions; the values within a field are alternatives. Put separate
rules in priority order for alternative source schemas. `dimensions` are authored X/Y/Z meters
with the base at Y=0 and front along +Z. `fit: 'footprint'` fits horizontal dimensions to a
confirmed nongeneralized building; `native` retains authored proportions. Measured heights
uniformly scale native models, bounded from 0.2 to 5 times native dimensions; footprint fitting
adjusts the three dimensions independently. Explicit source `direction`
or compass bearings take priority; otherwise footprints use their longest axis and points
default north. This default is an estimate, especially for rotatable turbine nacelles.
Rules with `replaceFootprint: true` can also replace a footprint containing a matching POI,
after the asset loads, under the same size rule for generalized footprints. This is useful when a windmill is a POI plus an unclassified
building outline; the default leaves point features independent of building shells.

The renderer admits at most 64 category models per tile and obeys each rule's smaller budget.
It owns points with half-open tile bounds, deduplicates building/POI pairs and nearby named
landmarks, samples terrain at each model base, and releases shared model resources on tile
eviction. Rules require source classification evidence: a cafe with “Windmill” in its name is
not a windmill. Providers that omit POIs, classifications, or structure tags cannot imply that
object. The semantic decoder preserves public structure tags and Wikidata IDs when supplied.

`content.worldgen.structures.query([west, south, east, north])` returns resident preview
placements in a geographic rectangle. Pass `true` as the second argument to include drafts.
For a regional catalog, `isLoaded(bounds)` distinguishes complete coverage from an unloaded
region. Use `await structures.queryAsync(bounds, { signal, viewingDate, includeDraft })` to
load and query complete coverage; flat indexes expose only the synchronous query. Async
results remain valid even when a large query exceeds the retained cache budget. Terrain
renderers await coverage before replacing buildings, roads, water or ground. Parking avoids
unloaded landmark coverage until nearby terrain has loaded it.

Regional reads share in-flight requests, run at most four requests at once, and retain at most
32 parsed regions or 4 MiB of serialized data (JavaScript object overhead is additional).
Cancelling one query does not cancel another query sharing its read. `dispose()` on the
regional stream cancels its reads and drops the cache. Directory coverage includes complete
structure extents and mapped identity search neighborhoods across region boundaries and the
antimeridian. Regions whose minimum tile level exceeds the requested level are skipped.

In the engine repository, authoritative placements and their source notes live in individual
`content/earth/source/placements/<gh2>/<gh3>/<placement-id>.json` files. A deterministic build
produces the ignored `content/earth/structures/placements/index.json` and `cells/*.json` files.
Runtime data retains titles and source URLs, all placement numbers, cutouts, statuses and
historical dates, while omitting `note` and `basis` explanations. Detailed map evidence stays
in the source; only `wikidata`, `names` and `maxDistance` are runtime matching fields.
The compiler starts with geohash2 regions and subdivides regions over 192 KiB when possible.
The pack keeps these files independently readable rather than combining them in solid blocks.
The generated `authoring.json` aggregate supports local review fixtures and is excluded from packs.

Named model sources and previews live in
`content/worldgen/source/places/<gh2>/<gh3>/<source-key>/`; imported runtime bundles mirror
that organization under `content/worldgen/assets/places/<gh2>/<gh3>/<source-key>/`.
Each runtime bundle contains `asset.json`, `model.glb`, and any collision data. Reusable models
use `assets/reusable/urban/<source-key>/`, `assets/reusable/infrastructure/<source-key>/`, or
`assets/reusable/map-structures/<source-key>/`. The two geographic folders are geohashes of
length two and three. New named entries without an organizational anchor start in `places/unlocated/`.

`content/worldgen/source/structure-index.json` resolves source keys to authoring directories.
The runtime mappings are separate: `content/worldgen/project.json` registers stable asset IDs
to sidecars for tooling, and `content/worldgen/stylepack.json` registers the same IDs for pack
resolution through `stylePackAssetIndex`. Asset IDs remain unchanged when folders move;
hosts resolve these mappings instead of deriving a model URL from the dotted ID. Folder
reference coordinates organize files and do not approve or activate geographic placement.
The terrain stream queries only cells intersecting resident tiles. Chicago models are not fetched
while viewing Seattle; a structure model is released from CPU and GPU memory when the last tile
using it leaves view. Returning to the area loads it again. Draft entries never fetch models.

For announced designs, author a placement with `status: 'proposal'` and a title that identifies the
design. Pass its placement ID as `structureProposal` to `mountEarthView` or `createEarthWorldgen`.
The proposal uses the catalog's ordinary region streaming and detail levels. An overlapping
construction snapshot can set `hiddenByProposal` to the same ID. The lower-level structure index
accepts `{ proposalId }` in its query options. Remount to change the selection.

With New York PMTiles and terrain loaded, World Explorer accepts `?proposal=2.world.trade.center`
to show the announced design at 200 Greenwich Street. Use the usual region or camera parameters
to navigate there.

Historical reconstructions use `status: 'historical'` and an `appearance` record:

```json
{
  "kind": "historical",
  "currentWorldEligible": false,
  "representedDate": "1930",
  "validFrom": "1926-01-06",
  "validUntil": "1934-04-01"
}
```

They remain unloaded in the default view. A host explicitly passes `viewingDate: '1930-01-01'`
to `mountEarthView`, `createEarthWorldgen`, or `createWorldgenSemanticRenderers` to include
historical assets for that day. The lower-level index accepts
`query(bounds, { viewingDate: '1930-01-01' })`. Use ISO calendar dates in `YYYY-MM-DD` form
or with a signed six-digit year. The viewer uses astronomical year numbering, where
`0000` is 1 BCE and `-000574-01-01` falls in 575 BCE. The first bound is inclusive and
the last is exclusive. Use `hiddenDuring: { validFrom, validUntil }` on a placement to hide it
while a dated reconstruction occupies its site. Historical site grades and local water edits
use the same date format. A water edit with a replacement `shoreline` can set
`clearSurfaceRoads: true` to clip the grade-level parts of mapped roads that cross its water.
Date selection is independent of the system clock and sky simulation.
Remount the viewer to change it. Historical assets retain
geographic tile filtering, deferred loading, fallback on failed loads, and eviction cleanup.

This option selects dated landmark appearances. Hosts supply matching historical PMTiles and
terrain when needed; undated present-day map features and preview landmarks have no inferred
historical lifetime. For source authoring, combine `appearance` with a
`geographicProposal.status: 'historical-proposal'` and the usual reviewed ground contact and
placement evidence. Older historical sources without a complete supported date interval remain
drafts. Shared placement QA uses `capture-landmark-library.mjs --viewing-date=1930-01-01` and
records the explicit date in its hash-bound report.

Geographic and category models use `StructureLodStreamer`. Each asset has separately fetched
`skyline`, `district`, `street`, and `closeup` files in its sidecar's `runtimeLods`. The default
viewer loads skyline first and chooses detail by projected geometric error and remaining
budgets. The source master stays available for authoring and review. Generated close-ups are
reduced runtime models; they are not a promise of every detail in the master.

The streamer prioritizes nearby placements, limits concurrent requests, reserves memory before
loading, verifies payload hashes, and cancels unused requests. Instances keep the old level while
the replacement is prepared, then swap atomically. Placement, heading, elevation, ground cutouts,
bridge clipping and a model's still water (`molenWater`, which the walker swims in) are reapplied
before publication. A host using `StructureLodStreamer` itself passes `retireObject` to take each
level it drops out of whatever lists its `prepare` put it in (the Earth view passes
`retireTerrainObjects`). A five-second warm cache avoids immediately
reloading recently released models; memory pressure can evict unused models sooner. Shared
geometry and materials are counted once. Procedural scatter uses its separate instanced path.

| Default landmark allowance | Phone/tablet | Laptop/desktop |
| --- | ---: | ---: |
| Resident skyline payloads, uncompressed | 3 MB | 6 MB |
| Geometry CPU backing buffers | 64 MB | 192 MB |
| Estimated geometry GPU uploads | 64 MB | 192 MB |
| Shared worldgen textures, including mipmaps | 16 MB | 48 MB |
| Triangle / draw-call allowance | 350,000 / 100 | 1,000,000 / 800 |
| Concurrent model loads | 2 | 4 |
| Cooperative preparation time per frame | 2 ms | 4 ms |

These are decimal MB, separate from terrain, render targets, transport caches and parser/driver
overhead. Initial payload limits cover the active skyline set, not lifetime travel downloads or
pack metadata. Upgrades can download larger files after a one-second skyline grace period.
Draw/triangle admission reserves twice the nominal geometry cost for extra passes; shadows and
other renderer passes have their own costs. Preparation yields between instances; an individual
GLB parse or GPU upload can exceed the cooperative time allowance. Every placement is shown, at
least on its skyline: skylines are reserved before detail, so a placement that overruns the
allowance moves the farthest detailed landmarks down on the next update rather than being refused.
A finer level that draws no more calls than the skyline (two in five landmarks: one call per
material at every level) is never held back by the draw-call allowance, since refusing it saves none.
Only drawn instances count: one in a tile hidden in the terrain's warm cache costs nothing until
the tile is shown again.

Touch-first devices (a coarse primary pointer: phones and tablets) or browsers reporting at most
4 GB use the phone preset; a laptop with a touch screen keeps the desktop one. Hosts can choose
explicitly:

```ts
const view = await mountEarthView({
  canvas,
  // ... terrain source, content and other required options
  landmarkStreaming: {
    mobile: true,
    budget: { maxInitialBytes: 3_000_000, maxGpuBytes: 64_000_000 },
  },
});
// view.stats().structures: resident levels, payloads, geometry, texture bytes,
// queued/in-flight loads, upgrades, failures and evictions.
```

Runtime variants use separate vertex attribute streams so Float32 positions and Uint8 colors
do not cause overlapping GPU uploads. The reducer preserves source material references on detailed
levels; skyline uses a single color material. A dense master's skyline is its own surfaces
simplified, or local convex pieces where those are closer to the source (convex pieces fill a
stadium bowl or a canopy). Small openings and fine trim can disappear in that distant silhouette.
Detailed levels use
conservative reduction and can exceed their advisory triangle targets. Expensive models stay
coarse when an upgrade does not fit; source-authored LODs may be needed for more detail on phones.
Geometric error is an estimate for selection, not a certified maximum deviation.

Assets without current LOD metadata keep their procedural fallback in the default viewer. A host
can deliberately select `landmarkStreaming: false` to use the original `StructureModelLibrary`
and full imports for inspection or legacy content. Static geometry is required; animation and
skinning need a host-specific implementation.

### Shared architectural surfaces

The Earth viewer bakes shared surfaces when they are first used, with two concurrent jobs and the
texture allowance above. Each graph is cached once for that worldgen instance. If adding a texture
would exceed the allowance, its flat material remains usable. The library is released with the
worldgen instance. Rejected textures do not trigger a repeated bake every frame.

Authored GLB materials can opt into the same texture library as procedural buildings. Set
the material's glTF `extras.molenSurface` (available as Three.js material `userData.molenSurface`):

```json
{
  "ref": "matgraph:molen.worldgen.material.wood_painted_lap",
  "slot": "wall",
  "uv": "repeats"
}
```

`encodeGlb` exposes this as `GlbMaterialMeta.sharedSurface`. Author UV0 in texture repeats:
divide local surface coordinates in meters by the material's `repeatMeters` once during
authoring. Wood grain must follow the timber; masonry courses remain horizontal. Put color
variants in vertex colors with a white base-color factor, so white painted wood and green
painted wood share the same maps and material. Model-specific artwork and special PBR effects
keep their original unbound materials. GLBs retain portable fallback PBR materials for other
viewers and ordinary asset previews; the Earth viewer applies shared surfaces explicitly.

The default library has 80 procedural surfaces, including brick bonds, stone, timber, painted
wood, shingles, concrete, metal, plaster, glass and canvas. Its authoring catalog, physical
repeat sizes, tint variants, swatches and texture audit live in
`content/worldgen/source/material-library/` in the engine repository. Color variants do not
duplicate texture images. The current Earth viewer prepares the registered library after the
first frame and retains it until viewer disposal. Structure eviction releases model geometry
and private materials while preserving shared surfaces used by other structures. A separate
on-demand material eviction policy is not yet implemented.

Constant roughness and metalness channels use exact numeric factors instead of textures;
other maps retain their authored pixels. Across the full library this removes 67 texture
allocations, reducing estimated base-level RGBA8 texel storage from 58.50 to 41.00 MiB.
These are storage estimates, not measured driver allocations. Hard alpha-cutout surfaces retain
linear sampling without mip averaging. Fine porous surfaces can opt into `alphaCoverage: true`:
mipmapped alpha blending preserves average open area at distance, with the same `BLEND` fallback
in portable GLBs. Review overlapping transparent layers and close-up hole detail from both sides.

Hosts composing their own renderer can supply `StructureModelLibrary` with
`resolveSurface: ({ ref, slot }) => materials.materialFor(slot, ref)` using a
`createResolvedMaterialSet` instance. Restrict references to the host's registered material
library and keep it alive until all structure libraries have been disposed. Missing bindings
or UVs preserve the GLB fallback. A new bake upgrades progressive materials in place without
rebuilding model geometry.

`StructureModelLibrary` preserves host ownership of decoded ImageBitmaps by default. Its
`ownsImageBitmaps: true` option explicitly transfers ownership, allowing unused
fallback images to close after shared-material replacement and remaining images to close
after their last scene is released. A per-scene predicate can transfer ownership selectively.
The built-in Earth loader opts in only when every image uses an embedded bufferView: these
decode through fresh blob URLs excluded from Three's cache. Scenes with URI/data-URI images
retain host ownership, including mixed scenes. A fresh parse alone does not establish ownership
of images that may come from an external cache.

Mapped roads with `bridge: true` receive solid decks, edge barriers and regularly spaced
supports in the shared terrain surface renderer, including its worker path. Road, rail and
pedestrian spans follow mapped centerlines and widths. Complete spans
interpolate between bank heights and connect to adjoining ground roads. Clipped spans use
estimated terrain clearance (6 m for roads/rail, 3 m for paths); a semantic provider can set
`deckElevation` to an absolute surveyed height. These are visual approximations: tile data
does not establish bridge engineering type, navigation clearance, foundations or collision.
The SR-520 preview replaces the floating section; its approaches use this same fallback.

Mapped tunnels receive separate inferred underground bores and portal cuts that retain the
terrain above them. The roads into them run down cuttings to their portals, and the bores keep
their clear height and cover under level ground rather than standing on it; a way tagged as a
tunnel only beneath bridges is drawn as the street under them instead. Track, lane lines and
lamps go on through a bore, bores that overlap or nearly touch (a double track) are one space,
and ambient traffic is drawn on a bore's floor. Aircraft support queries use the bore floor while underground,
and so do a driven car's wheels (`EarthVehicles`): inside a bore, or the open trough down to its portal, a
wheel stands on the floor (`sampleTerrainTunnel`) and the slope its support grades by is read on the floor
too. Read from the elevation, which over a bore is the hill, a car met the hillside at the portal as a wall
and bounced off it, or rode on ground the portal had cut away, in the air over the road. Centerlines
alone do not establish surveyed grades, widths or clearances; see [Tunnels](surface-rendering.md#tunnels)
for the metadata overrides, inference and bounded route stitching.

Regional procedural styles are separate from exact structures. The atlas's ordered rules use
mapped building class, footprint size, context, and known height to choose a style. A rule can
give weighted variants, sampled from a stable building identity, so a neighborhood has a
repeatable mix. `suggestStructureStyles(atlas, longitude, latitude, metrics)` from
`@bendyline/molen-worldgen-earth/kernel` exposes the matching weights and normalized shares for
inspection. The Pacific Northwest's unmeasured low-rise mix includes wood-sided PNW houses,
Craftsman, brick Prairie, and Ranch forms; Japan and broader regions have their own rules.
These regional forms are visual priors, not surveyed attributes of individual buildings.

## Credits, quality, lifecycle

- `view.readiness({ radius })` says how finished the picture around the viewer is, for a host that
  covers the view while a place loads (a loading card, a map of the area) and lifts its cover once
  there is a finished scene to show: `viewer` (the walker stands on streamed ground, the car or
  aircraft is boarded and drawn; always true in orbit), `tiles` and `complete` (in-view terrain
  tiles within `radius` meters of the camera, default 400, and those drawn at their selected detail
  with every layer: roads, buildings, land cover, water), `structures` (landmark models loading or
  queued), `models` (vehicle and aircraft models loading) and `ready`, true when the viewer is in
  place and nothing counted is missing. `whenIdle()` waits for the whole view, which over a dense
  city is minutes of distant streaming. `complete / tiles` makes a progress bar. Ask a few times a
  second: it walks the view's tile selection. Give the wait a ceiling of your own: a tile whose
  source fails stays incomplete until its retry succeeds.
- Say that the view is covered, with `covered: { radius }` at mount and `view.setCovered({ radius })`
  later, and it gets there sooner: it finishes the ground within `radius` (the one you ask
  `readiness` about) before it starts the roads and buildings of the rest of the view, gives the
  distance its land cover and water meanwhile, draws four frames a second and lets streaming have
  most of the page's thread. `view.setCovered(undefined)` as the cover starts to lift: every frame
  is drawn again, and the distance fills in. Building a view is bound by the page's thread more
  than by the network or the workers. Over Paris the four tiles a walker waits for shared it with
  fifty out to the horizon, and covering the view brought them from about 20 s to about 11 s on a
  desktop. Leave it unset for a view people can see: under it, ground changes detail at once,
  without the handoff that keeps a live scene whole.
- `view.credits` holds the package's required attributions, OpenStreetMap first with its link.
  Keep them visible whenever the view is.
- `quality: 'auto'` adapts terrain budgets, building detail and pixel ratio to measured frame
  times (`stats().qualityLevel`, 0-5, with `stats().qualityReason`). A preset pins the quality.
  It starts at `earthInitialQualityLevel()`: level 1 on touch devices and at 2 GiB or less, 2 at
  4 GiB, otherwise 3, and climbs no higher than `maxQualityLevel` (default 4, High, on a desktop; 3
  on a touch device, 2 in the low-memory profile). High switches buildings to the high preset, which
  rebuilds them across the view, so that step is taken only where the GPU and CPU work measured at
  3 says High would still fit the frame (`earthUpgradeCost`), and never without GPU timing. Where the browser can time the GPU (`renderer.createGpuTimer()`), the view
  reports GPU and CPU work per frame, so slow frames while tiles stream in lower the level only
  when rendering itself is the cost; without GPU timing it goes by frame times alone. The view
  calibrates at the beginning and then keeps what it chose. For the first seconds after its first
  view has settled a slow device settles on what it can draw (a step down after 2.5 s of
  overload, not one burst of streaming as a takeoff reveals the view; a change waits until the
  camera has been still for 0.6 s, at most 4 s). Once a level has held for 12 s it is the level
  for the session: nothing a frame costs moves it again, up or down, and `stats().qualityCalibrating`
  turns false. Left adapting, a view over a city lost a level every time frames dipped and rebuilt
  it when they recovered. Calibration moves the level the view is drawn at (`stats().qualityLevel`:
  resolution, shadows, clouds, ambient life, model hand-over). The level the world is built at
  (`stats().worldQualityLevel`: terrain detail and reach, building and surface quality) follows it
  up, and is never taken below the level the device started at for slow frames. Only memory lowers
  the world, at any time and for good: what is on show over `memoryBudget` for ten seconds running
  (or a quarter past it for two) gives a level up for the rest of the session, so size a custom
  budget for the level the view should keep in the densest place it shows. See
  [Adaptive rendering performance](adaptive-performance.md).
- A fixed quality never adapts. `'economy'` and `'balanced'` hold a terrain preset's budgets, and
  `'high'` the High tier's, at the device's pixel ratio up to 2560 x 1440 pixels in all (a 4K screen
  is drawn at two thirds). `'ultra'` is the tier above: a third more ground selected at a finer
  error, the deepest clouds, the busiest streets and more cars in full, models that load their finer
  levels sooner (an object error of 1.5 px rather than 2), and every pixel of the device. It
  supersamples by up to 1.25× while that stays within the Ultra tier's pixel budget, never drawing
  below the device's ratio (`earthFixedPixelRatio`: 1.25× on a 1080p screen, the device's own
  ratio on 4K). `maxPixelRatio` still caps it. Use it for a quality setting's top choice on the
  fastest graphics cards; it costs frame time on both processors, and memory for its ground.
- `'cinema'` is `'ultra'` with the detail kept much farther out, for frames rendered offline (an
  export), where no frame rate is at stake and a level of detail changing on screen shows in every
  video: the ground refines to 0.55 of High's screen error and is drawn half as far again, with
  room for 2.5 times the tiles in view and twice the tiles held (`earthFixedTerrainBudget`), and
  models keep half Ultra's object error. It costs memory and loading time; keep it to exports.
- `view.setQuality(quality)` changes quality on the live view, so a settings menu need not
  remount it: the camera, mode, the vehicle the viewer is in, owned vehicles, markers and the
  streamed ground all stay. It makes the same swap an adaptive level change does (resolution,
  terrain and building detail, surfaces, ambient budgets, shadows, clouds), a step per frame.
  Back to `'auto'`, the view starts again from `earthInitialQualityLevel()` and calibrates as
  it does after a mount. `view.quality` is the quality asked for; `memoryBudget` and
  `maxPixelRatio` stay as mounted.
  ```ts
  qualityMenu.onchange = () => view.setQuality(qualityMenu.value as 'auto' | 'high');
  ```
- Ground 20° past each side of the view stays loaded as bare terrain (the stream's
  `peripheralDegrees`), so turning the camera reveals ground at once and its buildings and trees
  follow.
- Memory pressure (`stats().memoryPressure`) is the geometry on screen over `memoryBudget`, a
  fixed per-device budget: `earthMemoryBudget()` gives 96 MiB per GiB the browser reports within
  192–768 MiB, or 256 MiB on touch devices and 512 MiB elsewhere without a report. Above 1 the
  level steps down, and since stepping down selects fewer, coarser tiles, pressure falls rather
  than cascading to the minimum. The terrain cache keeps at least the budget, so ground just left
  is still warm when the view pans back. `earthTerrainBudget(tierBudget, memoryBudget)` and
  `earthWorldgenCacheBytes` give a host of its own the same limits.
- While the pyramid stream is active, `view.stats().terrainMemory` reports retained terrain
  geometry and decoded heights in bytes. `displayedBytes` and `hiddenBytes` divide
  `residentBytes`. Hidden buffers include protected replacements and tiles ahead, so the
  stream can exceed the soft `warmLimitBytes` even after discarding all stale tiles.
  With `lowMemory`, ongoing loads limit the warm cache to half the room left above the
  displayed set or its usual allowance, whichever is smaller. Selection and collision
  stay intact. GPU copies, worker heaps and host UI are outside these counters.
- Ask for `view.stats({ resources: true }).resources` at a few checkpoints. The extra scene
  walk includes hidden detail levels on attached tiles. `owners` assigns each shared buffer or
  texture to the first family using it. Compare `cpuBufferBytes` (backing stores),
  `gpuBufferBytes` (potential uploads), `textureBytes`, `drawingBufferBytes` and
  `shadowTargetBytes` separately. The canvas and shadow estimates assume four bytes each
  for color and depth. Multisampling, additional targets and driver overhead can cost more.
  `releasedUploadBytes` is cumulative. The terrain, worldgen cache and scene totals can cover
  the same allocations. Never sum these counters to predict a browser process limit.
- `terrainMemory.peakResidentBytes` and `peakDisplayedBytes` follow the stream's lifetime.
  The admission queue reports `pendingBytes` and `peakPendingBytes` in the resource report.
  These reflect declared sizes only. Before a large temporary host allocation, call
  `const release = view.reserveMemory(bytes)` and call `release()` in a `finally` block.
  Reservations add together and reduce optional warm storage immediately where possible.
  The report shows outstanding `reservedBytes`. Required terrain and jobs can still exceed
  the budget. Releasing twice is harmless.
- **Phones and tablets run a low-memory profile** (`lowMemory`, on by itself for a touch-first
  device that does not report 8 GiB or more: `earthLowMemoryDevice()`). A web view's page has a
  hard memory limit there that it cannot read (iOS ended an iPhone 14 Pro Max's page at about
  1.5 GB), and WebKit holds parsed JSON at several times the size Chromium does, in every worker
  that receives a copy. The profile: a 128 MiB `memoryBudget`, automatic quality up to Medium, no
  prefetch, 4 tile and 6 layer loads in flight, a narrower margin past the view and no 12 km
  surround, smaller caches (generated buildings, pack bytes), and every role in one shared worker
  when the host offers `workers.shared` (a module worker importing
  `@bendyline/molen-earth/workers/shared`; `sharedEarthWorkers` is the same thing for a host of
  its own). `workers.shared` may return a `SharedWorker` made from the same file, which an iOS
  web view runs in a process of its own, outside the page's limit; the view then reports a worker
  it has lost through `onError` with the context `shared worker`
  ([The Earth view in WebKit](webkit-memory.md), "The worker in a process of its own"). Explicit
  options win over the profile's defaults. A flight over Sedona in WebKit
  loaded at about 2.4 GB and settled at 1.5 GB with a worker per role; with the profile it loads
  at about 1.5 GB and settles at about 1.0 GB. Do not move generation onto the page's thread to
  save the rest: buildings and road surfaces made there froze the view for up to 1.7 s at a time
  on a phone-speed thread. The profile also keeps a quarter of the decoded map-tile and
  road-grading caches, 12 decoded height tiles instead of 64, and an 8 MiB scratch pool in the
  shared worker; reserves a 1,024 sun shadow map on WebGL instead of 4,096; paces admitted page
  work at a share of each frame with no larger budget for an arrival; and, of the geometry the GPU
  has, frees only the shading data. (Elsewhere `releaseUploadedGeometry`, on by default for WebGL,
  also frees the rest of each tile while the camera is away from it. Either way a lost graphics
  context is rebuilt, not restored.) An orbiting view at rest
  sharpens past the lowest level while the budget has room. What each costs, the
  measurements behind them and what a host must add are in
  [The Earth view in WebKit](webkit-memory.md).
- `stats().regionalLook` reports the camera's architecture, ecology, agriculture, shore and
  wildlife profile IDs when available, plus the current base water color. The profiles describe
  the point under the camera. A building across a boundary can belong to a different family.
  Compare this snapshot with `worldQualityLevel`, `drawCalls` and `terrainMemory` at a few stops.
  Profile lookup runs on demand. World Explorer includes it in `molenFlightReport()` on autopilot.
- `stats().worldgen` counts styled building generation since the current terrain stream started
  (with content packs): tiles generated, buildings drawn as geometry, and instanced stand-ins.
- Window blur and hidden tabs automatically pause simulation, rendering, queued GPU preparation,
  audio and prefetching. Returning to a visible, focused page resumes without simulation catch-up.
  `setPaused(true)` keeps the view paused even after focus returns; `setPaused(false)` releases
  that manual pause. Pass `pauseWhenInactive: false` for a host that manages activity itself
  (one that goes on loading in a window without focus, say). Time spent paused does not count
  against a vehicle still waiting for its ground, roads or model: a flight or a drive left while it
  loads boards after the return.
  Resources stay loaded for quick resume; GPU memory is retained. `dispose()` releases the GPU
  context, workers and listeners. Mounting is abortable through `signal`.
- A disposed view's handle is an empty shell. A host often goes on holding one without meaning
  to: a component that stays mounted while its view is replaced holds the old view in every
  callback made while it was current. The handle's methods are functions made inside the view,
  and one of them would keep all of it, so `dispose()` empties the handle in place. It is the
  same object afterwards. `stats()`, `readiness()` and `getCamera()` go on answering (nothing
  streamed, not ready, the last camera), `whenIdle()` resolves, and `prefetch()` and
  `findBuildings()` resolve with nothing. Every other method does nothing and returns
  `undefined`. Properties that were plain data (`mode`, `quality`, `credits`) keep their last
  value. The view's own objects (`viewer`, `walker`, `vehicles`, `console`, `recorder`) are
  left as inert stand-ins with the same member names: their methods do nothing, their plain
  values stay, and anything deeper reads as `undefined`. A method that returns a list
  (`vehicles.list()`, `actors.list()`, `airfields.runways()`) goes on returning an empty one.
  So cleanup that runs after the view has gone (`view.vehicles.remove(id)`) does nothing where
  it would otherwise throw; take a recorder's clip before disposing. What the view gave out earlier is not emptied, so let go of
  unsubscribe functions and of objects taken from the view when it goes.
  The reason and the measurements are in
  [The Earth view in WebKit](webkit-memory.md#a-disposed-view-is-freed).

## Sound

With the `molen.sounds` pack in `content`, the view plays a soundscape chosen by place, season,
hour and weather, the voice of every vehicle, aircraft, train and boat, and music. Each ambience
bed comes from the pack's soundscape catalog, which says where and when it belongs: Pacific chorus
frogs on a spring night near Seattle, cicadas only in a hot Tokyo or Chicago summer, a horn-free
road bed in Japan and a honking one in Delhi. Insects and frogs follow a climate estimate for the
place and season, not the weather preset's temperature. Surf, lakes, rivers, harbors, motorways
and streets follow the mapped water and roads near the camera, and fade as the view rises above
the terrain; unknown terrain height silences ground ambience. Horns, sirens, dogs, crows, a
motorcycle or a bus going by, level-crossing bells and thunder are events at rates set by the
country's traffic, the hour and how near a street the camera is. Mapped ground materials, rain and
snow select walking sounds.

Vehicles are voiced by the pack's sound profiles: the one you drive or fly, and the nearest eight
others (three on a touch-only device). In a cockpit view the cabin muffles the world by its own
figures (an airliner's more than a Cessna's, a motorcycle's not at all) and plays its interior
layers; in a chase view the vehicle is held close. Tunnels reverberate. Hold H (gamepad B) to
sound the horn. Sound starts on the first click or key press. The `audioready` event fires once
it has loaded, and then `view.audio` sets volume (as perceived loudness), mute and bus gains:
`view.audio.setBusGain('music', 0)` turns music off, and `ambience` and `sfx` set the world
and the vehicles.

```ts
const view = await mountEarthView({ canvas, content, terrain, audio: { volume: 0.6, music: false } });
view.on('audioready', () => view.audio?.setMuted(localStorage.getItem('muted') === '1'));
```

Pass `audio: false` to keep the view silent, or `audio: { environment }` to replace the rules.
The default rules are exported as `EARTH_AUDIO_ENVIRONMENT`; `createEarthAudio` extends them with
the catalog's beds (or, for a pack without one, beds tagged `earth:category:*` and
`earth:region:*`) unless given a custom environment. A composing host passes `location`,
`solarHour`, `terrain`, `inVehicle`, `vehicle` (the entity ridden), `reverb: 'tunnel'` inside a
bore, and `horn` to `update`. `EarthAudioTerrain.observer` can wrap water, landcover and features
renderers with `observeSemanticTiles`; sample it at about 4 Hz for coast, river, lake, street and
motorway distances and ground material. `surface` overrides the mapped walking material, and
`indoors` (or `space: 'building'`) muffles the outdoors for a host that detects interiors. A
pack's `birdsong` catalog adds curated recordings selected by geography, habitat, season and
sunlight; where one sings it replaces the regional bird bed. Hosts pass the sky's `utcMs` and
`sunAltitudeDeg` in `location`, along with `regionalAmbience.habitat` and habitat levels.
`createEarthAudio` takes `maxVoices` and `maxEmitters` for a tighter budget.
See [Sound and music](audio.md) for the rule format.

The composing pieces are exported too, for hosts that build their own view: `createEarthWorldgen`,
`EarthVehicles`, `EarthAmbient` with `observeSemanticTiles`, `createEarthSky`/`createEarthFog`,
`createEarthAudio`, `earthPerformanceTier` and `earthCredits`.
The [World Explorer](https://molen.dev/play/world-explorer/) sample is built from them.

## Boats and water conditions

Use `setMode('drive', { vehicle: 'molen.entities.watercraft.speedboat', force: true })` near
mapped water, or spawn an owned boat through `view.vehicles`. Actors can ride its passenger
seats. `water` configures deterministic swells and currents; `waterAt` can provide measured depths.
See [Boats and water](boats.md) for controls, mounting, limitations and the reusable kernel API.

## Dioramas

Use `dioramas: { maxActive, placements }` or `view.dioramas.add(...)` for bounded set pieces
such as a football game, apron traffic, a market or a Ferris wheel. Each geographic placement
supplies a lazy scene loader or the `ref` of a scene in the open content packs
(`view.dioramas.scenes()` lists them), optional calendar policy, and entry/exit distances. It
waits for terrain, plays nearby, and releases its local world when out of range. `maxActive`
(default 2) caps how many play at once. `allowScripts: false` plays only data-only scenes, which
never load SES: a page that must not be hardened, or that forbids `unsafe-eval`, mounts with it.
See [Dioramas](dioramas.md) for the full contract and current prototype limits. A diorama does not clear what the map shows
under it; an [override](#overrides-replacing-mapped-places) does, and can carry a scene of its own.
A scene's `mountable` entities are [rides](rides.md): the walker boards them with R (`view.rides`,
`view.riding()`, the `ridechange` event). Scenes step before the camera each frame, so a rider's
eyes are where the seat is drawn.

### Landmarks with a scene

A placed landmark can carry a `scene`: a data-only diorama by ref that plays in the model's place
near the viewer, in the model's own frame (origin at the anchor and resolved elevation, turned by
`heading`). The Seattle Great Wheel's is `great-wheel`: within 300 m its wheel turns and its
gondolas can be ridden from the boarding platform.

```json
{ "id": "seattle.great-wheel", "asset": "molen.worldgen.structure.a11_seattle_great_wheel",
  "scene": { "ref": "great-wheel", "enterDistance": 300, "exitDistance": 380 } }
```

The view registers each such landmark's scene as it streams in (`view.dioramas.list()` shows it
as `landmark:<placement id>`) and lets it go once the landmark has been out of reach for five
seconds. While the scene is drawn (playing, or held still in its hold band) the landmark's model is
hidden on every tile and level it is placed on (the worldgen renderers' `setStructureHidden`), and
it is drawn again in the frame the scene goes, so there is never a frame with two wheels or none.
A hidden model is not walk collision and its frame reports `drawn: false`; the scene draws
everything the model shows there, its deck and platforms too. A scene stands in only for a
landmark that is not scaled.

## Airport layouts

Airport terrain is graded before terrain meshes, pavement and ground physics consume it. All
runways of an airport and its mapped aerodrome grounds share a level surface, with shoulders
and a smooth transition back to surrounding terrain. The height is inferred from fixed terrain
samples along the runways; it is not surveyed runway elevation or slope data. The reference
samples are independent of camera detail and tile load order. Hosts composing a pyramid stream
can pass `transformHeightfield: createAirportTerrainGrading(content.airports)` alongside their
`withEarthAirports` semantic renderers.

Roads are graded the same way, a step earlier: the ground is leveled under every road, and
bridges are stacked clear of what they cross. `mountEarthView` does both by default;
`roadGrading: { earthworks: false }` keeps the ground as surveyed and `roadGrading: false`
turns both off. A host composing its own stream applies the road grading before the airport's
with `composeEarthGroundGrading(semantic.roadGrading, airportGrading)`. See
[Road grading](surface-rendering.md#road-grading). Streets the map gives no width to are also
fitted between the buildings that line them, narrower or wider, so a town of narrow streets does
not have its houses standing in the road and a suburb's streets have room to park; the United
States and Canada have a table of widths of their own. Where a package's built-up evidence shows
open country, main roads are drawn with two lanes, as most are. `streetFit: false` draws every street at its class width (see
[Street widths](surface-rendering.md#street-widths)).
Country roads have mown verges and rivers rough banks, wider where a country's roads were laid out
in wide reserves (see [Roadsides](surface-rendering.md#roadsides)).

The `molen.earth` content pack supplies a lazy worldwide runway catalog and a detailed Boeing
Field layout. Both Earth hosts use measured runway endpoints and widths, draw runway numbers,
thresholds and centre lines, and keep airport pavement visible from flight altitude. Mapped
taxiways and aprons have airport markings; airside areas do not become car parks or city streets,
and ambient traffic keeps off the airfield's own roads
([The transport network](ambient-life.md#the-transport-network)).
Where runways cross, the wider (or, as wide, the longer) runway's pavement and markings carry on
through the crossing and the other's markings stop at its edges; overlapping runways, taxiways
and mapped apron, taxiway and runway areas each lie a few millimetres apart, so no two share a
plane. The pavement is drawn about half a metre above the terrain, and aircraft stand on it. They
stand as well on the paved areas drawn beside the streets, 0.3 to 0.42 m up: car parks, plazas,
footway areas and a map override's `paved` ground, so a helicopter set down on a car park or an
airplane parked on a host's paved ramp keeps its wheels on top. A host placing its own objects
there reads that height with `sampleAirportPavement(root, x, z, ground)` from
`@bendyline/molen-terrain/client`, which returns undefined off the pavement.

That half metre, like the lifts that keep land cover, streets, paths and sidewalks apart in the
depth buffer, is not a ledge to anything that drives. Beside the open edge of a draped surface the
ground a wheel stands on rises to the edge at a grade: 1 in 12.5 at airport pavement for aircraft
(`sampleAirportSupport(root, x, z, ground, { grade: AIRPORT_SHOULDER_GRADE, ground })`, which a
wheel within its reach reads in place of `sampleAirportPavement`), 1 in 10 at any draped edge for
cars. A driver feels the rise; an airliner taxiing off a taxiway and back keeps its wheels down,
and a car crossing a lawn edge at speed neither strikes it nor goes over. The higher surface is
not lowered, so whatever stands on it stands where it is drawn. A curb, whose face is a riser
under its edge, stays a curb, and anything taller than the lifts (about 55 cm) stays a ledge.
Only the draped ground's own edges are graded: the top of a hydrant, bollard, bench or bike rack
standing on a street is not ground, and the street beside it stays level. A step is judged against
the slope of the surface under the wheel, not the terrain's, so a street graded across a hillside
is not a step up to its own paving or to a curb below it.
The airport overlay also supplies mapped hangar/building footprints and suppresses inferred
vegetation and buildings on the airfield. Aircraft traffic uses the runway approach/departure
corridors and remains simulated, rather than live aviation tracking.

The runway snapshot covers 10,746 airports with complete endpoint and width records. Detailed
aprons, taxiways and hangars are bundled for Boeing Field. For the snapshot's other large and
medium airports the pack carries their mapped OpenStreetMap aprons, which the basemap lacks:
drawn as pavement and graded level, read lazily per map cell. Their taxiways and buildings
come from the map. Building heights and untagged taxiway widths are interpreted. Runways with
missing endpoints, closed runways and water runways are omitted. Supplemental airports also
render when the basemap has no tile, such as an airport outside a package's street-detail
coverage. The bundled Seattle and Kyoto street detail include Boeing Field and Osaka Itami and
their surroundings; Kyoto's reaches south to central Osaka.
No airport data is fetched without a supplied pack. Hosts composing their own
terrain renderer can use `withEarthAirports`
around semantic renderers and observers, passing `content.airports` from `loadEarthContent`.

Mapped aprons are also populated with boardable aircraft. Fleet profiles distinguish
general aviation, regional service, airline hubs and mixed operations; large airports park
airliners, medium ones light aircraft, and Boeing Field a mix of light aircraft, business
aircraft and larger jets. Aircraft are fitted inside apron polygons with clearance from
buildings, taxiways, runways, other aircraft and reserved diorama areas: the fleet in turn first,
then the space left with the largest airframe that fits, by a clearance circle and then by the
airframe's real footprint on the shared parked heading.
The fleet and parking positions are simulated, not live aircraft tracking or exact stand assignments.
A stand on ground a map override has taken (the override's bounds, grown by the aircraft's
clearance) is left empty, and an unclaimed aircraft parked there is removed when the override is
set; `EarthAirportPopulationHost.blocked` is the hook for a host composing its own loop.
So is a stand where a building the view draws would stand within a metre of the airframe's
footprint: the layouts keep clear only the buildings OpenStreetMap maps on the aprons, and a
terrain package can draw others there (a building-detail tier with Google Open Buildings
footprints, say). `airportStandClear` is that test. A stand is admitted only once the ground and
buildings around it are on screen (`EarthAirportPopulationHost.ready`), so no aircraft parks
before the building it would stand in.

Walk to an aircraft's door and press **R** to board, **I** to start, and **Z/C** to adjust
power. The same aircraft taxis and flies away; its original stand remains empty for the session.
Land, stop and shut down before exiting. Automatic parking keeps at most twelve unclaimed
aircraft within 1.8 km; claimed aircraft remain owned vehicles across terrain re-anchors.
Set `airportTraffic: false` on `mountEarthView`, or `?airportTraffic=0` in World Explorer, to
disable automatic parking. Hosts composing their own loop can use `planAirportApron` and
`EarthAirportPopulation` with callbacks into their aircraft world.

Apron population ships for Boeing Field and the large and medium airports whose aprons
OpenStreetMap maps, and at every airport with mapped stands (below). An airport with neither keeps
its runways only: catalog records never invent parking ground. The **Living places** picker also offers
flight-school briefing and cargo handling at Boeing Field; these ground scenes reserve space
beside the boardable fleet.

### Terminals, stands and ground equipment

A basemap says a terminal is a building like any other and a jet bridge a narrow one. The earth
pack's facility records (`content/earth/airports/facilities`, inferred from OpenStreetMap) say
which of the map's buildings is what, and `withEarthAirports` writes that into the semantic tiles
before anything draws them. A view with the `molen.earth` and `molen.worldgen.default` packs needs
no option for it. Airports of every size are drawn, each with what it has:

| Part | Drawn as |
| --- | --- |
| Terminals and piers | Glazed curtain walls over a service level (`molen.worldgen.airport.terminal`, `.pier`), with taller departures halls standing out of the roof of a large terminal; plainer regional and small ones for smaller airports |
| Hangars, cargo buildings, airfield sheds | Metal-clad sheds; a hangar has its doors on the side its apron is |
| Parking garages | Open decks (the `parking` use), with the map's storeys or inferred ones |
| Control tower | A shaft and a glazed cab of the tower's height |
| Jet bridges | Rotunda, telescoping tunnel, wheels and a cab square to the aircraft's forward left door, higher for a wide-body |
| Stands | Lead-in line, and the ground round it paved where the map has no apron |
| Aircraft | At a fixed share of the stands, by the wingspan the stand has room for. The nearest twelve within 1.8 km can be boarded; the rest, out to 6 km, are plain shapes |
| Ground equipment | Belt or container loaders, baggage trains, fuel and catering trucks, ground power, stairs and buses where there is no bridge, cones |
| The rest | Floodlight masts, windsocks |

These are generic buildings on mapped footprints: no airport is modeled, heights the map lacks are
inferred, and which stands are taken, by what, is invented (the same on every visit). An airport
OpenStreetMap maps sparsely has less.

At some stands with clear ground on the aircraft's right the crew is at work: people, baggage or
container trains and a fuel truck play as a data-only scene (`airside-turnaround`,
`airside-turnaround-wide` in the `molen.dioramas` pack; see [Dioramas](dioramas.md)) in place of
the still vehicles. They take slots of the view's `dioramas.maxActive`, nearest first, within
420 m. Without that pack, with `dioramas: { maxActive: 0 }` or with `airportTraffic: false` those
stands have the still equipment like any other.

A host composing its own loop passes `{ turnrounds: true }` as the third argument of
`withEarthAirports` only if it plays the scenes, reads the records with
`content.airports.facilitiesIn(bounds)`, plans the aircraft with `planAirportStands`, and gets
everything standing near the observer from `EarthAirportPopulationHost.show`, whose list
`EarthAirportTurnrounds` turns into scenes in the host's `view.dioramas`.
