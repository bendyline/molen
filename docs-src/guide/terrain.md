# Terrain flyover

Streamed, LOD'd, procedurally-shaded terrain from a JSON descriptor + PNG16 height tiles. No image
assets ship with the engine — examples generate their own heightmaps from a seed. A single whole-map
heightmap remains available for small scenes and deterministic captures.

## 1. Describe the terrain (`molen/terrain@2`)

```json
{
  "format": "molen/terrain@2",
  "name": "island",
  "chunkSize": 128,
  "tileResolution": 129,
  "gridSize": [4, 4],
  "height": { "min": 0, "max": 120 },
  "tiles": { "heightUrl": "tiles/h_{x}_{z}.png" },
  "layers": [
    { "name": "grass" },
    { "name": "rock", "auto": { "slopeMin": 0.45 } },
    { "name": "snow", "auto": { "heightMin": 85 } }
  ],
  "lod": { "levels": 4, "distanceBands": [200, 400, 800, 1600], "skirts": true },
  "streaming": {
    "loadRadius": 3,
    "unloadRadius": 4,
    "maxConcurrentLoads": 4,
    "maxResidentTiles": 96
  }
}
```

Validate it: `molen validate island.terrain.json`.

Version 1 descriptors still validate and auto-upgrade with a deprecation notice; rewrite the
file as `molen/terrain@2` to silence it.

- **Layers** paint the terrain by height/slope auto-banding: a layer with no `auto` is the base;
  layers with `auto` blend in where their height/slope window matches. Each layer has a
  representative `color` (or a sensible default by name: grass, rock, snow, dirt, sand, water).
- **LOD** picks a coarser mesh for far chunks (`distanceBands`), and **skirts** hide the seams
  between LODs.
- **Streaming** prioritizes nearby chunks, bounds concurrent requests and resident meshes, and uses
  separate load/unload radii so a camera near a boundary does not churn tiles.

## 2. Terrain as a game service (kernel side)

`@bendyline/molen-terrain/kernel` decodes 16-bit-grayscale heightmaps and exposes bilinear
`sampleHeight(x, z)`, `normalAt(x, z)`, and `slopeAt(x, z)`. The same PNG decodes identically in
Node, a Worker, and the browser. Use `heightfieldFromPng` for one whole-map PNG or
`heightfieldTileFromPng` for a descriptor tile.

A scene makes its terrain part of the simulation by referencing it:

```json
{
  "terrain": { "descriptor": "island.terrain.json", "heightmap": "height.png" },
  "physics": { "engine": "kinematics", "ground": "terrain", "character": true }
}
```

`molen sim run` / `shot` / `drive` decode the heightmap in Node and register it as the world's
ground field (`installTerrain` on `@bendyline/molen-kernel/terrain`), so:

- the **character controller** (`physics.character: true`; `character` + `moveIntent`
  components) lands on and walks over the surface;
- **kinematic bodies** (`physics.ground: "terrain"`) integrate `vel[1]` and rest on it;
- a **rapier** scene can collide with it: `collider3d: { shape: { type: "heightfield", ref: "scene" } }`;
- **scripts** query it: `molen.terrain.heightAt(x, z)`, `normalAt`, `slopeAt`, and
  `raycast(origin, dir, maxDist)` (a ray-march against the surface);
- captures render the same heightmap under the entities.

`raycast` is sampled: it marches in fixed steps (`installTerrain`'s `rayStep`, default half the
field's cell size), then bisects the first above-to-below crossing, including a final partial step
and rays shorter than one step. The hit lies on the ray at the reported distance, and an origin
already below the surface hits at distance 0. Invalid input, or a ray that needs more than
`maxRaySteps` (default 4096) steps, throws instead of reporting a false miss. Choose a step
suited to the terrain's feature size.

In your own host, `buildWorld(manifest, setup, { terrain: (world) => ({ terrain:
terrainScriptApi(installTerrain(world, heightfield)) }) })` does the same. The kernel's
`GroundField` contract is structural (`sampleHeight` + `normalAt`), so any height source can be
the ground. Scenes whose heightmap is generated at runtime (no `heightmap` file) get no ground
service — write the PNG once and reference it.

### Projected Earth is metric

Earth packages use Web Mercator, which inflates horizontal distance by 1/cos(latitude)
(≈1.48× at 47.6°N) while heights stay in meters. The package adapters pre-multiply the whole
projected frame by `metersPerUnit = cos(center latitude)` (recorded on the descriptor), so tiles,
meshes, semantic densities, character speeds, and entity XZ are all in ground meters. Convert
between world and projected space with `projectedToWorld` / `worldToProjected`; `webMercatorToWgs84`
takes projected coordinates (divide world XZ by `metersPerUnit` first). `wgs84ToWorld(metersPerUnit,
lon, lat)` and `worldToWgs84` do both steps for placing cameras, markers, and entities.

The scale is exact at one latitude, the **frame**. It defaults to the center of the package bounds,
which suits a regional package. A worldwide package centers on the equator, so pass the latitude you
are viewing: `createTerrainPackagePyramidStream(pkg, { frame: { latitude }, … })` (every package
open/descriptor helper accepts the same `frame`). `terrainPackageMetersPerUnit(pkg, frame)` returns the
matching scale for your own placement math and for worldgen's `metersPerUnit`. The error grows by
roughly 1–1.5% per degree of latitude away from the frame at mid-latitudes, so re-anchor — rebuild
the streams on a new frame — after moving more than about a degree north or south.

## 3. Render it (client side)

For a small, already-decoded map, `createTerrainObject(heightfield, descriptor, { cameraPos })`
builds one three.js group of vertex-colored chunk meshes.

For runtime streaming, pass a provider to `createTerrainStream`:

```ts
import { createViewer } from '@bendyline/molen-client';
import {
  createTerrainStream,
  createUrlTerrainTileSource,
} from '@bendyline/molen-terrain/client';

const viewer = await createViewer({
  canvas,
  cameraFar: 100_000,
  reverseDepthBuffer: true,
  autoWorldOrigin: { threshold: 2_000, gridSize: 500 },
});
const source = createUrlTerrainTileSource(descriptor, { baseUrl: document.baseURI });
const terrain = createTerrainStream(descriptor, source, { cameraPos: [0, 100, 0] });
viewer.renderer.worldRoot.add(terrain.object);

function frame(cameraPosition: [number, number, number]) {
  terrain.update(cameraPosition);
  viewer.setCamera({ position: cameraPosition, lookAt: [0, 0, 0] });
  viewer.renderFrame();
}
```

`reverseDepthBuffer` preserves depth precision across a large view range. WebGPU reverses its
floating-point depth buffer. WebGL renders into the canvas's own depth buffer, whose format the
platform chooses: floating point on some (SwiftShader), 24-bit fixed point on others (Direct3D,
OpenGL and Vulkan on desktop GPUs), with `DEPTH_BITS` reading 24 on both. Reversing fixed point
gains nothing. A depth step there is about z² / near × 2⁻²⁴, 58 cm at 700 m behind a 5 cm near
plane, so roads and their paint fought the ground in stripes. Molen therefore probes the canvas
when it creates the renderer. It keeps reversed depth on a floating-point canvas buffer. On a
fixed-point one it still draws with reversed depth, into a frame target of its own that has a
32-bit float depth buffer and the multisampling the canvas was asked for, and copies the finished
frame to the canvas. Materials tone-map and encode into that target exactly as they do into the
canvas, and nothing else about the viewer changes; `renderer.three.getRenderTarget()` is that
target while a frame is being drawn. The frame's buffers exist twice there (the canvas keeps its
own), about 45 MB more at 1440 × 900 with four samples.

Only a context that can build neither (no `EXT_clip_control`, or no such target) draws with
logarithmic depth, which gives about a millimeter at a kilometer whatever the near plane.
`logarithmicDepthBuffer: true` asks for it outright (`?depth=log` in World Explorer, for
comparison). It is the last resort because it writes each fragment's depth, which gives up early
depth rejection (hidden-surface removal on tile-based GPUs) and polygon offset: low over downtown
Bellevue at High a frame took 9.4 to 10 ms of GPU time with it and 6.1 to 7.5 ms drawn into the
float target, on a laptop NVIDIA GPU. Overlays drawn on their
surface's own triangles still pass the default less-or-equal test. A multisampled edge pixel takes
its depth at the pixel center, even when the center lies outside the triangle. On a surface seen
edge-on near eye height, that extrapolated depth can lie past the horizon, where it turns
negative, or far nearer than the triangle. The fragment then won the depth test, and a faint line
crossed everything on the horizon. Molen gives such a fragment the depth at the centroid of its
covered samples instead: when the center depth is invalid, or more than 5% off the centroid's.
Every other fragment keeps the depth at the pixel center, where surfaces millimeters apart, such
as livery markings on a skin, are compared at the same point. Taken at the centroid everywhere,
those depths came from points up to half a pixel apart, and the skin speckled through.

The source interface returns decoded height tiles, so archive readers, procedural worlds, and tests
do not change residency behavior. HTTP 404 is a stable missing tile; call `retryFailed()` only after
the backing data has changed. A *thrown* error is not: a dropped range request, a 503, or a CORS
failure is retried with bounded exponential backoff (`maxRetries`, `retryDelayMs`,
`maxRetryDelayMs`) before the tile is abandoned, and every request carries a `requestTimeoutMs`
deadline so a stalled connection cannot hold a concurrent load slot. An abandoned tile is set aside,
not dropped: after `failedRetryDelayMs` (15000 ms by default, doubling with each further failure up
to eight times as long) the first `update()` that still wants it tries again, so an outage longer
than the quick retries leaves no permanent holes once it is over. Set it to 0 or Infinity to keep
abandoned tiles until `retryFailed()`. `stats()` counts `missing` and `retrying` separately from
`failed`, and `tileFailures()` reports each tile's state, attempts, and next attempt time, so a host
can tell a user "still retrying" rather than "gave up".

The pyramid streamer applies the same retry policy to semantic layer generation and GPU
preparation, with a separate `layerTimeoutMs` deadline (120000 ms by default; 0 or Infinity disables
it). This allows CPU-heavy generation and software shader compilation more time than height
requests. A stalled layer releases its load slot, and late cancelled results are disposed.
`stats().retryingLayers` and `stats().failedLayers` report those failures independently from height
tiles. An abandoned layer is tried again after the same `failedRetryDelayMs`, so a lake whose water
failed to load fills in on its own; `retryFailed()` retries tiles and layers at once. Disabling a
layer or evicting its tile clears its failure state.

Adjacent tiles share their border heights, and the streamer keeps their border *normals* continuous
too: each side recomputes its edge from the neighbouring tile's heights once that neighbour is
resident, so there is no lighting seam along tile edges.

### Classification, hydrology, and human-feature layers

`TerrainTileLayer` creates an optional tile-local three.js object after a height tile becomes
resident. Categories are `classification`, `hydrology`, and `human-feature`; use
`setLayerVisible(id, visible)` to compose application modes while keeping always-on natural water
independent from optional roads and buildings. Layer objects are evicted with their height
tile, and a layer can provide `disposeTile` for owned GPU resources. Vector schema parsing and model
selection belong in layer adapters, not the streamer. The shipped styled-building adapter is
`@bendyline/molen-worldgen-earth` (see [worldgen.md](worldgen.md)).

