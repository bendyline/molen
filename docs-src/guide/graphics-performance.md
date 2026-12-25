# Graphics performance controls

The client and terrain packages reduce work on both Three.js backends. Backend selection is
covered in [WebGPU and WebGL](rendering-backends.md). These controls affect presentation;
headless simulation, entity IDs and authored geometry remain authoritative.

## Static scenes and sparse motion

Client delta ingestion stores only changed transforms in a short interpolation history. The
frame loop samples active interpolations, applies the final pose once, and then retires them.
Static entities retain their last pose. Keyframes, binding replacement, teleports and resync
still restore presentation state; full keyframes necessarily visit the full scene.

Opaque primitive and static GLB meshes sharing geometry, material identities, shadow flags and
render layers are instanced within spatial cells. Animated, skinned, morph-target, transparent,
custom shader/node-material and custom render-callback meshes remain ordinary meshes. An
entity that subsequently moves leaves its static batch. The original entity objects retain
identity; `client.entityForIntersection(hit)` (also available on `ThreeSceneBackend`) maps ray hits to entity IDs.
`getObject(id)` opts that entity out and restores mutable Three transforms for the escape hatch.

```ts
const client = await createClient(worker, {
  canvas,
  sceneOptimization: {
    staticInstancing: { cellSize: 32, minInstances: 2 }, // defaults; false disables
    shaderWarmup: true,
    animation: { distantDistance: 80, distantHz: 15, hiddenHz: 5 },
    // maxLocalLights: 16, // optional quality tradeoff; no count cap by default
  },
});
await client.ready();
```

Smaller instance cells improve culling and larger cells reduce draws. A batch can submit
triangles belonging to individually offscreen members, so fewer draws do not guarantee less
GPU work. Static local matrices are frozen; floating-origin motion still updates world matrices.

Live animations use the simulation tick at every sampled pose, without clock accumulation.
Visible nearby meshes and visible shadow casters retain full-rate sampling. Distant meshes
sample at 15 Hz and hidden meshes at 5 Hz by default; returning nearby updates immediately.
Use `animation: false` for full-rate sampling everywhere. Snapshot/capture poses remain exact.
Finite local lights whose entire influence sphere lies outside the camera frustum are omitted.
An explicit light-count cap ranks remaining lights by intensity/distance and can change images.
On WebGPU, capped point lights without shadows use persistent shader slots: moving or turning
changes each slot's position, color and intensity instead of compiling a new lighting shader
for every selected combination. Unused slots have zero intensity. Shadow-casting lights and
spotlights retain their own objects.

Resuming a paused simulation re-anchors the interpolation clock while keeping its pose history.
Loading screens and paused manual turns therefore do not leave live motion snapping between
simulation ticks while the clock slowly catches up.

## Staged preparation and admission

Each `Renderer` owns a `FrameAdmissionQueue`, configurable with the `admission` option:

Renderer defaults are 2 ms on WebGL and 8 ms on WebGPU, with 2 MiB and 32 jobs per frame.
WebGPU's individual Three node-builder steps commonly exceed 2 ms; the larger budget avoids
admitting only one mesh per frame in large worlds. Explicit budgets override these defaults.

```ts
const viewer = await createViewer({
  canvas,
  admission: {
    maxMilliseconds: 2, // explicit low-latency budget; WebGPU default is 8
    maxBytes: 2 * 1024 * 1024,
    maxJobs: 32,
    onSample(sample) { /* label, workMs, queueMs, bytes, overBudget, background */ },
  },
});
```

The queue limits synchronous work started per animation frame. One oversized indivisible job
runs alone and is reported as over budget, and the frames after it repay the excess, so the budget
holds on average: a 20 ms instanced shader build every third frame rather than every frame at half
the frame rate, for the same throughput. The budget is a share of a frame at 60 a second, so a
frame that comes slower repays the same share of its own length. Under software rendering, where
a frame takes 200 ms or more and one wait on the GPU charges a job for all of it, repaying the
fixed budget per frame left the queue idle for minutes. Frames that slow, three in a row (100 ms
or more each while work waits), also get that share of themselves as budget: 2 ms of a 450 ms
software frame left streaming under half a percent of the time, and a town's semantic layers
spent their two-minute deadline in the queue. Interactive rates and a single long frame keep the
fixed budget. `setLimits` changes the budget from the next frame on.

A fixed small budget protects the frame rate of a view that keeps up, and starves one that does
not. `backlog: { afterMs, maxMilliseconds, maxBytes }` (in the options or `setLimits`) lets the
budget grow while work is backing up: once the oldest waiting job outside the background lane
has waited `afterMs`, the frame's time and byte budgets rise with its wait and reach the backlog
values at twice that. They fall back as soon as the queue keeps up again, so a view at rest and a
slow pan never pay for it.
A job's `priority` is `'normal'`, `'background'` or `'urgent'` (ahead of normal jobs, in its own
order). Background jobs run in budget normal jobs leave and, once one has waited
`backgroundWaitMs` (default 750), take a turn after every `backgroundShare` other jobs (default
8): in flight normal work never runs out, and texture upgrades and the levels an object is not
yet showing arrived a second late on average and five at worst. Urgent work is how the terrain
stream admits ground, and it marks a
tile group `userData.admissionPriority = 'urgent'` so `prepareObject` queues its upload the same
way, because a tile's residency otherwise waited behind every building cell's upload. A root
marked `'background'` prepares only in budget normal jobs leave: World Explorer's practice
aircraft load with the world that way, as in the normal lane their ~200 jobs held terrain and
buildings back by most of a minute on a software renderer.

Continuous urgent traffic shares service with normal work: after two urgent jobs, a normal job
waiting at least 50 ms gets a turn, including when each urgent job consumes a whole frame.
Normal jobs may provide `order: () => number` (lower first), read at dispatch so a moving camera
can reprioritize queued work. After three ordered jobs, the FIFO head gets a turn; shared decodes
and unrelated scene work continue to progress. These rules stay within the same frame budgets.
Terrain layer contexts scope this live order through generation and assembly; their GPU preparation
uses `userData.admissionOrder`, and publication keeps the same order. Only immediate replacement
siblings inherit a parent's priority; a distant ancestor must not give a whole city's leaves the
same priority.

