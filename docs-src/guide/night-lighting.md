# Night lighting

Earth views light occupied windows and street fixtures as the Sun sets. World Explorer and
`mountEarthView` share the same smooth transition: off above +2° solar altitude, fully on below
−6°. Date, location and time-of-day changes use the sky's Sun position, so a city's lights follow
its local night even when the controls display your own time zone.

Away from any lamp a night is dark blue, not black: the Earth sky adds a night fill
(`sky.lighting.nightFill`, see [sky](sky.md)) under which roofs, roads, water and the skyline
read as dark shapes, brighter under a high full Moon. Lit windows, lamps and signs stay far
brighter than it. Over a lit city the night sky itself glows, warm and low on the horizon and on
the bases of any clouds (see [sky](sky.md), `setSkyGlow`). Glows added over the scene (window light, lamp pools, signal halos) fade into
distance haze on WebGL rather than taking on its color; mark another additive material the same
way with the `MOLEN_FOG_DIMS` define.

## Buildings and existing models

Generated buildings already identify their glass as the `window` material slot. The client adds
a compact emission layer on those actual panes, and its shader cuts the glass into windows: a
punched pane is one window, and a ribbon or a strip of glass is a window a bay, by its UVs (one
unit a bay). At the evening peak about 55% of windows are lit, in warm and neutral whites at
several brightnesses that stay below white, framed by dark mullions. How many are lit follows
the local solar hour: homes fill toward 20:00 and fall to under half by midnight and about a
sixth before dawn. The pattern is stable: it does not flicker with time, material loading or
floating-origin shifts. Where a window is smaller than a pixel, the facade shows the windows'
average instead, so a distant tower does not sparkle. The same layer follows all three
resident building detail levels. Silhouette boxes without windows stay unlit.

The hour and the schedules come from the renderer's night uniforms, `Renderer.night`: call
`renderer.setNight({ factor })` once a frame (it reads the Earth sky's `solarHour`, or takes
`hour`). The window material is `createNightWindowMaterialAsync(backend, renderer.night)` from
`@bendyline/molen-worldgen/client`; pass it to `createEarthWorldgen` as `nightWindowMaterial`,
with `night: renderer.night`. Without it the layer uses the WebGL material over its own uniforms
(21:00); a WebGPU host must pass the material for its backend.

Authored static GLB structures opt in through material metadata. Existing
`extras.molenSurface.slot: "window"` bindings are recognized automatically. For glass or lamp
faces with other materials, add this to the glTF **material's** extras:

```json
{
  "molenNightLight": {
    "kind": "window",
    "occupancy": 0.55,
    "color": "#ffe4b0"
  }
}
```

Use `kind: "lamp"` for a permanently occupied fixture (default occupancy 1). `color` is optional;
omitting it gives the warm/neutral mix. An occupancy of 0 disables the layer. A small pane
(under 12 m²) is one window. Larger connected glass, such as a curtain wall welded into one
sheet, is cut into windows on the glass itself: a window every `bay` meters along each face
(default 3) and every `floor` meters up (default 3.6), set in the same extras. Mark only the
emitting faces, not a combined wall-and-window material. These tags also work on source-derived
runtime LODs when those LODs retain the extras.

No window locations are guessed from a model's name, base colour or bounding box. Untagged
landmarks need a generator change to identify the intended glass or fixture faces. The light
layer follows the model's hierarchy, placement, clipping and lifetime; the original daytime
materials are retained.

## Storefront signs and boards

Named storefront signs light up after dark as their style suggests. A cabinet or a capsule is a
box lit from inside: its face glows, and the letters on it glow in their own color. Mounted
letters are channel letters, each lit, with their shadows on the fascia left dark. A painted or
framed board is lit by lamps on its fascia about half the time, a dim wash over board and name
alike; the others stay dark. A roof sign is always lit, and a projecting sign lights with its
storefront. Cases, edges, posts and arms stay dark.

Free-standing boards light as `BoardRequest.light` says: `front` (lamps on a bulletin, a poster
or a wall board), `back` (lit from inside: a pylon, a poster box, a shop's own pole sign) or
`screen`. A screen shows its first face and up to two `slides` in turn, eight seconds each, on
both sides. Without `light` a pylon or a stand is lit from inside and the rest from the front.
In the Earth view a mapped `advertising=screen` and about one roadside bulletin in five are
screens of three slides.

About a third of mounted names are neon: lit tubes whose cores burn a little paler than their
color, glowing round the letters after dark; one neon sign in ten blinks or pulses slowly. A
named storefront knows its business's hours from its category and mapped class (a bar keeps
evening hours past midnight, a café closes at six, a pharmacy at nine; `StorefrontSign.hours`),
and the local solar hour decides: an OPEN sign in the window beside the door
(`StorefrontRequest.open`, for about a third of small shops where the signage is in English) is
lit only while its business is open, and about two in five name signs go dark at closing while
the rest stay lit.

The light costs no draw calls and no memory: it rides in bytes every sign vertex already
carries (`SIGN_GLOW_MAX`, `signInkByte` and `signLight` in `@bendyline/molen-worldgen/kernel`).
The sign material reads them against the renderer's night uniforms: pass `renderer.night` to
`createSignMaterialAsync`, and give `renderer.setNight` a clock in `seconds` (0 holds every
screen on its first slide).