### Large-world coordinates

Streamed mesh vertices are local to their tile. Engine-owned objects live under
`viewer.renderer.worldRoot`; `renderer.setWorldOrigin([x,y,z])` rebases that root and camera poses
without changing authored world coordinates. This is the generic precision mechanism used by large
invented worlds and projected Earth patches. Set `autoWorldOrigin` on the viewer to make camera
movement trigger coherent grid-snapped rebases for every engine-owned object automatically.

`terrainStreamBudgetForQuality('economy' | 'balanced' | 'high')` returns portable residency and
concurrency budgets. `stream.stats()` reports decoded samples, geometry bytes, triangles, draw
calls, instances, loading/failure counts, and evictions for live quality diagnostics. It walks
the displayed tiles' objects to count them, so call it for diagnostics, not every frame:
`stream.loading()` (tiles and layers loading now) and `stream.pressure()` are constant-time. On the
pyramid stream, `stats()` also counts `builtTiles`/`builtLayers` and how many of those repeated an
earlier build (`rebuiltTiles`/`rebuiltLayers`), which is the cache missing. `stream.viewCoverage`
reports how finished the view is by distance, a tile count per band of tiles `complete`, drawn from
another level (`stale`), drawn with layers missing (`bare`) and undrawn (`empty`), and the
`onLayerTiming` option reports where each layer's build time went.

## 4. Screenshot it headlessly

```sh
molen shot scene.json --out island.png --camera 256,160,580 --look 256,20,256 --size 1280x720
```

