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
floating-origin shifts. Where a window is smaller than a pixel, the facade shows a little over
half the windows' mean instead, so a distant tower does not sparkle, in patches of four windows
and then of sixteen lit more or less (as whole floors and wings are) until those too are under a
pixel: an even glow at the full mean read as a lit slab. The same layer follows all three
resident building detail levels.

Far off, where the Earth view draws buildings as plain shells until finer tiles replace them,
each shell's walls carry the same layer, cut into windows a bay wide and a storey high. A shell
lights the share of its walls its style glazes, at its building's hours (an office keeps office
hours), a little dimmer than the panes themselves: they show as an even glow, which reads
brighter than the same light in separate windows. So a far district glows about as it will once
its buildings are generated, rather than standing dark until then. Box stand-ins stay unlit.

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
landmarks need a generator change or a night sheet (below) to identify the intended glass or
fixture faces. The light layer follows the model's hierarchy, placement, clipping and lifetime;
the original daytime materials are retained.

## Landmark night sheets

A placed landmark's look at night is authored beside its placement, not in its model: a night
sheet at `content/earth/source/night/<gh2>/<gh3>/<placement id>.json`
([`molen/landmark-night@1`](../schemas/landmark-night.md)), in the same geohash folders as the
placement source. The placement compiler (`packages/worldgen-earth/scripts/build-placement-catalogs.mjs`)
checks each sheet, then joins it, without its references, into the runtime placement as `night`.
A sheet moves no model, detail level or placement review, and a source placement may not carry
`night` itself.

```json
{
  "format": "molen/landmark-night@1",
  "id": "mgm-grand-las-vegas",
  "windows": "late",
  "surfaces": [
    {
      "select": { "materials": ["window_grid_emerald"] },
      "color": "#1fd07a",
      "strength": 0.2,
      "rise": [12, 88]
    }
  ],
  "sources": [
    { "url": "https://en.wikipedia.org/wiki/MGM_Grand_Las_Vegas", "title": "MGM Grand Las Vegas", "accessed": "2026-12-09" }
  ]
}
```

Coordinates are the model's own (native metres, +Y up), before the placement turns and moves it.

- **`windows`**: whose windows the model's glass is (`home`, `work`, `shop`, `late` for hotels
  and casinos, `always`), for how many are lit by the hour. **`glass`** names source materials to
  light as windows too, for glazing the model does not mark. **`glassTint`** colours the lit
  windows as tinted glass does (Mandalay Bay's gold, MGM Grand's emerald), near and far: give a
  tower its colour this way rather than with a wash over its glass, which glows between the
  windows and from afar turns the tower into a lit slab.
- **`surfaces`**: light laid over the model's own faces. `select` picks faces by a `box`, by
  distance `around` an axis (a wheel's rim), by `facing` (`up`, `down`, `side` or a model X/Z
  direction) and by source `materials`; give several selections to join their faces. `color`
  and `strength` set the light, and `rise` with `base` grade it from below like a floodlight. An
  `effect` moves it on the night clock: `wash` (steady), `cycle` (a hue that turns about once a
  minute), `chase` (bands that run round the selection's axis) and `screen` (slow procedural
  bands and gradients). Coarse detail levels often merge every material into one
  (`source-skyline`, `local-architectural-surface`), so a surface that should show from afar
  needs a second selection by box for that level.
- **`glows`**: points, lines and rings of glow sprites (a mast beacon, lit corner edges). They
  need the view's glow material: pass `createNightGlowMaterialAsync(backend, renderer.night)`
  from `@bendyline/molen-client` to `createEarthWorldgen` as `nightGlowMaterial`.
- **`beams`**: searchlight beams from a point up into the sky, fading toward the top.

Surfaces and beams draw with the night window material: no material, light or draw call of
their own. Glows and beams are added once, in the tile that holds the anchor. Every reference in
`sources` says what it supports in `covers`; a choice no source supports is labelled invented
there. Lighting stays the operator's: show the look, never a logo or a show's actual content.

## Storefront signs and boards