## Roads and signals

Modern surfaces place lamps along paved streets with sidewalks and at intersections. Placement
is bounded, terrain-aware and avoids mapped buildings and water. Long blocks get fixtures at roughly 28 m intervals, alternating sides.
Arterials (motorways, trunk and primary roads, and any road of four or more lanes) get 7.4 m
mast arms whose heads hang over the carriageway; other streets get 5 m post-top lanterns at the
curb. A corner lamp is a mast arm when any road at its junction is an arterial.
Bridges, tunnels and unpaved roads do not receive inferred block lighting. Explicit
`tags.lit: "no"` disables block lamps. The existing surface style and `details.streetlights`
control whether fixtures are generated; historic and unlit styles keep their own choices.

Each surface tile batches illuminated lamp heads and soft pavement pools. Pools follow terrain
height, fade with dusk and share the fixtures' distance culling. Past them each lamp stays a
point of light: a soft warm glow never drawn under about two pixels, so from the air a lit
street is a string of lights and a city its grid. `TerrainSurfaceRenderer.setNightGlow(material,
reach)` turns these on with `createNightGlowMaterialAsync(backend, renderer.night)` from
`@bendyline/molen-client` (one draw a tile, night only); the Earth hosts set `reach` from the
quality tier's `nightLights` step (`earthNightBudget`: 3 km at Economy, 6 km at Balanced, 12 km at
High). `createNightGlow` draws any other set of points the same way. In Earth hosts every lamp on
show within about 300 m of the camera (or 250 m of the ground it looks toward) also lights the
world around it: pavement, building walls, parked and moving cars and anything else with a lit
material, with the warm light and 42 m reach a street lamp's point light had. Lamps fade out
smoothly between 210 and 300 m, so none switches on as the camera approaches; past that they
keep their batched glow and pavement pools. From the air the lit lamps reach farther: 300 m plus
the camera's height above the ground, up to 900 m, fewer where a city has more than 1,024 lamps
in that reach. The light is diffuse only and casts no shadows;
walls do not occlude it.

The lamps do not become three lights. Three lights every lit pixel with every light in the scene,
so sixteen street lamps and eight headlight beams as point and spot lights cost a 1440x900 view
of a residential street 14 ms of GPU time and 5 ms of the main thread a frame, the whole price of
night. And as only the nearest sixteen could be lit, each lamp a driver approached switched on in
its turn, with the walls around it. Instead the renderer keeps a lamp field
(`Renderer.lampField`, [graphics performance](graphics-performance.md)): one small float texture
holding up to 1,024 lamps and a 48x48 grid over them, each cell listing the lamps (up to 16, the
nearest) whose reach touches it. A lit pixel reads its cell and adds those lamps' light, typically
a handful. Every lit shader carries the field from the start, so nightfall compiles nothing.

Traffic lenses remain self-lit in both daytime and nighttime and keep their simulation-driven
signal phases. After dark each lit lens also gets a soft glow in its own color, about a meter
across, which follows the phase from red to green (`surface:night-signal-glow`, one batch per
tile). Road signs light up too: their lettered faces fade in with the night factor, street
names at 85% as lit panels and the other boards at 60%, as retroreflective faces caught by
lamps and headlights. Each glow (`surface:night-street-names`, `surface:night-road-signs`)
draws its face mesh's own geometry, so it adds a draw call per tile, not memory; blank sign
backs and edges are a separate `surface:sign-backs` mesh and stay dark. Mapped props that
replace inferred fixtures still need their own model lighting metadata; arbitrary tagged model
lamps currently glow without lighting their surroundings.

## Airfields

At night a lit runway (`EarthAirport.runways[].lighted` in the airport catalog) shows its lights
as points: white edge lights every 60 m, amber on the last 600 m before each end, white
centreline lights every 30 m on runways 45 m wide or more, a green threshold bar and a red end
bar across each end, and an approach line of white lights 900 m out with a crossbar 300 m out.
`EarthAirportLights` from `@bendyline/molen-earth/client` builds one glow batch an airport,
around the camera, once the ground under it has loaded; both Earth hosts draw them with the
night glow material.

## Cars

Active traffic and the driven car get white headlights and red tail lights, including when
stopped at a signal. Lenses follow vehicle dimensions and the full chassis rotation, through
proxy/model changes and floating-origin shifts. Braking brightens the rear lenses. Four nearby
cars also cast a pair of forward, downward-aimed beams, with the driven car taking priority.
They are a spot light's cone and falloff (60°, 55 m), evaluated beside the street lamps in the
lamp field rather than as three spot lights.
Each beam starts at its headlight lens and softly lights the road immediately ahead of the car.
Their beams illuminate pavement, walls and vehicles ahead. Parked, unoccupied cars keep their
lamps off and receive light from their surroundings. Hidden/despawned traffic loses its lights.