Main-thread work that runs as a tile's sources resolve is admitted too, because several tiles
arriving together stacked it into one late frame: decoding vector tiles (the package semantic
layers' `admission` option), a worldgen request's own preparation, prop batches, surface results
from a worker (their meshes and parked cars), and ambient aircraft models (`admission` on
`createAmbientRenderer` and `EarthAmbient`). A worldgen request is three jobs: the tile's content
hash, the generator's optional `prepare` step (its ground grid, sampled once for both of a tile's
passes) and the message to a worker; in one piece a dense town tile's took 8-16 ms. A job runs
first in a frame however long it takes, but after other work the queue starts a job only when the
recent time of its `label` fits the budget left, so two long jobs never share a frame.
Street surfaces (roads, markings, parked cars) are generated by `createTerrainSurfaceWorkerPool`,
which spreads them over the workers it is given. Earth hosts size the world generation pool with
`generationWorkers()` (a quarter of the logical cores, at most two, below 16 cores) and the land
cover and surface pools with `surfaceWorkers()` (one each below 16 cores). On a 12-core laptop four
per kind took the cores the frame needs, and a jet's frames drew the same scene up to twice as
slowly while a town streamed in; two land cover and two surface workers beside generation still
slowed some frames threefold over a dense city, while one of each streamed a low flight just as
fast and loaded the first view about a fifth later. A workstation has cores to spare, and there
one land cover worker is the bottleneck: from 16 logical cores the pools are three generation and
two of each surface kind, from 24 three of each surface kind. On 32 cores that cut a tile's land
cover from 1.7 s to 0.5 s on average, finished the first view in 13 s instead of 23 s, and missed
fewer frames. From 20 logical cores generation has five workers: a dense city's tiles take far
longer to generate than a suburb's (1.2-1.5 s of a worker each over Osaka at High, against 0.5 s
over Seattle), three workers ran flat out there with half of a 20-core laptop's cores free, and
five finished the first view in 64 s instead of 93 s with fewer long frames. New kinds of ambient
proxy batch stay hidden until their shaders are built, as figures and aircraft do.

A tile observer (`observeSemanticTiles`) is handed each decoded tile, and what it keeps stays on
the main heap that every garbage collection walks, in pauses that land on frames. Keep the fields
you read, not the tile: `EarthAmbient` keeps a tile's roads and places, `EarthAudioTerrain` only
the water of a tile too coarse to choose the ground underfoot, and wildlife compiles its habitat
into a few typed arrays and lets the tile go. A renderer that may rebuild a tile later keeps
`keepTerrainSemanticTile(tile)` instead: a call that answers the tile while it lives and otherwise
decodes it again from the packet it arrived as. Kept whole, these held 95 decoded tiles over
Kyoto, some 1.4 million of the objects each collection walks.

Three updates every object's world matrix each frame, hidden ones included. Hidden terrain tiles,
pooled ambient figures (each with its skeleton) and the explorer's parked-aircraft cockpits skip
that walk until they show again.

