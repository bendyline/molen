# Night lighting v2: a night you can see, and a city that glows

A plan, written 2026-12-08 at the owner's request and approved the same day, worked through in
order since. See [Status](#status) for what each phase delivered. It extends item 11 of
[VISUAL-REVIEW.md](VISUAL-REVIEW.md) ("A night you can see") and the shipped
[night lighting guide](../../docs-src/guide/night-lighting.md).

## Summary

The owner asked for two things: there should always be some ambient light at night, and there
should be more kinds of light (neon, OPEN signs when walking, a Las Vegas that looks like Las
Vegas), without paying again for real lights, which once cost 14 ms of GPU a frame.

Most of what a night city needs is not light at all. A night fill is a few numbers in the sky
rig. A lit sign, a neon tube or a floodlit wall is a surface that glows, drawn by a draw call that
already exists, from bytes its vertices already carry. Only a little of it has to land on other
surfaces, and the lamp field already does that for street lamps without three.js lights. So v2
sorts every light into five forms by cost and uses the cheapest that reads:

| Form | What it is | Cost | Used for |
|---|---|---|---|
| 1. Fill | Rig values: sky fill, Moon, sky glow | Free | A night that is never black |
| 2. Self-lit surface | An emissive term in an existing draw, from spare vertex bytes | No draws, no bytes | Windows, signs, neon, boards, floodlit walls |
| 3. Glow sprite | Instanced camera-facing discs, never under a pixel or two | Small, night only | Lamp heads, halos, far street grid, runway lights, cars |
| 4. Light that lands | Lamp-field entries (a texture lookup, no three.js lights) | At most 16 per pixel | Street lamps; colored spill from shops, signs, landmarks |
| 5. Bloom | A post pass | 1-3 ms and ~45 MB (estimate) | Experiment only |

Rules every phase keeps:

- **Exactly nothing by day.** New terms branch on `daylight < 1` rather than blending; the night
  golden asserts the day frame is byte-identical with night lighting on and off.
- **Uniform-driven.** Nightfall and a quality change compile no shader and change no program key.
- **Lights step down, never vanish.** Each tier draws a cheaper form of the same light
  ([medium-fi](../../docs-src/guide/medium-fi.md), "night lights step down to cheaper forms").
- **No GLB bytes change**, no three.js lights, and no edits to `window_*.matgraph.json`.

## Status

| Phase | State |
|---|---|
| 1. A night you can see | Done 2026-12-08 |
| 2. Windows that are windows | Done 2026-12-09 |
| 3. Lit signs and boards | Done 2026-12-09 |
| 4. Points of light | Done 2026-12-09 (lamps; cars and pools open) |
| 5. Neon, hours and OPEN | Done 2026-12-09 |
| 6. City glow and the far grid | Done 2026-12-09 (glow; far-raster channel open) |
| 7. Las Vegas I: buildings and landmarks | Done 2026-12-09: buildings by use; night sheets for 13 Strip landmarks (generated-building floods and shell tints open) |
| 8. Las Vegas II: signs and marquees | Done 2026-12-09 (formats bumped; resort marquees and the Kyoto charset open) |
| 9. Colored light that lands | Done 2026-12-09 (signs; landmark fixtures and shop windows open) |
| 10. Airfields | Done 2026-12-09 (runways; taxiways and beacons open) |

**Phase 1.** The sky rig has a night fill. Measured in the explorer at the owner's two poses
(`night-look.mjs`, same page, fill on and off; 1440x900, High):

| View | Backend | Pure-black pixels, before / after | Median luma, before / after |
|---|---|---|---|
| Amsterdam street, 21:39, moonless | WebGL | 92.8% / 0.07% | 0 / 13 |
| Amsterdam street, 21:39, moonless | WebGPU | 92.8% / 0.07% | 0 / 19 |
| Las Vegas from 860 m, 21:00, moonless | WebGL | 40.7% / 0.05% | 1 / 13 |

- `sky.lighting.nightFill`, `nightFillColor` and `moonFill`, and `sky.dome.nightBrightness`, are
  schema fields, off by default. `EARTH_LIGHTING` sets a fill of 0.2 in `#5a78b4` (ground of
  albedo 0.3 renders sRGB about 8,20,45; asphalt 1,3,11; pale paving 21,41,80), `moonFill` 0.6
  and a Moon of 0.25 (was 0.12); `EARTH_SKY_DOME.nightBrightness` is 1.8.
- `SkyVisual` adds the fill to the hemisphere light and to the reflection map alike (they agree
  within the test's integration error). At night the hemisphere's ground color now dims as the
  map's does, so walls are no longer lit warm from below.
- The reflection map's key steps dark radiance by sixteenths of an octave (it rounded every night
  value to 0) and leaves out the sun's direction when neither its glow nor twilight shows.
- The haze takes the lifted horizon through one helper, `earthHazeHorizon`, which replaced two
  copies of the formula (explorer and Earth-view playback). Clouds take the fill as the sky above
  them (`SkyFrame.nightSky`), so they no longer stand black against the night sky.
- Additive glows (night windows, lamp pools, signal halos, tunnel glow) carry the
  `MOLEN_FOG_DIMS` define: on WebGL the haze dims them instead of adding its color over what is
  already fogged behind them.
- Tests: `packages/client/test/night-fill.test.ts` (day frames identical with and without the
  fields at three sun heights; the hemisphere and map agree; Moon and cloud; key behavior) and a
  night pin in `packages/earth/test/look.test.ts`. The `night-lighting`, `sky-slider` and
  `weather` goldens pass (their WebGPU cases skip in headless Chromium).
- Cost: light values only. No new draws or shader work; the four overlay materials compile one
  program each with the define.
- Found on the way: the explorer could not start on WebGPU at all. `installRendererListenerRelease`
  (89438210df) assigned over WebGPURenderer's getter-only `compile`. It now skips accessors
  without a setter; `renderer-listeners.test.ts` covers it.
- Open: on WebGPU additive glows still take the fog color (node materials build fog from the
  scene's `Fog`; `MOLEN_FOG_DIMS` is WebGL only). `mountEarthView` with a host-supplied clocked
  sky still fogs with a fixed color; only playback follows the night.

**Phase 2.** Night windows are drawn as windows. The beige slabs over the Strip (Mandalay Bay,
MGM Grand) are grids of lit and dark rooms, and at 03:00 only a scattering stays lit.

- The overlay keeps its pane search and adds three attributes a vertex: `nightCell` (a window's
  coordinates), `nightPane` (a 16-bit seed, occupancy, schedule class) and `nightTint` (an
  authored color). Generated facades cut cells from their glass UVs (one unit a bay); models cut
  large connected glass (over 12 m²) on the glass itself, a cell every `bay` meters (default 3)
  and `floor` meters up (3.6), measured in the model's meters even when it is quantized. The
  seed takes the first vertex's position as well as its index, so a model's first pane is no
  longer always lit.
- A PCG hash (three's TSL `hash`, mirrored in GLSL and in JS) lights a cell when it is under
  occupancy times its class's share for the hour; WebGL and WebGPU draw the same windows. A
  single dark window is still left out of the overlay on the CPU, by the same hash. Where a cell
  is under about a pixel the facade fades to the windows' mean, so far towers do not sparkle.
- `Renderer.night` (`three/night.ts`) holds the shared night uniforms: night factor, local solar
  hour (`SkyVisual.solarHour`), a clock, and eight schedule shares (`home`, `work`, `shop`,
  `late`, `always` so far, from hourly tables in `NIGHT_SCHEDULES`). Hosts call
  `renderer.setNight({ factor })` once a frame. All windows are `home` until phase 7 gives
  buildings their uses; lamps are `always`.
- Windows are warmer and peak below white: four whites at 0.4-0.8 (were 0.6-1.25, which ACES
  took to near white, reading blue over glass that reflects the lifted night sky).
- `createNightWindowMaterialAsync(backend, renderer.night)` builds the material for either
  backend; `createEarthWorldgen` takes it as `nightWindowMaterial` with `night`.
- Cost at the Las Vegas pose (WebGL, High, 1440x900, 859 window layers, shown and hidden
  interleaved four times in one page): GPU median 9.1 vs 8.8 ms, minimum 7.3-8.0 vs 7.6-8.1 ms,
  so within noise.
- Tests: `night-windows.test.ts` rewritten (pane grouping against the reference, single dark
  windows left out by the shader's hash, ribbons kept whole and cut by UV, a welded quantized
  tower cut by bay and floor and lit within 0.5-0.6 of 0.55, the WebGL material's uniforms) and
  `packages/client/test/night.test.ts`. The `night-lighting` golden's harness takes the new
  material and passes.
- Open: a WebGPU host that passes no `nightWindowMaterial` gets the WebGL material, which three
  draws as plain white glass; both first-party hosts pass it. Some tall pale-blue windows on the
  Amsterdam street were there before this phase too; their source is not yet traced.

**Phase 3.** Storefront signs and free-standing boards light up after dark, on both backends
(University Way, Seattle, at 20:30: a red cabinet glows with its white name, a framed board is
washed by its lamps, the projecting crown blades are lit).

- Sign vertices carry the light in bytes they already had (kernel `sign-night.ts`): the plate's
  fourth byte is the vertex's glow (`SIGN_GLOW_MAX` 2.5 at 255), the ink's fourth byte packs an
  hours code (0 for now: lit whenever dark; phase 5 fills it), the slide and the slide count of a
  screen, and the normal's pad byte is a seed (0-127). No new attributes, buffers or draws.
- `signLight` follows the style as built: cabinets and capsules light their face (1.1) and the
  letters in it, mounted letters are channel letters (1.6) over dark shadows, painted and framed
  boards are washed (0.3) about half the time (`SIGN_WASH_SHARE`), roof signs always, projecting
  signs with their storefront. `SignBuilder.dark` keeps cases, edges, posts, arms and brackets
  unlit.
- Boards: `BoardRequest.light` (`front` 0.45, `back` 1, `screen` 1.4; by default pylons and stands
  `back`, the rest `front`) and `slides` (up to two more faces). A screen's slides are built in
  the same place; the vertex shader collapses all but the one showing, eight seconds each
  (`SIGN_SLIDE_DWELL`), phased by the board's seed. In the Earth view a mapped
  `advertising=screen` and one roadside bulletin in five (`DIGITAL_BULLETINS`) are screens of three
  invented or regional faces, and shops' pole signs and pylons are lit from inside.
- The sign material reads the bytes against `Renderer.night` (`createSignMaterialAsync(...,
  renderer.night)`), as emitted light in both passes; its WebGPU twin keeps `bundleStatic`, the
  night values being a render group's shared uniform. Hosts give `setNight` a clock (the
  explorer's world clock, 0 under `freeze`; the Earth view's signal clock).
- Cost: no draws or memory. Each sign vertex decodes two bytes and each sign fragment adds one
  emissive term; a screen's hidden slides cost only their vertices.
- Tests: `worldgen/test/kernel/sign-night.test.ts` (lights by style; cabinet face lit and case
  dark; letters lit, their shadows dark; a dark board stays dark; a roof sign lit; board lights and
  three screen slides), `worldgen/test/client/sign-material.test.ts`, and a screen and pole-sign
  case in `worldgen-earth/test/signage.test.ts`. The `night-lighting`, `sky-reflections` and
  `replace-building` goldens pass.
- Moved: the far `emitters` list goes to phase 4, which draws it. Not done: a bulletin's
  bottom-up wash (it is lit evenly). Descriptor signs of unnamed places (instanced models) stay
  unlit.

**Phase 4.** Every lamp a surface tile holds is a point of light past its head and pool: from
300 m over Beacon Hill the street grid runs out to the horizon in strings of lights (the
glows-on/off difference is exactly the grid), on WebGL and WebGPU alike.

- `createNightGlow` (client `three/night-glow.ts`, also on the `/instancing` entry so worker-built
  tiles need no main barrel): an `InstancedBufferGeometry` of one quad and eight floats a light,
  turned to the camera in the vertex shader, never under its minimum pixels and dimmed as
  `(true / drawn)^0.8` when enlarged, pulled toward the camera by its radius so its own lamp head
  does not cut it, additive, a core and a halo. WebGL replaces three's projection chunk and dims in
  haze (`MOLEN_FOG_DIMS`); WebGPU builds the same as a `vertexNode`. The pixel scale is
  `molenNight.w`, half the drawing buffer's height, which `Renderer.setNight` writes.
- `TerrainSurfaceRenderer.setNightGlow(material, reach)` adds `surface:night-glow` to every tile
  with lamps as it is dressed (direct and worker tiles alike), radius 0.5 m, 1.6 px minimum, its
  own draw distance (`NIGHT_GLOW_DISTANCE` 6 km by default).
- Tier knob `EarthPerformanceTier.nightLights` (`glow` at Minimum and Low, `spill` at Medium and
  Balanced, `full` at High and Ultra) with `earthNightBudget(step).glowReach` 3, 6 and 12 km,
  applied by both hosts at setup and with each tier change; pinned in `look.test.ts`.
- Cost (WebGL, High, 1440x900, interleaved in one page): Beacon Hill aerial, 26 glow batches, GPU
  median 10.7-12.4 ms with them and 10.8-12.0 without (minimum 8.6-10.4 vs 8.9-10.6); Las Vegas
  aerial 25 batches, 7.0-7.7 vs 7.0-8.1 minimum. Within noise.
- Tests: `client/test/night-glow.test.ts`, a renderer case in `terrain/test/surfaces.test.ts` (host
  material, reach, later tiles, night factor, removal) and the tier pins.
- Pools softened 2026-12-09 at the owner's word ("more diffuse and less lit circle"): 12 m and
  (1 - r²)³ over five rings of 12 sectors at 0.22 (were 9 m, (1 - r²)² over four rings of 16 at
  0.38): 60 vertices a lamp instead of 64, about a fifth less light, no visible edge.
- Car lamps 2026-12-09 at the owner's word (screenshot: white and red boxes over a pickup and an
  SUV): a car drawn as its model lights its own lenses. `createVehicleLampVisual` (client
  `vehicle-lamps.ts`) finds the `headlights-lit` lenses and the red lenses at the rear quarter
  (`rear-optics`, `tail-lamps`, `*-lens-red`) and lays a red glow over the latter, dim with the
  `headlights` signal, brighter toward white with `brake`. The driven car takes both from its
  state; traffic drawn in full (`VehicleDetail`) takes headlights at dusk and brakes from
  `trafficBraking` (slowing past 0.8 m/s² or standing, held 0.6 s). Night lighting draws no
  lenses for those (`AmbientRenderer.modelled`), and far stand-ins take their lamps' across and up
  from the type's model (`lampsOf`) at the body's ends, lens-sized (0.24 by 0.09 m, were up to
  0.48 by 0.16). A survey of the 131 road GLBs: all 129 car, truck, RV and small-vehicle types have
  both pairs; the bus and light rail have none and keep drawn lenses.
- Brake lamps fixed for the driven car at the owner's word ("I didn't really see them work"):
  the visual read only the brake key, and S at speed brakes by holding the gas against the roll.
  Kernel `vehicleBrakeApplied` gives the step's own rule (brake key or pedal, reverse held while
  rolling forward, a cycle's back-pedal) and the Earth renderer and night lighting use it. Brake
  glow 2.2 (was 1.4) in `#ff4028` over a dim tail red, the centre high stop lamp lit only on the
  brake (split from the merged lens triangle by triangle), and a red beam on the road behind the
  driven car while braking at night. Captured from the chase view: the Camry's lamps from red to
  bright red-orange with Space held, the road behind it redder.
- Open: car lenses past 150 m as glows, lamp pools that hand over to the lamp field, and lit-sign
  `emitters` (a far point for a sign whose plate is under 1.5 px). Two parked-car
  pins in `terrain/test/surfaces.test.ts` fail in this working tree; they hash placements driven by
  vehicle specs, which nothing here touches (the schema and kernel carry other sessions'
  uncommitted changes).

**Phase 5.** Neon, opening hours and OPEN signs. A shop on University Way at 20:30 has its name
lit and a red neon OPEN in the window beside its door. Between 20:30 and 23:30 homes' windows
thin out in the captures; signs going dark at closing is held by tests, not yet seen in a capture.

- Kernel `sign-night.ts`: `SignLight` gains `neon` (1.3, a third of mounted names,
  `SIGN_NEON_SHARE`), `SignEffect` (`neon`, `blink`, `pulse`; one neon sign in ten moves,
  `SIGN_ANIMATED_SHARE`), and `SIGN_HOURS` (ten typical spans: retail 10-21, restaurant 11-22,
  nightlife 16-02, café 7-18, grocery 7-23, pharmacy 8-21, fast food 10-24, all hours, office,
  and 0 for whenever dark). The ink byte carries hours (low four bits) and effect (next two) on a
  sign that is not a screen. `signOpenAt` is the shader's own test.
- `StorefrontSign.light` and `.hours`, and `StorefrontRequest.open` (text, hours, ink), in the
  batch schema (machine formats, unversioned). `buildStorefronts` places an OPEN sign, 0.62 by
  0.3 m, neon, 1.75 m up beside the door; it is a minor sign, so it does not pull in the distance
  at which other names stop drawing, and its letters draw only near.
- worldgen-earth `businessHours(category, class)` and the OPEN choice (`OPEN_SIGN_SHARE` 0.35 of
  restaurants, cafés, groceries, pharmacies and shops) where the signage's copy language is
  English; other languages need their own word from content first.
- Shader (both backends): an hours-coded sign is lit while the local solar hour (jittered half an
  hour by its seed) is within its span; a name sign keeps its hours for two in five
  (`SIGN_CLOSING_SHARE`), the rest stay lit. Blink is off a fifth of a 2.4 s cycle, pulse a 0.65-1
  swell once in two seconds (under 3 Hz, on the renderer's clock, still under `freeze`). Neon
  letters burn 20% toward white at their core and glow round their edge over the distance field's
  range.
- In the live explorer the sign meshes of University Way carry about 11,700 neon vertices (370
  blinking, 600 pulsing) and seven different hours codes; WebGPU builds the material without errors.
- Tests: hours wrap, closing share, effect share, OPEN placement and bytes
  (`worldgen/test/kernel/sign-night.test.ts`), the material's hours and neon code
  (`sign-material.test.ts`), and storefront hours and the English-only OPEN rule
  (`worldgen-earth/test/signage.test.ts`).
- Open: a neon halo wider than the glyph atlas's 4-texel range (a glow point a sign, with the far
  sign points of phase 4) and OPEN words in other languages.

**Phase 6.** A lit city glows on its own night sky: over Beacon Hill the horizon behind
downtown turns a warm grey, as a light-polluted sky does, instead of the clear navy it keeps over
dark country.

- `SkyVisual.setSkyGlow(0-1)` (steps of 1/32): a low band over the horizon in `palette.glow`
  (`#5f4c2c`, 0.22 strong at the horizon, fading by e every 6 degrees), in the haze that takes
  the horizon (`horizonColor`), on cloud bases (`SkyFrame.nightGlow`, read in `clouds.ts`), and
  `lighting.glowFill` of warm fill (0.05 in the Earth look; 1.8 times under full cloud). Night
  only; the dome redraws for it, the stars never.
- `TerrainSurfaceRenderer.streetLightCount()` counts lamps and resident tiles in view;
  `EarthNightLighting.cityGlow` is their mean against 120 lamps a tile, measured once a second
  and eased over 4 s. Both hosts pass it to the sky each frame.
- Tuned by eye from captures: the first settings (0.6 and a browner glow, a 0.1 fill) turned the
  whole visible sky mauve and the city grey (median luma 17 to 28 at Beacon Hill); the shipped
  ones keep it at 24 with a warm grey horizon.
- Tests: night-fill (no change by day, the horizon warms, fill and cloud glow, no star rewrite,
  quantized steps), the lamp count in `surfaces.test.ts`, and the easing in
  `night-spill.test.ts`. The `sky-slider`, `weather`, `night-lighting` and `sky-reflections`
  goldens pass.
- Open: an emissive glow channel in the far-ground raster (`landcover-raster.ts`). Lamp glows
  already trace the grid to the horizon from 300 m over Seattle; the raster would carry it
  farther, beyond the finest surface tiles.

**Phase 7 (part).** Generated buildings light their windows by who uses them: a hotel's rooms
stay lit late, an office empties after work, a mall closes.

- `BuildingRequest.night.row` (`NIGHT_ROWS`: home, work, shop, late, always; the renderer's
  schedule order, checked in a test) is set by worldgen-earth `buildingNightRow` from the building's
  use: hotels, casinos, nightclubs, hospitals, stations, theatres and cinemas `late`; offices,
  towers, schools, civic buildings, museums, libraries, fire stations, sports halls and places of
  worship `work`; malls `shop`; the rest `home`. `casino` and `nightclub` are building uses now
  (named by their POIs, keeping their own exteriors).
- `MeshBufferBuilder.setNightRow` stamps every vertex of a building (`generateBuilding` sets and
  clears it); `MeshBuffers.rows` exists only when some vertex is not 0, so buildings without a row
  build byte-identical buffers. A prepared cell keeps the row in its colors' pad byte, the night
  overlay reads it (`rowOf`), and each pane's schedule byte carries it to the shader.
- Tests: the row from builder to cell to pane (`night-windows.test.ts`), and a hotel tile's
  building and the use mapping (`building-use.test.ts`). worldgen 508 and worldgen-earth 754 tests
  pass.
- Landmarks take their row from night sheets (below). Facade floods for generated buildings are
  not built.
- Distant shells light their windows (2026-12-14). Over Amsterdam at night the coarse tiles' shells
  stood dark, and their districts lit up all at once as finer tiles replaced them. Now terrain's
  `onBuildingWalls` reports each footprint's wall vertices, and worldgen's
  `NightWindowLighting.shellGeometrySteps` lays the window layer over them, a building a pane, in
  its look's bays and storeys (`DistantLook.windows`), on the row its use names. Its share is
  `nightShellShare`: the glass share times the occupancy times 0.6. At the glass share alone, a band
  of shells read a fifth brighter in mean luma than the generated band before it (an even wash
  against separate lit panes); at 0.6 they meet (luma 28-31 against 29, from 270 m at 20:30).
  Walls share corners, so the layer is indexed: 4.4 MB for 4,300 shells in that view instead of
  9.7 MB, built in steps of at most 1.6 ms. Box stand-ins on the tiles next to the finest are still
  unlit.

**Phase 7 (landmarks).** The Strip's landmarks light as they are known for. From 330 m over
Tropicana Avenue at 21:00 the Sphere is an animated screen of slow colour bands, the High
Roller's rim a ring of colour running round it, the Strat's pod turns its colours, the Eiffel
tower is gold, MGM Grand green and Mandalay Bay gold, and the Luxor's beam stands over the city.

- Night sheets: `content/earth/source/night/<gh2>/<gh3>/<placement id>.json`
  (`molen/landmark-night@1`, registered in worldgen-earth `structure-night-schema.ts`). The
  placement compiler checks each one against its placement and joins it, without its
  references, as the runtime placement's `night` (`StructurePlacement.night`, runtime only; a
  source placement that carries it is refused). No GLB, detail level or placement review moves.
- A sheet has `windows` (a night row) and `glass` (source materials to light as windows),
  `surfaces` (faces chosen by box, axis distance, facing and material, lit as `wash`, `cycle`,
  `chase` or `screen`, graded from below by `rise`), `glows` (points, lines, rings) and `beams`.
  Kernel types in worldgen `model-night.ts`; geometry in worldgen client `night-surfaces.ts`.
- Surfaces are night-window overlay faces whose kind byte carries an effect code past the
  schedule rows (`NIGHT_EFFECT_STRIDE`); the window shader (WebGL and TSL) draws them from the
  tint and the night clock. They are built as the model loads (`attachModel(scene, night)`, the
  first acquirer's sheet), so they follow every detail level and are clipped with the model per
  tile. Beams are overlay cylinders, glows a night glow batch; both are added once, in the tile
  that holds the anchor. `createEarthWorldgen` takes the view's glow material as
  `nightGlowMaterial`.
- 13 sheets: Sphere, Luxor, High Roller, Strat, Paris, Bellagio, Caesars, MGM Grand, Mandalay
  Bay, Venetian, Wynn, Encore and Resorts World, from the references each lists; every choice no
  source supports says so in its `covers`. The shard holding the Strip (`9qq.json`) grew from
  152 to 158 KB (limit 192).
- Tuned from captures: floods at 0.3-0.35 turned the Bellagio's far level (one merged material)
  into a flat cream slab of luma 177; real floodlit walls are a small fraction of a screen's
  brightness, so building floods are 0.1-0.2 and screens and rings 0.7-0.9.
- Tests: `worldgen/test/client/night-surfaces.test.ts` (effect codes, selection by box, facing,
  axis and material, rise, chase cells round the axis and across the seam, beams fade, glow
  packing, the library applying a sheet's row and surfaces, `glass`) and the compiler's join in
  `worldgen-earth/test/placement-compiler.test.mjs`.
- Toned down 2026-12-09 at the owner's word ("too stark and luminescent, especially at lower
  LODs"): from 3 km Mandalay Bay and MGM Grand were flat pastel slabs (sRGB 243,189,113 and
  128,193,130). Their colour now comes from the glass the windows shine through (sheet
  `glassTint`, a tint alpha of 128 that multiplies the whites; 255 still replaces them) with only
  a faint wash (0.035); far off, every facade's window mean is dimmed to 0.55 and broken into
  patches of four and sixteen windows (0.5-1.5 of the mean). The same view now reads amber
  130,85,39 and dark green 8,75,42, patchy; the invented floods on Bellagio, Caesars and the
  Venetian's front are halved (Bellagio's far slab 114,91,78 to 73,63,64).
- Seen on the way: the Luxor's pyramid stands inside its mapped footprint's generated block
  (`replaceFootprint: false`), so from the east the beam rises out of a box of windows. A placement
  review question, left alone here.
- Open: timed shows (the Eiffel's half-hourly show, Bellagio's fountains), the Welcome sign,
  Fremont canopy and Neon Museum, and sheets for the rest of the Strip.

**Phase 8.** Casinos, hotels, clubs and theatres sign their names, some under marquees, and the
Strip and Fremont Street sign as Las Vegas does: on Fremont Street at 21:00 "D BAR" burns in
neon beside its cocktail glass, blinking, over a red OPEN in the window.

- Formats (approved 2026-12-09), each still reading the version before: `molen/business-catalog@2`
  adds the `casino` (casino), `hotel` (hotel, motel), `nightlife` (nightclub, biergarten; bars and
  pubs stay with restaurants so their interiors do not move) and `theatre` (theatre, cinema, arts
  centre) categories, with four new descriptor signs (`sign.casino`, `sign.hotel`,
  `sign.nightlife`, `sign.theatre`); `molen/sign-looks@3` adds the `marquee` style and a family for
  each; `molen/signage@2` adds a profile's `night` shares (`neon`, `animated`, `digital`).
- `marquee` (worldgen `sign-mesh.ts`): a cabinet in a wide case set with bulbs; each bulb blinks
  (`blink`, 2.4 s a cycle) a tenth of the cycle behind the one before, so a dark gap runs round the
  border. No shader change: the bulbs are faces with their own seed and effect bytes.
- `StorefrontSign.effect` carries a neon sign's movement; worldgen-earth `signNightShares` sets
  `light` and `effect` on names in mounted letters from the profile's shares, and the roadside
  bulletins' screen share follows `night.digital`. Profiles without `night` sign exactly as before.
- `las_vegas` profile (neon 0.7, animated 0.5, digital 0.6; more projecting, wall and roof signs;
  a pylon for every free-standing shop on a main road), bound by the areas `us.nv.las_vegas_strip`
  and `us.nv.las_vegas_downtown`. Casinos and hotels keep all hours, clubs and theatres the
  evening. In the explorer over downtown about 1,200 marquee bulbs blink.
- Pins moved: the business catalog and landmark catalog hashes, the landmark definition and sign
  design digests and counts (79 and 57).
- Tests: the marquee's stepped bulbs and the effect override (`sign-night.test.ts`), the Las Vegas
  areas, hours of the new categories and the night shares (`worldgen-earth/test/signage.test.ts`).
- Open: resort marquees. The Strip's resorts are cut out of the mapped buildings for their models,
  so their casino and hotel points have no storefront to sign; a lit pylon naming each one needs
  the cut-outs (or the points they hold) sent to the tile worker. The Kyoto glyph charset is
  stale by 33 characters from hotel, theatre and cinema names (`node
  scripts/build-glyph-charset.mjs kyoto ... --check`); until the Kyoto pack is rebuilt those names
  fall back to their Latin name or descriptor.

**Phase 9.** Lit signs throw their colour on the street. On Fremont Street at 21:20 "D BAR"
warms the facade round it and the pavement in front, and the red plate under its letters takes
the red of the OPEN sign beside the door; with the accents off the same frame's median luma falls
from 33 to 28.

- Lamp field (client `three/lamp-field.ts`, mirrored in `webgpu-lamp-field.ts`): 2,048 lamps (was
  1,024); a lamp's fourth value is its kind times `LAMP_FIELD_KIND_STEP` (64) plus its strength
  (`lampFieldStrength`); `setPalette` gives each of 16 kinds a colour and reach
  (`molenLampPalette`, kind 0 the field's own). Kinds from `LAMP_FIELD_FIRST_ACCENT` (4) are
  accents: at most `LAMP_FIELD_ACCENT_SLOTS` (4) of a cell's 16 places, and no brighter than at
  `LAMP_FIELD_ACCENT_NEAR` (2 m), so a sign's own facade takes no hot spot. Still diffuse only.
- Street lamps by type (`EARTH_LAMP_PALETTE`): a mast arm's light near-white (`#fff0d8`), a
  post-top lantern's warmer (`#ffcf8c`); before, both were `#ffe1a1`.
- Sign emitters: `buildSignMesh` and `buildBoardMesh` mark each sign (`SignBuilder.mark`) and
  `finishSignMesh` adds `SignMeshBuffers.emitters` (`SIGN_EMITTER_STRIDE` 10 floats a lit sign:
  1 m in front of its lit faces, its facing, lit area, glow-weighted lit colour, hours and seed).
  The sign object carries them (`userData.nightEmitters`); the worldgen layer's
  `visitNightEmitters` visits shown tiles' signs and boards.
- `EarthNightLighting` takes them as `emitters`, keeps the nearest open ones (the shader's own
  hours test on `frame.hour`) within the budget's reach, matches each to one of twelve accent hues
  (`accentKind`) and gives it a strength of its brightest channel times its lit area times 0.012,
  after the street lamps. `setBudget(earthNightBudget(step))`: Economy 1,024 lamps and no accents,
  Balanced 1,024 and 128 within 120 m, High 1,536 and 384 within 250 m. Both hosts set it at
  setup and on each tier change, and pass the hour.
- Tuned from captures: at 0.08 and 0.6 m out the bar's name floodlit its own facade (median luma
  28 to 53); at 0.012, 1 m out and a 2 m near distance it reads as a sign's glow.
- Found on the way: the worldgen layer registered sign objects before their tile joined the
  scene, and the first visit dropped them as gone; an object now leaves only once it has been in
  the scene and is not, or after a minute if it never joins.
- Cost (WebGL, High, 1440x900, interleaved four times in one page): Fremont Street at eye
  height, GPU median 8.2-8.4 ms with accents and 7.8-8.2 without; the Strip from 240 m, 11.0-13.3
  and 11.2-13.4 (no sign near enough to land).
- Tests: kinds, palette and accent slots (`client/test/lamp-field.test.ts`), a sign's emitter and
  a dark board's none (`worldgen/test/kernel/sign-night.test.ts`), the accents chosen by reach,
  hour and budget with their hues and strengths (`earth/test/night-spill.test.ts`), the budget
  pins (`look.test.ts`). The `night-lighting` golden passes.
- Open: landmark fixtures (a night sheet's floods spilling on the plaza), shop windows' spill on
  the pavement, and a far form for signs under a pixel (their glow points).

**Phase 10.** Lit runways at night. From 1,100 m west of Las Vegas's airport (KLAS) its four
runways read as an airfield: white edge lines, centrelines, green and red bars and approach lines
reaching out from each end.

- `EarthAirportLights` (earth `airport-lights.ts`) looks for airports within 0.12 degrees of the
  camera every 3 s (or 2 km of travel), and builds one glow batch for each with lit runways, in a
  frame anchored at its first runway so float32 positions stay exact. It waits until the ground
  under the airport has loaded: the first build found every light 650 m under the ground, because
  the catalog arrived before the terrain.
- `runwayLights`: edge lights every 60 m (amber within 600 m of an end on runways long enough),
  centreline every 30 m from 45 m wide, a green threshold and a red end bar at each end, and an
  approach line every 30 m to 900 m with a crossbar at 300 m; 0.4 m up, 0.6 m glare, 1.5 px least.
  These are typical patterns, not any one airport's.
- Both hosts build it with the shared glow material and update it with the night factor.
- Tests: `earth/test/airport-lights.test.ts` (the pattern, both ends' approach lines, a short strip
  has none; waits for ground, builds only lit runways, shows and hides with the night).
- Open: blue taxiway edge lights (from the layouts' taxiway lines), the rotating beacon, and runway
  lights in the lamp field so they light the ground near them.

## Where v1 stood

- **Night was black by arithmetic.** `nightAmbient` 0.05 of `nightHorizon` gave level ground
  5.9e-4 of light (2.97 by day). ACES shows scene-linear values under about 0.00186 as 0, and
  ground of albedo 0.3 landed near 5.7e-5, thirty times under it. The dome's zenith drew as
  black. The Moon was a directional light only and added no fill. No city glow existed.
- **The beige slabs over Las Vegas are night windows.** The overlay lights each *connected* glass
  pane in one flat color. Mandalay Bay (one 80,071 m² glass sheet) and MGM Grand (95,833 m²)
  each light as one pane, and a pane holding vertex 0 is always lit (`hash(17) < 0.55`).
  Generated ribbon windows light as floor-wide bands the same way. About 30 landmark generators
  weld glass like this.
- **Signs, boards and landmarks were unlit.** Storefront signs, billboards, pylons and every
  landmark GLB have no night term. Casino, nightclub, hotel and theatre POIs get no sign at all.
- **From the air the Strip is mostly generated buildings.** 40 of the 47 Las Vegas placements
  have `minLevel: 15`, so from a few kilometers out the far look is building rows, distant
  shells and far lights, not landmark detail.
- **No bloom or post pass exists**, WebGL draws an 8-bit frame already tone-mapped, and no
  quality tier has a night knob.

## Design

### 1. A night you can see

An additive fill under `daylight < 1`:
`E = (nightFill * (1 + moonFill * moonUp) + glowFill * skyGlow) * (1 - daylight)`, applied to the
hemisphere light and the reflection map, with the night dome lifted by `dome.nightBrightness`
and the Moon. `glowFill` and `skyGlow` arrive with phase 6.

### 2. Windows that are windows

The overlay keeps its pane search and adds per-vertex `nightCell` (bay, floor) and `nightPane`
(seed, occupancy, schedule class). Cells come from glass UVs where they count bays (ribbons,
strips, `glassWall`), else a tangent/height frame for panes over about 12 m², else one cell. The
fragment shader lights a cell when `hash(seed, cell) < occupancy * schedule[class]`, with a
per-cell warm or neutral white and dark mullions. A shared night uniform block on the renderer
(`night`, local solar hour, seconds, pixel scale, a schedule table) drives it, and every later
phase reads the same block.

### 3. Lit signs and boards

Sign vertices carry three spare bytes. `plate.a` holds glow and kind, `ink.a` opening and closing
hour codes, the normal's pad a per-sign seed. The kind follows the existing style: cabinet and
pill signs light their face, channel `letters` light their letters, plates and framed boards
take a soft wash. Boards gain `light: front | back | screen`; digital screens cycle up to three
invented advertisers by collapsing inactive slides in the vertex shader (no draw, no `discard`).
Lit signs and boards are ranked into a small `emitters` list for phases 4 and 9.

### 4. Points of light

`NightGlowBatch` (instanced quads billboarded in the vertex shader, a minimum pixel size, dimmed
as they are enlarged) carries lamp heads at every distance, signal halos, sign emitters and cars
far off. Lamp pools take a third of their vertices and fade in where the lamp field fades out.
A tier knob, `nightLights: 'glow' | 'spill' | 'full'`, sets the budgets.

### 5. Neon, hours and OPEN

Neon is a tube band around the glyph atlas's distance field (hot core, colored falloff), for
letters and icons, falling back to solid lit letters when a texel spans more than about 1.5 px.
A share of neon signs blinks or steps through its letters in every city, phased by the sign's
seed. Opening hours are rules by category and local solar hour (no hours data exists), compared
in the shader. An OPEN sign beside the door lives in a "fine" tail of the sign index range.

### 6. City glow and the far grid

`litRoadMeters` per surface tile drives a smoothed `skyGlow` that warms the dome's horizon band,
the haze, cloud bases and the fill. The far-ground raster gains an emissive glow channel, and
coarse surface tiles sample lit roads into sprites, so a city from the air is its grid.

### 7. Las Vegas I: buildings and landmarks

Generated buildings take a window row by use (house, flats, office, hotel, resort and others)
and a flood palette index with a base-to-crown rise, in building-cell pad bytes; distant shells
take a night row and tint. Landmarks take night sheets at
`content/earth/source/night/<gh2>/<gh3>/<id>.json` (`molen/landmark-night@1`), joined into the
runtime placement entry, so no GLB, LOD hash or geographic review moves. A sheet selects
surfaces by material, slot, facing or volume (cells, wash, screen) and adds elements (beam,
ring, outline, beacon) and fixtures (for phase 9). First twelve: Sphere, Luxor, High Roller,
Strat, Paris, Bellagio, Caesars, MGM Grand, Mandalay Bay, Venetian, Wynn and Encore, Resorts
World. Each records a reference for how it is lit before it is authored.

### 8. Las Vegas II: signs and marquees

Categories `casino`, `hotel`, `nightlife` and `theatre`, a `marquee` style with a chasing bulb
border, two signage areas (`us.nv.las_vegas_strip`, `us.nv.las_vegas_downtown`) with the highest
neon, lit and animated shares, and lit pylons naming the mapped resorts (name only, no logos).

### 9. Colored light that lands

The lamp field gains a 16-entry palette (color, reach); a lamp texel's `w` packs kind and
strength; 2,048 lamps; 4 of each cell's 16 slots are kept for accents so street lamps are never
crowded out. It stays diffuse only.

### 10. Airfields

Edge, threshold, end, approach and blue taxiway lights and the beacon, from data already loaded
(`runways[].lighted`), as one glow batch.

### 11. Experiments

Each behind a flag with an on/off GPU comparison: bloom (`?bloom=1`), lamp glints on wet roads,
shop interiors behind glass (VISUAL-REVIEW item 26), class-default floods for landmarks without
a sheet, the Welcome sign, Fremont canopy and Neon Museum, lit fountains.

## Costs and constraints

| Budget | Economy (`glow`) | Balanced (`spill`) | High (`full`) |
|---|---|---|---|
| Street lamps in the lamp field | 1,024 (as v1) | 1,024 | 1,536 |
| Colored accents, reach | 0 (sprite only) | 128, 120 m | 384, 250 m |
| Glow sprites per view, range | 2,000, 3 km | 6,000, 6 km | 16,000, 12 km |
| OPEN signs per finest batch | 48 | 96 | 160 |
| Digital boards per tile | 2 | 4 | 6 |
| Floodlit buildings per batch | 12 (crown only) | 24 | 40 |
| Landmark night draws in view | 16 | 32 | 64 |
| Bloom | off | off | flag only |

These are estimates until measured. Each phase measures draws, triangles, resident bytes and GPU
p50/p95 on one pose at all three presets before it is called done.

Traps:

- A `night` field in a source placement unbinds its geographic review (`placementHash`); a file
  under `content/worldgen/source` moves the asset bundle key. Hence the separate sheet path.
- Skyline LODs are mostly one material, so sheets select by volume or facing there.
- Worker and direct tile paths must build identical `surface:night-*` children.
- An `emissiveMap` must exist from material creation; sky glow must not rewrite the star buffer.
- `isolatedDeclarations` (explicit types on exports); the `webgpu-lazy.test.ts` allowlist;
  worldgen kernel files must not say "tile", "earth" or "osm".
- The night guide forbids guessed windows: class defaults are flood and beacon only.
- Animation reads one time uniform that is 0 under `freeze`, so captures and the golden's
  "static night does not flicker" hold. Nothing runs above 3 Hz and nothing flashes a whole field.

## Decisions for the owner

Decided 2026-12-08:

1. **Night floor:** dark blue and readable (the table under phase 1).
2. **Animation:** everywhere, not only Las Vegas. Digital boards cycle and a share of neon blinks
   in every city; Las Vegas has the highest shares, plus landmark screens and rings.
3. **Bloom:** halos first; bloom is a flagged experiment, on at High only if its measured cost
   earns it.
4. **Order:** the phases in order, reporting at the end of each.

Decided 2026-12-09:

5. **Formats:** bump `molen/business-catalog` to @2, `molen/sign-looks` to @3 and
   `molen/signage` to @2 for phase 8.
6. **Landmark night sheets:** start them as a new content format, `molen/landmark-night@1`, with a
   reference recorded for each landmark before it is authored.

Assumed until changed:

7. A full Moon gives about twice the moonless light, with no Moon shadows.
8. Resort marquees show the name only, in a drawn family look, with no per-resort palette or logos.
9. The Sphere shows procedural bands and gradients only.
10. Lowering `minLevel` for the Sphere and High Roller (so they read from the air) needs a
    placement re-review each; asked before it is done.
11. Window schedule: homes peak at 20:00 and fall to about 45% by midnight; offices to 20% after
    22:00; solar local time.
12. New schema fields are public and off by default; `signage`, `sign-looks` and
    `business-catalog` formats bump a version when they change (asked and approved 2026-12-09).
13. New Las Vegas landmarks, in order: Welcome sign, Fremont canopy, Neon Museum (invented signs).
14. About one neon sign in ten animates outside Las Vegas, and every digital board cycles.

## References

- [VISUAL-REVIEW.md](VISUAL-REVIEW.md), items 11 (night) and 26 (shopfronts).
- [night lighting guide](../../docs-src/guide/night-lighting.md),
  [sky guide](../../docs-src/guide/sky.md), [medium-fi](../../docs-src/guide/medium-fi.md).
- Probe (ignored): `.artifacts/probe/night-look.mjs --pose=amsterdam|vegas --label=<run>`
  captures fill on and off in one page with pixel statistics into `.artifacts/night-look/`.
  Add `--params=backend=webgpu` for WebGPU (Edge).