Named storefront signs light up after dark as their style suggests. A cabinet or a capsule is a
box lit from inside: its face glows, and the letters on it glow in their own color. A marquee
is a cabinet whose wide case carries bulbs; at night they blink in turn, each a tenth of a
2.4-second cycle behind the one before, so a dark gap runs round the border. Mounted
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
signage profile's `night` shares change these for its region (`StorefrontSign.light` and
`.effect` carry the choice): on the Las Vegas Strip and downtown, 70% of mounted names are neon,
half of them moving, and most roadside bulletins are screens. A casino or hotel keeps all hours;
a club or theatre the evening. A named storefront knows its business's hours from its category
and mapped class (a bar keeps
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

Each surface tile batches illuminated lamp heads and soft pavement pools. A pool spreads 12 m
round its lamp and falls off as (1 - r²)³ to nothing at its edge, so lamps light a street as soft
spreads that run together rather than as lit circles. Pools follow terrain height, fade with
dusk and share the fixtures' distance culling. Past them each lamp stays a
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
the camera's height above the ground, up to 900 m, fewer where a city has more lamps in that
reach than the tier keeps (1,024, or 1,536 at High and Ultra). A mast arm's light is a near-white
LED's, a post-top lantern's a warmer one. The field casts no shadows. Walls do not occlude it.

The field supplies diffuse light by default. On both backends, `renderer.lampField.setHighlights(2)`
also lets the first two lamp slots per cell and the first two beams glint on smooth standard
and physical materials. It uses their existing surface normals, roughness and specular color.
The limit ranges from zero to six. Earth disables this at the two lowest levels and caps the
low-memory profile at one. Wet pavement, metal, glazing and water can all use the same grid.

Lit signs and boards light their surroundings too. Each lit sign carries one emitter
(`SignMeshBuffers.emitters`: where its lit faces are, the way it faces, its lit area, colour and
hours), and the nearest open ones join the lamp field as coloured accents: a red name tints the
pavement and the wall round it red, a casino's bulb marquee gold. Each is matched to one of twelve
hues (a pale sign to a warm or a cool white), stops brightening within 2 m, so its own facade
takes no hot spot, and reaches 20 m; a sign's light grows with its lit area (a 4.5 m² name about a
third of the street lamps' light a few metres out). A sign that closes at its hour stops lighting
the street as its face goes dark. Medium and Balanced take the nearest 128 within 120 m, High and
Ultra 384 within 250 m; the lowest tiers none. Accents take at most four of a grid cell's sixteen
places, so street lamps are never crowded out of the light.

The lamps do not become three lights. Three lights every lit pixel with every light in the scene,
so sixteen street lamps and eight headlight beams as point and spot lights cost a 1440x900 view
of a residential street 14 ms of GPU time and 5 ms of the main thread a frame, the whole price of
night. And as only the nearest sixteen could be lit, each lamp a driver approached switched on in
its turn, with the walls around it. Instead the renderer keeps a lamp field
(`Renderer.lampField`, [graphics performance](graphics-performance.md)): one small float texture
holding up to 2,048 lamps and a 48x48 grid over them, each cell listing the lamps (up to 16, the
nearest) whose reach touches it. A lamp's kind names its colour and reach in a palette of sixteen
(`LampField.setPalette`, `lampFieldStrength`): kind 0 the field's own, the others a host's, and
from kind 4 on accents. A lit pixel reads its cell and adds those lamps' light, typically a
handful. Every lit shader carries the field from the start, so nightfall compiles nothing.

Traffic lenses remain self-lit in both daytime and nighttime and keep their simulation-driven
signal phases. After dark each lit lens also gets a soft glow in its own color, about a meter
across, which follows the phase from red to green (`surface:night-signal-glow`, one batch per
tile). Road signs light up too: their lettered faces fade in with the night factor, street
names at 85% as lit panels and the other boards at 60%, as retroreflective faces caught by
lamps and headlights. Each glow (`surface:night-street-names`, `surface:night-road-signs`)
draws its face mesh's own geometry, so it adds a draw call per tile, not memory; blank sign
backs and edges are a separate `surface:sign-backs` mesh and stay dark.

Where the map has its own street lamps, Earth views place them as models (`builtin:street_lamp`
on arterials, `builtin:street_lamp.post` elsewhere; see [recognizable places](recognizable-places.md))
and the surface leaves out its inferred lamps within 18 m of them (`details.preferMappedProps`).
Those models light as the surface's lamps do: a box landmark part with
`"light": { "kind": "lamp" }` is a lamp's lens (`aim: "down"`, the default, for a mast arm's
lens lit on its underside; `"around"` for a lantern lit all round), and at each placement the
worldgen layer stands a lit head sized to that lens, a pool on the ground and a glow
(`worldgen:lamps`, one object a tile, from molen-terrain's `appendTerrainStreetLights` and
`createTerrainLampGlow`). `WorldgenSemanticRenderers.visitStreetLights` hands them to
`EarthNightLighting` as its `lamps`, so they light the pavement, walls and cars round them through
the lamp field and count toward the city glow; `setNightFactor` and `setNightGlow` light them, as
the surface's own. A host's override props of kind `street_lamp` are the same model and light the
same way. `landmarkLamps(name, definitions)` from `@bendyline/molen-worldgen/kernel` reads a box
landmark's lit parts for other hosts.