Three also culls one mesh at a time, and only once it has walked to it: for world matrices, for
levels of detail and what to draw, and once more for each shadow map. A streamed world keeps
most of its tiles outside the view, finished and ready for a turn of the camera. On WebGL the
renderer leaves a render group (`createRenderGroup`, which the terrain stream uses for each tile)
out of the scene walk while its bounds lie wholly outside the camera's view, and out of a
directional light's shadow map while they lie outside that map; a group the camera cannot see
still casts into a map that reaches it. The group is hidden for the render alone, so nothing else
sees it change. Its owner states the bounds in `userData.renderBounds` (`RENDER_BOUNDS`: a
`Box3` in the frame of the group's parent, holding everything it draws) and keeps them true:
`expandRenderBounds` measures content from the bounds its meshes carry, and code that adds or replaces geometry
inside streamed content later (a landmark's next level of detail) calls
`markRenderBoundsChanged(object)`, after which the group is not culled until its owner has
measured it again. The terrain stream does all of this for its tiles. Over Seattle at High about
half of the tiles on show lay outside the view of a low flight, and leaving them out took the
main thread's time in a frame's render from 17-22 ms to 12-13 ms with the same draws.
`cullRenderGroups: false` turns it off (`?cull=0` in World Explorer).

WebGPU also skips groups outside the camera view on frames that reuse the sun map. When a shadow
update is due it keeps the full set of casters for Three's nested pass. Moving the camera bypasses
bundle preparation. After eight stable frames the renderer checks current transforms, materials,
lighting and instance data before using cached commands.

A group in view can also skip walks once it has settled. Three's walk of a tile
finds the same draws frame after frame, so on WebGL the renderer keeps what a walk found (every
drawable on show in the group, with its bounds in the world) and on later frames lists those
draws again itself: the group is hidden from three for the view's walks, as a group out of view
is, and the kept draws are culled against the frame's own view and sorted by three with
everything else. Three walks the group again at least every half second, sooner as the camera
moves (after 3% of its distance to the group, well inside the hysteresis levels of detail keep),
and every frame within 250 m, where detail follows the camera. It walks it at once when the
group's owner adds or resizes content, when the world origin moves, when the view's lens changes,
when a geometry it draws is disposed, and while a buffer it draws from has been rewritten
(`needsUpdate`) and not yet uploaded. A group holding a part that updates its own transform
(`matrixAutoUpdate`, so anything marked `userData.dynamicTransform`), a skinned or morphed mesh, a
sprite or a light is walked every frame as before. So tile content should say what moves, as it
already must: a change inside a distant tile that none of the above catches (a mesh shown or
hidden by hand, say) shows at the next walk, up to half a second later. Over Bellevue from 900 m
at Balanced, three's walks of a settled frame took 1.6 to 1.8 ms of main thread with every tile
walked and 0.4 ms with 33 of the 35 tiles in view drawn from their lists; low over downtown at
High, 4.4 to 6.3 ms against 1.6 to 1.8 ms with 50 of 56. The frame's whole main-thread work went
from 4.6 to 3.8 ms and from 10.9 to 8.8 ms, and circling at 250 m/s from 5.0 to 4.6 ms and from
16.6 to 15.0 ms (switched off and on every two seconds within one flight), the frames the same
to the last pixel. `renderer.drawListInfo` counts both kinds for the last frame, and
`listRenderGroups: false` turns it off (`?drawLists=0` in World Explorer).

What stands behind a building need not be drawn either. In a street nearly everything in the view
volume is behind the first row of houses: at eye height in central Osaka at High, 93% of the
opaque draws left nothing on screen. On WebGL the renderer works that out on the main thread
before it draws (the GPU's own answer comes frames late, and asking for it can lock up WebKit).
Content states the upright solids standing in it as `userData.renderSolids` (`RENDER_SOLIDS`, with
the layout of `RenderSolids`: an outline, a foot and a top); each frame the few hundred that cover
most of the view are drawn into a small picture of depths, and a render group, a draw or a part of
a large mesh whose bounds lie wholly behind that picture is left out. It errs one way only: a gap
between two houses keeps what shows through it. Shadow maps and reflection captures are drawn
whole. State no more than is solid from every side (the eaves of a pitched roof, not its ridge),
`roofed` as 0 for a building round a courtyard, and `seeThrough(solid)` for one that opens up, such
as a shop with its rooms shown. On a slope begin at the lowest ground round the outline: a gap under
the platform, at eye height, let half a hillside street through. Generated buildings come with
theirs. A solid hides nothing until it has stood for 0.6 s, since tiles
dissolve in. Where the picture hides less than it costs, as in a flight over the roofs, it is made
for one frame in 15 until that changes.

A large mesh is one draw, seen or not, near or far. Its geometry can say which triangles stand
where (`geometry.userData.renderParts`, `RENDER_PARTS`; `partitionIndex` puts an index in that
order), and the renderer then draws only the parts in sight. The same parts can come in coarser
versions made of the same vertices, as further runs of the index past the geometry's draw range:
each part is drawn at the coarsest version that strays from the mesh as built by less than 0.6 of a
pixel, so 10 cm from about 200 m on in a view 1,460 pixels high. The draw range is opened for the
frame's own draws alone, so collision, shadow maps and WebGPU see the mesh as built. Terrain's
street and land-cover workers make both (see
[surface rendering](surface-rendering.md#shared-rendering-api)).

A structure of thousands of triangles that casts (a tile's bridges and ramps) can have runs of its
own for shadow maps, `renderParts.shadow`: they hold to its shape and not to its normals or colors.
`castStructure(mesh)` has each of the sun's maps draw the smallest version that strays from the mesh
by no more than a texel, and offsets its depth so that a wall drawn from both sides does not shade
itself (WebGL).

In that Osaka street a frame went from 1,470 draws and 9.7 million triangles to 390 and 2.1
million, its GPU time from 9.6 to 3.6 ms and its main thread's from 6.6 to 5.8 ms, 1.4 ms of it
spent finding what to leave out; 107 of 3.7 million pixels differed by more than two levels of
255, from the coarser parts. Over the same city from 260 m the triangles went from 9.9 to 6.7
million and the GPU time from 9.1 to 7.8 ms, for half a millisecond more of the main thread
(2026-12-22, Apple M5 Max, 2528x1463). `renderer.hiddenCullingInfo` counts both for the last frame,
and `cullHidden: false` turns both off (`?hidden=0` in World Explorer).

The sun's focused shadow map is a second walk and a second set of draws, and from high up or at
night it need not be made every frame: see [sky](sky.md) for when it stands instead
(`holdShadows`, `?shadowHold=0` in World Explorer). Held over Osaka from 1,400 m at High, a
frame's render took 24 ms of main thread instead of 48 ms and about half the GPU time, the map
drawn in one frame of eight.

Work that follows a city's size rather than the view is kept off the frame. At night the Earth
hosts' lit street lamps (every lamp within about 300 m, in the renderer's lamp field) are chosen
four times a second and whenever the camera has moved 8 m, from the tiles within reach, not from
every lamp on show every frame: `TerrainSurfaceRenderer.visitStreetLights` takes a second
callback that refuses a tile's lamps whole. Traffic signal lenses are advanced ten times a second of signal time, and
only on tiles whose lenses are within their draw distance (`updateSignals`). Over Osaka at night
those two were 51 and 17 ms of each second of a flight.

A lit shader on WebGL carries every feature from the start, switched by uniforms, so that nothing is
compiled at dusk or when quality changes. That is only cheap if a feature costs next to nothing while
it is off, and four habits keep it so. The soft shadows' loops are written out in full by three's
unroller: as loops they took a fifth of the time to draw a night frame in which none ran, and more by
day. (It depends on the loop: the lamp field's, written out, drew no faster.) A light that gives no
light, the sun at night, has no shadow looked up. A pixel works out from its own place and normal what
it can (`three/lit-inputs.ts`: the fog's depth, the haze's ray, its place in each shadow map) in place
of 18 more numbers passed from every vertex. Together, on an Apple M5 Max in Chrome, these took 35-42%
off the time to draw a frame over Osaka by day and by night, in its streets and in a Seattle suburb,
for the same picture. And a uniform that switches a feature starts at off: a plain `Vector4()` has a
`w` of 1, which left the lamp field's twelve beams on, and black, until the first night, for another
14% of a day frame over Osaka and a few percent in the suburb. Other GPUs have not been measured. A
material of your own that adds to the lit shaders should do the same.

Night lighting adds no three lights. Three's forward renderer lights every lit fragment with
every light in the scene through the full physical model, and re-sends each light's uniforms to
every program it switches to. Sixteen street lamps and eight headlight beams as point and spot
lights made a residential street in Seattle (1440x900, High, 1,900 draws) cost 36 ms of GPU a
frame at night against 22 ms at noon, and 5 ms more of the main thread's render; at a 2880-pixel
display that was most of a 26 fps frame. Since only the nearest sixteen lamps could be lit,
lamps also switched on one at a time ahead of a driver. The renderer's lamp field
(`Renderer.lampField`, `three/lamp-field.ts`; see [night lighting](night-lighting.md)) carries
every lamp within 300 m, and the beams, in one float texture and a short uniform array that every
lit shader reads: a fragment adds only the few lamps its grid cell lists, diffuse only. In one
page, the same view measured 33 ms of GPU with the old lights and 27 ms with the field (minimums
30 and 23), and 21 ms at noon; the field's own cost was under the noise of a shared machine.
Nightfall compiles nothing, since every shader carries the field from the start. Lit signs'
coloured spill rides in the same field as accents (at most four of a cell's sixteen places): on
Fremont Street at High it cost about 0.2 ms of GPU a frame (median 8.2-8.4 ms with it, 7.8-8.2
without), and nothing measurable from the air, where none is near enough to land. Its 12 beams
(car headlights, and a flown aircraft's landing, taxi and logo lights and strobe flashes) cost a
few instructions in each fragment within their reach and nothing past the first empty slot.
Aircraft lamps themselves are one additive mesh per aircraft, a draw each, rewritten on the CPU
like the afterburner flame, with no light of their own.

An instanced detail switch (the level-of-detail batch for plants and props) chooses its level
again only once the camera could have reached a handover: each choice keeps how far the
measured distance was from the nearest threshold, and the camera's travel since, with any change
in the error budgets, is weighed against that. In flight nearly every batch is well short of its
next handover, and choosing again for each of some 2,200 of them every frame was 2.6 ms of a
33 ms frame.

A car drawn in full in traffic is merged as it loads (molen-ambient's `car-merge.ts`). Its model is
some 120 meshes, so that whoever boards it can open the doors and read the dials; going by, only
its wheels turn and its lamps light. The rest becomes one mesh per material, and its sun shadow one
mesh of the whole body (glass left out, so light still falls through the windows): about 48 draws a
car instead of 248. Standing on a downtown Seattle street at High, eight such cars had taken half of
the shadow pass's 1,000 draws and the frame had 1,900; with them merged it has 1,170, the picture
the same to a few hundred edge pixels. The merge runs in 3 ms slices, 15 ms in all. Cars parked
where a viewer can board them keep their meshes in the view, so they are the dear ones there
(`parkedCarReach`); their shadows are cast by part, below.

Traffic past the reach of those models is drawn as instanced proxies, a batch for every size of car,
and casts its shadows from batches of its own: three for all sizes of car (a tall one, a hatchback
and a saloon, each stretched to its car's size) and one for each kind of bus, cycle, rail car and
boat. Eighty cars on a Seattle avenue add three draws and 12,000 triangles to a shadow map. In
flight, where the map stands between drawings, they cast nothing.

Every vehicle on land drawn in full casts by part: `castByPart` (molen-ambient's client) gives a
model one caster for its body and one for each part that moves or comes off by itself, in place of
each of its meshes. A car has its wheels, doors, hood and trunk apart, and its glass, which breaks
pane by pane: a parked car took 126 draws in each shadow map it fell in and takes 16, for the same
triangles, so a door's shadow still opens with the door. A rail car has its two trucks: six freight
cars took 166 and take 18. The shapes are made as the model loads, in 3 ms slices, and hold about
0.45 MB a car. No view draws them, only shadow maps (`castOnly`, see [the sky guide](sky.md)); the
view still draws the models mesh by mesh.

Far detail stops drawing: a surface tile's signs, fixtures,
signal lenses, markings and parked cars past their draw distance (`updateDetail`, see
[surface rendering](surface-rendering.md)) and street props below 1.5 px (`vanishPixels`, see
[worldgen](worldgen.md)); at High over a town that cut a fifth of the draws. A visibility pass makes
its first ground cut whatever it costs, but only 4 ms more (`TerrainGroundCutoutController.update`'s
budget); the rest keep their current cut until the next frame, so tiles arriving together
no longer hold one frame for every cut they need. `stream.updateTransitions(nowMs)` carries those
cuts on every frame, sharing one 4 ms budget a frame with `stream.update`: hosts update the stream
ten times a second while the camera is still, and at one budget an update, ground that a descent
had just shown stood uncut over its own harbor for most of a second.

Where the stream's height source can cut off the main thread (`TerrainPyramidHeightSource.cutGround`,
a `TerrainGroundCutter`; the elevation worker's source has one), the clipping is done there. The
controller sends the mesh's arrays as copies, goes on to other ground, and swaps the cut in when
it lands, so the frame's budget pays for gathering openings and the swap alone; a cut whose
opening goes meanwhile is called off, and one the cutter fails is made on the main thread. A
mesh of fewer than 5,000 vertices (`cutVertices`) is still cut on the main thread, in the pass
that first shows it: a few milliseconds, against ground standing uncut for the trip's frames. A
tile's land cover over a shoreline is some 38,000 vertices against 50 openings: 46 ms of clipping,
of which a low flight over Seattle at High finished 48 in 50 seconds at 4 ms a frame, leaving most
ground it passed waiting for its cut. The worker made some 250 in a minute of the same flight,
and cutting fell from 7% of the main thread to under 2%.

A tile that refines ground on screen is cut before it shows. A tile's water cuts only its own ground
and land cover, and the controller cut only ground on screen, so each finer tile over a coast took
over with its land cover whole, and the land cover stood green above the water until its cut came:
on a 50-second flight across Elliott Bay at Auto, 180 to 210 meshes, a median 0.9 s each and up
to 11 s, behind the cuts before them. (A 65-sample grid of land cover against a harbor's water is
12 to 20 ms of clipping, up to 230 ms, not a few.) Now a tile ready to take over that shows water
of its own waits, hidden, while the ground it replaces stays on screen: the stream passes it to
`update` as `ahead`, whose ground is cut by the tile's own openings (never a model's, which would
reach ground on screen) and always sent away, with half the pass's budget of its own after the
ground on screen, and it takes over once `cutPending` says its cut is in, or after 3 s
(`CUT_AHEAD_PATIENCE_MS`). The same flight showed 1 to 3 meshes before their cut; tiles waited a
median 6 to 9 ms, none past half a second, with the same frame rate and refinement. Without its
own share, the hidden tiles' ground waited behind a heavy cut on screen made here a slice at a
time, and on a descent onto Alki Point 28 of 29 waited out their patience.

Earth hosts admit more while frames have time to spare: `createEarthAdmissionGovernor(backend)`
smooths each frame's main-thread work and, through `earthAdmission`, switches the queue to 8 MiB
of uploads a frame (and 4 ms of work on WebGL) below 10 ms of work, back to the renderer's
defaults above 13 ms. Each terrain tile and layer passes several admission jobs; at 2 MiB a frame
everything behind a building cell's upload waited 30 ms a job, and ground and buildings beneath a
jet appeared a second late. A render-bound frame (High detail over a town) loses a sixth of its
rate to the larger budget, so it keeps the defaults while it keeps up. Either budget carries a
backlog (above) that grows it toward the arrival budget, 8 ms and 16 MiB, once work has waited
`EARTH_BACKLOG_MS` (400 ms): a P-51 at 290 kt over Seattle at High always had busy frames, the
2 ms published a quarter of the layers the flight asked for, each job waited 3 s on average for
each of a layer's several turns, and no tile beyond 2 km had all of its layers on show at any
point of the flight: bare ground ahead, buildings arriving beneath. Held at 4 ms the same flight kept its 30 frames a second and finished four
fifths of the ground within 2 km; at 8 ms it finished nearly all of the view at 22 frames a
second, drawing three times the triangles. The backlog moves between the two as the queue needs.
This is not a hard GPU/driver time bound. Texture
initialization, geometry preparation and async shader compilation use public Three facilities;
shared resources share pending preparation promises. A cancelled tile cannot cancel another
tile waiting on the same resource; queued work is dropped once every tile waiting for it has
cancelled. Prepared static batches replace ordinary meshes only when ready; stale batch results
are discarded.
When `prepareObject` receives the parent the object will join, it evaluates LODs for the current
camera and waits only for the selected levels. The other levels prepare in the queue's background
lane (`priority: 'background'`), which runs only in budget that normal jobs leave, and are dropped
if their mesh or geometry is disposed first. This includes geometry-switch LODs whose current
level is empty: invisible ground cover does not delay an aerial tile, and a later approach waits
for its preparation before revealing it. Preparation shares the visible-light list instead of
walking the whole scene for each mesh, and the walk that finds the lights is made again only when
the scene's own children change or a quarter of a second has passed (each frame still checks
which of them are on show): once a frame, it was 1.2 ms of every frame of a flight over a city.
A mesh that swaps its own material (an instanced
detail switch's opaque and shadow-free twins) lists every material in `userData.materialVariants`,
and the renderer sets `userData.materialReady(material)`, which the mesh's owner asks before
switching. Until it returns true the owner keeps what it shows; the first question queues that
material's build ahead of other work, so variants a mesh never switches to are never built. Shadow
flags are part of what a mesh's shaders are built for, so set `castShadow` and `receiveShadow`
before preparing (the terrain stream marks layers and surfaces first). Resident world-generation
quality replacements use the same preparation/publication path when supplied with
`WorldgenRendererOptions.prepareObject` (enabled in World Explorer).

Preparation remembers each material's builds under what a program is built for besides the
material: the mesh's instancing, instance colors, skinning, attributes and morph targets, and the
scene's lights (which cast shadows), shadow map, fog, environment and output. A material built
before the sky's sun or its shadows existed is built again for the next mesh that draws it,
instead of counting as prepared and building mid-frame. A material changed in place needs its new
program first: `await renderer.prepareMaterialChange(current, next)` builds `next` for every kind
of prepared mesh that draws `current`, in the background lane, after which `current.copy(next)`
reuses the shared program. Progressive building materials do this through
`ResolvedMaterialSetOptions.prepareChange` (Earth hosts pass `prepareMaterialChange` to
`createEarthWorldgen`); upgrading a placeholder as its texture bake landed rebuilt every visible
building's shaders in one frame, seconds into a session.

On WebGL a warm-up waits for the programs its own compile built. three.js's `compileAsync` checks
each material's current program, which the next frame resets for whatever it drew last: a material
shared with drawn meshes (every building's wall) reported its ready program while the instanced
variant was still linking, and that variant's first draw waited for the link, 130 ms in flight.
Content that appears beside the viewer is prepared before it shows as well: building interiors
(`InteriorStreamingOptions.prepare`, which the Earth renderers pass their `prepareObject`; the
entrance covers stay until it settles), ambient pedestrians, ambient aircraft and wildlife (when
`EarthWildlife`'s `prepare` returns a promise) stay hidden until their shaders are built, and
dioramas are prepared before they join the scene (see [Dioramas](dioramas.md)).

Main-thread work that runs as tiles stream in beneath a fast aircraft is kept small. Ambient
aircraft parse and merge each type once into a template, in 3 ms slices, without the cabin (its
animated instruments stayed hundreds of moving nodes on every copy). Storefront lettering shares
its glyph vertices (`MeshBufferBuilder.addFlatMesh`). The worldgen tile cache keys a semantic tile
by a fast hash of its JSON (the cache never leaves the session) rather than SHA-256, which spent up
to 20 ms on a dense town tile. Ground cutouts read positions straight from their arrays and pass
over triangles whose corners share a side outside every opening, or that one of a convex opening's
edges separates from it, and find the openings near a triangle without building and sorting a set
for it. Parked cars bake from their template arrays, and `EarthAudioTerrain.sample` skips map
features whose bounds cannot come nearer than the nearest found. An aircraft's ground probes (a
few hundred a tick) find airport pavement among meshes indexed by their bounds once per tagging,
not by walking every pavement mesh ever tagged; a tunnel query skips bores whose tile it is
outside before looking up their visibility.

For custom streamed geometry, call `await renderer.prepareObject(object, signal, parent)` before
publication. Connect the same queue to terrain, which passes each layer's tile group as `parent`:

```ts
const terrain = await createTerrainPackagePyramidStream(packageDescriptor, {
  admission: viewer.renderer.admission,
  prepareObject: (object, signal, parent) =>
    viewer.renderer.prepareObject(object, signal, parent),
  elevationWorker: new Worker(new URL('./elevation-worker.ts', import.meta.url), { type: 'module' }),
  onElevationTiming: sample => { /* decode, resample, mesh, earthworks, separations, cut; milliseconds */ },
});
```

A `transformHeightfield` replacement (Earth's airport grading) is meshed by the same worker through
the source's `meshPrepared`; meshed on the main thread, each graded tile beside an airport was one
admitted job of up to 20 ms. The grading itself finds each sample row's polygon crossings and nearby
ground edges once, instead of testing every edge of an airport's grounds for every sample: a tenth
of a second a tile over Boeing Field.

Road earthworks (`createTerrainRoadGrading`'s `transformHeightfield`) are graded in the worker
too, where the source has `gradeEarthworks`. The host sends the tile's field and the road lines
that reach it; the worker reads the reference ground from its own decoded tiles, grades, and
meshes the result in the same trip, about 30 ms a town tile. On the main thread that was 2 ms
slices between frames, outside the frame queue, and 4 to 9% of the thread in a low flight over a
city. A reference tile is read as samples (`load`), without the full-resolution mesh
`loadPrepared` builds for a tile to be drawn.

Bridge profiles (`gradeTile`) are worked out in the worker as well, where the source has
`gradeSeparations`. Over Seattle they were about 3% of the main thread; over Osaka, which is
full of viaducts, 139 ms of each second of a flight once the rest of streaming kept up, in
single steps of up to a quarter of a second that no slicing could shorten. The host cuts the
roads of the tile and its neighbors to their tiles and sends the ways that take part (tunnels,
ferries and surveyed decks stay behind) as one array of points and a short list of kinds, handed
over rather than copied; the worker grades them over its own reference ground, a tile at a time
in the order asked, pausing every 4 ms for a ground tile or earthworks asked for meanwhile, and
hands back the profiles and the graded ways as arrays. That leaves 8 ms a second on the main
thread. The same flight flown four times in turn, twice each way, ran at 24 frames a second
instead of 21 and finished half of the ground 2 to 5 km ahead instead of a third, with ground
tiles arriving no later (the worker's earthworks, 60 ms a tile, already ran longer than most
gradings, 70 ms). A tile with no bridge in it or around it is told before its roads are cut,
and sends nothing.

The worker entry calls `installTerrainElevationWorker(self)`, exported from
`@bendyline/molen-terrain/client` (use the worker-scope type cast shown by World Explorer when
compiling with DOM rather than WebWorker types). The host reads archive bytes; the worker
owns PNG decoding, its decoded tile cache, ancestor resampling, surface meshing, road earthworks
and ground cuts. Worker
buffers transfer without detaching archive caches or reusable topology. Omitting the worker
retains the in-thread path. Worker errors are surfaced; they do not silently trigger duplicate work.

Procedural texture baking can use `createMaterialBakeWorkerPool(workers)` from
`@bendyline/molen-materials`. Each worker entry calls `installMaterialBakeWorker(self)`. Pass
this caller-owned pool as `ClientOptions.materialBaker` or the second `MaterialResolver`
constructor argument, and dispose the pool when finished. Pixel grids and material graphs
return the synchronous baker's exact pixels through transferables. World Explorer uses two
startup workers and releases them when its style pack is baked; `materialWorker=0` retains
synchronous baking for comparisons. Its `material-bake` timing reports worker CPU time.

`withBakedMaterialStore(baker, store)` serves bakes from a persistent `BakedMaterialStore`, such as
`createIndexedDbMaterialStore()` from `@bendyline/molen-client`, so a later visit reads textures
instead of rasterizing them. Keys combine the document's content with a fingerprint of the
rasterizers (a tiny bake that exercises every node type), so a changed baker never serves stale
pixels and its old entries are pruned. Store failures fall back to baking. `createEarthWorldgen`
and `mountEarthView` accept the store as `materialStore`; World Explorer passes the IndexedDB store
unless `materialCache=0`.

On Macs and PCs, WebGL views draw generated buildings with two shared materials: one for every
wall, roof and piece of trim, one for glass. Their textures are layers of two compressed texture
arrays, and each vertex carries the number of its surface, so a cell of buildings takes two draws
however many surfaces it has. Pass `materialLayers: createMaterialLayers(renderer)`
(`@bendyline/molen-client`) to `createEarthWorldgen`; `mountEarthView` does so itself. Hosts that
compose their own renderers use `createLayeredMaterialSet(resolver, layers)` from
`@bendyline/molen-worldgen/client` in place of `createResolvedMaterialSet`.

- A layer is 512 pixels a side and takes 350 KB of GPU memory with its smaller levels, which is what
  an uncompressed texture takes at 256. The page keeps no copy of it in its heap. Pass `size` to
  `createMaterialLayers` to change it: 1024 takes four times as much.
- A texture that finishes baking fills its layer, and the walls that use it change from their flat
  color in the next frame. No material changes, so no shader is built.
- Rough surfaces share one more layer, a fine grain seen from a few meters away. Landmarks take it
  too, where they have no texture of their own: pass the set's `grainModel` to
  `StructureModelLibrary` or `StructureLodStreamer` as `finishSurface`.
- Cutout screens and pixel art keep materials of their own, as do all surfaces where the arrays
  are not available: on WebGPU, and on phones, whose GPUs do not read the BC5 and BC7 formats.
  `createMaterialLayers` returns undefined there, which `materialLayers` accepts.
- Decorators (`buildingDecorator`) are called once, for the shared material, with the slot `wall`.

World Explorer takes `materialLayers=0` to give each surface its own material, for comparison, and
`materialSize=` for the size of a layer.

Terrain and content bytes persist the same way through a `BlockCache` from
`@bendyline/molen-pack/cache`, passed to `mountEarthView` as `byteCache` (see
[the Earth view](earth-view.md)). It saves network and decompression time, not frame time: decoding
and meshing still run for every tile the stream loads. Long-horizon byte prefetch reads bytes only.
The Earth view also prepares nearby future tiles through the normal construction and GPU queues,
so aircraft can arrive over already prepared terrain and layers even without persistent caching.

A generation worker runs one tile at a time; interleaved, every tile in flight finished late, the
nearest with the rest. Which tile runs next is decided when a worker frees, not when the tile was
requested: the worldgen pool keeps waiting tiles on the main thread (two posted per worker), and
the land cover and road surface queues pick their next job the same way, by each layer context's
`priority()` (meters from the camera, ground in view first). Posted in request order, a jet's
nearest ground waited a second or more behind ground it had already passed. Layer adapters that
pass work to their own workers can read `context.priority` the same way.
It yields to its event loop every 8 ms of work, through a message channel, so a
`cancel` message gets through. It used to yield after every step with a zero `setTimeout`, which a
browser holds for at least 4 ms once timers nest: a dense tile took a second of wall time for a
fifth of a second of work. Streaming generators also pass `hashOutput: false`: the SHA-256 over
every output array (`WorldgenBatchOutput.hash`, for tooling and determinism checks) was a fifth
of a dense tile's generation, and nothing reads it there; compare outputs with
`hashWorldgenOutput`.

World-generation workers also prepare building spatial cells and full/structural LOD indices.
The renderer requests `renderCellsOnly` when using cell LODs so it does not retain a redundant
canonical building mesh. Per-cell Three object assembly is a separate queue job. Generation
and cell-preparation timings are reported separately. Compatible opaque groups are merged
by the resolved Three material, including groups with different authored references that resolve
to the same material. Transparent group order is preserved.

World props (trees, ground cover, rocks, rooftop and street props) keep one batch per model per
coarse terrain tile, and four per finest tile, so near detail stays around the camera's own quarter.
A model whose near levels draw leaf cards chooses them by 160 m cells while the camera is within
their reach, and a closed canopy gives its cards up sooner than open ground (see
[World generation](worldgen.md), `detailCells`): over dense forest the cards, not the tree count,
were most of the GPU's frame. Near the ground the same cells, on WebGL, leave out ground cover past
its reach. Judge a cut like that from the air as well as the street: at eye level leaving those
tufts out changed almost nothing of a Seattle suburb, but from 60 m over a park in Rome it wiped the
texture off its fields. The cells therefore reach farther with height, until the batch is drawn
whole. They save 0.6 to 1.6 million of a street-level frame's 9 to 11 million triangles at High, for
20 to 50 draws more; on an M5 Max that made no difference to the frame time that could be measured,
where all of the ground cover together is 4 to 7% of it. Slower GPUs have not been measured.
On WebGL the plants of a cell are drawn together from a distance, whatever their species: one draw
covers every species the camera is far enough from to see at its distant level, and each of the
others keeps its own. Over central Osaka that took a frame at High from 1,390 draws to 901 and the
renderer's share of the main thread from 4.9 ms to 3.4 ms; at street level in a Seattle suburb,
where most plants are near, it saved 94 draws of 564. See `mergeDistant` in
[World generation](worldgen.md).
On WebGPU, three.js keys an `InstancedMesh`'s node state by the mesh (about 11 ms of main thread
for a plant batch, per draw target and material) and declared its matrices as a uniform array sized
to the batch and named after its node, so every batch also compiled a GPU pipeline of its own; when a
frame created one, it stalled the browser's GPU process, for seconds in fast flight. The WebGPU
driver reads instance matrices from one named, runtime-sized storage buffer instead, so a material's
batches share one shader and one pipeline. `createInstancedPlacementLod` accepts any `cellSize`.

Lights are compiled into every lit shader: a light that joins or leaves the scene rebuilds every
object in view at once. Keep a streamed world's light set fixed. Earth hosts mount dioramas with
`localLights: false`, which keeps a diorama's own point and spot lights out of the world scene; a
football field's scoreboard glow, loading and unloading as an aircraft passed, froze its takeoff.

Terrain palettes compile once per mesh. Terrain index topology is immutable and shared in a
bounded CPU cache; use a copy before editing or transferring it. Grids and building cells use
16-bit indices when eligible. Terrain index arrays can be shared in CPU memory; separate Three
attributes can still allocate separate GPU index buffers. Building LODs share their attribute
objects and full-detail index where material grouping permits. Three r184 currently promotes
unnormalized 16-bit attributes (including indices) to 32-bit storage on its WebGPU path, so the
compact-index GPU saving applies to WebGL; worker/cache buffers remain compact on both paths.

## Terrain selection and transitions

Terrain selection refines the highest projected-error candidate within the leaf budget, instead
of retrying complete traversals with progressively relaxed thresholds. A 15% coarsening
hysteresis band retains detail near boundaries. Pass `previousTiles` when using the standalone
selector; the stream supplies its previous selection automatically. Pitched views use a
conservative field of view to retain ground beneath the camera.

A camera looking steeply down sees only the ground below it, though every tile of the circle round
it passes the horizontal test. When the leaf budget runs short, tiles beyond what the picture
reaches rank at a quarter of their error, so the ground on screen reaches its finest level first.

A view that wants more tiles than `maxSelectedTiles` spends all of them, and what the nearest
ground needs changes by a refinement or two as the camera moves. Those tiles then come out of
whatever ranks last and go back to it seconds later, which reads as ground on screen stepping
between levels. Two selection options steady it: a larger `hysteresis`, and `refinementReserve`,
a share of the budget that tiles the previous selection had not refined leave free (refinements
already made keep the whole budget). The Earth view sets 0.3 and 0.1. In a 90 second circling
flight at Balanced that took ground in view stepping down a level from 29 times to 2, with the
finest ground arriving 100 to 200 m later.

Terrain requests establish coarse coverage first, then prioritize nearby visible ground before
distant refinement and the 12-degree turn margin. Ancestors precede equally distant descendants.
Distance is measured to tile bounds rather than tile centers, so large tiles do not push nearby
ground behind more distant requests. Semantic layers
use the same view priority and prepare resident selected leaves before the terrain handoff,
even while a slow sibling still holds the parent surface on screen. A replacement family shares
its displayed parent's view and distance priority: finishing its siblings releases prepared
nearby detail instead of leaving it hidden behind the old parent. Within that priority, the
replacement family finishes before finer leaves that it would keep hidden. The existing layer concurrency and residency limits
also bound this preparation. Layers that release the existing parent take priority over newly
eligible layers, so slow building work cannot occupy all slots ahead of a sibling's ground cover.
A layer under way for ground the camera has since left (neither wanted, ahead, displayed nor part
of a handoff) finishes into the warm cache without holding a slot, up to twice the layer budget
of them: worker queues take the nearest ground first, so after a turn those jobs ran last while
new ground waited for the slots they held.
Multi-level refinements advance the whole replacement family together; one already prepared fine
leaf does not skip that intermediate handoff while its siblings still need it.
The previous terrain surface and its layers remain visible until
the layers they already display have finished construction and GPU preparation on their
replacements. Surfaces and inherited detail then switch together; new terrain cannot
occlude the previous detail while its own detail is still loading. This applies to refinement and
coarsening, including intermediate fallback tiles. Newly eligible detail, such as buildings
absent from a coarse parent, arrives when prepared without holding other tiles' completed detail
behind that parent. Cached LODs reuse their prepared geometry.

Previously unvisited ground can show its base surface immediately; its enabled layers appear
together once settled. Empty layer results count as ready. Failed replacement layers preserve
the old tiles until a later attempt (after `failedRetryDelayMs`, or `retryFailed()`) succeeds or the
layer is disabled; on cold ground, successful layers can still appear after another layer fails.
Hidden layers do not delay a handoff. This
stages scene geometry rather than rendering a second full-screen image, and retains old visual
coverage under residency pressure until its replacement can safely take over.

`stream.update(view, futureViews)` additionally prepares the nearest refinement family at each
future position at the same selection quality, including semantic layers and GPU resources.
Future views are ordered by time; speculative preparation is capped at the larger of 16 tiles
or a quarter of `maxSelectedTiles`, and by spare residency. The 16-tile allowance keeps all four
approaching families possible even at the lowest render tier.
Earth predicts 2, 4, 8 and 12 seconds ahead, following a smoothed ground-track turn rate through
banks. Extrapolated turns stop at 90 degrees and travel at 4 km; teleports and entry animations
reset the predictor.
With at least three concurrent slots, up to half of each queue's existing capacity keeps future
preparation progressing while visible work remains queued. Upcoming tiles already in the normal
selection also receive this forward capacity; they need not be new speculative requests.
The remaining slots prioritize current coverage, and unused capacity can prepare more of the route.
Obsolete surface requests are cancelled on route changes. Redundant hidden ancestors become
reclaimable cache once finer terrain is resident; intermediates still needed for the current
replacement stay protected. Speculative tiles yield to displayed
coverage under memory pressure; oversized speculative tiles back off instead of rebuilding on
every update. `preloading` and `preloaded` in stream stats distinguish requested and ready leaves.

Independently of those views, the stream builds ahead along the track of the positions passed to
`update`, from spare capacity only (`lookAhead`, see [terrain](terrain.md)). For a moving camera,
layer work is ordered for where the camera will be when it finishes, and bare ground comes before
more detail for ground that has some. At speed, levels whose tiles the camera crosses in under
`lookAhead.minTileSeconds` refine only near the camera (`lookAhead.fastDetail`), for the current
selection and the predicted views alike. Layer
work for a tile the camera has left finishes into the warm cache rather than being cancelled: a
cancelled request leaves its worker job running with nothing to show for it.

Detail already drawn stays over ground the camera has left, and in a straight flight that is a
trail as long as the view distance. Across Osaka at High (a 2 GiB budget) 104 of the finest tiles
out of view held 2.7 GiB of the 3.9 GiB on show, where arriving at the same place fresh holds
1.4 GiB in all, and with what is on show over the budget the stream had stopped preparing ground
ahead. Past 85% of `maxResidentBytes` on show, ground out of view now gives up that detail, the
farthest first, until 70% is left: the same flight ends with 1.9 GiB resident and 1.6 GiB on
show, ground 2 to 5 km ahead finished for 69% of the flight instead of 59%, and a circle over
the city looks the same, since the nearest ground behind is the last to go.

An evicted tile must also leave every list that is walked while the view runs. `WeakRef.deref()`
keeps its target alive until the current job ends, and a frame that renders for most of its job
has the browser's collections finish inside it, so a target dereferenced every frame is never
collected, however dead; and one object keeps its whole tile, through `parent`. The renderer
walked a weak reference to every render group ever made each frame, and the ground cuts one to
every ground mesh and opening on each pass. In that flight the page's typed arrays grew by what
the stream evicted and nothing else, to 6.9 GiB after 150 s with 2 GiB resident, through
eighteen major collections that freed none of it, and a collection forced from outside a frame
freed all 4.4 GiB. The renderer now holds only render groups that have a parent, and disposed
terrain content leaves the terrain's lists at once (`retireTerrainObjects`, which the stream
calls for every tile it evicts and `disposeTerrainSemanticObject` for what it disposes): the
same flight's typed arrays stay between 2.6 and 4.0 GiB, the browser collecting each evicted
tile within a cycle or two. A host with a list of its own streamed objects should take them
out when it disposes them, or prune it with a `FinalizationRegistry`, rather than dereference
every entry each frame to find the dead ones.

Earth's automatic render tiers retain at least four height and eight layer jobs, including at
Minimum: serializing landcover, water and buildings behind one job could never keep up with a
jet. Eight layer slots let a four-tile approach family prepare while current coverage advances.
Main-thread publication still uses the shared frame admission budget. Both Earth hosts use
`earthTerrainCacheBudget` to retain the device-sized terrain cache across quality changes.
`AdaptiveQualityController` can recover during continuous streaming when sustained frame cadence
and measured CPU **and** GPU work show headroom; loading without those measurements still blocks
upgrades. A moving world need not become completely idle before recovering from a costly startup.

Publications share one visibility pass: the tiles and layers admitted in a frame request it, and
it runs once after the admission flush, together with eviction. Reads that depend on what is
displayed (`displayedTiles`, `sampleHeight`, `isAreaReady`, `stats`, `pressure`) run a pending
pass first. A fast flight publishes dozens of tiles and layers per frame, and each had run the
whole handoff, layer, cutout and byte pass. The warm cache keeps most resident tiles hidden; a
hidden tile leaves the scene graph (three walks hidden objects in every world-matrix update and
traversal) but keeps its `parent`, so world matrices still resolve while its layers prepare, and a
rebase above it is applied when it shows again. `stats()` walks every displayed tile's objects for
exact byte totals and adds hidden tiles' tracked buffers; a live panel passes
`{ geometry: 'tracked' }` for the retained estimate and visible-only counts. Ground cutouts stay on hidden tiles while their
openings remain, keep the source grid's indices for triangles away from every opening, and
re-count only the tiles whose ground they changed. A cut is its source grid's vertices as they
are, then the few made on clipped edges, and the source stays for the next cut; once a cut is
applied the source's attributes read from the cut's arrays, so the pair holds its vertices once in
main memory. Over Seattle, where most ground meets water somewhere, the second copy was 174 of
1,139 MiB on show at High (the page's array buffers fell from 1,403 to 1,233 MiB without it). The
source's GPU buffers stay until its tile goes.

Height queries prefer displayed terrain and fall back to resident heights outside the visible
cut. An aircraft's center can pass behind its cockpit camera at a tile boundary; it must not wait
indefinitely for already cached ground to become visible before moving again.

`morphMilliseconds` enables refinement height morphs for bare surfaces; call
`stream.updateTransitions(nowMs)` in the frame loop (it also carries on unfinished ground cuts). Vertices start on the actual parent
triangles and finish at their exact target positions with fixed horizontal coordinates. Grounded
semantic layers use coverage-preserving atomic replacement and hysteresis instead. Enabling
one finishes any surface morph before layer publication. Coarsening does not height-morph.
World Explorer uses 180 ms for bare terrain; deterministic `freeze` captures disable morphing.

Layers and building levels that change hands dissolve over 400 ms by default (`fadeMilliseconds`
on the stream and on `ScreenSpaceLodPolicy`; see [terrain](terrain.md) and
[world generation](worldgen.md)). A fade costs nothing once it ends:

- **Draws.** While a fade runs, both levels draw. A pass that swaps a parent's buildings for its
  four children's draws five tiles' buildings for those frames instead of four.
- **Shading.** The twins that draw a fade test a dither threshold first and discard. That turns
  off early depth rejection and tile-based hidden-surface removal for the twins alone, for the
  length of the fade. Settled meshes draw their own materials, which never discard.
- **Builds.** Each material's twin is one more program, built in the background lane once per
  material and mesh kind, however many meshes ask. Until it is built, a change is a cut.
- **Shadows.** Shadow depth draws never discard, so a fade casts the union of both levels.

On an aerial over Sammamish at High (2.5 km out, 38 degrees down, headless Chromium on an Apple M5
Max), no twin stayed in use once the view settled. During a fly-in to a third of the distance,
fades ran in 51 of 235 frames, with at most 20 meshes fading at once: land cover, water, distant
massing, buildings, night windows, trees, airport pavement and signs.

## Collision neighborhoods

`WalkCollision` from `@bendyline/molen-client/navigation` gives walkers, driven cars and piloted
aircraft a triangle tree of the visible geometry around them. Two costs matter. The **scan** visits
every visible mesh under the root to notice streamed changes; it runs on `update` only when the
subject has left the neighborhood, when `rescanIntervalMs` has passed (the Earth hosts use 200 ms)
or after `invalidate()`. The **rebuild** transforms the nearby triangles into the tree; geometries
of 4096 triangles or more are walked through a per-geometry XZ index, built on first use and kept
with the geometry, so a terrain tile or building cell contributes only the triangles that can reach
the neighborhood instead of every triangle it holds.

A scan brings world matrices up to date only for what it visits (the root's chain, then each object
as the scan reaches it), and skips any group that declares an X/Z rectangle of its own frame as
`userData.walkFootprint` when the rectangle is out of reach: terrain tiles declare theirs, so a jet
that scans many times a second visits the few tiles beneath it rather than everything on screen.
Aircraft cabins (the spec's interior nodes) are `walkIgnore`: nobody walks into a cockpit, and
their parts made a walker's tree beside a parked aircraft take a third of a second to build.

A subject that moves tens of meters a second would otherwise recenter the tree every few frames.
Vehicles and aircraft use a wider `radius` with a larger `rebuildDistance`, and a `verticalRadius`
with `update(root, x, z, y)` so the ground far below an airframe never enters the tree; while it
flies high the tree is empty and rebuilds are free. World Explorer's aircraft use 48 m / 24 m / 40 m,
its cars 32 m / 12 m / 24 m; walkers keep the 24 m / 6 m default and the whole column, which their
placement ray needs. The kernel's own ground contact (`groundHeight`) does not depend on this tree.
Low over a forest an aircraft's neighborhood still held 100k triangles of crowns and shrubs; with
`instanceBounds: true` each instance of an instanced mesh enters the tree as its bounding box,
twelve triangles, which is all an airframe's probes and its chase camera need. Ground cover (plant
models drawn only at near detail) is never solid, and the tree splits at each level by selecting a
median rather than sorting, so a rebuild of that size takes milliseconds rather than most of a second.

## Measurement

`pnpm views`, in the engine repository, draws a fixed set of World Explorer views on your own GPU:
street, suburb and flight, day and night, at High and Balanced. Each leaves a picture and its
numbers (draws, triangles, GPU and main-thread time, GPU buffers and textures, JavaScript memory)
in `.artifacts/test-views/`, and is held to the limits recorded beside it. `--label=after
--compare=before` sets a run beside an earlier one, `--views=osaka-street` runs some of them, and
`--extra=hidden:0` adds World Explorer switches to every view. Times are held to their limits only on
the GPU those were recorded on, and loosely: one frame's GPU time differs by a third from run to run.
On a Mac, Chrome splits a frame after sixteen render passes or 400 MB of buffers and textures, and
`EXT_disjoint_timer_query` adds up the parts, counting twice where they overlap. Another program
that keeps the GPU busy can double the reading that way without a frame coming later. If you add
passes of your own, keep the frame well under sixteen, shadow maps and Molen's screen effects (six)
included: automatic quality goes by the same timer.

World Explorer enables elevation workers, shared admission and shader warmup by default.
For controlled comparisons, query flags `elevationWorker=0`, `materialWorker=0`, `admission=0` and `warmup=0`
disable those individual paths (`worker=0` disables all generation workers). The performance
HUD's `data-graphics` JSON contains bounded distributions of decode/resample/mesh,
world-generation/preparation, assembly/upload/publication and frame CPU timing, plus admission
overrun counts. Queue delay is reported separately from work. Frame CPU does not include
all GPU execution; use the backend GPU timer and browser frame intervals as separate metrics.

On a laptop with two GPUs, check which one the browser renders with (the WebGL renderer string,
`WEBGL_debug_renderer_info`). Chrome on Windows may use the integrated GPU whatever a page asks
for; on one AMD Radeon 880M it froze presentation for about 200 ms every ten seconds, on an empty
page too, while the same machine's discrete GPU drew without a pause. Chrome's
`#force-high-performance-gpu` flag, or the browser's entry in Windows' graphics settings, selects
the discrete GPU.

Measure time to coverage, cold/loading and moving p95/p99, steady frame cost, draws, triangles,
retained bytes and image parity. Staging trades some time to full detail for smaller individual
publication stalls; compiled shaders and GPU buffers must be tested on a cold traversal too.
