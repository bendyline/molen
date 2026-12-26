# World explorer

Explore it in the browser at [molen.dev/play/world-explorer](https://molen.dev/play/world-explorer/),
along with its [structure library](https://molen.dev/play/world-explorer/structures.html) and
[sky observatory](https://molen.dev/play/world-explorer/sky.html). It is not an npm template: it
streams terrain tiles and content packs that Molen's npm packages never carry. To run and change
it, clone the engine repository and run `pnpm install && pnpm dev:prepare` once, then `pnpm dev`
from the root. Setup may generate models if the current asset bundle has not been published.

The **Region** dropdown switches between Seattle/Bellevue/Sammamish, Sydney (Australia), Kyoto
(Japan), Yuma (Arizona), New Delhi (India), Oʻahu (Hawaii), Las Vegas (Nevada), Amsterdam
(Netherlands), and Rome (Italy). Each region bundles its own vector and elevation PMTiles. Selecting
a region reloads at its starting location while retaining rendering preferences. Direct links use
`?region=sydney`, `?region=kyoto`, `?region=yuma`, `?region=new-delhi`, `?region=oahu`,
`?region=las-vegas`, `?region=amsterdam`, or `?region=rome`.
Explicit `?package=...` and `?synthetic=1` overrides remain available.

The **Walks** group in Region opens a first-person walk on Waikīkī Beach at midday, in
afternoon rain at Pike Place or beside Connaught Place in New Delhi. The address carries
the coordinates, view, weather and time for sharing. Rendering preferences stay in place.
The initial foliage follows the UTC month of `date` when supplied. Use `month=1` through
`month=12` for an explicit preview or `month=0` for neutral leaves. Changing the sky clock
during play leaves the mounted vegetation in place.

**Controllers (N)** shows detected joysticks and gamepads. Open it to inspect raw axes/buttons,
choose the walking, driving, free-flight or aircraft (`pilot`) profile, and assign controls.
For a flight stick, assign pitch, roll, rudder and an absolute throttle lever as appropriate;
axis numbering varies by device. Press a controller button with the page focused if it is not
detected. **Save** keeps mappings in this browser and shares them with the Earth view sample on
the same origin; **Done** resumes play. Keyboard controls continue to work alongside analog input.

**Your figure** is the person you walk as. Someone random is drawn when the page loads, and you see
them from behind on foot (**V** steps on to the flyby view, then your own eyes, then back;
`?walkView=first` starts in your eyes) and in the seat of whatever you drive or fly, from the chase
and flyby views. **Design…** opens the
[character designer](https://molen.dev/guide/figure-looks) to choose their skin tone, head, hair,
body, clothing and accessories. A figure you design is kept in this browser for later visits;
**Surprise me** draws someone new for this one. A backpack, shoulder bag or wide-brimmed hat comes
off in a seat. `?figure=ada` (any word) always draws the same person, `?figure=0` leaves the figure
out, and frozen captures (`?freeze=1`) are first person without one unless `?figure=1`.

Under **Design… → Character → Figure style**, compare **Classic** and **Stylized 1**.
Use `?figure=ada&figureStyle=stylized1` to see the same person with the rounder face and apply
the style to pedestrians, riders and car occupants too. Opening the link leaves saved choices
alone. Use `figureStyle=classic` for the original faces.

**In a car**, the centre screen is a moving map from the driver's seat: the streets and water
around you, turned to the way you are driving, with the street you are on along the bottom. It
zooms out as you speed up. A car with only a radio or a driver's cluster has no centre screen, so
it shows none. **In an aircraft** with glass displays, one of them (the NAV page, the MFD, the
navigation display) shows the same map from the pilot's seat, zoomed out with your ground speed.
`?gps=0` keeps the still displays the cabins print.

**Driving hard** slides the tires. Full throttle in a fast car spins its driven wheels and leaves
two black stripes; full throttle in a bend steps a rear-drive car's tail out; **Shift** is the
handbrake, for a quick turn round; **W** and **Space** together at a stand burn the rear tires.
Grass, gravel, sand, mud and snow each grip, shake and mark in their own way.
**G** switches how the car handles: sport, assisted (it keeps its line) and direct (no driver aids).
`?handling=assisted` or `?handling=direct` starts in one of the others, and `?tires=0` leaves no
marks, smoke or dust.

**Living places** plays six scripted dioramas at registered geographic sites. Choose a place
and press **Visit**, or open `?diorama=football`, `airport`, `little-league`, `fireworks`, `fair`
or `market`. Scenes load within 450 meters and unload beyond 550 meters. They run in separate
deterministic worlds under the viewer's lighting and floating origin. The checkbox unloads them;
`?dioramas=0` disables them at startup. Frozen captures omit them unless explicitly requested,
and synthetic terrain has none. The visit camera fits above local terrain and adjusts to the
viewport. Explicit latitude, longitude and camera parameters take precedence.

Locations, orientation and provenance live in `content/dioramas/placements.json`. These are
illustrative performances, not live events or exact reconstructions. The airport has terrain
but lies outside the bundled detailed street extract. Scripts load only when their sites are
near. Use the host time slider to see fireworks at dusk.

**Replace building** swaps part of the mapped world for the sample's own content, through
[map overrides](https://molen.dev/guide/earth-view). Pick a set, then walk up to a building in
Walk mode and press **N** (the prompt names the building ahead), or look down at one in Fly mode
and press **Replace**. The building, its landmark model if it has one, and the trees, street
furniture and parked cars around it are cleared, and the set is built in their place. What stood
there stays on screen until its replacement is ready. Pressing **N** on a replacement swaps in the
set now picked, on the same ground. **U** (or **Undo**) takes the most recent replacement back and
**Clear all** takes back every one. With nothing mapped in reach the set goes on the open ground
ahead.

| Set | What it shows |
|---|---|
| Box | One generated building |
| Warehouse | A building with a declared use and colors, street furniture, parked vehicles |
| School campus | Six buildings on a plaza, trees and benches, a bus and a car |
| Landmark (catalog model) | A landmark model of the content packs, placed by asset id |
| Custom model | A model of the sample's own, built in memory and served by its own asset provider |
| Market square (scene) | A scripted scene loaded while you are near |
| Pocket park (roads cleared) | Roads cut at the rectangle, grass, a pavilion and trees |
| Empty lot | The clearing alone |

`?override=<set>&overrideAt=<lat>,<lon>` places a set when the page opens, before any tile is
built; `<set>` is `box`, `warehouse`, `school`, `landmark`, `model`, `market`, `park` or `empty`,
and `&overrideHeading=<degrees>` turns it clockwise from north. For example
`?lat=47.6198&lon=-122.3493&alt=120&navigation=walk&override=school&overrideAt=47.62051,-122.3493`
opens beside a school campus where the Space Needle stands.

The sets are data in `src/override-samples.ts`; `src/override-controls.ts` is the wiring a host
that composes its own view needs: one override set, a wrapper on the tile renderers, the landmark
index wrapped, and a binding that rebuilds the tiles under a change. The people some sets declare
are not shown here (this sample has no actors); the
[Earth view sample](https://github.com/bendyline/molen/tree/main/examples/earth-view) shows them.
Clearing roads leaves the ground graded as the road left it, and bridges, tunnels and railways are
never cut. Without a style pack (`?style=none`) there is no map to read a building from, so a set
is always placed on the ground ahead.

The standalone [sky observatory](sky.html) previews the reusable Earth/custom sky system without
loading terrain. Open `/sky.html` on the dev server for date/location controls, accelerated time,
Sun/Moon tracking, a full-moon preset and an authored fantasy world. See
[the sky guide](https://molen.dev/guide/sky).

The terrain explorer includes a **00:00–24:00 time slider**, date picker and **Now** button.
It opens at noon today; scrubbing previews the Sun, Moon, stars and terrain lighting without
moving the camera or seeking vehicles. Times use the browser's explicitly labeled time zone,
including daylight saving; the sky follows the camera's geographic location. The Moon readout
shows its altitude, visibility above the horizon and illuminated fraction. Use the date picker
to explore different lunar phases. `?date=2024-03-25T05:00:00Z` opens a reproducible instant;
`?sky=daylight` retains the old fixed daylight rig for terrain image comparisons.

Set `?viewingDate=2006-03-29` to select dated landmark appearances, site grades and water
features. The time slider and `date` still control the sky and lighting independently.

The Weather dropdown combines independent cloud, precipitation and visibility settings in
Fair, Sunny, Partly cloudy, Overcast, Rain, Thunderstorms, Snow and Fog profiles. It opens on
Fair: sunny conditions with scattered fair-weather cumulus; `?weather=sunny` gives a clear sky.
Clouds are volumes you can fly over, under and into: cumulus, stratocumulus, stratus or towering
cumulonimbus, with optional high cirrus. At High graphics quality they also cast shadows on the
ground. Expand Weather details to mix those variables (cloud type, cover, depth, cirrus) and
change temperature, pressure or wind. These conditions also drive the
aircraft simulation's wind and air density. Use `?weather=rain` to open a preset; `?freeze=1`
freezes cloud/particle motion. See [weather and atmosphere](https://molen.dev/guide/weather).

The Snow level list beside it lays snow on the ground: everywhere, or above a line from sea
level to 4,000 m (`?snow=1500`, `?snow=all`, `?snow=off`). The ground, roofs and trees whiten
above the line, walking slows, cars lose grip and can get stuck off the ploughed roads, and the
status line shows the depth under a vehicle. The Seattle region opens with snow above 2,000 m,
which caps Mount Rainier and the high Cascades. See
[snow cover](https://molen.dev/guide/snow).

Ambient life fills the mapped streets around you: NPC cars that stop at signals and junctions,
pedestrians on sidewalks and crossings, trains on rail lines and aircraft overhead. Boats lie
moored at mapped docks and marinas, and speedboats, sailboats and fishing boats cross open water.
Walk out along a marina's docks (or swim up) to a moored boat and press R to board and drive it;
R again leaves it beside a dock.
They spawn out of view ahead and disappear behind you as you move. Press L to hide or show them;
`?ambient=0` turns them off, `?boats=0` only the moored and cruising boats, and frozen captures
(`?freeze=1`) leave them off unless `?ambient=1`. See
[ambient life](https://molen.dev/guide/ambient-life).

Cars near enough to show their full model carry the number plate of the region they are in, a
Washington plate around Seattle, with a made-up serial. `?plates=off` leaves their plate holders
blank. See [number plates](https://molen.dev/guide/regional-fleets#number-plates).

`?aerialOrtho=1600` draws a north-up orthographic frame 1,600 m tall centered under the camera,
for side-by-side comparison with orthophotos; pair it with `?pitch=-1.5` and an altitude near the
frame height. [scripts/aerial-color](scripts/aerial-color/README.md) uses it to compare each
region's color proportions with open aerial imagery.

The first camera frame does not wait for building textures. They bake in background workers;
buildings appear in flat colours and gain their textures in place as each material finishes, and a
loading message indicates the baking. Baked materials are kept in IndexedDB, so later visits read
them instead of baking; `?materialCache=0` bakes every time. On WebGL, buildings share two materials
whose textures are layers of compressed arrays: `?materialLayers=0` gives each surface a material of
its own instead, and `?materialSize=1024` bakes sharper layers (512 by default). Startup milestones
(milliseconds since navigation) are available in `#performance-status`'s `data-startup` attribute,
alongside the existing graphics diagnostics.

The ground, roads and sidewalks are shaded procedurally: grass carries hue drift, grain and a few
centimeters of sunlit relief, neighboring land classes meet along ragged blended edges instead of
polygon lines, roads show asphalt wear, wheel tracks and repaired sections, and sidewalks show
saw-cut slabs. `?ground=flat` turns all of it off for comparison. Tile generation runs on a pool
of workers sized to the machine: one or two on a laptop, three from 16 logical cores, five from 20.

This browser example exercises molen's large-world terrain foundation in three modes:

1. bare streamed terrain;
2. terrain plus illustrative land-classification objects;
3. terrain plus illustrative roads and buildings.

Natural hydrology composes through all three modes and every available semantic detail level.
Vector lakes and waterways do not disappear when Human mode is disabled; only transportation and
buildings belong to that toggle. Real packages render water inside mapped features, without a
blanket sea-level plane that could turn missing terrain or inland lowlands into a false ocean.
The synthetic fixture retains its procedural sea-level plane.

Daylight haze softens distant terrain into the pale sky while preserving foreground detail.
At neighborhood heights it starts at 2 kilometres and reaches full coverage at 20 kilometres;
both distances extend with flight altitude and are capped inside the streamed range. Quality
changes preserve the atmosphere unless a shorter terrain range requires an earlier fade.

Run it from the repository root:

```sh
pnpm --filter @bendyline/molen-examples-world-explorer dev
```

Development serves `public/packs/index.json` and its packs. Before starting, `dev` compares each
pack with its `content/` source (`scripts/refresh-content-packs.mjs`) and repackages those whose
files changed; it never fetches or regenerates models. `pnpm dev:content` from the repository root
rebuilds every pack and its placement catalogs. Production `build` still runs
`scripts/build-content-packs.mjs` to build the repository's `content/` directories into
`public/packs/`. The page opens the entities, style,
earth and sky packs in parallel: small packs arrive in one request each, and car and aircraft
models are range-read from the entities pack only when one is shown.
In real geography, choosing an aircraft places it on the starter airport’s existing runway once
nearby ground and pavement are ready. The synthetic demo retains its practice runway and lineup.

Run the repeatable browser navigation review (ten frames plus HUD probes and browser/network
diagnostics) after building `@bendyline/molen-tooling`:

```sh
pnpm --filter @bendyline/molen-examples-world-explorer play:visual
```

Artifacts land in `.artifacts/world-explorer/`, including `experience-run.json`. The scenario is
plain `molen/experience-play@1` data, so the same harness can host and play any built browser
sample rather than depending on World Explorer internals.

`test/visual/water-modes.play.json` is the focused Lake Sammamish regression: it captures Bare,
Land classes, and Human over the same large water body and checks browser/network diagnostics.
`test/visual/water-distance.play.json` flies north over the lake, then revisits the starting view
at economy quality to review shoreline coverage across movement and coarse terrain LOD. It waits
for all hydrology loads to settle before capturing each view.

`test/visual/residential-buildings.play.json` captures the residential neighborhood at High and
Economy quality, after terrain and semantic loads settle. Run it with `molen play` against the
built example to review the zoom-15 building detail and residential height/roof fallbacks.

With no query parameters, the example opens the bundled Seattle–Bellevue–Sammamish package: Mapzen/USGS
elevation compiled to seam-safe PNG16 PMTiles plus a pinned Protomaps/OpenStreetMap regional vector
extract. A broad level 8-10 elevation overview surrounds the level 11-14 detail window, with
ancestor-derived fallback between them. The overview reaches east over the Cascade crest and
south to 46.6° N, past Mount Rainier, and a second detail window covers the mountain itself
(46.73–46.95° N, 121.93–121.58° W: the summit, Paradise and Sunrise) with elevation through
level 13, about 13 m between samples, and its own map tiles. Vectors continue through zoom 15 for individual building
footprints and unrounded heights; zoom-15 terrain reuses the zoom-14 DEM. Residential land use
and mapped parts guide building massing, with low pitched and taller flat residential roofs. Bare, land-classification, and human-feature modes
therefore share actual coordinates without exposing a hard regional edge at flyover altitude.

Starter regions open at real airports: Boeing Field for Seattle–Bellevue–Sammamish, Sydney
Kingsford Smith, Osaka Itami within the wider Kyoto area, Yuma International, Indira Gandhi
International for New Delhi, Daniel K. Inouye International (Honolulu) for Oʻahu, Harry Reid
International for Las Vegas, Schiphol for Amsterdam, and Ciampino for Rome. Aircraft selection
places one aircraft on the mapped runway, aligned for takeoff at terrain height, at the end its
region names: the first-named end unless `airport.from` names the other (Rome takes off on
Ciampino's runway 33, toward the city). The raised practice airfield belongs only to the
synthetic fixture. Seattle's detail window extends south to 47.49° N, covering Boeing Field
and its surrounding neighborhoods. Kyoto's street detail reaches southwest to Itami and south to
central Osaka (135.40–135.88° E, 34.66–35.09° N), so streets and buildings run unbroken from the
runway along the Yodo valley into Kyoto, and the runway's view south ends in Umeda and Namba; that
widening is an `itami` detail window whose map tiles come from the 2026-11-18 Protomaps build,
while Kyoto's own tiles keep the 2026-10-23 extract. Oʻahu's street detail is the whole island,
Kaʻena Point to Makapuʻu and Barbers Point to Kahuku (158.29–157.64° W, 21.24–21.73° N), from the
2026-11-21 Protomaps build; its coarse elevation reaches Molokaʻi, Lānaʻi, Kahoʻolawe and Maui on
the southeastern horizon. Open sea is flattened to the water datum and costs almost nothing, so the
whole package is about 47 MB (11.5 MB vector, 35.4 MB elevation).

Las Vegas, Amsterdam, and Rome are city cores from the 2026-12-08 Protomaps build, sized so the
three together add about 76 MB to the hosted sample. Las Vegas (115.26–115.10° W, 36.04–36.20° N)
holds the Strip, the airport, UNLV and downtown, with the Spring Mountains, Lake Mead and Hoover Dam
in its coarse elevation; it is 18.4 MB (10.6 MB vector, 7.8 MB elevation). Amsterdam (4.70–4.96° E,
52.28–52.40° N) runs from all of Schiphol to the canal ring and the IJ, over flat polder that
reaches the North Sea dunes; it is 30.6 MB (28.0 MB vector, 2.6 MB elevation). Rome (12.42–12.61°
E, 41.785–41.94° N) spans the Vatican, the historic center, EUR and the suburbs out to Ciampino,
with the Alban Hills, the Tiburtini and Prenestini ranges and Lake Bracciano around it; it is
26.9 MB (16.2 MB vector, 10.7 MB elevation).

Pass `?synthetic=1` to use the deterministic in-memory fixture instead. That path keeps adaptive
coverage and semantic-layer transitions testable without network-derived data; its trees, roads,
and buildings are intentionally invented placeholders.

To open a compiled terrain package with camera-driven multi-level refinement, pass the URL of its
manifest:

```text
http://localhost:5225/?package=/earth/terrain-package.json&quality=balanced
```

`?package=qualla` opens qualla.com's current terrain release (Qualla's elevation, vector and
zoom-15 building archives), for example
`http://localhost:5225/world-explorer/?package=qualla&lat=40.758&lon=-73.9855&alt=400` for
Midtown Manhattan. It works only under the examples dev server (`pnpm dev`): qualla.com sends no
CORS headers, so `examples/home/qualla-proxy.mjs` reads it through `/qualla/` and rewrites the
release's URLs to come back through the proxy. A document qualla.com does not publish falls back
to the sibling `qualla-internal` checkout's built copy (`QUALLA_PUBLIC` overrides the directory).
The Earth view example takes the same `?package=qualla`.

That release's own pyramid ends at zoom 13. Like the Earth view, the explorer streams it down to
its zoom-15 building level (`earthDetailPackage`), so a town near the camera is built in tiles a
kilometer across, each with a full detail budget. `&detailLevels=0` keeps the package's own finest
level, to compare the two.

Add `&level=13` to pin a single archive level for fixed-grid diagnostics. Adaptive semantic layers
have inclusive detail-level bounds. Trees, roads, and buildings appear on sufficiently detailed
displayed tiles; hydrology also covers coarse horizon tiles when the sidecar supplies them.

The manifest must validate as `molen/terrain-package@1`; its elevation archive must be PMTiles v3
containing PNG16 height tiles. See `docs-src/guide/terrain.md` for the package and client APIs.
Real packages that declare `profile: "protomaps-basemap@1"` on their MVT landcover/features blocks
automatically enable the layer controls. The example opens and validates those PMTiles sidecars,
normalizes Protomaps geometry, and never overlays its invented trees, roads, or buildings onto real
coordinates. Undeclared profiles and PNG8 classification remain bare rather than being guessed.

Use `?lat=47.62051&lon=-122.3493` to inspect the Space Needle, or
`?lat=47.6163&lon=-122.0356` for Sammamish. `quality=economy|balanced|high`
to select portable streaming budgets. `?memory=3072` sets the terrain and layer memory budget in
MiB, past what the browser reports (2 GiB on a desktop with 16 or more cores, otherwise at most
768 MiB). On touch-first devices reporting less than 8 GiB or no memory figure, Explorer
uses Earth’s smaller terrain and generated-building caches, reserving room during loads.
Use `?lowMemory=1` to exercise those settings on desktop or `?lowMemory=0` to disable them.
The constrained profile shares Earth View's small initial WebGL shadow target and
pressure-sensitive facade and window lighting. Explorer retains adaptive admission
for its separate workers. With `autopilot=straight`,
inspect `molenFlightReport().resources` at checkpoints. Its scene walk includes hidden
detail levels on attached tiles. Terrain, scene and generator cache bytes overlap.
The constrained terrain budget defaults to 128 MiB. An explicit `memory` takes precedence,
subject to the tier floor. Explorer retains its own workers. These settings cannot emulate
the memory charged to an iPhone page. `?alt=17000&pitch=-0.35` reproduces a high-altitude camera;
`yaw` and `pitch` are radians. The HUD exposes attribution, adaptive level/error state, fallback
counts, resident samples, geometry memory, triangle/draw estimates, instances, failures, and
evictions. A separate location panel stays visible in Fly and Walk modes, even with `hud=0`.
It reports the package name, live WGS84 latitude/longitude to seven decimal places, camera
altitude, compass heading, and yaw/pitch in radians. These are absolute world coordinates and
remain correct after floating-origin resets. Include this panel in screenshots of odd behavior;
its `lat`, `lon`, `alt`, `yaw`, and `pitch` values identify the camera position and view direction.
Local-coordinate packages show local X/Z instead of WGS84 coordinates.

Rebuild the bundled regional package with the pinned official `go-pmtiles` executable:

```sh
pnpm --filter @bendyline/molen-examples-world-explorer data:seattle -- \
  --pmtiles-cli /path/to/pmtiles
```

The builder downloads only the declared bounding box, adds a shared east/south border sample to
each elevation tile, emits source and license sidecars, and hashes every package file. It is a
small real-data fixture; the size-preset production pipeline lives outside this repository.

In the engine repository, rebuild the eight additional regions (or one with `--region kyoto`):

```sh
pnpm --filter @bendyline/molen-examples-world-explorer data:regions -- \
  --pmtiles-cli /path/to/pmtiles
```

Oʻahu was built later than the others, from a newer daily archive (go-pmtiles 1.31.2):

```sh
pnpm --filter @bendyline/molen-examples-world-explorer data:regions -- \
  --pmtiles-cli /path/to/pmtiles --region oahu --version 2026-11-21 \
  --elevation-release "AWS open-data snapshot accessed 2026-11-21"
```

Las Vegas, Amsterdam, and Rome came from the 2026-12-08 archive, one `--region` at a time:

```sh
pnpm --filter @bendyline/molen-examples-world-explorer data:regions -- \
  --pmtiles-cli /path/to/pmtiles --region las-vegas --version 2026-12-08 \
  --elevation-release "AWS open-data snapshot accessed 2026-12-08"
```

Each new region costs every hosted copy of the sample its full package size, and GitHub Pages
publishes at most 1 GB, so measure a region before building it: sum the remote PMTiles directory's
entry lengths for zooms 0-15 inside `detailBounds`, which predicts `world.pmtiles` to within a few
percent without downloading a tile.

The region catalog in `src/regions.ts` defines the starting locations and extraction bounds,
with each region's further detail windows (`detailWindows`) and its snow line (`snowLevel`). A
window gets fine elevation and, with `--window-vector-url`, map tiles read from that archive by
the repository's own PMTiles reader: tiles the package already holds are kept byte for byte, so
a window can be added from a newer daily build after the main extract's has expired. `--skip-vector`
keeps the existing `world.pmtiles` (no `go-pmtiles` needed), which is how the Mount Rainier window
was added: `node scripts/build-sammamish-package.mjs --skip-vector --window-vector-url
https://build.protomaps.com/20261110.pmtiles --window-vector-release "2026-11-10 daily archive"`.
`SOURCES.json` records each window's archive, release and tile count.
The builder defaults to the 2026-10-23 Protomaps snapshot, vector zooms 0–15, and elevation zooms
8–14 with wider overview coverage through zoom 10. Daily upstream archives expire; use
`--version YYYY-MM-DD` to select an available date from [Protomaps builds](https://maps.protomaps.com/builds/),
or `--vector-url URL` for a retained archive. Each output directory includes `SOURCES.json`,
`LICENSES.md`, and a terrain manifest with file hashes. Update `--elevation-release` when rebuilding
from a newer Mapzen snapshot so the recorded access date remains accurate.

## Data attribution

The bundled packages are third-party open data and are **not** covered by the repository's MIT
license. The vector tiles are ODbL 1.0 Derivative Databases — share-alike — and the archives also
carry CC BY 4.0 landcover. Per-source terms and the required credit strings are in
[the package's LICENSES.md](public/terrain/seattle-bellevue-sammamish/LICENSES.md), the machine-readable
[SOURCES.json](public/terrain/seattle-bellevue-sammamish/SOURCES.json), and the repository root
[NOTICE](../../NOTICE.md).

When a real package is loaded the app renders a small always-visible credit in the top-right corner
(`#credit`), outside `#hud`, so that `hud=0` — used by captures and embeds — does not hide it: ODbL
and the OSM Foundation attribution guidelines require the credit to be readable without any user
interaction. It shows the head of each `attribution[]` entry, up to the first `;`, and the HUD's
"Data attribution" list keeps the full strings. The synthetic fixture has no third-party data to
credit, so the corner stays empty there — which is also why the render tests' captures (all
`?synthetic=1`) carry no overlay text.

## Surface rendering styles

Human mode includes a Surfaces selector for Modern traffic, Circa 1910, and Simple surfaces.
The Surface details controls customize markings, sidewalks, crossings, streetlights, signals,
parked cars, and inferred parking. Changes preserve the camera and buildings and update the URL.
Circa 1910 changes the surface treatment of the present-day map; it does not reconstruct history.

See [Surface styles and parameterized line features](../../docs-src/guide/surface-rendering.md) for the shared rendering API, parking inference rules, budgets, and rail/utility profile examples.

Roads are graded with the tiles around each one: the ground is leveled under every road, and
bridges are stacked clear of what they cross (6.5 m over a road, 8.4 m over a railway). For a
comparison, `?roadGrading=0` turns both off and `?earthworks=0` only the leveling. See
[Road grading](../../docs-src/guide/surface-rendering.md#road-grading).

Performance defaults to **Auto (device)**: one of six tiers, guessed once from what the device
reports and kept for the session, controlling render resolution, terrain refinement/range,
concurrency, cache sizes, vegetation/building LOD, and surface decorations. Nothing a frame costs
moves it afterwards, and nothing about the stream does: a tier change gives up every tile in view
for a coarser one and builds it all again when the tier returns, which is what detail "reverting
and rebuilding" under an aircraft was. The one exception is what is on show staying over the
memory budget (ten seconds running), which gives a tier up for the rest of the session; the panel
then reads "Auto · Medium · lowered for memory, kept". Choosing Auto
again makes the guess afresh. Manual presets
switch live without moving the camera. Object detail follows projected screen size with hysteresis; buildings retain their roof
and wall shapes while distant materials and facade details simplify. Spatial cells improve
frustum culling. The live viewer requests multisample antialiasing on both graphics backends so
geometry and surface-marking edges stay smoother when Auto lowers the drawing-buffer resolution;
use `?antialias=0` only for a controlled performance comparison. `?renderScale=1.5` draws that
many times the usual pixels each way and lets the browser scale the frame down: thin distant
edges (taxiway lines, roof lines, tree tops) flicker less, for about that factor squared in GPU
work. Worldgen textures already use
mipmaps and anisotropic filtering. Worldgen, land-cover and road/parking construction run in
separate workers.

`?autopilot=circle` or `?autopilot=straight` flies a repeatable path from the URL's start
(`speed` in m/s, `radius` in meters, `dive` in radians, `start` seconds to wait first), for
reproducing a streaming problem exactly; `?tier=N` holds one adaptive tier while comparing runs.
`?release=0` keeps the page's copy of geometry that is on the GPU (WebGL), for comparing memory.
`?admissionMs=N` (with `admissionMiB=`) holds one streaming budget a frame instead of the one
that grows while work backs up, `?cull=0` walks every tile on show every frame, in view or
not, `?drawLists=0` walks every tile in view every frame instead of drawing settled ones from
their kept draw lists, `?shadowHold=0` draws the sun's shadow map every frame however coarse or
dark it is, `?farPlants=apart` draws each species of distant plants by itself instead of a cell's
together (WebGL), and `?depth=log` draws with logarithmic depth instead of a reversed float depth
buffer: all for comparison. See [the flight measurements](test/performance/README.md).

The panel's title bar shows frames a second (green from 50, amber from 30, red below), with the
panel folded and in every mode, walking, driving and flying included. Its Performance section
draws the last frames as bars against the 16.7 and 33.3 ms lines and reports the rate of the
slowest 1% of frames, frame/p90 and main-thread (`CPU`) time, optional asynchronous GPU timing,
actual rendered draws/triangles, resolution, what streaming is waiting for (tiles and layers
loading, the wait in the frame queue, a tile's buildings in the workers) and memory. The section
folds, and remembers that. `#performance-status` carries the rates as `data-fps` and
`data-low-fps`. Streaming selection runs at 10 Hz; navigation runs every frame. Walking collision rebuilds only for nearby changes or movement. Frustum culling and
depth testing are active; terrain/hill occlusion culling is not implemented. See
[Adaptive rendering performance](../../docs-src/guide/adaptive-performance.md) for controls,
budget limits, worker fallbacks, timing APIs and implementation boundaries.

The reusable store identity library and mapped street furniture can be reviewed with
`?synthetic=1&stores=1&style=default`.
See the [recognizable places guide](../../docs-src/guide/recognizable-places.md) and
[3D art guidelines](../../docs-src/guide/3d-art-guidelines.md) for catalog and material conventions.

The structure library enables search and detail browsing as soon as the catalog is loaded. Preview
images render only near the viewport, yield between structures, and pause while a detail dialog is
open. Details use a separate renderer. Download model sheet explicitly generates the remaining
previews; a failed preview leaves its named card and detail controls available.

Press P on foot for a personal ride: a skateboard, an electric skateboard or a shared electric kick
scooter, set down a step ahead and boarded. Each press brings the next one; R steps off, and Q/E
lean a ridden machine as A/D do. Standing
on lying snow the bag holds skis, a snowboard and a snowmobile instead: point the skis downhill
and they slide, A/D carve, Q/E plant a pole and turn harder, C digs the poles in to speed up (a
boarder kicks), Z throws them across the way to slow down, S or Space stops on the edges, and S held
on backs up. `?ride=skis` (or `snowboard`,
`snowmobile`, `skateboard`…) with `navigation=walk` starts on one, so
`?lat=46.822&lon=-121.728&yaw=1.57&navigation=walk&ride=skis&mode=human` opens on the Muir
Snowfield of Mount Rainier, skis pointed down it. In regions
whose fleet has them (South and Southeast Asia, Taiwan, China, parts of Africa and Europe),
parked motorcycles, scooters, mopeds and auto-rickshaws can be boarded with R like parked cars.

Press B near mapped water (or use `?boat=1`) to launch a speedboat. W/S thrust, A/D helm,
Space opposing thrust, hold Shift to anchor below walking speed, V helm/chase/flyby, R dockside
exit.
`?boat=molen.entities.watercraft.tugboat` selects another boat type from the content pack.

In an aircraft, V steps through the cockpit, chase and flyby cameras, then back to the cockpit.
The flyby view is a camera fixed beside the flight path a few seconds ahead that turns to follow
the aircraft as it goes by, then moves ahead again on the other side of the path. F5 also opens
the flyby view straight from the cockpit or chase view, and F5 again returns to that view;
Ctrl+F5 still reloads the page. In a car, on a ride, a boat or a train V steps through the same
three views, and on foot through your own eyes, the view from behind you and a flyby view. On the
ground the flyby camera stands at eye height at the roadside or beside the way ahead, a few
seconds or steps on, and keeps in front of facades, walls and slopes rather than behind them. On
foot the mouse still turns you while it watches. F5 is the aircraft's alone. In a vehicle or an
aircraft, hold = or − (or turn the mouse wheel) to zoom the view in or out. Each view keeps its own
zoom, and the vehicle's flyby starts at 2×. In a flyby the
camera is the ear: the vehicle is heard approaching, rising in pitch, and fading away behind,
where a chase view keeps its engine close. A compact corner panel in chase and flyby views shows live
miniatures of the aircraft’s authored airspeed and altitude instruments, including their
original faces, units and needle or digital display behavior. It hides in the cockpit, on
exit/ejection and with `?hud=0`. Aircraft without live speed or altitude instrument bindings
leave that instrument out; the panel stays hidden when neither is defined.

In an aircraft W/S pitch, A/D bank, Q/E work the rudder or pedals and Z/C lower and raise the
power (the numpad's −/+ and Page Down/Up do too).

R leaves an aircraft once it is stopped and shut down. In flight, Ctrl+J ejects (R alone never
fires the seat): the seat fires clear,
the aircraft flies on hands-off until it lands or crashes, and a steerable canopy opens. Under it,
A/D steer, W flies at full glide, S brakes, Space flares before touchdown and V switches between
the chase view and the pilot's own; walking resumes where it lands, on the ground, a roof or water.
The browser never gets Ctrl+J (its downloads list) while an aircraft is flown or the canopy is
open.
After a crash, R climbs out beside the wreck once it has come to rest, Ctrl+J ejects while it is
still moving, and Backspace recovers the aircraft instead.

On foot, Q/E step sideways as A/D do, and R opens the door ahead, boards the vehicle in reach or
takes a lift up a storey (C does too; Z takes it down).