## Airfields

At night a lit runway (`EarthAirport.runways[].lighted` in the airport catalog) shows its lights
as points: white edge lights every 60 m, amber on the last 600 m before each end, white
centreline lights every 30 m on runways 45 m wide or more, a green threshold bar and a red end
bar across each end, and an approach line of white lights 900 m out with a crossbar 300 m out.
`EarthAirportLights` from `@bendyline/molen-earth/client` builds one glow batch an airport,
around the camera, once the ground under it has loaded; both Earth hosts draw them with the
night glow material.

## Cars

A car drawn as its model lights its own lamps where the model draws them. The road vehicles'
headlamp lenses stand under a `headlights-lit` node that the `headlights` signal shows; their red
lenses (`rear-optics`, `tail-lamps`, `coach-lens-red`, `box-lens-red`) at the rear quarter of the
body carry a red glow (`createVehicleLampVisual`, `VehicleVisual.lamps`): dim with the headlights
as tail lamps, and brighter, toward a lamp's near-white core, with the `brake` signal as brake
lamps, by day too; a red lens high on the middle of the back (the centre high-mounted stop lamp)
lights only on the brake. The driven car takes both signals from its state: its headlight switch,
and its brakes as the step applies them (`vehicleBrakeApplied`: the brake key, a pressed pedal, or
the gas held against the way it rolls, as S at speed); braking at night it also throws red on the
road behind it. Its white reversing lenses (`reverse-optics`, `box-lens-reverse`) carry a white
glow with the `reverse` signal, lit while someone at the wheel has reverse selected
(`vehicleReversing`: a gearbox's reverse gear, taken at rest and held until the car is driven
forward, so they stay lit as it stands on the brake; without a gearbox, the reverse key once it is
not rolling forward); a car left in reverse shows none, and backing up at night the driven car
also throws white on the road behind it. Traffic drawn in full takes its headlights at dusk and
its brake lamps from its speed, as it slows by more than 0.8 m/s² or waits at a light, held 0.6 s
so they do not flicker (`trafficBraking`). Every one of the 129 road vehicle types has both, found
on its model with no position authored per vehicle; buses and trams keep the drawn lenses below.
Reversing lamps are on the road vehicles whose tails draw one, the box trucks and the auto
rickshaw; a model built before they had their own material draws them as white optics and shows
none.

Farther traffic, drawn as stand-in bodies, gets small white headlights and red tail lights,
including when stopped at a signal: across and up where its type's model has its lamps once one
has loaded (`AmbientRenderer.lampsOf`), at the stand-in's ends. Lenses follow vehicle dimensions
and the full chassis rotation, through proxy/model changes and floating-origin shifts. Braking
brightens the rear lenses. Four nearby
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
model heights. Call `update({ camera, direction, factor, drivenVehicleId, hour })` each frame
(`hour`, the local solar hour, as in `renderer.night.molenNight.value.y`) and dispose it before
its root. Pass the worldgen layer as `emitters` for lit signs' spill, and set the tier's budget
with `setBudget(earthNightBudget(tier.nightLights))`. `TerrainSurfaceRenderer.visitStreetLights` exposes only attached,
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