(The `screenshotScene` op / `screenshot_scene` MCP tool also accept a `terrain` payload so the
flyover renders without any live entities.) The terrain-flyover sample is the full slice:
[play it](https://molen.dev/play/terrain-flyover/), or copy it with
`npx @bendyline/molen-tooling new my-terrain --template terrain-flyover`.

### Walk through the world explorer

The explorer blends distant terrain and objects into pale daylight haze on both rendering
backends. At low altitude, the fade spans 2 to 20 kilometres, preserving nearby neighborhoods
while softening the horizon. Both distances extend at flight altitude and stay inside the streamed
range; it does not otherwise change with the terrain quality preset.

In [World Explorer](https://molen.dev/play/world-explorer/), select **Walk mode** to move from the aerial viewer to open ground
near your current position. Your eyes are 1.7 meters above your feet, with a 5 cm near clipping
plane, so nearby buildings retain their real, human-scale dimensions. The camera starts behind your
figure, and **V** switches between that view and your own eyes. Human features turn on
when available; the terrain layer buttons remain independent of navigation.

Use **WASD** to walk (1.5 m/s), **Shift** to run (4 m/s), **Space** to jump, and click the world
to capture the mouse for looking around. **Esc** releases it; drag-look works in hosts without
pointer lock. Select **Fly** to rise back into aerial navigation. `?navigation=walk` starts on foot.

Walk mode uses gravity and a 1.8-meter capsule against a bounded neighborhood of visible terrain,
roads, buildings, and props, including instanced geometry. Collision follows tile residency and
layer visibility and remains stable across floating-origin changes. Missing terrain pauses movement
until coverage arrives. Ground placement waits for streaming and searches up to 16 meters for an
open spot; if none is available, use Fly to choose another location. Water is not a solid floor:
the walker wades in, on a bed made up from the distance to the shore, and swims where it is deep
(see [navigation](navigation.md) and the water section below). Building interiors are not modeled.

## 5. Installable tiled-world packages

`molen/terrain-package@1` describes an extracted runtime directory containing an elevation
PMTiles archive, optional landcover/features sidecars, provenance, attribution, and checksums. A ZIP
may transport the directory, but browser deployments extract it so PMTiles remains range-readable.
Each PMTiles source is either package-relative (`{ "kind": "pmtiles", "path": "world.pmtiles" }`)
or an absolute HTTP(S) URL (`{ "kind": "pmtiles", "url": "https://tiles.example.com/world.pmtiles" }`).
This lets a small installed DEM package reuse one shared, Range-readable world feature archive.
Only bundled `path` sources appear in `files` and are checksum-verified; remote archives remain the
deployment's responsibility. `baseUrl` resolves package paths and never rewrites an absolute source
URL. An absolute source works immediately when it is same-origin; cross-origin hosts must allow the
consumer origin with CORS and expose the range/cache headers needed by the PMTiles reader.
Validate the manifest with `molen validate terrain-package.json`. A compiler/release job should
also run `molen validate terrain-package.json --verify-files`; that streams every declared file
and checks directory containment, byte size, and SHA-256 without loading an archive into memory.

A source may also be a **split archive family**: `{ "kind": "pmtiles-set", "url": ".../archive-set.json" }`
(or a package-relative `path`) names a `molen/archive-set@1` document instead of one archive. Planet
data outgrows what CDNs cache as a single object, so producers cut it into a coarse `base` archive
plus detail archives, each owning a disjoint set of cells at `partitionLevel` (as run-length indices
`y * 2^partitionLevel + x`). The package adapter opens the document lazily and routes every tile to
the archive owning its ancestor cell, opening members on demand in a small LRU. Hosts with their own
transport call `createTerrainArchiveSetArchive(urlOrDocument, { openArchive })` from
`@bendyline/molen-terrain/client` and pass the result as `archive`, `landcoverArchive`, or
`featuresArchive`; `createTerrainArchiveSetRouter` in the kernel half is the pure routing function,
and `encodeTerrainArchiveSetPartitions` writes the run-length lists. Validate a set document with
`molen validate archive-set.json`.

A set can instead (or as well) be partitioned by **geohash**. Each entry of `geohash` is a tier:
a band of levels with one archive per geohash cell of `precision` characters, named by a URL
template, and the `cells` that have an archive as a run-length list of geohash indices (the
cell's characters read as one base-32 number). Equal-angle cells match data organized by geohash
and give readable names; a whole planet can be stacked as a small base plus, say, two-character
cells for the middle levels and three-character cells (1.40625°, about 156 km at the equator)
for detail:

```json
{
  "format": "molen/archive-set@1",
  "name": "world-elevation",
  "tileType": "png",
  "base": { "url": "base.pmtiles", "minLevel": 0, "maxLevel": 5 },
  "archives": [],
  "geohash": [
    { "precision": 2, "minLevel": 6, "maxLevel": 8, "url": "g2/{cell}.pmtiles", "cells": "320-330" },
    { "precision": 3, "minLevel": 9, "maxLevel": 13, "url": "g3/{cell}.pmtiles", "cells": "11331-11400" }
  ]
}
```

Geohash cells do not nest with Mercator tiles, so a tile belongs to the cell holding its center:
`terrainTileGeohash(level, x, y, precision)` in the kernel half is the rule, and producers must
place every tile by it (extra tiles in an archive are harmless). Cells not listed are never
requested, so open ocean costs nothing. `partitionLevel` is required only when `archives` is not
empty; tiers may not share levels with each other or the base. `encodeTerrainArchiveSetCells`
writes the `cells` list from geohashes, `terrainArchiveSetTierCells` expands it, and the kernel
exports the geohash helpers (`encodeGeohash`, `geohashIndex`, `geohashFromIndex`,
`geohashBounds`).

`openArchive(url, id, entry)` receives each member's `sha256` and `bytes` when the set lists them.
To keep tiles across visits, pass `cachingArchiveOpener(cache)` (`@bendyline/molen-terrain/client`)
over a `BlockCache` from `@bendyline/molen-pack/cache`. It keys each archive by its listed hash,
or by URL when none is listed, and reads repeated tiles from memory or IndexedDB. Without a host
archive, the package adapters open sources through an optional `transport` (`{ openArchive, fetch }`)
on `openTerrainPackageElevation`, `openTerrainPackagePyramid`, `openTerrainPackageSemantics` and the
stream factories. `openTerrainPackageArchive(source, baseUrl, { openArchive, fetch, id, entry })`
does the same for one source, and `terrainPackageArchiveEntry(pkg, source)` finds a single
archive's `files` record. The Earth view wires all of this from one `byteCache` option (see
[the Earth view](earth-view.md)).

An archive stays open for as long as its view does, and a PMTiles reader keeps a failed header or
directory read: one dropped request would fail every later read of that archive. The default
readers and `cachingArchiveOpener`'s archives therefore open a fresh reader on the next read after
a failed one, at most once a second per archive (`reopen: { minReopenMs }`), reading the header
again from the cache where there is one. A read its caller aborted does not count. An `openArchive`
of your own should behave the same: `reopeningTerrainArchive(() => reader)` wraps a reader factory
that way.

Compilers write package archives with the portable PMTiles v3 writer in
`@bendyline/molen-terrain/kernel` (Node, Workers and browsers). `writePmtilesArchive(tiles,
{ tileType: 'png', bounds })` builds a whole archive in memory; for archives too large for memory,
stream the tile payloads to disk in tile-id order (`pmtilesTileId(z, x, y)`) and write
`createPmtilesPrefix(records, dataLength, options)` in front of them. Official readers fetch only the
first 16 KiB to find the root directory, so the writer moves entries into gzip-compressed leaf
directories once one root would overflow that window; archives of any size stay readable.
Internal gzip timestamps are fixed at zero, so identical inputs produce byte-identical archives
and stable content hashes across rebuilds. Tile payloads are stored verbatim: callers that
precompress them must also use fixed timestamps to keep the resulting archive reproducible.

The optional `surface` block declares `seaLevel` and portable height/slope material bands. If it is
omitted, the projected-Earth adapter supplies a conservative dirt/sand/grass/rock/snow palette.

The first executable package path is PNG16 elevation in a PMTiles v3 archive. For normal
perspective exploration, open its complete available pyramid and update it with camera projection
state:

```ts
import { createViewer } from '@bendyline/molen-client';
import {
  createTerrainPackagePyramidStream,
  terrainPyramidBudgetForQuality,
} from '@bendyline/molen-terrain/client';
import { wgs84ToWebMercator } from '@bendyline/molen-terrain/kernel';
import packageDoc from './terrain-package.json';

const [x, z] = wgs84ToWebMercator(-122.3321, 47.6062);
const earth = await createTerrainPackagePyramidStream(packageDoc, {
  baseUrl: import.meta.url,
  ...terrainPyramidBudgetForQuality('balanced'),
  initialView: {
    position: [x, 2_000, z],
    verticalFov: Math.PI / 3,
    viewportHeight: canvas.height,
  },
});

const viewer = await createViewer({
  canvas,
  cameraFar: 1_000_000,
  reverseDepthBuffer: true,
  autoWorldOrigin: { threshold: 2_000, gridSize: 500 },
});
viewer.renderer.worldRoot.add(earth.stream.object);

function frame(position: [number, number, number]) {
  earth.stream.update({
    position,
    verticalFov: Math.PI / 3,
    viewportHeight: canvas.height,
  });
  viewer.renderFrame();
}
```

For movement and ground placement, use `earth.stream.sampleSurfaceHeight(x, z)`: it samples the
displayed mesh's triangles at their current detail level, including refinement transitions.
`sampleHeight(x, z)` retains the full-resolution source elevation, which can differ from the
visible mesh between vertices. Both return `undefined` outside displayed terrain. Roads, land
cover, bridges and model-owned openings still require collision against their visible geometry;
the Earth view combines rendered terrain heights with those collision queries for walking and driving.

A height is only as good as the tile it is read from. While a view streams in, the first tile to
answer can be as wide as a continent: its triangles are chords under the planet's curve, and a
height read between vertices 150 km apart is hundreds of meters under the surface.
`stream.surfaceSpacingAt(x, z)` returns the meters between the vertices of the ground that
`sampleSurfaceHeight` reads at a point (`undefined` where it reads none), and
`stream.surfaceRefiningAt(x, z)` is true while the view has selected finer ground there than the
reading comes from. Before placing something at a height above the ground, such as an aircraft at
an altitude, wait while the spacing is wide and finer ground is coming, with a limit of your own
for a tile that never loads. The Earth view starts a flight once the ground under it is a
kilometer or finer or is all the view has selected there, or after eight seconds with what there
is.

For moving cameras, `stream.update(view, futureViews)` accepts optional predicted views, nearest
in time first. It prepares a bounded set of future leaves, semantic layers and GPU resources in
the hidden resident cache without changing the current selection. Omit the second argument to
stop prediction. Both the Earth view and World Explorer use `createEarthTilePreloader` from
`@bendyline/molen-earth/client` to predict 2, 4, 8 and 12 seconds of fast travel, capped at 4 km.
Its `views(nowMs, view, steady)` takes positions already in the Earth adapter's metric world frame;
pass `steady: false` during scripted camera animations and call `reset()` when changing frames.

Semantic preparation shares its request window across enabled layers, retaining capacity for
the next arriving tile's other layers even when one source stalls. Earth applies the same
12-height / 24-layer preparation window to manual and automatic quality; bounded worker pools
and frame admission govern the work itself. Visual quality and selection budgets remain separate.
Layer priority follows the camera and predicted flight path through worker, assembly, GPU
preparation and publication queues, ahead of surrounding detail.
Repeated physics height probes cache the covering fields per finest-level cell; arriving tiles,
visibility changes and eviction invalidate that lookup without caching or quantizing heights.

The selector measures projected source-sample spacing, adapts its error/range to the selected-tile
budget, requests ancestors before descendants, and retains a displayed parent until all selected
descendant coverage is resident. A selected tile that is not resident yet shows through its
nearest cached ancestor, except where finer ground is already on screen over it, which stays until
the tile arrives. When the warm cache has lost the intermediate levels, that ancestor can be far
coarser than the view; it stands in only if it would not hide detail on screen elsewhere, and
otherwise the new tile's patch waits briefly empty rather than the whole area dropping to the
coarse tile. `stream.stats()` adds selected/displayed counts, effective
screen-space error, displayed-level range, and leaf fallback count. Quality presets set explicit
error, view-distance, concurrency, selection, and residency budgets. Include `direction` and
`aspect` in each view update to reject tiles safely outside a guarded horizontal camera cone while
retaining direction-independent coarse coverage to the configured distance. `peripheralDegrees`
widens that cone: tiles up to that many degrees past it stay selected at reduced
detail (`peripheralDetail`, default 0.4, weighs their error), with hydrology prepared too, so
turning the camera reveals ground and mapped water that are already there. Buildings and vegetation
build once the tile is in view. Detail already drawn stays on ground the camera turns or flies
away from, so a look back finds it, until what is on show passes 85% of `maxResidentBytes`: then
ground out of view gives that detail up, the farthest first, down to 70%, and its own coarser
tile takes over, bare until it is looked at. The tiles let go join the warm cache. Without that
limit a flight over a dense city kept a trail of its finest tiles as long as the view distance,
twice the budget, and the stream stops preparing ground ahead once what is on show passes the
budget. In-flight surface
requests finish into a bounded warm cache instead of being restarted on every small camera turn;
hidden cached tiles are evicted only when capacity is needed, farthest first in tile widths from
the camera rather than least recently used, because a circling camera returns to the ground it saw
longest ago. A hidden tile leaves the scene graph as well as the draw list, so a large cache costs
memory and no frame time. Sparse descendants also share a bounded decoded-ancestor cache, avoiding
repeated PNG decode/resample work while panning.

Refinement measures a tile's distance from the ground it holds. Until a tile or an ancestor has
loaded it can reach anywhere in the package's height range, and a camera inside that range has no
height above it; `tileHeight` on `selectTerrainPyramidTiles` supplies the same knowledge to your
own selection.

A camera that travels gets its tiles before it arrives. The stream follows the track of the
positions passed to `update`, as a speed and a turn rate, so an aircraft in a steady turn is
predicted along its arc. No host wiring is needed, and it works for whatever moves the camera.

- Work is ordered for where the camera will be when it finishes, so a fast camera does not spend
  its capacity on the ground beneath it. Ground with no layers on it comes before more detail for
  ground that has some.
- Tiles the track reaches within `lookAhead.seconds` (default 3, 6, 12 and 20) are built hidden
  from spare capacity, with one layer slot kept free and only while the frame queue has no backlog.
  They appear finished when selected, and are the first thing given up under memory pressure.
- `maxSpeculativeTiles` bounds the route and the predicted track together. Route targets
  get the first slots. Zero turns off speculative tiles. Selected ground and replacements
  stay eligible. Low-memory Earth views allow 4 to 16 speculative tiles according to the
  memory budget. With `reserveForLoads` and a speculative limit, the stream can reclaim
  hidden forecasts above three quarters of the resident byte budget. Visible families
  can still use the remaining space.
- `maxPendingBytes` slows layer starts as queued and reserved uploads fill the window.
  At the threshold one load in each lane can still make progress. Builds already running
  can overshoot. Low-memory Earth uses a threshold of at most 4 MiB and includes the queue
  when checking how much hidden terrain it can afford.
- Levels whose tiles the camera crosses in under `lookAhead.minTileSeconds` (default 5) refine
  only near the camera. Each takes `lookAhead.fastDetail` (default 0.25) of the work of a level
  built across the whole view, so the faster the camera, the nearer its finest detail stops.
  Refining the whole view at speed starts far more tiles than the stream can finish, and it then
  finishes little of any. This limits only what is built: finer ground already built stays as
  long as the view would show it at rest, so speeding up or turning does not take detail off the
  screen. `fastDetail: 0` builds none of those levels. Detail spreads out again when the camera
  slows.

`lookAhead: false` turns all of this off. A camera has to hold a track for most of a second before
any of it applies. A teleport starts the track over, and so does a second without an `update`, so a
host that updates only while the camera moves still gets full detail when it stops. `stats()` reports `aheadTiles`, `aheadReady`,
`cameraSpeed` and `speedLevel`, and counts ground in view that changed level: `refinedInView` as
detail arrives, `coarsenedInView` as it is given up, which reads as popping.

Layers that change hands between levels dissolve instead of popping. When a visibility pass shows
some tiles' layers and hides others, the layers that are leaving keep drawing as they fade out and
the layers that are arriving fade in, over `fadeMilliseconds` (default 400). Examples are a
parent's buildings giving way to its four children's, and detail arriving on ground that is
already shown. Both draw through screen-door twins of their materials: a fixed dither pattern
gives each pixel to one level or the other, in complementary halves of the pattern, so no pixel
shows both or neither. Nothing is sorted or blended, depth is written as usual, and while a fade
runs both levels cast shadows.

- A tile whose layer is fading out stays on screen until the fade ends. Until then `isAreaReady`
  is false where it lies: its layers are still drawn, and solid to a walker, at their own heights.
  A coarse tile spans a slope in a few large triangles, so at a lake's bank its land cover can
  stand tens of metres over the finer ground that replaced it.
- A ground cover fading in onto bare ground does not hide that ground until the cover is whole.
  A cover taking over from covers that fade out across its whole tile (a parent's landcover
  giving way to its four children's, or theirs to the parent's) hides the bare ground at once,
  because the leaving covers draw every pixel it leaves. Drawn through the handoff, the bare
  ground would stand in front of the leaving cover wherever it rises above it, and flash its own
  colors across hillsides.
- When a whole pass cannot fade, the stream splits it into independent changes. A parent
  and its replacing descendants in the same layer always stay together, even across skipped
  levels. An unprepared layer can switch instantly while a ready neighbour dissolves.
- A layer wanted back while it fades out shows whole again at once. A layer that fades in and is
  then wanted hidden goes at once.

Fades need `prepareObject`, the renderer's preparation, which builds each material's twin ahead
of time. Until a twin is built, a change is a cut, and `fadeMilliseconds: 0` turns fades off.
WebGPU uses an opaque standard or physical material's node mask. Custom fragment nodes
and transparent materials switch immediately. Set `maxFadingLayers` to bound simultaneous
incoming and outgoing layers. `maxFadingTiles` separately limits distinct tile roots. When a
group exceeds either remaining budget it changes at once. Earth budgets 48 layers for
340 ms. Low-memory views allow up to 18 layers on at most seven tiles for 180 ms, so roads,
vegetation and cover can share a parent and its four children.

With `shadows: true` every tile surface and layer mesh receives sun shadows, and layer meshes
taller than `shadowCasterHeight` (default 1.5 m: buildings, trees, landmarks) cast them. A layer
marks draped parts with `userData.shadowCaster = false` (inherited by their children; landcover,
water and road surfaces are marked) and water with `userData.shadowReceiver = false`. A part that
stands on such ground casts by saying so itself, `userData.shadowCaster = true`: bridges, ramps and
parked cars do. On WebGL, batches of lower things (shrubs, racks, and a street's posts, lamps and
signs) cast where the camera is close; see `SMALL_CASTER` in the sky guide.

`TerrainPyramidTileLayer` provides the same classification/hydrology/human-feature lifecycle over
adaptive tiles. Its optional inclusive `minLevel`/`maxLevel` bounds keep expensive decoration off
coarse fallback and horizon tiles. Layer objects become visible only with their selected surface,
remain cached briefly across LOD transitions, and are disposed with their resident height tile.
Hydrology is queued ahead of other visible layer work and appears as soon as it is prepared,
without waiting for buildings or vegetation. Refinement still retains parent water until its
replacement family is ready, avoiding gaps or overlapping parent/child shorelines. A replacement
with water of its own also waits for that water's cut into its ground and land cover, made while
it is hidden and the ground it replaces stays on screen (for at most 3 s): shown first, its land
cover stood above the water, green across a bay, until the cut came (see
[graphics performance](graphics-performance.md)). Ground nothing on screen covers shows at once.
A layer object that drapes its whole tile with opaque ground (landcover over a full-tile
background, as the regional worldgen classification layer builds) can set
`userData[TERRAIN_COVERS_GROUND] = true`. While it is displayed, the stream stops drawing that
tile's bare surface, which it would hide anyway: the surface keeps `visible` for the stream's own
bookkeeping but leaves every render layer, so no camera or shadow pass draws it.

Optional package sidecars cross a normalized boundary before reaching those layers. Call
`openTerrainPackageSemantics(packageDoc, { decoder, baseUrl })` to open and header-check declared
landcover/features PMTiles. The injected decoder receives only the requested source-layer names and
returns `molen/terrain-semantics@1`: tile-local `[u,v]` polygons/lines plus normalized landcover,
water, transportation, and building records. XYZ/TMS conversion and sidecar level clipping happen
in the package adapter. This keeps MVT tags and Earth projection out of generic render code, and
lets an invented format implement the same `TerrainSemanticTileSource` contract.

MVT packages can explicitly declare `"profile": "protomaps-basemap@1"` on each semantic section.
`createProtomapsTerrainMvtDecoder` maps the observed Protomaps `landcover`, `landuse`, `water`,
`roads`, and `buildings` layers into that normalized contract, including buffered coordinates,
polygon holes, waterways, bridge/tunnel flags, and building height/level fallbacks. The basemap
writes a building's floor count as `levels × 3 + 2` m of height and drops the count; from zoom 15,
where heights are unrounded, the preset reads a whole building's height of that shape (one to 32
levels, under 100 m) back into `levels`, keeps the height, and tags the building
`TERRAIN_LEVELS_FROM_HEIGHT_TAG` (`molen:levels-from-height`). Unknown profiles are never guessed.
`createTerrainMvtSemanticDecoder` exposes source-layer/property mappings and per-tile feature/point
limits for other MVT producers. Buildings that carry a `class` or `subtype` of their own, or fields
for their roof and facade (Overture's names or OpenStreetMap's), keep them as `subclass` and
`appearance`; see [Mapped looks](surface-rendering.md#mapped-looks).

Land cover comes in two kinds. Mapped land use (OpenStreetMap outlines) is precise but only as
complete as its mappers; a classification of imagery is coarse but covers all land. Protomaps keeps
its classification, the `landcover` layer, only to zoom 7
(`PROTOMAPS_CLASSIFIED_LANDCOVER_MAX_LEVEL`), so a finer tile of a thinly mapped place has no land
polygon at all, though its zoom-7 ancestor says scrub or forest. The decoder marks the layers named
in `classifiedLandcoverLayers` (the Protomaps preset: `landcover`) with `evidence: 'classified'`,
and `createTerrainPackageSemanticLayers` gives every finer land-classification tile its classified
ancestor's natural cover (forest, wood, scrub, grassland, barren, glacier) clipped beneath its own
land use (`createClassifiedCoverTileEnricher`, on by default for `protomaps-basemap@1` land cover;
`classifiedCover: false` turns it off, `{ level, classes }` sets another sidecar's level or the
classes). Mapped outlines and retrieved agriculture cells win wherever they lie: the painter's
`orderLandcover` puts classified cover beneath every mapped class (a land-cover grid's above the
basemap's, its classes in the grid's own order and not by size, since each lies on the one before it),
scatter places by list order,
and wildlife reads it only where nothing mapped names the ground. Classified farmland and urban
areas stay at the coarse levels (fields would be ruled across villages from a kilometre-scale
raster), and human-feature tiles never get the cover: building infill keeps clear of non-open land,
and a kilometre-scale polygon over a village would stop its houses being invented. Classified
woodland (`TERRAIN_URBAN_GROUND_CLASSIFIED_CLASSES`: forest, wood) also paves over with building
coverage, as unmapped ground does (`urbanGround`): the zoom-7 cover over a city in a wooded region
says forest (all of Seattle, downtown included), and drawn as forest it left a green margin
between every sidewalk and building line. Plants follow: where buildings stand close enough to be a
town, scatter plants the unmapped ground as residential land, over the zoom-7 cover and under a
land-cover grid's finer woods (`isTerrainCoverGridFeature`; [town trees](regional-world.md#town-trees)). Classified scrub and grassland keep their class, since
scatter's shrub crowns and the turf mask read a polygon's class alone.

The zoom-7 classification is generalized too, and its polygons stop short of the coast: on Oʻahu
the Waimānalo lowland and the Makapuʻu headland, up to 6 km of land, lay outside every polygon and
were drawn as the region's bare open ground beside forest on a dead-straight line. So the enricher
also names land no classified polygon covers by its nearest one (`terrainClassifiedFillFor`): a
grid of 16 × 16 cells over the tile, each cell on dry land (outside the tile's own water) and
outside every classified polygon takes the class of the nearest polygon within `fill.reach`
(default 1/32 of the classified tile, about 10 km at the equator), when that class is carried down.
Land nearest a classified town or farmland stays unnamed. The fill lies beneath the clipped
classification, so every polygon still wins where it lies; `fill: false` in the enricher's options
turns it off.

A package whose features include `poi` also gets the map's place labels, in the tile's `places`
(`TerrainPlaceFeature`): settlements (cities, towns, villages, hamlets) and their districts
(suburbs, quarters, neighbourhoods), each a named point with its kind and, when the map knows it,
its population. They come from Protomaps' `places` layer (OpenMapTiles' `place`; the `place`
source-layer option names another); states, countries and unnamed labels are left out. A label
says what a place is called, not where its edges are. The Earth view reads them for
`view.locate` (see [Where am I](earth-view.md#where-am-i-streets-and-places)).

`createTerrainSemanticPyramidLayer` joins any normalized source and renderer to adaptive residency.
`createDefaultTerrainSemanticRenderer` is the initial scalable mesh policy: deterministic instanced
trees inside forest polygons, combined terrain-draped road ribbons, combined footprint extrusions,
flat polygonal water, and draped linear waterways. `createTerrainWaterMaterial` provides an opaque
physical material with optional world-space animation; call `setTerrainWaterTime` each frame to
advance its highlights without discontinuities across floating-origin shifts. It folds the origin
into the ripples in double precision, so water stays sharp at planet-scale coordinates. Ripples a
pixel cannot resolve fade into a broader highlight instead of shimmering. Opaque coverage
avoids dark overlap seams while adjacent or parent/child water tiles refine. Expensive semantics
can be level-bounded, toggled without re-decoding resident objects, and disposed with the elevation
tile. Applications may replace the decoder, renderer, materials, or model geometry independently.
When the layer context carries an `admission` queue, the default renderer builds each tile with
`createTerrainSemanticObjectSliced`: the same group as `createTerrainSemanticObject`, built a couple
of milliseconds per admitted job (pausing between water polygons and building footprints), so a
harbor's water or a coarse tile's thousands of footprints no longer hold one frame.

Package semantic sources keep the last few decoded tiles, and older ones while a layer still holds
them, so the layers that each load a tile (classification, surfaces, water, tunnels, building
detail) share one decode. Tiles cross to workers as packets (`terrainSemanticTilePacket`); a tile
derived by replacing its buildings or transportation can carry its base's packet and the edit
(`deriveTerrainSemanticTilePacket`) instead of being cloned whole. A renderer that keeps tiles to
rebuild them later keeps `keepTerrainSemanticTile(tile)` rather than the tile: calling it answers
the tile while it lives, else decodes it again from its packet, so the decoded points need not
stay on the heap meanwhile.

Mapped lake polygons also clear coarse elevation and landcover beneath their water surface,
preserving polygon holes as islands. Water meets its shore whichever is higher. Where the ground
at the shore is higher than the water, a bank closes the difference between the rendered ground
triangles and the water level; on a beach (sand or beach land cover on the dry side) the bank is
a sloped face of sand that runs into the water rather than a wall. The host says what covers them
(`bankColor`), told whether the face is a `bank`, a `beach` or a `cliff` (4 m or more over the sea,
12 m inland): the Earth view answers with the region's painted grassland, its `beach` and its
`bare_rock`, each darker at the water, and a grown bank is lit much as the level ground over it. An
inland shore under trees (35% or more of the ground by the tile's `canopy`, else a wood mapped there)
is `woods` however tall: the Earth view paints it as the forest's floor, and it leans out over the
water (0.7 of its rise, 5 m at most and a seventh of the water's width) instead of standing as a wall.
Elevation measured from above has the trees in it, so an Amazon river ran between cliffs 12 m high. The bare strip of silt along a wide river's shore stops where such
a wood stands. A built-up bank (30% or more by the package's `builtUp` evidence) is not asked for: it stays earth
and stone, as a quay is. Where the ground is lower (the sea is drawn 1.5 m above its datum, so a
beach a metre above it is lower), the surface is laid on a grid near the shore and drops to meet the
ground, up to 6 m, with a short bank closing the rest.
The surface stays level everywhere else and never follows the terrain beneath it. Clipped tile
edges, and the buffer that decoded and overzoomed areas carry past them, are not shores. These
openings follow hydrology tile residency, independently of landmark loading, and restore the
original ground on hide/unload. Roads and bridge surfaces retain their geometry. Source height
samples remain available for anchoring and physics. Ground clipping keeps shared grid vertices
indexed instead of duplicating every triangle's attributes.
`shorelineGroundOffset` defaults to the landcover lift of 0.18m, including when hydrology and
classification render in separate layers; set it to `0` for a bare elevation surface.

Every water vertex carries a `waterShore` attribute: its distance from the waterline, how exposed
that shore is (a sea beach most, a lake's quay least) and which way the shore lies. The water
materials draw lighter shallows near the shore, foam at the water's edge that swells as each wave
arrives, and on the open sea's shores lines of breaking surf that roll in parallel to the shore,
all within 40 m of it. Lakes, ponds, rivers and harbor basins (even those at sea level, by their
mapped class) only lap at their edges, with fainter foam. Geometry without the attribute reads as
open water. Beaches also get a band of
wet sand above the waterline, and natural shores without a beach a **bare strip**
(`semantic:bare-shore`): waves and floods keep plants off the last few meters, so grass and trees do
not grow to the water's edge. It is about 7 m wide on open water and half that along rivers 60 m
across or more, ragged, darker where it is wet, and drawn on the ground that is there. Ponds,
canals, docks, kept land (parks, gardens, farms, sports grounds, developed ground) and shores the
built-up grid calls built have none.

A channel mapped through open water (Venice's
dredged canals, drawn over its lagoon) is as open as the water it lies in, and its sides there are
no shore.
The same attribute tells three waters apart for color: open water takes `color`, still water between
banks (rivers, canals, docks, anything under some 60 m across) `stillColor`, and ponds `pondColor`:
standing water up to 500 m across, which is neither a river's silt nor a lake's depth. A pond's
width is its whole outline's where `waterStages` read it (`TerrainWaterStage.span`), so the corner
of a lake is not taken for one. Leave either color out to draw all water alike. A dock mapped over
the open sea is dropped as the tile is decoded: drawn as water of its own it stood as a still square
in a harbor. Still water and ponds are smoother too (60% of the open water's roughness, 45% of its
ripples), so the sun lies on a pond as a patch, not a glare from bank to bank.

A water's color is measured from above, and from above it holds the little sky it reflects there.
Seen across, a lake is mostly sky. Give the material the sky's colors at the horizon and overhead
(`sky`, read live) and it adds them by its own Fresnel reflectance, in full where the view is within
about 37° of level and nothing from straight above. Without it a dark lake stays nearly black at any
angle: the environment map that lights a scene holds its blue back so that shade is not navy, and
the tone curve presses down what little it adds. In 23 aerial photographs of lakes, bays and coasts in sun
the water's median was L\* 38, b\* −15; molen's drew at 13 and −1. The Earth view fills it from
`Renderer.mirroredSky` each frame (`EARTH_WATER_SKY`), so it turns gray under overcast and dark at
night with the light.

Map water has no bed (the ground under it is cut away, and the elevation there is the water's
surface, not its bottom), so each tile's water mesh keeps its shores for how deep a walker finds
it: `terrainWaterShores(mesh)` returns them, `terrainWaterShoreDepth(shores, x, z)` the depth at a
point in the tile's metres. The bed shelves from 5 cm at the waterline (or the foot of a beach's
face), `TERRAIN_WATER_BED` a tenth of a metre deeper per metre out from a beach and about a sixth
off any other bank, so narrow water is waded and wide water swum. `TERRAIN_WATER_BEDS` gives some
kinds their own beds, looked up by the feature's finer class first (Protomaps' `kind_detail`,
kept as `TerrainWaterFeature.subclass`): fountains, reflecting and paddling pools stay shallow,
basins, ditches and drains about knee deep, swimming pools deep from the wall, canals and docks a
stride from the quay. A shore whose land side lies inside another of the tile's waters (a river's
mouth drawn over the sea) is no shore. Ground wholly under a water body's lowest surface is left
uncut only when it is more than 2 m down, deeper than anyone stands. Streams drawn as ribbons are
tagged `waterway`, not `water`: waded on the ground beneath them, and never sailed.

Water mapped as a line (streams, ditches, narrow canals) is draped on the rendered ground like a
road, `WATERWAY_SURFACE_LIFT` (0.24 m) above it: over the land cover (0.18 m), so it lies in the
grass, and under every street and path (0.32 m and up), so one that crosses it with no bridge mapped
carries over it as over a culvert. `waterwayOffset` sets another lift; `waterOffset` lifts only
water mapped as an area, over its own level. With distance the ribbon is drawn a little higher
(`WATERWAY_DISTANCE_LIFT`, 0.2 mm a metre, about a quarter of a pixel): a GPU cannot tell the
ribbon's few centimetres over the land cover apart from far away, and streams on a distant hillside
broke into dashes.

For the standard path, `createTerrainPackageSemanticLayers` opens every optional sidecar and returns
classification, hydrology, and human-feature layers ready for
`createTerrainPackagePyramidStream`. Classification and built features are detail-bounded by
default; hydrology spans every available sidecar level so distant lakes retain mapped shorelines.
Successfully empty layer tiles remain cached with their resident terrain tile, allowing farther
water requests to finish instead of repeatedly querying empty nearby tiles.
Water is separated from transportation/buildings even when
they share one `features` PMTiles sidecar. When both sections reference one MVT archive, the
renderer layers share one in-flight range read and full decode; decoded semantic documents are not
retained as a second long-lived cache.

Polygonal water is flat: a lake's level is the lower quartile of the elevation inside it, so shore
samples cannot lift it onto its banks. For projected Earth, pass `seaLevel` in the mesh options
(the Earth view does): water whose floor reaches within 2 m of it is the sea, a harbor or a tidal
river, and draws at one level 1.5 m above sea level in every tile. Coastal elevation is noisy
around zero and bathymetry differs from tile to tile, so a sampled level would let the ground poke
through and step at tile seams.

Read tile by tile, that level holds only where the elevation is hydro-flattened, flat under every
lake. Global elevation often is not: where a radar survey had no return from calm water the hole
was filled from the hills around it, and coastal lagoons take the sea's bathymetry. One such
lagoon read -30 m in half of it and +96 m in the other, its tiles drew it at four different
levels walled off from each other, and the ground drawn up to its shore climbed the fill in
cliffs. Pass `waterStages` to `createTerrainPackageSemanticLayers` (the Earth view does) to give
standing water (lakes, ponds, reservoirs, lagoons; not the sea, rivers or pools) one level for
the whole body:

- The body is read from the finest feature tiles the package has, from the tile holding it and
  each tile across an edge it reaches, so every tile of a lake reads the same outline at the same
  points. A body wider than nine tiles is read a level up, at most three; one wider still, and
  every body in tiles more than two levels coarser than the finest, takes the tile's own reading.
- Where the inside is level (its quartiles within 2 m) the level is its lower quartile. Where it
  is not, the water stands no higher than the lowest tenth of the dry ground around it, read four
  elevation cells out.
- Water at or below `seaLevel` is the sea's, unless its shores lie below sea level too: a basin
  such as the Dead Sea keeps its own level, and a polder's water stands within a metre of its land.
  Low land makes no basin of water that opens onto the sea, as Venice's lagoon does.
- A pond a few elevation cells across is read from the ground in it and on its banks.
- A reef that overlaps or borders the tile's mapped sea is the sea's, whatever the ground under it
  reads: drawn at the sea's datum, its ground leveled with the sea's, and where that ground is a
  fill, the land beside it capped by the reef's own `bank` as a lake's shore is. Staged like lakes,
  barrier reefs stood in the open sea in pieces at 3 to 20 m. A reef away from the sea (rocks just
  under a lake's surface) is staged like the lake. A reef the sea is mapped over is drawn as part of
  the sea, a faint outline just under the waves.

Rivers, canals and ditches are staged as well, with a surface that falls along their course
(`flow` in the stage) instead of one level. It is read from the ground along the river, stands at
most a metre over its banks, and comes level with the lake, the sea or the river it runs into. Water held
back by a dam, more than 2 m above the river's own surface, does not draw the river up to it. A
river that runs into the sea stands no lower than the sea.

`inlandSeas` names seas the map has as the ocean but which have no way to it, each with its bounds
and level. The Earth view passes the Caspian's (`earthInlandSeas`), which stands at -29 m.

The returned `waterStages.transformHeightfield` goes on the stream before road grading: in tiles
from the feature tiles' finest level on, it brings the ground under staged water down to its
level. A fill spills past the mapped shore (one ran 85 m past it in a corner), so around a body
whose inside is not level the ground within six elevation cells of the shore stands no higher
than its `bank` (the lower quartile of its shore), then no higher than a slope that steepens to
the vertical over six more cells, so it meets the hills behind without a step. Road grading and
tunnels read that same ground (`waterStages.correctReferenceGround`, composed for you), or the
shore road would climb the fill again.

It also raises ground, where the elevation lies under the water at the very shore and the water
would stand on a wall. Under harbors and estuaries the data is often their soundings, so the bed is
made to shelve down from the shore. And a reservoir filled since the elevation was surveyed lies
over its dry valley, its mapped shore a little low on the valley's side: within about five of the
finest elevation cells, the gap between water a host holds at a height of its own and the hillside
at that height is closed. The valley below a dam is left alone, and so is the ground at its foot
where the next water down is held at a height of its own as well. Ground is shaped to a held height
wherever there is one, not to the level the water would have been staged at. Road grading does not
cut below ground raised this way.

Two waters that share an edge and stand less than 2 m apart run on into each other: a river into
the next reach of it, held at a height of its own, or into a lake. A low riffle closes the step
between them. Further apart, the ground between them is a dam's or a lock's, and both have a bank.

`terrainWaterStageOf(polygon)` returns the level staged for
a polygon of a staged tile, and `terrainWaterSurfaceHeight` draws it. `exclude` leaves water a host
stages itself as it is, as the Earth view does for the `water-features` document's entries.

In a `levelGround` town all water except the sea, pools and fountains stands at one level, canals
and rivers included: the entry's `water`, or the sea's surface without one. The ground stays at
street height up to a quay's edge, where the shoreline cuts it, and only the bed further out is
lowered. Keep `ground` at least 1 m plus the water offset (0.65 m by default) above `water`, or 3.2 m
above the datum for a town at the sea's level, so that no canal covers its own paths.

Given `seaLevel`, the same transform also brings down the ground under the mapped sea (`ocean` and
`sea`), in every tile it reaches. Where the survey of the land stops at the coast, Terrarium fills
the sea from a far coarser grid that takes in the hills beside it. Off Lanikai, Oʻahu, it read
48 m one sample past a 1 m beach, and the ground across the shore rose in a wall of sand. The
map's shore and the survey's also disagree by tens of metres in either direction: a fill spills
onto the beach, or the mapped sea covers the foot of a cliff. So both are read against the dry
ground just behind the shore, fifteen finest elevation cells in:

- The sea within eight cells of its shore stands no higher than the highest of that ground
  nearby. Further out it stands at `seaLevel`.
- Where the sea's own samples along the shore stand more than 5 m above `seaLevel` (a fill), the
  land within fifteen cells of the shore stands no higher than that ground either. Beside a sea
  the data holds at its level, the land is the survey's and keeps its dunes.

A fill comes down to the beach it lies on, and a cliff keeps its height because the ground behind
it stands as high. Each tile reads the sea and that ground from the tiles beside it too, so both
sides of a seam agree. Tiles coarser than the feature tiles' finest read the sea unstaged, and
only where their ground comes within 2 m of `seaLevel`. `exclude` does not apply to the sea:
Protomaps gives the whole ocean one feature id, and the sea's ground belongs at or below its level
whatever a host draws it at.

The opposite split works too: when the terrain refines past a sidecar's last level (a zoom-13 vector
archive under zoom-14 elevation), the finer tiles overzoom the sidecar's finest tiles by default.
`overzoomTerrainSemanticTile` rescales an ancestor's normalized geometry onto the descendant, clips
roads, waterways and areas to it (plus a 1/64 buffer, like decoded tiles), and keeps each building
and point in exactly the one descendant that holds its center, so nothing is cut or drawn twice.
`createOverzoomTerrainSemanticSource` wraps any semantic source this way and keeps recently decoded
ancestors, since one ancestor serves up to four children at a time. Layers created by
`createTerrainPackageSemanticLayers` then reach the package's `maxLevel`; pass `overzoom: false`
to stop them at the sidecar's levels.

A sidecar can also lack a tile at a level it carries elsewhere. An archive cut to an area keeps
every tile that touches the area, so its coarse tiles reach kilometers past the edge while their
finer descendants there do not exist. Such a tile is overzoomed from the nearest coarser one the
sidecar has, as missing elevation is resampled, so the water, land cover and roads the coarser tile
showed stay when it refines. It carries the coarser tile's detail: past a regional extract's edge
there are lakes and main roads, but few or no houses. With `createOverzoomTerrainSemanticSource`
directly, pass the source's coarsest level as `minLevel` to get this; without it a missing tile
stays missing. A tile missing at every level down to that one is empty ground.

Basemaps also generalize buildings below their last zoom: Protomaps keeps almost no footprints
below zoom 15, so a zoom-13 or zoom-14 feature tile shows streets and trees but no houses. A
package can carry that last zoom separately, often only near where people look, as a building
detail sidecar:

```json
"features": {
  "source": { "kind": "pmtiles-set", "url": "https://tiles.example/archive-set.json" },
  "encoding": "mvt",
  "layers": ["water", "transportation", "building", "poi"],
  "profile": "protomaps-basemap@1",
  "buildingDetail": {
    "source": { "kind": "pmtiles-set", "url": "https://tiles.example/hd/archive-set.json" },
    "level": 15
  }
}
```

The human-feature layer then takes its buildings and places from the detail level for tiles up to
two levels coarser (`buildingDetail: { maxDepth }` on `createTerrainPackageSemanticLayers`, or
`false` to keep the generalized footprints); roads, water and land use stay as the feature tiles
have them. `composeTerrainBuildingDetail` assembles a coarser tile from its detail descendants
(4 or 16 tiles): a footprint seen by several descendants is matched by its source id and its
clipped copies are unioned, so each building appears once, whole, cut exactly where a real tile
at the coarser level with a proportionally narrower buffer would cut it. `buildingSourceLevel` on
the composed tile tells renderers that narrower buffer, so tile-edge ownership still agrees between
neighbours. Descendants the archive lacks keep the coarse tile's buildings in their part of the
tile. `createBuildingDetailTerrainSemanticSource` wraps any feature source this way and keeps
recently loaded detail tiles, since a tile and its children share them (`cacheSize`, 48 tiles,
and `cacheBuildings`, 160,000 footprints between them: 48 tiles of a dense city were half a
gigabyte). A tile two levels coarser is drawn as distant massing, so it takes only the largest
buildings of each detail tile (`coarseBuildingLimit`, default 256 by footprint x height, with
every clipped copy of a chosen footprint; `Infinity` keeps all) and carries the coverage of all
of them as `buildingCoverage`, which `terrainBuildingCoverage` answers with, so its ground still
paves over where the city is dense. Central Bogotá's 5 km tile went from 134,000 footprints to
3,900 and from 10.6 s of generation to 0.8 s, with no visible change. One level coarser keeps
every footprint. Composing runs where the tile is asked for, on a page its main thread, so the
source composes in steps (`composeTerrainBuildingDetailSteps`, a few hundred footprints each) and
lets a frame through after every 4 ms of them: in one piece, a flight past Belém's dense housing
held single frames for 100 to 390 ms each time a coarser tile of the city streamed in, and the
longest frame of the flight went from 590-930 ms to about 270 ms. A composed tile of 4,000 footprints or more is packed once
(`packTerrainSemanticTile`), so it crosses to workers and is kept by layers as a packet: cloning
a 36,700-footprint tile whole took 200 ms of the page's thread for each worker it went to. Only the `building` and
`poi` layers of detail tiles are decoded for building detail. When the features declare
`transportation`, the opened sidecar also carries `streets`, a source that decodes the detail
level's roads alone. The detail archive is optional: if it cannot be opened,
`openTerrainPackageSemantics` reports `buildingDetailError` and the feature tiles carry on alone.
Hosts with their own transport pass `buildingDetailArchive`.

A detail tile that cannot be read (the network, a server error) counts as one the archive lacks:
the tiles over it are built with their own buildings and roads in its part, where failing them
whole took their land cover, trees and roads with them, since land cover reads the same feature
tiles. The failed read is not kept. `onDetailMissing` on `createTerrainPackageSemanticLayers` (the
sources' `onMissing`) names each such detail tile, for reporting, and `detailMinLevel` on the
result is the coarsest level that reads detail.

The layers get the detail back themselves, through any stream they are passed to (the stream
hands itself to each layer's `attach`). Misses are grouped by their tile at `detailMinLevel`, and
each group is built again with the stream's `refreshLayers({ bounds, minLevel })` after 4 s, then
twice as long each time it misses again, up to 2 minutes, keeping what is on screen until the
rebuild is ready. After eight rebuilds in a row (about eight minutes) a group waits for a miss
from a fresh load before it tries again. Nothing is rebuilt while `navigator.onLine` is false, and
every group still without its detail is rebuilt when the device comes back online. The result's
`detailRefresh.pending()` counts the groups waiting. `detailRefresh` on the options tunes the waits
(`delayMs`, `maxDelayMs`, `maxRounds`), and `false` turns this off for a host that drives
`createTerrainDetailRefresh({ refresh, pyramid, minLevel })` itself, or `attach`es its own streams
to one.

**Road detail.** A basemap's regular zooms keep few roads: Protomaps' zoom 13 holds a city's main
roads and drops nearly every residential street, footway and stair, which only its last zoom has.
Where the package's pyramid reaches the detail level, tiles at that level (or finer) take their
roads from it (`createRoadDetailTerrainSemanticSource`; `roadDetail: false` on
`createTerrainPackageSemanticLayers` turns it off). It wraps the plain feature source, so road
grading, tunnels, underpasses, building detail and the layers all read the same lines, and
neighbouring tiles agree at their edges. Coarser tiles keep their own roads: merging 4 or 16 detail
tiles' streets into one coarse tile overruns the per-tile budgets tuned for detail-sized tiles (a
surface network finds at most 256 junctions a tile), and a coarse tile is drawn far enough off not
to miss them. Host edits to the native feature tiles (`transformFeatures`) do not reach detail
roads. `EarthView.locate` reads its street from these tiles, or from `streets` where no tile that
fine is drawn (see [Where am I](earth-view.md#where-am-i-streets-and-places)).

So a host whose basemap ships a zoom-15 detail tier should declare its pyramid down to that level
(`tileMatrix.maxLevel`), even where its elevation ends sooner: elevation fills finer tiles from
ancestors (below), and the view then draws zoom-15 tiles near the camera, each with its own
buildings and streets. On a planet release with elevation to zoom 13 and detail at 15, declaring
zoom 15 cut the time to a settled view of downtown Seattle from about 36 s to 22 s and worldgen CPU
by about three quarters, with side streets and finer near detail; a pyramid stopping at zoom 13
composes 16 detail tiles into each 3–5 km tile instead.

**Built-up evidence.** A basemap's footprints are complete in some towns and nearly absent in
others, and a tile does not say which. A package can carry independent evidence of how much of the
ground is under buildings, such as a settlement layer derived from satellite imagery:

```json
"builtUp": {
  "urlTemplate": "https://your-host.example/built-up/ghsl-built-s-2020-v1/{z}/{x}/{y}.json",
  "level": 11,
  "source": "ghsl-built-s-r2023a",
  "year": 2020
}
```

Each document is a `molen/built-up-grid@1`: one XYZ tile at `level`, `resolution` cells across
(up to 256), and `runs` of `[run length, percent built 0..100, ...]` row-major from the north. A
document's `source` and `year` must match the declaration. `createTerrainPackageSemanticLayers`
attaches the part of the grid over each tile at that level or finer as
`TerrainSemanticTile.builtUp` (`columns`, `rows`, a tile-unit `box` and shares 0..1), on the
classification and human-feature tiles alike; `createBuiltUpTileEnricher` does the same for a
host's own sources, and `sampleTerrainBuiltUp` reads a point. Downloads are bounded
(`maxTileBytes`, default 128 KiB) and shared by the tiles under one document. Inside the optional
`bounds` (`[west, south, east, north]`, default the whole world) a missing document means nothing
is built there, so a release need only hold tiles with something built; outside `bounds`, and
when a download fails, a tile carries no evidence and readers behave as they do without a grid.
Pick a level and a power-of-two resolution whose cells nest in the terrain tiles (level 11 with
128 cells makes each cell a zoom-18 tile): a cell cut by a tile edge is compared with only part of
its footprints. A tile's `builtUp` also says how built up the country round it is: `surroundings`
(`size`, and `(size + 1)²` `values`) is a lattice over the tile, corner to corner, of the mean
share over the 2.5 km square centered on each point, which tiles sharing an edge agree on. It is
computed from one document (`terrainBuiltUpSurroundings`), so a point near the document's own edge
averages only the part of its square inside it, and tiles on either side of that edge can differ a little.
The grid is an observation, not a rendering recipe; worldgen's building infill (see
[worldgen](worldgen.md)) and the widths of country roads (see
[Street widths](surface-rendering.md#street-widths)) are its readers. Name the dataset's license in `attribution`. A release
of separate areas (a few cities, for development) lists them as `areas`, an array of boxes in
place of `bounds`: a tile is covered when it overlaps any of them.

**Canopy evidence.** The map rarely carries trees and never says which streets a town planted. A
package can carry an observation of tree canopy, such as a canopy height map turned into the share
of each cell's ground under canopy:

```json
"canopy": {
  "urlTemplate": "https://your-host.example/canopy/meta-wri-chm-v1-cover/{z}/{x}/{y}.json",
  "level": 10,
  "source": "meta-wri-chm-v1-cover",
  "year": 2024
}
```

It is the built-up grid's shape with format `molen/canopy-grid@1` (percent of the cell's ground
under canopy), read the same way (`bounds` or `areas`, where a missing document means no canopy
was seen; `maxTileBytes`) and attached as `TerrainSemanticTile.canopy`; `createCanopyTileEnricher`
and `sampleTerrainCanopy` are its host-side and reading halves. Street trees are its reader: no
street trees where no canopy was seen, and a town centre's streets planted as rows where it was
(see [surface rendering](surface-rendering.md), "Street trees"). An older molen ignores the field.
Worldgen's planting rules read it as well (`canopy`, see [regional ecology](regional-world.md)). A
canopy grid should give the share of a cell's *land*: a cell of harbor or river holds no trees, and
counted as ground it thins the park on its bank. The level sets what the trees can follow: cells of
120 m (level 10 at 256 cells) give a park its share, spread evenly; cells of 30 m (level 12) put the
rows, the riverbank and the open lawn where they are, at sixteen times the documents. Tiles coarser
than the grid's level carry none.

A document may add how tall the trees it saw stand, on a coarser grid of its own:
`"heights": { "resolution": 64, "runs": [120, 0, 8, 6, …] }`, the height of each cell's taller trees
in whole meters (0..100, 0 for none), such as an upper percentile of a 1 m canopy height map. Tiles
carry it as `canopy.heights`, read with `interpolateTerrainCanopyHeight`, and planting rules with a
`standHeight` scale their trees to it. Readers from before it ignore the field.

**Land cover evidence.** Maps name land where somebody drew it, and round most towns nobody has. A
package can carry an image classification of the ground (`cover`, the same fields and shape as the
grids above, format `molen/cover-grid@1`): a code a cell into `TERRAIN_COVER_CLASSES` (forest,
scrub, grassland, farmland, barren, wetland, mangrove, glacier; 0 names nothing: built ground, water,
no data). A document holds 16 to 512 cells a side: at level 11, 256 cells are some 60 m across at
the middle latitudes and 512 about 30 m, enough to keep the clearing round one house in a wood. A
tile draws at most 256 of them across, the coarser tiles by majority. On tiles from the grid's level
on it is laid beneath all mapped land cover as features
with `evidence: 'classified'`, in place of the basemap's own zoom-7 classification, with outlines
that wander by half a cell so the cells do not show. The painter, the fields and the plants take
them as they take any land cover.

The same grid says where a mapped river is dry (`createDryBedTileEnricher`). A map draws a
river's banks and nothing of its water, and in monsoon country the outline holds sand for most of
the year. Land seen inside a mapped river (cells wholly within it, and the land beside them) is taken
out of its water: bare ground and dry-season crops become `sand`, grass and trees keep the
classified cover, and the river's own line is dropped inside a bed with bars. Rivers narrower than
two cells or so stay wet, and lakes are left alone.

**Ground tone evidence.** A regional palette holds one color for a habitat's grass, one for its
fields, and one for its lakes, and a habitat is large: round 47 places measured in December 2026 the
grass was a median 6 and the fields 8 CIELAB units from the color seen there, and a third of them 8
to 14 (the valley north of Quito is dry brown in a habitat of dark green grass). A package can carry
the measured colors (`groundTone`, the same fields and shape as the grids above, format
`molen/ground-tone-grid@1`): CIELAB of the open ground's reflectance in whole units, as three
run-length lists over `resolution` cells across the tile and a ring of one more cell all round, so
neighboring documents agree along their edge. Lightness 0 says no open ground was seen (woods, roofs,
water). A cell of a few hundred meters is enough: it is the country's tone, and the map and the
palette still tell a field from a hedge.

The painter moves open ground toward it by class (`terrainGroundToneShare`): grass and fields 85% of
the way, scrub and bare ground 60%, gardens and parks 40%, a golf course 20%, and paving not at all.
A cultivated field goes half way from its crop's color (`TERRAIN_FIELD_TONE_SHARE`): a crop has one
color for the world, and the tone is what the fields of that country look like together.
Turf tufts follow, or a dry hill would grow green ones. Reflectance is darker and duller than a
palette's colors, which leave the shade between plants to the renderer, and the World's own sun
yellows what it lights, so `TERRAIN_GROUND_TONE` lifts a tone and takes that yellow off first. Tiles coarser than the grid's level keep the palette.

A document may also carry `water`, the color its lakes, rivers and sea were seen to have, on its own
coarser cells. `createTerrainWaterTone(source).at(longitude, latitude, height)` averages those within
5 km of a point, or within six times the camera's height over the low ground around where that is
more (15 km at most), and returns the water material's color, and the Earth view gives it to the visible water
before the habitat's; a named water's own (`waters` in a regional catalog) still comes first, and so
does the region's where less than about 1.5 km² of water was seen near the camera: one pond says
nothing of the river beside it. Build both from pictures of the months plants are in leaf, with the
pixels a classification calls trees, buildings or shore left out, and the pixels at an edge: a verge
is narrower than two of them and reads half pavement. Water also reflects the sun at a satellite,
most in the tropics, as an even grey over every band. Take off what the shortwave infrared band
(Sentinel-2's B11) saw there, which water itself does not return: a Florida lagoon that is nearly
black read L* 35 without it.

The ground reads it too. Urban ground (`urbanGround`: unmapped ground and the broad urban uses)
paves over by `terrainUrbanGroundCoverage`, the footprints' coverage raised cell by cell to the
evidence wherever that says more is built, on the same ramps: from 15% to 45% built, and
residential land from 27% to 45% (`TERRAIN_URBAN_GROUND_RAMPS`, `terrainUrbanGroundRamp`; a host
sets its own with `urbanGround.ramps`). The grid counts streets with the blocks, so a suburb of
detached houses reads 21-26% in its median cell (Cupertino) and a row-house district 35-44% (San
Francisco's Outer Sunset and Mission). On the shared ramp the suburb's yards were painted 16-30%
paving; on residential land's own they are 4-8%, while the row houses still pave 42% and 82%. A
later, wider ramp (30% to 60%) turned the row houses' blocks green as well. The paint, the plants
and the wheels (molen-earth's ground surface) read the same ramp for each class. A port's or a
freight yard's stacked containers, sheds and trailers are built in a settlement layer and missing
from the map's footprints: a container terminal mapped with a few sheds and no land use
(Shinagawa, Tokyo: 40-50% built, a tenth under footprints) was drawn as the region's lawn, and is
now paving. A cell's share counts its water too, so each is read over its land, from the tile's
mapped water polygons (a cell under a quarter land is read as a quarter: `BUILT_UP_LAND_FLOOR`);
without that, a quayside cell a quarter water read 20-31% built against 41-51% behind it. The
evidence is then read against the footprints (`terrainBuiltUpFloor`, `TERRAIN_BUILT_UP_CALIBRATION`):
a 10 m settlement layer reads a low-rise neighbourhood as more built than its footprints (a roof's
edge pixels, sheds, carports, drives), 1.2-1.5 times them in suburbs whose footprints are complete
(Cupertino, Phoenix, London's terraces). Raised to it in full, those suburbs paved 30-58% of their
ground and drew a grey wash over their yards threaded with green where the evidence crossed the
ramp. Where the footprints cover 60% or more of what the evidence says, three quarters of the
evidence stands; at 40% or less, all of it, with a blend between. The suburbs now pave 6-38%, and
ports, freight yards and unmapped settlements, whose footprints account for little, pave as before
(Oakland's port 56%, Seattle's SoDo 52%). `terrainUrbanGroundCoverage(tile, size, { calibrated:
false })` gives the evidence as measured. Earth tiles' scatter agrees with the paint: the painted shrub crowns, the wild plants of unmapped ground
(scatter rules naming only `open_ground`) and the yard canopy guessed round a small building on
unmapped ground all thin by the share paved. Evidence says how much is built, not how tall, so
height priors stay on the footprints (`terrainBuildingCoverage`). Paved ground is drawn in the
palette's `urban_ground` color. Nobody paves under a closed canopy, so where the tile's `canopy`
evidence sees the ground more than half under crowns (all of it by 85%, `TERRAIN_SHADED_GROUND`) it
stays unpaved, and grey unmapped ground takes the palette's `park` color (`urbanGround.shaded`): a
temple's wood in a Japanese city is not a plaza.

Between its paving and its lawns a town has worn ground: drives, patios, trodden paths, thin grass. On
residential and unmapped land that ground takes the palette's `yard` color where it has one, a share
rising with the building coverage to 45% (`TERRAIN_YARD_GROUND`; the table there compares 1,401
zoom-15 tiles in towns of every region with ESA WorldCover). A mapped works, shopping center, school
or base is not one slab either: a palette gives those classes the color of their yards, and
`TERRAIN_WORKING_GROUND` says how much of the open ground is yard, from a quarter of a quarry with
nothing built on it to all of a built-up works. The rest is the town's ground (`residential`).
`urbanGround.yards` and `urbanGround.working` name other palette labels for the two, or `false` to
leave the ground as mapped.

A palette may also color a class its appearance does not show (`landcoverColorLabel`): a golf course
is grass to walk and drive on, and `golf_course` in a palette keeps it watered in a dry country.

A park lies under the woods mapped on its ground, whatever their sizes (`woodsOverParks`, which
`orderLandcover` applies and planting reads too): a park says who keeps the land and a wood what
grows there. A national park's outline is often its forest's as well, and the smaller of two mapped
areas lies on top, so by a hair Vietnam's Cúc Phương was lawn with a few garden trees.

Steep ground (`steepGround`, on in Earth views) shows rock: past 34 degrees every other land cover
gives way to the palette's `bare_rock`, and by 48 it is all rock (`TERRAIN_STEEP_GROUND`; 8 degrees
later under woods, whose trees stand in soil). A map gives a cliff's face to the meadow above or the
beach below. The slopes are low because elevation data rounds a cliff off: a sheer 40 m one reads 40
to 45 degrees over 20 m posts. Crops, snow and ice keep their own color.

A cliff much narrower than the posts reads as a bank of 20 or 30 degrees, which on its own is grass.
Where the map has drawn the cliff as a line (`TerrainSemanticTile.cliffs`; the Protomaps basemap
keeps them in its `earth` layer), the line says what the bank is: within 25 m of it, fading out by
60 (`TERRAIN_CLIFF_REACH`), ground turns to rock from 13 degrees and is all rock by 26
(`TERRAIN_CLIFF_GROUND`). Both sides of the line count, and level ground at its head or foot keeps
its cover. Edinburgh's Castle Rock and the cliffs under Dunnottar are drawn this way.

Rock is broken, not a flat color. Where the ground is rock, by its slope or because it is mapped
`bare_rock`, `rock` or `cliff`, `landcoverDetail`'s first component goes below zero: minus the share
of rock. The ground material reads it as flat faces, 16 and 4 m across, that meet at hard edges,
with dark cracks between: a pattern in all three directions, the ground's height among them, so a
face is not a picture of the plan stretched down it. Each face catches the light as one plane would.
Each size fades before it would shimmer, and from kilometers off a cliff is its color again.

Airfield ground (`airfieldGround`, on in Earth views) splits an airport's outline (`aerodrome`,
`airport`, `airfield`: `TERRAIN_AIRFIELD_GROUND_CLASSES`) into paving and grass. A map draws a whole
airport as one `aerodrome` area, its aprons, runways and taxiways on top where it is mapped in
detail; the grass strips between runways and taxiways, the ground beyond the field and at many
fields the aprons themselves are that one class, and in one color they were all paving or all
grass. `terrainAirfieldPaving` decides the paved share on a grid across the tile (48 cells): a
runway's strip is grass (1.5 times its width plus 45 m either side of its centre line, 60 to
150 m, `terrainRunwayStripHalfWidth`) except beyond a taxiway that runs within 25° of the runway
between it and the point, where aprons begin; outside the strips, mapped aprons and the ground
round them are paved (fully to 40 m, none past 100 m), and so is built ground on a lower ramp
than a town's (3% to 12% of the urban ground coverage, so footprints and built-up evidence both
count: a hangar stands alone on its apron). A runway's infield (within 300 m, on its side of its
parallel taxiways) is otherwise grass; beyond it, the ground within half a taxiway's width plus
30 m of its centre line is paved too (taxilanes, and the paving between a taxiway and its stands
that maps leave out of the apron: Haneda's). The rest is grass. The paved part takes the class's own color where the palette
names it, else the palette's `pavement`; the rest takes `grass` (and its seasons, ground detail
and palette areas). At Boeing Field (Seattle), where Boeing's flight line has no apron mapped,
the built-up evidence reads 36-49% under the flight line and 0-3% over the grass strips. Earth
tiles' airfield turf grows only on the grass part. A land cover worker without the tile's ways
and buildings takes the grid precomputed (`airfieldGround.paving`).

The package elevation pyramid may be sparse. `createTerrainPackagePyramidHeightSource` walks to the
nearest declared ancestor when an exact tile is absent, then crops and resamples that ancestor into
the requested tile bounds. This supports broad coarse coverage plus a small regional detail window
without a hard distance cutoff. Set `parentFallback: false` when exact-level coverage is required.

Geospatial package loaders automatically reject isolated extreme elevation samples before
resampling or meshing, including in the elevation worker. A sample must sit above or below its
entire surrounding ring by more than 100 m, twice the native sample spacing, and twice the ring's
height range. Only those outliers are replaced with the ring median; ordinary slopes, ridges and
cliffs retain their samples. This conservative check removes narrow DEM spikes and pits without
blurring the whole terrain. It is not a general repair for broad corrupt regions or missing data.
Suspicious border samples read neighbouring archive tiles so shared edges receive the same result;
incomplete surrounding coverage is left unchanged. Meshes, ground queries and ancestor fallback
all use the corrected samples. Local authored packages keep their original heights by default.
Pass `filterElevation: false` to the package opening, stream or height-source options to inspect
the original DEM, or `true` to enable the same filter for a local package. Archive files are never
rewritten.

`levelGround` levels low, flat towns whose elevation data measured their roofs. Terrarium holds the
middle of Amsterdam at 7 to 13 m, on streets that stand at 0.8 m. Each entry names a town's `center`
(`[longitude, latitude]`), `radius` and `ground`, the height of its streets, all in meters. Ground in
the circle is held between `ground` and one meter below it, and past its edge it eases into the
surrounding heights over a kilometer. It is applied as tiles are decoded, on the page and in the
elevation worker, so every level of detail, road grading and ground queries read the same heights.
Give the same list to the pyramid stream and to `waterStages`. Local packages ignore it.

Adaptive quality budgets include `maxSurfaceTileResolution` (33 economy, 65 balanced, 129 high).
This limits render geometry without reducing the decoded heightfield used for sampling, feature
draping, or collision.

`openTerrainPackagePyramid` exposes the descriptor/source separately for custom lifecycles;
`terrainPyramidDescriptorFromPackage` is the pure coordinate adapter. `TerrainTileArchive` remains
the seam for native or test range readers. The official `pmtiles` browser reader is used by default,
and its header clips the usable level range and verifies PNG content before streaming.

`createTerrainPackageStream({ level })` remains the fixed-level path for orthographic views,
semantic tile-layer development, and diagnostics. Missing fixed-level tiles use the nearest
available parent by default; the adapter crops and resamples the ancestor while keeping neighbor
borders identical. Set `parentFallback: false` for strict package diagnostics.

Current projected-Earth runtime constraints are explicit: EPSG:3857, a square `[1,1]` root tile
matrix, guarded horizontal-cone selection ahead of exact six-plane/horizon culling, and an injected
decoder for unknown MVT/PNG8 profiles alongside the explicit built-in Protomaps MVT profile. TMS Y
addresses,
sidecar-header validation, normalized semantic meshes, and parent-safe adaptive refinement are
handled automatically. See the binding roadmap in the design plan,
[`docs/10-earth-terrain.md`](https://github.com/bendyline/molen/blob/main/docs/10-earth-terrain.md).

With parent fallback enabled, a package pyramid may extend above the elevation archive's
maximum zoom. For example, a zoom-15 vector archive can use cropped/resampled zoom-14 elevation
without downloading another DEM level. Set `parentFallback: false` to clamp the pyramid to exact
elevation archive levels. The World Explorer data builder defaults to this 15/14 split and exposes
`--elevation-max-level` separately from `--max-level`.

## Surface rendering styles

Human mode includes a Surfaces selector for Modern traffic, Circa 1910, and Simple surfaces.
The Surface details controls customize markings, sidewalks, crossings, streetlights, signals,
parked cars, and inferred parking. Changes preserve the camera and buildings and update the URL.
Circa 1910 changes the surface treatment of the present-day map; it does not reconstruct history.

See [Surface styles and parameterized line features](surface-rendering.md) for the shared rendering API, parking inference rules, budgets, and rail/utility profile examples.

Railways are surfaces too: ballasted track beds whose sleepers and rails the pavement material
draws (so a yard reads as parallel tracks from the air), rails in 3D close up, level crossings
with their panels, crossbucks, lights and gates, switch stands, color-light signals at mapped
signal points, lineside signs, platforms and overhead catenary. Which tracks are wired is the
surface style's `railElectrification`: `'light'` by default (light rail, trams and open-air
subways), `'all'` where main lines are electrified too, or `'none'`; `railGauge` sets the main
lines' gauge where it is not standard. World explorer wires Kyoto, Sydney and New Delhi
throughout, with Kyoto's lines at 1.067 m and New Delhi's at 1.676 m. See
[Railways](surface-rendering.md#railways).

The explorer plans adaptive streaming at 10 Hz, independently of rendering and movement. Covered
ancestors that were evicted under memory pressure are not reloaded while finer resident tiles
supply their coverage; coarse coverage remains warm for camera turns. The HUD reports actual
renderer draws/triangles and frame mean/max alongside resident allocation estimates.

Land-cover draping can run off-thread with `createTerrainLandcoverWorkerBridge(worker)` and
`installTerrainLandcoverWorker(scope)` from the terrain client (it takes the same optional
simplifier as the [surface worker](surface-rendering.md#shared-rendering-api), third). The worldgen renderer accepts the
bridge through `landcoverGenerator`; the caller disposes it after its tiles are disposed. It
preserves source height samples, terrain triangle alignment, colors, holes, and material settings.

Distant tiles can draw land cover as one texture each instead: pass `landcoverRaster` in the
semantic mesh options (`TerrainLandcoverRasterOptions`) and a shared
`createTerrainGroundTextureMaterialAsync({}, renderer.backend)` as `materials.landcoverRaster`
(`createTerrainGroundTextureMaterial()` is its synchronous WebGL form; keep the material's origin
current with `setTerrainGroundOrigin`, as for the ground). Tiles at least `minDepth`
levels coarser than the pyramid's finest (default 2) then paint their classes into a `size`
texture (default 256 texels across) and draw it on a copy of the tile's own terrain grid, cut by
shorelines and model openings like the draped mesh. Each class takes the color the draped mesh
settles to with distance: crop rows and shrub crowns at their mean. The tile's mapped roads and
building footprints are painted over the classes (`features`, default on), each texel by the
share of it they cover, so a town past the range of road and building geometry still reads as
one; `canopy` tints wooded classes on tiles past the range a host places trees in. The draped
mesh clips every polygon to the terrain grid and carries 88 bytes a vertex for crop rows, class
blends and ground detail, none of which shows from kilometers away: over Bellevue at Balanced
detail it was 1.9 of a view's 4.8 million triangles and 208 of its 671 MiB of visible geometry,
and its slowest layer to build. With the texture on tiles from two levels down, the same view
draws 2.5 million triangles and holds 276 MiB, and a flight that had filled its 2 GiB cache and
evicted 79 tiles stayed at 1.2 GiB and evicted none. The worker bridge builds either form.

Near ground with the agriculture attributes uses one shared 256² single-channel texture
for grass and brush. Mapped meadows keep their strokes even in dry palettes. Verges use
the local green coverage. Crop rows, paving and water keep their own surfaces. Two scales
of the pattern tint and shade the ground between 3D plants. The pattern fades with the
pixel footprint and distance, and snow covers it along with the ground. The map costs
64 KiB of CPU storage and about 85 KiB including GPU mipmaps per renderer.

The raster painter mixes neighbouring natural classes within a band of about 16 m, up to
four texels on each side. World-space variation breaks up the boundary. Crops, water and
tracks keep their edges, and uncovered texels stay uncovered. Buffered source polygons
let the painter see across tile borders. The grid keeps full-precision positions and
packs its normal and UV into eight more bytes, for 20 bytes per vertex before indices.

The texture is painted to match the nearer ground it hands over to, so the change of form does
not show as a change of color:

- **Roofs.** Each footprint takes one color from a palette of distant roof colors,
  `TERRAIN_FAR_ROOF_COLORS`, picked by the building's id (`landcoverRoofPick`), so a building
  keeps its color in every tile and at every level that paints it. A footprint without an id is
  picked by its place in the tile. The palette is the range of roof colors that building generation's stand-ins show from a
  distance, in dark and light grays around a mean of about `#75736c`. Pass `roofColors` for a
  palette of your own, or `roofColor` to paint every roof one color.
- **Roads.** Roads take the modern street style's asphalt (`TERRAIN_SURFACE_STYLES.modern.road`),
  the color the drawn roads average to once their lane paint is too thin to see. `roadColor`
  overrides it.
- **Woods.** `canopy` blends wooded classes toward the canopy color in clumps about 140 m and 45 m
  across, with a gentle shade toward a fixed light over the clumps. The finer clumps fade out on
  tiles whose texels are too coarse to show them. `canopy.cover` (default 0.6) sets how much of the
  canopy color a wood takes on average.

Footprints and roads are painted at twice the texture's resolution and averaged, so a building
smaller than a texel tints it by its share instead of filling it.


While a host covers the scene, `stream.setFocus({ radius })` (or the `focus` option) finishes the
tiles within `radius` world units of the camera first: until each has all its layers, no other
tile's layers start but the independent ones (`independentLayers`), none are built for a coarser
stand-in, and nothing is prepared ahead. Tiles are then chosen for where the camera is, whatever was
chosen before. Finished ground shows at once, without waiting for a whole family to hand over, so
clear the focus (`setFocus(undefined)`) before the scene is seen.

Runtime quality controllers can call `stream.setBudget(partialBudget)` with measured screen-space
error, view distance, selected/resident tile ceilings, concurrency, and optional `maxResidentBytes`.
Use `maxResidentBytes: undefined` to remove an automatic byte cap. The patch is validated
atomically, retains the existing stream and cache, and replans its latest
view. `stream.getBudget()` returns a detached snapshot. Reducing concurrency allows current work
to finish; new work waits for the lower limit. Reducing residency evicts hidden cache first and
retains displayed descendants until a replacement parent is ready. Already displayed coverage may
temporarily exceed a reduced tile limit; at most one replacement parent is admitted at a time
while the stream converges, rather than exposing a hole.

`stream.pressure()` provides constant-time retained height/geometry byte estimates, tile and byte
ratios, and `overBudget` for the controller without traversing the scene. `displayedBytes` and
`displayedByteRatio` isolate the currently displayed tile allocations from the reclaimable hidden
cache. Use that working-set ratio for quality recovery decisions: normal LRU residency fills its
cache near the cap, which alone should not prevent recovery. The byte ceiling is soft:
visible coverage and its coarse fallback are protected, so sustained pressure should make the host
increase screen-space error or reduce its selected-tile budget. These estimates exclude textures,
source caches, and driver allocations; geometry shared across tiles is counted conservatively.
Adapters that replace a resident layer's geometry in place should call
`stream.refreshMemoryUsage()` once after that asynchronous update settles. It refreshes allocation
estimates and evicts hidden cache under pressure; ordinary `pressure()` calls remain constant-time.
A runtime `maxSurfaceTileResolution` change affects new tile admissions only. Resident surface
meshes and the matching resolution passed to draped layers stay intact, avoiding mass geometry
rebuilds and terrain/overlay disagreement during adaptive changes.