A driven vehicle whose type has a `headlights` actuator (**L** in the Earth view and World
Explorer) lights its beams only while that switch is on, and then also at dusk and by day, at a
little over a third of their night strength. Its own model shows the lit lenses. A driven vehicle
without that actuator, such as a bicycle, lights up at dusk like traffic.

Lenses and beams come from `vehicle.spec.headlamps` when a type gives it: model-space lens
centres, at most two, so a single-lamp auto-rickshaw or scooter casts one beam from its real lamp.
An empty list (a skateboard) lights nothing. Without it, a pair is placed from the body's width,
height and length.

Traffic lenses are two instanced batches, capped at 512 cars, and all artificial lighting fades
out at dawn. No light changes the deterministic simulation.

## Aircraft

Every aircraft type carries its own lamps (`spec.visual.lights`, see
[aircraft](aircraft.md#lights)): red and green position lights seen from their certified
sectors, white tail lights, beacons and strobes flashing in their own patterns, landing, taxi,
runway turnoff and logo lights, a flood over the flight deck and, on airliners, lit cabin windows.
The aircraft visual draws the lamps themselves, one additive mesh per aircraft; at night their
glare is larger and brighter, and far off it never shrinks below a pixel or two, so an aircraft
kilometres away is still its lights. By day they are small, and only strobes stand out.

The light they throw is the lamp field's, beside the street lamps and car beams. The flown
aircraft's landing, taxi and logo lights light the runway and its own fin, its strobes and beacons
flash on its wings and the ground, and, seen from its seat, a dim flood lights the panel. Two
other aircraft near the ground light it with their landing lights. The flown aircraft keeps the
beams it could use whether or not each lamp is lit, so a flashing strobe never takes a car's beam
for a frame; cars take the beams left, both of a car's or neither.

Which lamps are on is the aircraft's switches (`navLights`, `beaconLights`, `strobeLights`,
`landingLights`, `taxiLights`, `logoLights`, `cabinLights` actuators). Hosts that fly an
aircraft run a crew (`AircraftLightCrew`) that works them by flight phase; ambient traffic is lit
the same way. Pass the night factor to the aircraft host (`EarthAircraft.setNightFactor`) and to
the ambient renderer (`setNightFactor`), and to an aircraft visual as its `night` signal.

`details.maxStreetlightsPerTile` gives lamps their own budget (default
1.5 × `maxFixturesPerTile`, normally 240), so block lighting does not take parking spaces away.
Worker and direct surface generation produce the same placement and light pools. Fresh tiles
and style replacements inherit the current night factor immediately.

## Custom hosts

`createEarthWorldgen(...).setNightFactor(factor)` and
`TerrainSurfaceRenderer.setNightFactor(factor)` accept 0..1. Compute that factor with
`earthNightFactor(sunAltitudeDeg)` from `@bendyline/molen-earth/client`. Fixed daylight hosts
can leave the default 0. Direct surface objects use `updateTerrainStreetLights(object, factor)`.

Lower-level worldgen hosts can create `NightWindowLighting` from
`@bendyline/molen-worldgen/client`, assign it to their material set's `nightWindows`, and pass it
to `StructureModelLibrary` or `StructureLodStreamer` as `nightWindows`. Dispose the controller
after its building/model objects; model eviction retains the shared emission material.
Compose street lamp spill and traffic lighting with `EarthNightLighting` from
`@bendyline/molen-earth/client`. Construct it with
`{ root, world, surface, sampleHeight, lampField }`, where `root` uses absolute simulation
coordinates (normally the terrain stream object) and `lampField` is the renderer's
(`viewer.renderer.lampField`); without it, lamps and beams light nothing beyond their own glow,
pools and lenses. Pass `vehicleHeights` from the ambient content catalog for matching traffic
model heights. Call `update({ camera, direction, factor, drivenVehicleId })` each frame and
dispose it before its root. `TerrainSurfaceRenderer.visitStreetLights` exposes only attached,
visible source tiles. For aircraft light, also pass `aircraftLights` (an aircraft entity's
`AircraftVisual.lights`, so the light its strobes throw flashes with their glow) and
`aircraftSpec` (an ambient aircraft type's spec, for traffic's landing lights).

The lamp field is the renderer's, for its lifetime: on WebGL a hook on three's lit shader chunks
(the one cloud shadows use) adds it to every standard, physical, Lambert, Phong and toon material;
on WebGPU a light node in the scene does. Any host can write to it: `setLamps(lamps, count,
fadeTo)` with x, y, z and strength per lamp measured from an anchor, `setView({ frame, anchor,
eye, focus, intensity })` each frame, `setBeams(beams)` after it, and `clear()`. `frame` is the
object the positions are in; the renderer places the anchor from its matrix just before drawing,
so a floating-origin shift never leaves the lamps a frame behind. The field holds 12 beams
(`LAMP_FIELD_MAX_BEAMS`), most important first. Each takes its own linear `color`, `reach`,
`cone` (the cosine where it has faded out; -1 or less lights all round, as a strobe's flash on a
wing does) and `near` distance, inside which it stops brightening: a landing light bright enough
for the runway 300 m ahead is no brighter than at 22 m on the gear leg beside it. Without them a
beam takes the field's `beamColor`, `beamReach` and `beamCone`, as car headlights do.
