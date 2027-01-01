# Surface styles and parameterized line features

[Night lighting](night-lighting.md) adds dusk-driven lamp heads and pavement pools to modern
street fixtures, with separate lamp budgets and matching direct/worker output.

The terrain client renders roads, parking areas, pedestrian surfaces, and street fixtures from
normalized semantic tiles. World explorer exposes **Surfaces → Modern traffic / Circa 1910 /
Simple surfaces** in Human mode. Styles change in place, preserving the camera, streamed data,
and generated buildings. Expand **Surface details** to control markings, sidewalks, crossings,
streetlights, signals, parked cars, and inferred parking. The URL preserves these choices:
`?surfaces=1910`, `?surfaces=modern&parkedCars=0`, or `?inferParking=0`.

## Shared rendering API

```ts
import {
  createTerrainSurfaceRenderer,
  createDefaultTerrainSemanticRenderer,
} from '@bendyline/molen-terrain/client';

const surfaces = createTerrainSurfaceRenderer({
  style: 'modern',
  details: {
    maxFixturesPerTile: 160,
    maxDetailElements: 16_000,
    parkingOccupancy: 0.7,
  },
});
const renderer = createDefaultTerrainSemanticRenderer({ surfaceRenderer: surfaces });
// Supply renderer to createTerrainSemanticPyramidLayer, or featuresLayer.renderer
// in createTerrainPackageSemanticLayers.

await surfaces.setOptions({ style: '1910' });
// Call once per frame with absolute simulation time (seconds).
surfaces.updateSignals(tick / tickRate);
// And with the scene camera's world position: far tiles' small detail stops drawing.
surfaces.updateDetail(camera.position);
console.log(surfaces.stats());
// Dispose the stream/layers, then the shared controller when the experience closes.
surfaces.dispose();
```

Worldgen's `createWorldgenSemanticRenderers(pack, { roads: { surfaceRenderer: surfaces } })`
uses the same controller. Static consumers can pass
`{ surfaces: { style: '1910', details: { streetlights: false } } }` to
`createTerrainSemanticObject` or the default semantic renderer. `createTerrainSurfaceObject`
also works directly with a tile and `TerrainPyramidTileLayerContext`.

`setOptions` replaces the options, validates them, and cooperatively rebuilds resident surface
groups. New tiles use the latest options immediately. A newer update supersedes an older update.
The default semantic disposer unregisters controller-owned tiles and frees their geometry and
instance buffers. Caller-supplied materials remain caller-owned; `materials.road` applies to the
static renderer, while the shared controller uses its style palette.

For streamed worlds, run surface generation in a module worker. World explorer enables this by
default (diagnostic opt-out: `?surfaceWorker=0`, or `?worker=0` for all generation workers).
The worker handles road topology, intersections, parking inference, draping, fixture transforms,
and culling bounds. It transfers typed geometry and instance buffers; the main thread creates
render objects and uploads them to the GPU. The geometry and style match synchronous generation.

```ts
// surface-worker.ts
import { installTerrainSurfaceWorker } from '@bendyline/molen-terrain/client';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';
installTerrainSurfaceWorker(self, undefined, MeshoptSimplifier);

// viewer.ts
import {
  createTerrainSurfaceWorkerBridge,
  createTerrainSurfaceRenderer,
} from '@bendyline/molen-terrain/client';
const generator = createTerrainSurfaceWorkerBridge(
  new Worker(new URL('./surface-worker.ts', import.meta.url), { type: 'module' }),
);
const surfaces = createTerrainSurfaceRenderer({ style: 'modern' }, generator);
```

The third argument is optional: [meshoptimizer](https://github.com/zeux/meshoptimizer)'s
simplifier, or anything with its `simplifyWithAttributes` (`TerrainMeshSimplifier`). With it the
worker puts each large road, sidewalk, marking and bridge mesh in parts and gives every part two
coarser versions, within 10 and 40 cm of the first across the ground and 1.2 and 3 cm in height, so
a road never sinks into the land under it. The WebGL renderer then draws only the parts in sight,
the far ones coarser (see [graphics performance](graphics-performance.md)). It adds about 0.1 s of
worker time to a tile of central Osaka. Without it each mesh is one piece, as built. The Earth
view's workers pass it.

The default semantic renderer awaits `surfaces.createTileAsync(tile, context)` before publishing
a tile, so pending-layer counts and `whenIdle()` include surface work. Custom streamed renderers
should await that method too. `createTile` and `createTerrainSurfaceObject` remain synchronous for
static callers. The worker runs one job at a time; aborted queued jobs are removed before height
samples are copied. Cancellation settles the caller immediately; a job already executing in the
worker finishes before the next job starts. `setOptions` cancels older queued revisions, keeps
existing surfaces visible until their replacement arrives, and makes initial tile readiness follow
the newest style. `stats().loading` counts pending resident replacements, and
`stats().geometryRevision` advances when rendered geometry changes. A host using terrain memory
budgets can call the stream's `refreshMemoryUsage()` after a new revision finishes loading.
Disposing the controller
also disposes its generator; do not share that generator between separately owned controllers.

## Pavement material

By default the surfaces draw in a plain vertex-color material. For textured asphalt, concrete and
paint, give the controller the pavement material for the renderer's backend once the renderer
exists; resident tiles switch in place and later tiles use it too:

```ts
import {
  createTerrainPavementMaterialAsync,
  setTerrainGroundOrigin,
} from '@bendyline/molen-terrain/client';

const pavement = await createTerrainPavementMaterialAsync({}, renderer.backend);
surfaces.setMaterial(pavement);
// Each frame, or whenever the floating origin moves, keep the pattern on the ground:
setTerrainGroundOrigin(pavement, [worldOrigin[0], worldOrigin[2]]);
```

The material reads a `surfaceDetail` attribute the surface builder writes on every road, sidewalk,
curb, marking and lot: meters along the band, meters across it from its edge, the surface kind
and band width, and a road's lane width and wear grade or the surface a marking is painted on.
The worker packs it into 16-bit numbers where they hold it (3 cm along, 2 mm across), marked by a
negative kind, and the material reads either.
Roads and lots get asphalt aggregate
(within a few meters, crisp pale chips and dark pits a few centimeters across), blotchy wear,
polished wheel tracks and an oil line in each lane, grit in the gutters, storm-drain grates and
manhole covers (only where the road has curbs: a band's `uncurbed` tells by distance), and the odd darker repaired section; asphalt and concrete both get hairline cracks.
Worn roads also get potholes in the wheel tracks, each with a ragged lip and a halo of alligator
cracking, plus more patches and cracks: none on freeways, trunk and primary roads (grade 0), a few
on secondary and tertiary roads (1), more on residential streets (2) and most on service roads and
alleys (3). A band sets its grade with `wear` beside `lanes`; lots get oil
stains; sidewalks and footways get 1.5 m saw-cut slabs and curbs 3 m ones, each slab its own
tone, weathered with water stains and, close up, the odd spot of gum; plazas and pedestrian areas get a half-meter paver grid; markings wear through to the
asphalt. A marking narrower than a pixel fades into the color and shading of the
surface it lies on (`beneath` on a paint `TerrainLineBand`, a road's by default; a parking lot's
lines take on its oil stains), so from the air lines and rows of bays melt into the asphalt
instead of breaking into dashes that beat into moiré. A mark drawn with `surfaceSince` passes its
narrowest dimension as the width, which sets that fade. Lines drawn as bands are measured across
their stroke (the screen gradient of their across coordinate), so a lane line running away from a
driver stays as long as it is still a pixel or so wide, though the pixel's reach along the road is
ten or more times that; marks without band coordinates (arrows, symbols) take the pixel's longest
reach.
On WebGL the same detail sets the gloss: wheel tracks, oil, seal and paint are smoother than the
asphalt round them, slabs and pavers differ a little, covers and grates are iron, cracks and broken
edges are matt. Joints, cracks and potholes have relief until water fills them. Pavement takes
[ambient occlusion](sky.md#ambient-occlusion) like any solid surface, so its frayed edges are cut at
the pixel; WebGPU smooths them with alpha to coverage.
Detail fades to the plain swatch with distance, so it never shimmers, and each layer's
noise is evaluated only where it still shows: distant pavement skips the fine layers, and only
fragments within 2 m of a frayed edge evaluate the fray. `setMaterial(undefined)` restores the plain material. Your own geometry can opt in with
`TerrainSurfaceMeshBuilder.surfaceSince(start, TERRAIN_SURFACE_KIND.road, …)`, or a
`surface` (and `lanes`) on a `TerrainLineBand`.

Edges that meet bare ground fray into it rather than ending on a ruled line: the lawn side of a
sidewalk, both sides of a footpath, dirt road or track bed, a road's shoulder, and a narrow fringe
traced around each lot and plaza (skipped where a road, footway, other paved area or building meets
it). The material discards a ragged margin so the ground shows through, and inside it a patchy
brown soil margin about a third of a meter wide, where soil washes and is tracked onto the paving;
it fades out by twenty or thirty meters away, where it would draw a ruled outline round each lawn.
Cast paving keeps its formed edge; grass blades creep up to 3 cm over it, and on the lawn side of
a street sidewalk or parking lot tufts of lawn about 35 cm across grow up to 10 cm over it,
so from mid distance that edge wanders rather than ending on a ruled line. Footpaths and plazas,
which often abut other paving, keep only the blades. Where a driveway, footway or paved lot crosses
a sidewalk's lawn side, that stretch stays clean (the builder clears the fray flag on its vertices,
`TerrainSurfaceMeshBuilder.unfraySince`), so no ragged seam runs between two slabs. Loose surfaces
(dirt, gravel, shoulders) break up to 0.1 m deep, a gentle waviness with blade-scale tufts rather
than blob islands. With multisampling the ragged edge is antialiased through alpha to coverage. The
margin shrinks away as its noise falls below a pixel, leaving the band's own antialiased edge, and
it also closes up within the last few meters of the camera, where its cells would grow to dozens of
pixels and read as torn paper. A band opts in with `fray: 'outer' | 'inner' | 'both'` on its
`TerrainLineBand` (outer is the edge away from the line); bridge decks keep their edges whole.

### Paving tone

Real paving is never one tone: a street is resurfaced a stretch at a time and every lot was laid
and sealed at its own time, so from the air roads run from near-black fresh asphalt to pale,
patched grey (aerial photographs of Tokyo and Seattle spread their roads over L* 25–70 and 0–80,
where one flat road color drew a single peak at L* 40–50). Each stretch of paved road therefore
takes a tone of its own, a linear-light factor `2^(s × pavingTone)` with `s` uniform in −1…1
(`terrainPavingTone`): symmetric in stops, so the median stays the road's own color. That is the
style's `road` (`TERRAIN_ASPHALT`, L* 52, asphalt some years old), and paler for busier roads:
0.3 stops for a freeway, 0.2 for trunk and primary roads, down to nothing for a street
(`TERRAIN_PAVING_CLASSES`' `lift`). Over mapped roads in open aerial photographs of the
Netherlands, Germany, Switzerland, Spain, the United States and Japan, paving stands 10 to 20 L*
above the greenery beside it; one asphalt at L* 43 for the world stood 5 above (December 2026). A
stretch is the part of the road inside one cell of a lattice of squares in world space, turned
`TERRAIN_PAVING_TURN` (about 23°) off north so grids running north–south or east–west still cross
its lines, so the same road in the neighboring tile or at a coarser level takes the same tones.

Roads are resurfaced by class (`TERRAIN_PAVING_CLASSES`, `terrainRoadPavingTone`): the lattice's
side and the share of `pavingTone` a road varies by follow its importance, from a freeway (1.6 km,
0.45 of the spread) through trunk, primary, secondary and tertiary roads (1 km to 450 m) to
streets (240 m, the full spread) and service roads (140 m). A straight road changes tone about every
0.7–1.3 lattice sides: a freeway every kilometre or two, an arterial every few blocks, a side street
about every block. Each named road takes tones of its own (seeded by its name or ref,
`terrainPavingSalt`), so two streets crossing in one cell differ while each keeps its tone along
its length. One 80 m lattice for every road (December 2026) changed each major road's tone every
60–110 m and read as patchy. A stretch toned at or under `TERRAIN_PAVING_FRESH` (0.7) is fresh
asphalt, drawn one wear grade better kept. Turning circles, a freeway's paved shoulders, lane paint and junction markings take
the tone of the stretch they lie on (a marking fading under a pixel fades into that tone:
`terrainPaintBeneath(beneath, tone)`). Each parking lot takes one tone, from the lattice cell its
middle lies in with tones of its own (`terrainPavingAreaTone`), and its fringe and bay lines fade
into it; a lot a tile edge cuts may change tone there.

Main roads' **bridges in the United States** are bare concrete (`TERRAIN_CONCRETE_DECK`): most decks
there are left as cast, 0.95 stops paler than the asphalt they join (Washington's read L* 73 beside
roads of 54). Elsewhere a deck is waterproofed and surfaced with its road and takes its tone. The
road sign profile's `countries` decide, as they do for yellow center lines.

The tone is `pavingTone` on the surface style, in stops either way (0–2): 1
(`TERRAIN_PAVING_TONE`) when unset, 0 for the 1910 style's dirt. It is computed while a tile's
surfaces are built, into the vertex colors and a marking's `beneath`, so it costs nothing per frame
on either backend. Your own bands take it with `appendTerrainLineBand(builder, path, band, { tone })`,
a function of tile-local X/Z read at the line's centre halfway along each quad.

Mapped paved land cover (a yard, a works, a school ground, an apron: near-neutral class colors,
under `TERRAIN_PAVED_CHROMA` saturation) takes one tone over its whole area, up to
`TERRAIN_PAVED_AREA_TONE` (0.3) stops either way, seeded by the feature's map id
(`terrainPavedAreaTone`), so the pieces a tile edge cuts it into, and its far raster, match. It is
painted with the land cover's vertex colors, free per frame. A mapped area's built-up paving
(`urbanGround`) takes the area's tone with it; ground with no id (unmapped ground, classified
cover) stays even; green, warm and crop colors keep theirs. Until December 2026 the ground shader cut all near-neutral ground into 32 m
cells of a warped grid, each up to 0.7 stops apart, which read from the air as wavy, diagonal
patches no lot was ever paved in.

Measured against aerial photographs of six dense sites each in Tokyo and Seattle (December
2026), the distance between the World's and the photographs' color classes on land fell from
0.183 to 0.154 in Tokyo and from 0.261 to 0.241 in Seattle with roads at 1.2 stops, where one flat
tone had moved pixels only between grey classes; at 1.2 Seattle's downtown drew too much light
grey, so the default is 1.

Maps often stop a cul-de-sac street at the bulb's near edge, or simply stop it, and trace only
the sidewalk wrapping round the end. Where a street dead-ends and a mapped footway rings most of a
circle about its end (rays from candidate centers meet the footway's inner edge at similar
distances, all but the mouth the street enters by), that circle is paved as plain asphalt: a
turning circle, or for a tight wrap a rounded end. Footway pieces inside it are clipped away, and
footways that merely connect to the street's end do not count as the ring, so a circle never
spills past a footway onto a lawn (`SurfaceNetwork.findTurningCircles`).

Roads overlap wherever they meet: at a junction, at the corners of their sidewalks, across a narrow
median. Their paving never shares a plane there, or which road drew on top would change pixel by
pixel as the camera moved: the most important road keeps its nominal heights (by class, then by
width), and each road overlapping another sits one or more 2 mm steps lower, asphalt, sidewalks,
curbs and paint alike (`SurfaceNetwork.stackRoads`). On the ground its paving is also cut away
beneath the road above it, since the coarser meshes drawn from about 100 m up stray farther in
height than a step. There are five levels; where a crowded road finds them all held, it
shares the one whose roads lie beside the fewest meters of it, so a busway mapped down an avenue's
median lane shares a level with a side street at one crossing, never with the avenue along its
length, and there its paving is cut away beneath the side street's rather than lying in its plane
(`SurfaceNetwork.clipUnder`); tracks are stacked and cut with the roads they overlap. A road's own
layers (shoulder, asphalt, tram rails, paint, junction markings) lie at least a centimeter apart,
more than the stacking spans, so one road's never meets another's. A mapped line that would lie on
itself becomes separate roads: where
it doubles back more sharply than a band can miter, as two one-way carriageways joined where a
divided road narrows do, and at the vertex its own end returns to, as a cul-de-sac mapped up the
street and round a loop back to its middle does. A stall line two parking bays share is painted once.

Curbs are a step, not a stripe: a 15 cm vertical face drops from the curb's road-side edge to the
asphalt, split finer than the ground grid so it follows the draped ground, and jointed like the curb top.
Any draped band can have one with `riser` (meters) on its `TerrainLineBand`.

Markings follow US practice (MUTCD), with center lines yellow where the sign profile's countries
use yellow (the Americas and Korea) and white elsewhere. Lines are about 11 cm wide (edge lines
15 cm), and broken lines are 3 m of paint in every 12 m.

- **Center lines:** residential streets have none unless mapped with `lanes`. Multilane roads and
  city arterials get a double solid line. A two-lane country road gets a broken line where passing
  is allowed, and a double line round curves (more than about 11° of turn over 90 m), within 60 m
  of a junction, on bridges, and in passing zones too short to use (under about 120 m). Roads with
  an odd lane count get a two-way left-turn lane down the middle: each edge is solid on the
  outside and broken toward the turn lane.
- **Lane and edge lines:** white broken lines separate lanes going the same way, turning solid over
  the last 30 m into a signal. Lane counts match the traffic simulation's. Edge lines run along
  freeways and ramps (yellow on a one-way carriageway's left), country roads, and city arterials at
  least 8 m wide.
- **Junctions:** marked crosswalks (high-visibility bars, laddered with transverse lines at
  signals) cross every arm of a signal. At stop or yield signs they appear only where an arterial
  meets the junction or at a mapped all-way stop. Where two quiet streets meet, the corner stays
  unmarked. Stop lines stand about 1.2 m short of a crosswalk, yield lines are rows of triangles,
  and signal approaches with two or more lanes get lane arrows. Lines run up to the stop line or
  crosswalk, or to the crossing road's edge. A road with the right of way past side streets that
  join from one side only (a tee) keeps its center line across their mouths, and its edge line
  breaks only where each side street meets it. Where a track crosses a road, a crossing panel
  carries the rails across it (see [Railways](#railways)).

Sidewalks follow built-up frontage, not every street. Stations every 10 m along a street look for
buildings within about 70 m (five for an arterial, eight otherwise) or mapped commercial or retail
land. A sidewalk then runs about 40 m past the last house, bridges gaps under about 120 m, and
skips stretches shorter than about 80 m. A tile without building footprints reads mapped
residential land as built up, and a tile with no land data at all keeps sidewalks on every street.
Where a sidewalk mapped as its own footway runs alongside a street, the inferred one on that side
is left out (the curb stays). A way tagged as a sidewalk counts up to 7 m behind the curb, across a
planting strip; any other footway or cycle track counts only where the inferred sidewalk would lie
(`terrainWalkReach`, which street trees and [walkers](ambient-life.md) read too). Gaps of up to 30 m
in a mapped sidewalk, at a corner or a driveway, get no inferred stub. Streetlights, poles, hydrants and mailboxes stand only where there is
a sidewalk. Living streets have none.

Where a road continues into another feature (for example where its tags change at a bridge's
end), the two lines' ends share a miter (`TerrainLinePath.startJoin` and `endJoin`), so their
bands meet on one seam instead of leaving a wedge on the outside of the bend. Paint is drawn a few
centimeters above the asphalt and is marked `walkIgnore`, so walkers and cars do not collide with
it.

Styles with streetlights also furnish their blocks: utility poles every 38 m on one side of each
street with sidewalks, set back behind the sidewalk with a crossarm and a pair of lines
between neighbors, and a hydrant at the other curb about every 100 m. Each line meets the same
point on the crossarm from both directions, including on hills and bends. Where the tile has
spare boxes, each span dips 30 cm in the middle. Residential streets that
run through residential land also get a mailbox on a post behind the sidewalk every 22–30 m on
both sides (on a mounting board, a top vaulted in stepped courses, a door with a handle facing the
curb and a red flag), about a third of them with a pair of wheeled bins beside it. Poles and
hydrants (1,200 boxes) and mailboxes and bins (4,800) have
per-tile budgets of their own, enough to furnish every street of a dense suburban tile.
Placement is fixed per road, skips junctions, buildings and other roads, and draws in the same
instanced box batch as the lights (`streetFurniture` in the surface stats). A pole slides along
the street, up to 4.5 m, to clear a [street tree](#street-trees), and a mailbox or bin within
about a meter and a half of a tree's trunk is left out.

Lamps and utility poles stand on the ground, so none is placed where a deck would pass through
it: under a bridge's slab lower than the lamp's head (a mast arm stands about 7.5 m, a post-top
5 m, a pole 9 m), or inside the solid fill of an approach ramp beside the road. Lines are not
strung through a deck between two poles either. Lamps under a high viaduct stay.

`TERRAIN_SURFACE_STYLES` provides immutable presets. Pass a custom `TerrainSurfaceStyle` to
change colors, inferred road widths, sidewalk width, and defaults for each detail class:

```ts
import { TERRAIN_SURFACE_STYLES } from '@bendyline/molen-terrain/client';
await surfaces.setOptions({
  style: {
    ...TERRAIN_SURFACE_STYLES['1910'],
    id: 'quiet-country',
    label: 'Country lanes',
    dirt: '#a99069',
    roadWidthScale: 0.7,
  },
});
```

## What is drawn

- Modern streets use asphalt, exposed shoulder strips, curb/sidewalk bands, lane dividers, edge paint, stop
  bars and zebra crossings. Shoulders, like the other street details, are drawn on the finest
  detail tiles only: local shoulders are a few decimeters wide, below a pixel on the coarser tiles kilometers
  away, where draping them segment by segment once cost more memory than the roads themselves. Mapped paths are cut at same-grade carriageway edges, so footway
  fills cannot compete with asphalt at walking height; paths beneath bridges remain continuous.
  Nearby nodes on divided roads form one junction; crossings follow
  the external approaches, and short turning links receive no independent crossings. Same-grade
  junctions leave their centers clear of lane paint.
  Mapped signal junctions and inferred crossings of two substantial arterials can receive curbside masts with bars over the incoming lanes,
  yellow backplates, shaded round lenses, and one signal head per lane (up to three).
  Red, amber and green lenses are self-lit, remaining visible at night. Instanced streetlights
  occupy eligible corners outside road corridors, buildings, and water: mast arms where an
  arterial meets the junction, post-top lanterns otherwise (see [night lighting](night-lighting.md)).
  A junction whose roads are raised on an approach to a bridge gets none of this, nor crossing
  paint: all of it stands on the ground, under the road.
- Freeways receive wider paved shoulders, longer lane dashes, a yellow left edge on one-way
  carriageways, and white ramp edges. Green overhead boards use mapped route references or
  destinations. At a connected outgoing ramp, an advance gantry and roadside exit board use
  its exit number and destination when supplied; otherwise the board says only `EXIT`.
  Speed-limit boards require a literal numeric `maxspeed` and display its units. No exit numbers,
  destinations, or numeric speed limits are invented. Supports sit outside the carriageway;
  overhead panels retain at least six meters of inferred road clearance.
- Local intersections use octagonal stop signs by default. A local street meeting an arterial
  receives stops only on the side street; an all-local junction receives all-way plaques.
  Mapped `traffic_signals`, approach `stop`/`give_way` points and central `stop=all` controls
  override this inference, with grade-separated points excluded. A broad `major_road` class
  alone no longer puts lights at every residential intersection. Stop bars cover incoming lanes.
  This is a North American visual fallback, not a survey of local regulations; disable
  `details.inferStopSigns` to retain only mapped stops, or `details.roadSigns` to hide all signs.
  Historical and minimal styles omit signs. Sign faces and lettering are batched geometry with
  host-supplied fonts and no per-sign textures; the worker produces the same geometry as the direct renderer.
- Street names come from the roads' mapped `name`, styled by the sign profile's `streetNames`.
  Each junction names the two streets that form one of its corners; the corner varies from
  junction to junction. With `mount: "post"` (the default) both names share one corner post,
  each panel running along the street it names and lettered on both faces: narrow `blade`s as
  in North America, or taller `plate`s as on German and Swiss posts. With `mount: "wall"` each
  street gets a plate on the corner building's wall that runs along and faces it, as in Britain,
  France and Italy; where no wall stands near the corner, the plate stands on a low two-legged
  frame at the back of the footway. A style with `mastArms` also hangs a panel from each signal
  mast arm naming the street its traffic is about to cross (the named arm most nearly
  perpendicular to the approach), beside the signal heads or past them on a longer arm, and
  leaves those junctions' corners bare. `letterCase: "upper"` letters names in capitals. The
  style's abbreviations turn spelled-out map names into what signs post ("Northeast 45th
  Street" becomes "NE 45th St"); a direction or street type that is the whole name stays
  spelled out ("North Street" becomes "North St"). The content catalog's U.S. profiles use white
  blades and mast panels on green; Britain and Italy black capitals on white wall plates, France
  white on blue; Germany Zeichen 437 plates and Switzerland white-on-blue plates on posts; the
  generic fallbacks neutral plates on posts. Unnamed roads, paths, ramps, freeways and compound
  connector labels ("A Street & B Avenue") get no sign, nor does a name the host's sign font
  cannot letter (a Japanese name in a Latin face), and junctions on bridges or in tunnels get no
  corner name. Names are never invented. Street names are a separate `surface:street-names`
  mesh drawn within 250 m of the tile, nearer than the other boards' 900 m, since their
  lettering is a pixel or two tall beyond that.
- Parking, plazas, and pedestrian polygons are filled, with holes retained. Pedestrian polygons
  and mapped paths use distinct heights above parking pavement, including inferred lots, so
  overlapping sidewalk and asphalt fills remain stable at walking height. Land cover, paved
  polygons, roads, and markings are clipped to the same rendered terrain grid and cell diagonals,
  so large footprints follow dips and hills without covering streets or intersecting each other. Parking receives rows of bays aligned to mapped aisles (or a regular fallback grid) and deterministic parked cars;
  layout checks keep bays out of mapped aisles, holes, buildings and water. Cars are drawn from
  `details.parkedVehicles`, a list of `{ id, spec }` a host builds from loaded vehicle types (the
  world explorer uses the `molen.entities` pack's, in type order); without it no cars are parked.
  Residential streets park cars along one curb too (see [Curbside parking](#curbside-parking)).
- A bridge's mapped outline is not paved land. OpenStreetMap outlines many bridges
  (`man_made=bridge`), and the Protomaps basemap files that outline as a `pedestrian` land-use
  area, so it was once paved at ground level under the deck: a pale strip across the road or
  river beneath. A package's visual layers drop a pedestrian polygon when at least half of it
  (`TERRAIN_BRIDGE_OUTLINE_SHARE`) lies within a bridge way's carriageway half width plus
  `TERRAIN_BRIDGE_OUTLINE_MARGIN` world units (`withoutTerrainBridgeOutlines`), for land colors,
  paved areas and scatter alike. Plazas a footbridge merely lands in score far lower; other land
  under a deck (a parking lot under a viaduct) is never dropped.
- Some basemaps omit parking polygons. Service-aisle pairs can infer pavement inside mapped
  commercial/retail sites, near large buildings outside mapped residential areas, or with explicit
  `parking_aisle` metadata. These pairs can be angled and 9–60 world units apart, with at least
  12 units of overlap and half the shorter run. This also fills wedges where access roads meet.
  Without this evidence, the fallback requires three parallel runs at least 28 units long,
  9–26 units apart, with at least 20 units of overlap and half the shorter run. Nearly straight
  fragments are joined before measuring; aisle pairs across ordinary streets are rejected. Runs
  are only compared with runs within reach, so an array of aisles is found wherever it lies in a
  tile, however many other service roads the tile holds (a stadium's lots beside an industrial
  district).
- Bounded service-road loops also infer pavement when their connected courts have parking tags,
  a commercial site, or a nearby building of at least 240 square world units outside residential
  land use. This covers office loops and small entrance courts without paving an entire property.
  Faces must be 80–12,000 square units and no more than 240 units across. Junctions tolerate up to
  0.6 units of source simplification error; larger gaps and clipped tile boundaries remain open.
  Tagged driveways, alleys, unpaved roads, alleys a style draws unpaved, bridges,
  tunnels and other road layers do not supply inference geometry.
- Inferred areas are clipped to the site or tile and cut around buildings, water, existing parking,
  and mapped vegetation, playgrounds and sports fields. New loop fills also exclude residential
  land use. A park, lawn or wood cuts a lot only where it lies beside the aisles: one that a lot's
  own aisles, no more than 26 units apart, run through is the land around the lot, not its
  planting, so visitors' car parks inside a park are paved. Lots are clipped apart (one per group of touching strips), so a lot the polygon
  clipper cannot resolve costs only itself. This is a visual inference, not surveyed parking geometry; disable `inferParking` to
  use only mapped lots. Large unclassified buildings can still be mistaken for commercial premises,
  and repeated aisle patterns can occur in residential developments too.
- Farm and forest tracks (OpenStreetMap `highway=track`) are dirt lanes 3 m wide with wheel ruts
  and no shoulders: their frayed edges meet the field or forest floor. The Protomaps basemap files
  them with footpaths (`kind: path`, `kind_detail: track`), OpenMapTiles as class `track`; both
  are paths to the painter and the transport graphs (`transportKind`; `isTrackTransport`). Tiles
  rarely carry `surface`, so an untagged track is unpaved; one tagged paved (`concrete:plates`,
  `asphalt`, …) keeps a path's paving (`isUnpavedTransport`). A footpath is never rutted.
- Hiking trails are told from a town's walks by the ground they cross (`withTerrainTrails`,
  `trails.ts`), since a basemap files both as paths without a `surface`. Read against the land and
  buildings along it, a `highway=path` through woods or open country is trodden earth 1.2 m wide
  (the style's `trail` color), a bridleway 2 m; a footway out there, which in Britain is a public
  footpath over the fields, is gravel 1.6 m wide; a path through a park is gravel without a
  sidewalk's slabs; and in town, by its houses or its land use, each stays the paved walk it was.
  The answer is written as the tile's `surface` and `width`, so plants, turf, walkers and footsteps
  read the same path the painter draws; a mapped surface or width always stands. Until December
  2026 every trail was a sidewalk of pale concrete 2.4 m wide, a row of cream-colored chips
  through a forest from the air. Unpaved ways are painted darker in the woods (`WOODS_WAY_TONE`),
  where litter lies on them and crowns past the sun's shadow map cast no shade.
- `unpavedAlleys: true` on a style draws residential back alleys as dirt lanes, with wheel ruts
  and ragged edges, for regions where most alleys are unpaved (the world explorer sets it for
  Yuma). Few tiles say which service road is an alley: the Protomaps basemap keeps OpenStreetMap's
  `service` subtype only on railways and carries no `surface`, so an alley, a driveway and a
  parking aisle all arrive as an unnamed `service` line. Each 8 m of such a lane is judged from
  what lies around it: a street roughly parallel on each side and the two at most 170 m apart, or
  one such street with homes on both sides of the lane; footprints of homes or residential land
  beside it; and no commercial, school, parking or similar land, no large footprint, and no
  parallel aisle within 25 m. Short flips are smoothed away, and an apron past the edge of a
  street the alley leaves stays paved. A lane tagged `service=alley` skips the parallel-street
  test; a named lane, or one tagged `driveway`, `parking_aisle` or a hard `surface`, is never an
  alley, and a lane with nothing mapped around it stays paved. A tile holds only its own piece of
  a lane that crosses its edge, and judges it from what lies near it, so neighboring tiles mostly
  agree where they meet; over central Yuma about 4% of those crossings still change surface at
  the tile edge. Off by default.
- Circa 1910 uses earth-colored roads, narrower inferred widths, and wheel tracks. Its defaults
  omit road paint, sidewalks, signals, streetlights, parking stripes, and modern parked cars.
  It retains the **present-day map layout and buildings**; this is an art treatment rather than
  a historical reconstruction. Individual details can be overridden.
- Simple surfaces retain road and parking fills with decoration disabled.

The decoder preserves road `subclass`, `service`, `link` (including Protomaps `is_link`), `surface`, `lanes`, `oneway`, `layer`, `bridge`, `tunnel`
and explicit `width`. Properties absent from the source use class-based defaults. A class's
default width is that of the whole road, both directions; a ramp (`link`) is drawn 6.6 m wide off
a freeway and 4.5 m off a street, and a one-way freeway carriageway 11 m, with the shoulders
outside that. Tunnel roads are
excluded from the ground painter; Earth views add separate underground bores as described below.
Bridges and differing layers do not form surface junctions. Tagged bridges receive inferred
decks, slabs, barriers and supports, at heights that clear whatever they cross (see
[Road grading](#road-grading)). A deck that reaches its end still raised hands the rest of the
descent to the roads joined to it there, which climb on retaining walls with a parapet along
any drop of a meter or more. Curved profiles follow distance along the mapped road. Barriers
sit outside paved shoulders and open at merges where the adjoining carriageway is at the same
height; edge paint also clears these openings. They also open wherever another way, a footpath
or stair included, meets the deck across its edge at the deck's height (more than 25° to it),
so walkways joining a footbridge pass through its rail, and their own rails stop at its edge.
Footbridges mapped side by side at one height are one wide walkway, with no rail between them;
a sidewalk mapped alongside a road bridge leaves the road's rail whole. Traffic uses the same grading samples.
Surveyed deck heights and authored bridge connections take precedence. Inferred grades depend
on the available tile geometry and terrain, so they are not surveyed engineering profiles.
Crossing paint, inferred sidewalks, signal placement and parking occupancy are decorative,
not surveyed traffic-control or navigation data. [Ambient life](ambient-life.md) builds its own lane graph
from the same features for NPC traffic. Earth view and world explorer match signal heads to
that graph, displaying the same phase that controls approaching cars. Without a matching
simulation junction, signals use a deterministic cycle: 24 seconds green, 3 seconds amber,
and 2 seconds all-red clearance, with opposing approaches sharing a phase. Custom hosts
call `surfaces.updateSignals(elapsedSeconds, resolver?)`; a resolver receives a world-space
`junction`, outward approach `direction`, and junction `radius`, and returns `'red'`, `'amber'`,
`'green'`, or `undefined` for the default cycle. Direct/static consumers can call
`updateTerrainSurfaceSignals(object, elapsedSeconds, resolver?)` on the surface object instead.
Here `object` is the group returned by `createTerrainSurfaceObject`.

`surfaces.updateDetail(position)` hides each tile's small detail beyond its draw distance from the
camera (the scene camera's world position), measured to the tile's footprint: road signs, street
fixtures and signal lenses beyond 900 m, lane markings and parked cars beyond 1.5 km. There they
span a pixel or less, yet from a jet a view held a few hundred such draws for tiles kilometers
away. Each mesh carries its distance as `userData.detailDistance`; the call does nothing until the
camera has moved 25 m or tiles have changed, and detail shows again as the camera nears.

## Street trees

Built-up streets get trees beside them, where the region grows them: on some stretches a planted
row along each side, and on most a few trees in the front yards. The sites come from `planStreetTrees(tile, frame, options)` in `@bendyline/molen-terrain/kernel`, a pure
function the surface and the Earth worldgen both call: the worldgen plants the trees, and the
surface keeps its utility poles, mailboxes, bins and curbside cars clear of them.

```ts
import { planStreetTrees } from '@bendyline/molen-terrain/kernel';

const sites = planStreetTrees(tile, { tileSize: 400, origin, metersPerUnit }, { sidewalkWidth: 1.8 });
// [{ x, z, street: 'local', planting: 'yard', height: 10.4, crown: 6.1, identity: 'street-tree:…', species, seed }, …]
```

- **Which streets.** Paved residential and minor streets (`local`), tertiary, secondary and
  primary roads (`arterial`) and unclassified roads, along the stretches whose frontage is built
  up, by the same test as sidewalks. Motorways, trunks, service roads, paths, ramps, bridges and
  tunnels get none.
- **Avenues in parks.** Paths, drives and streets inside a mapped park, garden or cemetery need no
  frontage: a share of them, `avenues` (default 0.4, by 160 m cells anchored in the world), has a
  row on each side, 2.2 m past the way's edge. The trees a region's ecology scatters over a park
  stand anywhere; its walks are what a park's trees line.
- **Row or yards.** Most streets are not planted as rows: their trees stand in the front yards,
  wherever each owner put one. Each stretch of a street (a 480 m cell anchored in the world, per
  street name) is a planted row on both sides with chance `rows` (default 0.2) for residential
  streets, twice that for arterials and half for unclassified roads; the rest are left to their
  yards. `planting` says which (`pit` for either, in a town centre: below). The shares are a prior:
  the map does not say which streets a town planted (Protomaps' tiles carry no `natural=tree`), so
  a centre whose streets are all planted and one whose streets are bare draw the same share. The
  Earth worldgen takes the region's own shares where its ecology gives them (below).
- **Spacing.** Sites lie about 9.5 m apart on arterials, 11 m on residential streets and 13 m on
  unclassified roads. A row plants them, with about one site in twelve empty, and `fill` (default
  0.8) leaves whole 80 m patches of frontage unplanted, so a row has gaps as a real one does. A
  yard tree stands at about one site in five (`yards`, default 0.2), moved up to 40% of the
  spacing along the street from it, so no two line up.
- **Setback.** A row stands behind the curb and the sidewalk: the road's half width, the 0.18 m
  curb, the sidewalk and 1.35 m more. Where the sidewalk is mapped as its own footway within 30°
  of parallel, the row stands in the middle of the planting strip between the curb and that
  footway, and none stands where the strip is narrower than 0.8 m. A yard tree stands as far
  back as a row would, or behind a mapped footway, and up to 6 m further into the yard.
- **Pits in a town centre.** Where a building stands at the back of the walk, a row's verge and
  the yard are under it, and the sidewalk is the only ground a street's trees can grow in. A row
  tree whose verge is within 2 m of a wall, or a yard tree whose stretch has no yard (its verge
  built over too), stands instead in a pit 1 m behind the curb (`planting: 'pit'`), if the
  building line leaves 2 m beside the trunk and no mapped footway runs at the curb. A pit keeps
  the share its stretch chose (a row's patches, a yard's one site in five), so a centre keeps the
  trees its streets would have had, not more; before pits it lost the yards' share entirely
  (downtown Seattle: 12 trees from about 1,600 yard sites, December 2026). A yard tree that meets
  a house deeper in a yard whose verge is free is lost, as before: that is the owner's tree. The
  Earth worldgen gives a pit the row's species.
- **Canopy evidence.** Where the terrain package declares a canopy grid (`canopy`, see
  [terrain](terrain.md)), each tile carries the share of its ground seen under tree canopy
  (`TerrainSemanticTile.canopy`), and the planner reads it at every site's point on the street.
  Where no canopy was seen (under half a percent: a whole-percent grid reads 0 with a tree or two
  in a cell about 100 m across), no street tree of either kind stands, so a bare street stays
  bare (Tokyo's side streets). On a town centre's frontage, where a wall stands at the back of the
  walk (or of the verge behind a mapped footway) and no yard can hold the canopy seen, the canopy
  is the street's own: the stretch is a row with a chance rising from none at half a percent to
  certain at 3%, and otherwise bare, with no yard share. Elsewhere a yard may hold the canopy, so
  the prior stands. The thresholds are low on purpose: canopy maps that models make from
  satellite imagery under-read city trees (Meta and WRI's read a quarter of the canopy that summer
  aerial infrared shows in downtown Seattle). A tile without canopy evidence keeps the prior.
- **Clearance.** Other streets by their half width plus 7.5 m (corners and sight lines),
  motorways 9 m, service roads and driveways 3.5 m, tracks 3 m. Mapped trees keep 5 m plus half a
  crown, lamps 2.5 m, signals 10 m, crossings 6 m and bus stops 7 m. No tree stands in water, on
  paved land (parking, plazas) or within 2 m of a wall, and near a wall its crown narrows.
- **Size.** About 10 m tall on local streets and 12 m on arterials: a row's trees 15% either way,
  yard trees, of every age, from 30% shorter to 25% taller.
- **Identity and seams.** Sites lie on a grid anchored in the world along each street's main
  direction (a yard tree moved from it by hashes of the grid site), and a site belongs to the
  tile it falls in, so neighboring tiles agree on the trees and the same tile cut differently
  plants the same trees. `identity` is `street-tree:` and the
  site's projected position in decimeters, stable when the metric frame changes.

The Earth worldgen (`streetTreeRequests` in `@bendyline/molen-worldgen-earth/kernel`) gives each
site a species from the regional ecology: the broadleaves and palms at least 5 m tall that its
scatter rules grow there, each in its own form (no spreading or slender variants). A row takes
the `street_trees`, `park` or `home_canopy` rule's trees, in that order of preference, with the
planted street forms (`street_*` and `avenue_*` presets) three times as likely; a yard tree takes
the `home_canopy` rule's, else the `park` rule's. Each finest tile plants one species for its
rows and one for its yards, read from the ecology at its middle, and a coarser tile gives each
site its finest tile's species, so the tree is the same at every level. Every species is one more
instanced batch in each tile, and near the camera a batch divides into many draws, so one species
to a planting keeps the cost to two batches at most; where the yards' scatter plants the same
model, the street trees join its batch. A region
whose ecology grows no such tree plants none, and neither does a view without regional ecology.
How sparsely a region plants its streets is its ecology's too: a scatter rule set's `streetTrees`
(see [scatter](../schemas/scatter.md)) keeps a share of the plan's row trees (`rowTrees`, as a
lower `fill`) and of its yard trees (`yardTrees`, as a lower `yards`), read at each finest tile's
middle as its species is. A share only drops trees of the default plan, never moves one (a
different `rows` would turn stretches to yards, whose trees stand elsewhere), so the surface,
which keeps its furniture clear of that plan, still clears every tree. The Sonoran desert's towns
keep about half (`rowTrees` 0.55, `yardTrees` 0.5), and lead their parks, yards and planted rows
with fan and date palms: 133 street trees along Yuma's 4th Avenue, three in four of them palms,
where there were 236 mesquites and fan palms, nine in ten of them mesquite.
Street trees are placed ahead of the scatter,
so they take at most a quarter of a finest tile's instance budget (`maxInstances`) and the
forests and yards keep the rest; one level coarser they take at most 15% and plant 40% of the
sites, the same trees the finer tile plants. Yard trees and shrubs keep off their trunks.

Turn them off with `createEarthWorldgen({ streetTrees: false })` (or `streetTrees: false` on
`createWorldgenSemanticRenderers`, `features.streetTrees` on the batch adapter). On the surface,
`details.streetTrees: false` lets the furniture stand where trees would have.

## Curbside parking

Residential and collector streets keep a parking lane along both curbs, or along one where that is
all there is room for, and the surface parks cars in it. Ambient traffic keeps its lanes to the
rest of the street, so no simulated car drives through a parked one (see
[Ambient life](ambient-life.md#the-transport-network)). Both read the rules from
`curbParkingCurbs`, `curbParkingReserve` and `curbParkingSide` in `@bendyline/molen-terrain/kernel`.

- **Which streets.** Paved `residential`, `unclassified` and `tertiary` streets on the ground (no
  bridge, tunnel or ramp) of no more than two lanes. Each row takes `CURB_PARKING_LANE` (2.1 m)
  and must leave a lane of `CURB_TRAFFIC_LANE` (2.5 m, room for a full-size pickup or van) each
  way on a two-way street, 5 m in all, or 2.75 m on a one-way one. So a two-way street parks along
  both curbs from 9.2 m, and a one-way one from 6.95 m. Under that a residential street mapped
  without a lane count keeps one row, from 7.1 m two-way and 4.9 m one-way: its lanes move over,
  and it has no center line to leave behind. Two lanes of 1.95 m beside a parking lane ran a
  pickup's side over the far curb. Only built-up stretches get cars. Most widths come from the
  frontages (see [Street widths](#street-widths)).
- **Which curb, for one row.** One per street, fixed in the world rather than by the way its line was drawn:
  the curb that faces about east-southeast (`CURB_PARKING_AXIS`, 20° south of east). A street's
  name may swap it for the other curb, so neighboring streets differ. A street that changes curb
  along its length, or runs within about 15° of the axis, parks on neither, and traffic keeps its
  lanes centred there too (`curbParkingLineSide` over the whole joined line decides for both).
- **The cars.** One space every 6.3 m, starting 8 m from each end. Cars only, from
  `details.parkedVehicles` (more than 1 m and at most 2 m wide, 5.6 m long and 2.3 m tall), in
  their regional colors, each with its outer side 0.2 m off the curb face. They face the way the
  traffic beside them runs: along the line of a one-way street; on a two-way street, with the
  traffic at the curb of the region's driving side and against the line at the other.
- **Gaps.** None within 12 m of a junction, at a driveway, alley or side street, where a footway
  crosses, within 5 m of a hydrant, 15 m of a bus stop or 9 m of a crossing or signal, or beside
  a street tree.
- **Occupancy.** `details.curbParkingOccupancy` (default 0.45) is the share of spaces taken. It
  varies block by block (60 m) from about half to one and a half times that.

Curbside cars draw in the same merged mesh as the lot cars, one draw a tile, and count in the
surface stats as `curbCars` (and in `parkedCars`). Their budget is `details.maxCurbCarsPerTile`, by default twice
`maxFixturesPerTile`: 120 a tile at Economy in an Earth view, 320 at Balanced and 600 at High.
Where a tile parks more, it thins them evenly across all its streets, as a lower occupancy
would, so a lower quality shows some of the cars a higher one does and none elsewhere. A
tile's curbs hold hundreds of cars, so they are offered to the vehicle system only near the
player: the tile group's `userData.vehiclesNear(position)` (`curbCarsNear`) returns the nearest
48 within 60 m, which become vehicle entities a player can bump or board. The Earth view draws
those within 12 m with their full models, where lot cars get them within 45 m (see
[Regional fleets](regional-fleets.md)). Lot cars in `userData.vehicles` all become entities
within 300 m. `userData.curbVehicles` lists the placements offered near the player only, and
`details.curbParking: false` leaves the curbs empty.

Lot cars have a budget of their own, `details.maxLotCarsPerTile`, by default four times
`maxFixturesPerTile` (240, 640 and 1,200 in an Earth view). They shared the fixtures' budget until
December 2026: in a Hollywood tile with 43 lots and 777 bays, signals and signs left room for 89
cars, all in the first few lots. Over the budget every lot is thinned alike. The first
`maxFixturesPerTile` of a tile's lot cars go to `userData.vehicles` and the rest to
`userData.curbVehicles`, so a full tile adds no entities away from the player.

> [!NOTE]
> The vector tiles the decoder reads carry no street-parking tags (OpenStreetMap's
> `parking:left`, `parking:right` and `parking:both`), so which streets park, and on which side,
> is inferred.

## Signage data in PMTiles

PMTiles is the archive format, so its contents depend on the tile producer. OSM supports
[`highway=motorway_junction` with `ref`](https://wiki.openstreetmap.org/wiki/Tag:highway%3Dmotorway_junction)
for an exit number; ramps can carry `junction:ref`, `destination` and `destination:ref`.
Road `ref` identifies the route, not the exit. The decoder preserves these fields as `ref`,
`junctionRef`, `destination` and `destinationRef`, plus `maxspeed`; exit POIs retain `ref` and
legacy `exit_to` as `exitTo`. `oneway=-1` reverses the decoded geometry, and one-way fragments
join without reversing their travel direction. Motorways are implicitly one-way unless the
source explicitly says otherwise.

OSM also records [`highway=stop` and `stop=all`](https://wiki.openstreetmap.org/wiki/Tag:highway%3Dstop),
`highway=traffic_signals`, and `highway=give_way`. These need point features in the configured
POI layer; merely having an OSM-derived basemap does not guarantee their presence.
The [Protomaps layer reference](https://docs.protomaps.com/basemaps/layers) describes a selective
context map. Its current road producer retains route/shield text and high-zoom one-way cues,
but does not emit the destination, junction-reference or maxspeed attributes consumed here.
Accurate numbered exits and posted limits therefore require an enriched tile source that retains
those tags. There are no live Overpass requests or extra network lookups during rendering.

Numeric OSM speeds without a unit are km/h; explicit `mph` stays mph. Variable, conditional and
country-code speed values are not interpreted. Road signs, gantry positions and sparse spacing
are visual approximations, using a right-hand-traffic layout, with a maximum of 48 signs per
detail tile inside its shared fixture budget. Street names sit outside both limits: 64 named
corners per tile, and one mast panel per signal mast, so names never crowd out signals or lights.
Labels fit uniformly within the panel (bounded to 80 characters); unsupported
glyphs use a question mark. `stats().roadSigns` counts the placed boards, and
`stats().streetNameSigns` how many of them are street names. Ambient traffic uses
the more conservative signal inference and treats mapped stop controls as give-way controls;
this change does not add a full-stop/dwell simulation for the decorative signs.

Ground surfaces render at all available semantic levels. Fine markings and fixtures default to
the finest pyramid level; `detailLevelsBelowMax` extends them to coarser levels. Fixture/car and
detail-work budgets bound each tile. A portion of the detail budget is reserved for parking.
`maxDetailElements` counts the quads drawn for sidewalks, curbs and paint (dash gaps cost
nothing), and roads are furnished in order of importance: freeways and arterials first, so on a
tile that runs out the side streets go without, not the main roads.
Geometry is batched by surface role, broad land-cover meshes share indexed vertices, and fixture/car parts are instanced. Stats cover resident
surface tiles, including temporarily hidden tiles.

## Parking data in PMTiles

PMTiles is an archive format; the encoded tile schema determines which features it contains.
The local Sammamish archive retains service aisles but has no parking polygons in the nine
zoom-15 tiles around the shopping center. The reported shopping and office courts also lack
`parking_aisle` road subtypes: their roads carry `kind=minor_road`, `kind_detail=service`, so
geometry and nearby buildings supply the missing evidence. The renderer consumes polygon features
classified as `parking` or `car_park` when supplied, including holes; those footprints take
priority over inferred fills. A parking POI alone does not supply a boundary.

Protomaps deliberately includes a subset of OSM features. Its documented `landuse` polygon
kinds do not currently include parking, while roads may carry `parking_aisle` detail.
See the [Protomaps layer reference](https://docs.protomaps.com/basemaps/layers).

### Parking garages

The same archive identifies multi-storey car parks, though it drops `building=parking` and
`parking=multi-storey`. A `parking` POI keeps the source id of its OSM element, so a footprint that
shares its id is one element tagged both `building=*` and `amenity=parking`. Failing that, a POI
inside exactly one footprint counts if its name claims a structure ("garage", "car park",
"Parkhaus", "立体駐車場"), since an unnamed one is as likely a tower's basement. Footprints under
450 m² or over 48 m tall are left alone: small roofed lots, and towers with parking in them.

Height gives the number of decks: Protomaps derives a missing height as `3 × levels + 2`, so
`(height - 2) / 3` recovers `building:levels`. An unmapped height is assumed to be three decks.
`parking_entrance` POIs within 6 m of the walls place the doors. `applyParkingStructure` then
requests the `molen.worldgen.use.parking_garage` style and modeled decks, ramps and cars; see
[Inferred building interiors](building-interiors.md#car-parks). A style pack without that style
keeps its usual architecture.

## Building use

Stock Protomaps footprints say only `building`. `kind_detail` is empty on all of them, and in the
regional archives between 3% and 22% carry a height. A richer source says more: tiles that carry
Overture's `class` and `subtype` name one building in six (over half in Berlin or St. Louis, one in
thirty in Istanbul). The decoder keeps that word as the feature's `subclass`, and `buildingLabels`
puts other maps' words into the ones style rules are written in (`religious` is a
`place_of_worship`, `education` a `school`, `carport` a `shed`); a word that names no use
(`transportation`, `mixed`) leaves the building untyped. Where the map does not say, the use is
argued from what surrounds it, strongest evidence first:

1. A POI with the footprint's source id is the same OSM element, so the building is that thing: a
   `hotel`, `school`, `place_of_worship`, `fire_station` and so on. The footprint's own class counts
   the same, except that `apartments` and `office` leave the form to rule 5, which then reads them
   in place of the land.
2. A POI inside exactly one footprint names it when it is an institution (`hotel`, `hospital`,
   `school`, `mall`, `library`, `museum`). A cinema or a chapel inside a tower does not.
3. Eight or more shops and restaurants in a footprint of 5,000 m² or more make a mall.
4. The land use under it: `school`, `university`, `college` and `hospital` land.
5. Its shape on that land: at 15 m or more on `commercial` land it is offices, at 12 m or more on
   `residential` land it is flats, at 45 m or more a tower, and at 60 m or more on anything but
   residential land a skyscraper.

`associateBuildingUses` returns the use and which of these decided it, and `applyBuildingUse` puts
the use ahead of any tenant in the interior's labels, so a cafe in the lobby does not make the tower
a cafe. It also requests a matching style from the `molen.worldgen.use.*` family, and a style pack
without one keeps its usual architecture. Styles in that family are chosen by a building's use, so
they are not part of the [structure library](structure-library.md).

Everything else, most buildings by far, stays with the style rules. Use
`?synthetic=1&uses=1` in world explorer for a street with one of each.

### Mapped looks

A footprint may also say what it looks like: OpenStreetMap's `roof:shape`, `roof:material`,
`roof:colour`, `building:material` and `building:colour`, or Overture's `roof_shape`,
`roof_material`, `roof_color`, `facade_material` and `facade_color`. The decoder keeps them as
`TerrainBuildingFeature.appearance`, and they come before the region's guess at every level of
detail. A material that the building's own style also uses is drawn as that style draws it; another
is taken from the shared materials, in one of its ordinary colors. A color that is muted already
is believed. A vivid one is only the name of a color (`red` is written `#ff0000`), and becomes the
pigment of its hue: fired clay, ochre wash, slate blue. Slates, tiles and thatch give a flat-roofed
style a slope, and roof shapes the generator does not build (domes, onions) keep the style's.

## Road grading

A digital elevation model is sampled every ten meters or so and knows nothing of roads, and
many basemaps keep neither a bridge's height nor the OpenStreetMap `layer` tag that says which
of two crossing bridges is on top. Draped as mapped, a street tilts with every hillside it runs
along and ripples with the samples, and every bridge of an interchange stands at one height,
through the others. Two passes put that right. World explorer and `mountEarthView` run both by
default; compare with `?roadGrading=0` (neither) or `?earthworks=0` (bridges only).

### Leveled ground

The ground is graded for roads the way it is for an airfield, before the terrain is meshed, so
the terrain, everything draped on it and everything that drives on it agree:

- **Profile.** A road's height at a point is the elevation averaged 30 m either way along the
  road's own direction, weighted toward the point: bumps shorter than a block go, the hill
  stays. It is read from one elevation level, two below the finest (about the resolution
  elevation is surveyed at), so every tile and every level of detail gets the same answer.
- **Ends.** Where a road stops (no other road carries on from its end within 60 degrees of
  straight on) its profile reads nothing past the end, and the road comes to the ground at its
  end. A street that ends at a road cut into a hillside otherwise read the cutting's face
  beyond it, and a road at a tunnel's mouth the hill over the bore, and each arrived meters
  high: a hump in the road it joined, a ramp up to the portal. On a plain slope nothing
  changes. A bridge carries a road on, so the road at an abutment reads on as before.
- **Divided roads.** The two carriageways of one road are graded to one bench: each takes the
  mean of its own profile and the other's across from it. Each read its profile along its own
  line, so on a hillside the uphill one stood meters above the other a lane's width away,
  closer than the ground grid can step, and both were drawn tilted across the slope between
  them (Cabrillo Highway south of the Tom Lantos Tunnels: 18-25 degrees of crossfall). The two
  are told by the map: one-way ways with the same class and the same name or route number,
  that are not ramps, running side by side. They are leveled fully while their graded edges are
  within 12 m, less and less up to 30 m, and by no more than 4 m each, so a split-level
  motorway keeps what is left of its step. What meets a leveled carriageway meets it where it
  now is: a street comes to the junction over its last 30 m, a way lying on the carriageway
  (it joins, crosses or merges) takes its height there, and a lane along its edge runs level
  with it. A tunnel's bore starts at the height its carriageway arrives at.
- **Cross-section.** The road is level from edge to edge at that height: the carriageway with
  its curbs and sidewalks, a freeway with its shoulders, a track with its ballast.
- **Bench.** A road draped on the ground grid is only as level as the grid vertices around
  it, so the level ground reaches 1.25 grid cells past the road's edge. Beyond that it blends
  back to the surveyed ground over 1.6 cells (at least 8 m). At High detail that is about 16 m
  and 21 m; at Ultra, half as much.
- **Between roads** the nearest one decides. Two streets on one slope each keep their own
  bench and the block between them takes up the difference, as a graded city block does.
- **Triangles.** Each cell of the ground grid is drawn as two triangles split along whichever
  diagonal joins the closer heights, so a bench's edge or a bluff running diagonally across the
  grid lies along triangle edges. With one diagonal everywhere, the edge zigzagged through every
  cell it crossed, and a road or track beside it rode a sawtooth: the BNSF tracks along the
  foot of Seattle's waterfront bluff rose and fell by 1-3 m every 13 m. The mesh, the draped
  roads and land cover, and every height query (`renderedGroundSampler`, the stream's
  `sampleSurfaceHeight`) make the same choice.
- Bridges and tunnels are not graded for (the ground under a deck is the river's or the lower
  road's), nor are footpaths, which take the ground as they find it. Mapped water keeps its
  bed beside a road.
- **Depth.** Beside a road the ground is cut or filled as far as the level cross-section asks,
  up to 40 m (`maxBenchChange`): along a slope steeper than one in two the edge of the bench
  is more than a dozen meters off the hill, and held to 12 m the road was drawn tilted
  instead. Past the end of a road, where nothing runs beside the ground moved, no point moves
  more than 12 m (`maxChange`): the hill over a tunnel's mouth is not dug back to road level.
- **Cuttings.** A way that runs into a tunnel goes down a cutting to its portal (see
  [Tunnels](#tunnels)): below its profile by as much as the bore needs at the portal, and less
  by its class's grade every meter back from it. A footpath into a tunnel is graded along its
  cutting too.

Grading runs for the two finest feature levels, where the rendered grid is no coarser than
28 m between vertices; coarser tiles are seen from too far to tell. Adjacent tiles agree on
their shared edge exactly: each reads the roads of the eight tiles around it as well as its
own.

### Clearance

Every inferred bridge gets a height profile, and so does every road that has to climb to one:

- A deck meets the roads at its ends where they stand and spans straight between them. Over
  ground with nothing mapped beneath it (water, mostly) it rises toward 6 m, 3 m for a
  footbridge, no faster than its class of road climbs.
- Where it crosses another way without sharing a vertex, it clears that way's surface by a
  clear height plus 1.4 m of girder and slab: **6.5 m over a road** (5.1 m clear, the 16 ft
  9 in of US practice and well over the 14 ft legal minimum), **8.4 m over a railway** (7 m
  clear, for double-stack trains and wires) and **4.4 m over a footpath**. The height holds
  across the lower way's whole width.
- Two bridges that cross are stacked. The mapped `layer` decides which is on top when the
  source keeps it. Otherwise: the deck whose span already stands 3 m or more above the
  other's (a bridge between two hilltops is over a ramp in the valley); else by what they
  carry (ramps over streets, streets over freeway carriageways and railways); else the one
  farther along its structure from where it lands; else the one running more nearly north
  and south. Only the structures near the crossing enter into it, so every tile that
  sees the crossing decides alike. Carriageways side by side are one road to whatever crosses
  them: a ramp's crossings of the two are decided together, so it passes over both or under
  both.
- A deck falls away from a crossing no faster than its class allows: 5% for a freeway, 7% for
  its ramps, 6 to 8% for streets, 10% for service roads and footpaths, 3% for heavy rail and
  as stairs do for steps. Breaks in grade are rounded over about 20 m.
- Where a deck's ends stand farther apart in height than half its class's grade covers (a
  viaduct down a hillside), it may fall as steeply as the line between its ends plus half its
  class's grade. Held to its class alone, such a viaduct reached its foot stories up, and the
  streets and parking aisles there climbed to meet it.
- A road climbing to a structure fits beneath every deck that passes over it, its own
  bridge's or another's: it stands no higher there than leaves the deck its clearance, and
  comes down to that as steeply as 25% if it must. A deck is never raised to clear a road that
  is itself climbing; where that was done, a viaduct's surface streets rose with the ramps
  that joined them and lifted every deck above. Near where a deck lands on it, though, the
  road can only come down so fast: a deck crossing it there clears the road as high as a 25%
  ramp from the landing leaves it, not the ground. Lift passes down the ranks only, so a
  footbridge's steps come down to the street and the street does not rise to the footbridge;
  a footpath beside a climbing road rides on its embankment.
- Decks whose paving overlaps are one surface, level throughout: the carriageways of one road
  mapped closer than they are drawn wide, and a ramp for as long as it runs into the road it
  joins. That holds for decks of one kind (two freeway decks, two tracks) or that join within
  150 m; a railway bridge under a viaduct on the same river crossing is another structure.
  Decks a little apart (a sidewalk mapped along a road bridge) are level as far as 2.5 m goes.
- Decks joined so near a crossing that neither could stand a story over the other (a
  crossover between two tracks, a ramp across the road it has just left) cross on the level.
- Some arrangements no heights satisfy: one deck must clear another that is tied to it, by a
  join or by lying abreast, before either has the length to fall a story. Raised in turn,
  such decks only stop at the 30 m limit. They are found as they start, and given another
  arrangement, cheapest first: a crossing decided on little (bearing, or how far each deck
  had come) is turned over; two decks are no longer held level; a crossing decided on what
  the decks carry is turned over; at the last, two decks cross on the level.

A vertex shared by a bridge and a road beneath it is taken for a junction or a mapper's tie,
never a flyover, and a way's end lying on another way is joined to it even where the tile
dropped the shared vertex. Surveyed deck heights and authored bridge connections are left
alone. The stacking order where nothing is mapped is an inference that produces a buildable
interchange, not a survey of the real one.

### Using it

`createTerrainPackageSemanticLayers` wires both passes with one option and hands back the
ground transform for the stream:

```ts
const semantic = await createProfiledTerrainPackageSemanticLayers(pkg, {
  roadGrading: { heights: elevationSource }, // the stream's elevation source
  featuresLayer: { renderer },
});
const stream = await createTerrainPackagePyramidStream(pkg, {
  layers: semantic.layers,
  ...(semantic.roadGrading
    ? { transformHeightfield: semantic.roadGrading.transformHeightfield }
    : {}),
});
```

Pass `earthworks: false` to keep the ground as surveyed, and `maxSpacing` to change the
coarsest grid that is leveled. A host with its own transform (an airport's leveling) applies
the road grading first; `composeEarthGroundGrading(roads, airports)` from
`@bendyline/molen-earth/client` does that. The pieces are public for custom hosts:
`createTerrainRoadGrading` and `withTerrainRoadGrading` (client), and the pure
`gradeRoadEarthworks`, `roadProfileHeight`, `roadProfiles` and `gradeTransportSeparations`
(kernel), which need neither three.js nor a tile stream. `gradeRoadEarthworks` reads the lines
it is given together (ends, divided roads); a host that grades line by line with
`beginRoadEarthworks` passes `profiles: roadProfiles(reference, lines, roadOpenEnds(...))` to
get the same.

Both passes do their heavy part in the elevation worker when the stream has one: the ground by
the source's `gradeEarthworks`, a tile's bridges by its `gradeSeparations`. The main thread
gathers the roads of the tile and the eight around it, cuts them to their tiles and sends the ways
that take part as arrays of points; the worker reads the reference ground from its own decoded
tiles, works out the heights, and sends back each profile and every graded way. The blend along
tile edges stays on the main thread. The stream hands its source to the grading with the first
tile's ground (`transformHeightfield`), so a host that gives `roadGrading.heights` a stand-in
which only loads, as above before the stream exists, needs nothing more. Without a worker, or
where it fails, the same grading runs on the main thread in slices, to the same result.

Without the option, each tile's bridges are still graded from that tile alone, with the same
clearances. A bridge cut by a tile edge then cannot see what it crosses in the next tile and
assumes a free clearance at the cut.

### Tile edges

Each tile grades its bridges with what lies within 400 m of it, and an interchange reaches
farther: one tile reads the ramp that lifts a deck, or the far bank a long bridge lands on, and
the tile beside it does not. Each alone would draw its half of the deck at its own height. So
within 300 m of an edge a road takes its height from both tiles' gradings, half and half on
the edge and wholly its own tile's from 300 m inward (four tiles' at a corner). Both tiles read
the same two gradings of the same point, so a road is one height where they meet whatever each
grading made of it, and a mix of profiles that each clear what they cross clears it too. A
tile's grading is kept for the tiles around it, so this costs about one grading a tile, as
before, once the first tile of an interchange has asked for its eight neighbors'.

A long bridge is still graded by tiles that cannot read both its banks (a tile reads 400 m
past its own edges), and such a tile takes the end it cannot see to stand a free clearance
over the ground there. The mix makes the deck continuous, not right: a high bridge between two
hills sags toward its middle.

Both passes run on the main thread in slices of about 2 ms, so a tile arriving under a fast
camera does not hold a frame. A town tile's earthworks take 3 to 10 ms in all; an
interchange and its surroundings, 10 to 60 ms a tile, and the densest in Seattle 300 ms. A
grading that no tile still waits for stops.

## Street widths

Most basemaps keep a road's class and drop its width and lane count, so a street is drawn as
wide as its class: every trunk road 12 m and four lanes, every residential street 6 m, with a
sidewalk where the frontage is built up. Where streets are narrower than that, the houses along
them end up standing in the road. Singaraja, Bali, is an example: its trunk road runs between
walls about 13 m apart, and its kampung lanes are a few meters wide.

`createTerrainPackageSemanticLayers` (and so `mountEarthView` and world explorer) fits each
street the map gives no width to between the footprints that line it:

- **Width.** Every 3 m along the street, the nearest wall is found on each side, and the asphalt
  stops 0.6 m short of the nearer one. The street stays centered on its mapped line. Widths come
  in whole meters, never narrower than a floor for the class: 6 m on a trunk or primary road,
  5 m on a secondary road, 4.5 m on a tertiary road, 3 m on a residential street or living
  street.
- **Wider streets.** The same walls say when a street is wider than its class. Its median
  wall-to-wall room, measured every few meters along the whole named street, looks up a width in a
  table by class and direction: medians of 11,247 streets whose width is surveyed or tagged (New
  York's and Washington's street inventories, and OpenStreetMap `width` tags in 25 cities on six
  continents). A two-way residential street between walls 17 m apart or more is 8 m, a tertiary
  one 10 m. `TERRAIN_STREET_WIDTHS` is what most of the world has in common;
  `TERRAIN_STREET_WIDTHS_NORTH_AMERICA`, which the Earth view uses in the United States and
  Canada, is a third wider. A host names its own with `streetFit: { widths }`. A width includes
  the parking lanes. Where a wall leaves no room for a sidewalk, or a mapped sidewalk, cycle track
  or frontage road runs alongside, the street steps down to the next width in its table that fits.
  A road without walls beside it keeps its class width, or what the next rule leaves of it.
- **Country roads.** Out of town a main road is two lanes, whatever its class, with no walls to
  say so. Where the tile's [built-up evidence](terrain.md) says little is built in the 2.5 km
  square round a road, the road is drawn no wider than the table's `surroundings` allow: a primary
  road under 15% built is 7 m, not 12 m and four lanes, and under 25% it is 9 m; a trunk road is 8 m,
  a secondary road 6 m, a tertiary or unclassified one 5 m. A village on the road does not widen it,
  which is how roads measure: the widths are medians of 19,800 stretches, surveyed in France and
  tagged in ten other countries, and tagged lane counts in fifteen large cities set where the
  widening starts. In the United States and Canada only the emptiest country (under 2 to 3% built)
  narrows a two-way road to 7 m, and a primary road is 10 m up to 10%. At the edge of a city a road
  opens out 1 m at a time over 9 m each, and a stretch shorter than 150 m takes its narrower
  neighbor's width. This rule only narrows, needs no footprints, and does nothing in a tile
  without the evidence.
- **Bridges.** A bridge, and a road graded up to one, is narrowed by the country-road rule alone,
  at one width from end to end. Road grading still clears what crosses it for the class width.
- **Stretches.** A narrowing is held 12 m past the walls that need it, and a stretch shorter than
  30 m takes its narrower neighbor's width, so a street does not change width lot by lot. A road
  that changes width part way is drawn as pieces that meet end to end.
- **Everything agrees.** The fitted width is written as the road's `width`, which the painter,
  sidewalks, street furniture, traffic lanes, scatter and infill all read. A two-way street
  fitted to a width that would read as three lanes (8.25 to 11.5 m) is drawn with two, not three
  around a turning lane.
- **Footprints still in the road.** Where the floor keeps the street wider than the gap, the
  corners of a building that stand in the street are moved out to its edge. A building the mapped
  line runs through is clipped. One that would lose half its area or more is dropped.

Left as mapped: roads with a mapped `width` or `lanes`, tunnels, roads on another `layer` that are
no bridge, ramps, motorways, service roads, paths and rails. Buildings raised off the ground
(skybridges, upper floors over an arcade) are ignored, and so are footprints a tile holds only
generalized; its country roads are still narrowed.

The fit runs on the graded tile in slices of about 2 ms, like the grading. Over Qualla's zoom-13
tile of Singaraja it takes about 23 ms in all, and 21 ms for a zoom-15 tile there with every
footprint. Country-road widths add 0.1 to 0.2 ms to a zoom-15 tile. On that zoom-15 tile of Singaraja, the share of points along a street with a wall more than
0.25 m into the carriageway fell from 20% to none on the trunk road, from 39% to 0.7% on
residential streets and from 71% to 1.3% on living streets.

`streetFit: false` turns it off; in world explorer, compare with `?streetFit=0`. The kernel
functions are `withTerrainStreetsFitted` (in one go) and `withTerrainStreetsFittedSliced`.

## Roadsides

A basemap says where a road's middle runs and where a field is, so a crop stood up to the asphalt
and into the river. On the finest two levels the land-classification layer gets what lies between,
as land cover of its own, before anything reads it: the painter, grass, plants and wheels all find
the same strip.

- **Verges.** A road in the country has a strip of mown grass on each side (class `verge`):
  2.5 to 6 m by class in most of the world and 4.5 to 9 m where roads were laid out in wide
  reserves, 8 and 11 m along a motorway, whose median it fills too. Railways get one of 4 or 5 m.
  The widths are medians from aerial photos of France, Switzerland, Spain, the Netherlands and
  Australia. `TERRAIN_ROADSIDES` is the common table and `TERRAIN_ROADSIDES_WIDE` the other, which
  the Earth view uses in the United States, Canada, Australia, New Zealand, southern Africa and
  the Netherlands.
- **Where.** Over fields, woods, rough country and ground nothing maps, out to a mapped field's edge
  where that begins up to 12 m farther on, and with a wandering edge where there is none. It gives
  way to a sidewalk where houses line the street, and stays off gardens, parks, paving, sand,
  rock and water, and off unmapped ground in a town (over 30% built round about).
- **Banks.** Where the ground was graded to a raised road or a cutting
  ([Road grading](#road-grading)), the strip follows the slope to its foot or its top.
- **Rivers.** A river, stream, canal, ditch or lake has a rough strip between its water and a field
  or a pasture (class `riverbank`): 8 m along a river, 4 along a stream or canal, 2 along a ditch and
  3 to 5 round a pond or lake. It is tall grass, and scrub in stretches, but not on a canal. Woods,
  marsh, parks and the sea's shores stay as mapped.
- **Color.** A verge is the region's `grass`, a quarter of the way to straw, since it is cut and never
  watered; a palette may name its own `verge`. Where a region's grass is sand, the verge is sand
  and nothing grows on it.
- **Edges of the asphalt.** A street with sidewalks has curbs, storm drains and manholes. The
  stretches of a road without them have none: asphalt, a shoulder 0.4 m wide, then the verge.
  Sidewalks are weathered concrete, a little lighter than the road (1.2 to 1.5 times the light on
  aerial photos of eleven towns, where they were once drawn at 2.8).

`roadsides: false` and `riversides: false` on `createTerrainPackageSemanticLayers` leave the land
as mapped, and `roadsides: { widths }` names a table by place. A host that hands the stream a
`frame` passes the same one there, so that widths are meters. The kernel functions are
`withTerrainRoadsides` and `withTerrainRiversides`.

## Tunnels

World explorer and `mountEarthView` render mapped `tunnel: true` corridors in Human mode.
Roads, paths and railways receive an open-ended floor, walls and ceiling, and what each carries
goes on through it: a railway's track, a road's lane lines and curbs, lamps on the walls or the
roof. Portal cuts remove terrain and draped paving only below the bore ceiling, leaving the hill
above it intact.
Visible mesh collision includes the lining. World explorer's free flight slows near the ground,
can descend to 2 m above a road, and uses the bore floor and ceiling while underground.
Aircraft ground support also uses the bore floor at the aircraft's altitude; its existing body
collision still determines whether an aircraft fits.

The Seattle PMTiles fixture contains `is_tunnel` centerlines for the Mount Baker Ridge road and
bicycle/pedestrian tunnels. It supplies neither surveyed floor elevations nor clearances, and
neither does any basemap (Protomaps drops OSM's `layer`), so a bore's depth is inferred, with
6.5 m road, 6 m rail and 3.5 m path clearance and the existing transport width defaults. These
are buildable interiors, not surveyed tunnel geometry. Semantic providers can supply
`tunnelFloorElevation` (absolute world Y) and `tunnelClearance`; the MVT decoder accepts
`tunnel_floor_elevation` and `tunnel_clearance`/`tunnel_height`, or configurable property names.

A map draws only the covered stretch as a tunnel; the road before it runs down a cutting that no
elevation model holds. Graded from the ground at one portal to the ground at the other, a bore
under a level city stood on the surface as a 6.5 m concrete box, and a street dipping under a
motorway at grade was a box across the motorway. The inference, in
`@bendyline/molen-terrain/kernel` (`findTerrainTunnelPortals`, `terrainTunnelCutting`,
`terrainTunnelBoreProfile`), is now the engineer's:

- **Cuttings.** Where a road grading runs (see [Road grading](#road-grading)), the way into
  each portal is cut down to it: by the bore's clear height, 1.5 m of cover
  (`TERRAIN_TUNNEL_COVER`) and its pavement where the ground is level, by less or nothing where
  a hillside closes over the bore within 15 m of the portal (`TERRAIN_TUNNEL_PORTAL_ZONE`), and
  no deeper than the approach can climb back from at its grade (8% for a road, 4% for a
  railway, 1 in 12 for a path: `TERRAIN_TUNNEL_GRADE`) before it must be on the ground. A
  junction, a way crossing it at grade, a bridge it goes on over, or the edge of what the tile
  and its neighbors show hold it there; another tunnel does not. Each portal's answer reads only
  what lies near it, so tiles that share a portal cut it alike.
- **Bores.** A bore's floor starts at its portals' cuttings (`tunnelPortalGround` of the road
  grading) or, without one, on the ground. Between them it keeps its clear height and the cover
  under the ground, climbing and falling no faster than its grade: under a hill that is the
  straight grade between its portals, as before; under level ground it goes down and back up.
  A pedestrian passage entered by mapped steps can descend immediately at up to 1 in 2.
  This lets the passage at Rajiv Chowk Metro Gate 3 run beneath Radial Road 6 in New Delhi.
- **Bridges into portals.** Tunnels take no part in grade separation, so a bridge that ends at a
  portal had nothing joined to its end there: it was a free end, held 6 m over the ground, and the
  deck stood as a wall over the tunnel's mouth (CA 1's Tom Lantos Tunnels, southbound off the
  Devil's Slide bridges). The grading is told where tunnels open (`GradeSeparationOptions.portals`,
  by default the ends of the tunnels among its ways; a `RoadSeparationRequest` carries them as
  `portals`), and a deck that ends at one lands on the ground at the portal plus its pavement,
  where the bore's floor begins. Graded over a reference ground, such a deck is not moved onto
  the ground a tile draws near that landing (its samples' `anchor` is 0), since the bore's floor
  is not moved either.
- **Open stretches.** Where a bore still cannot get under (an approach cut short by a junction
  at its mouth, a hillside that closes over it only some way in, no grading at all), it is an
  open cutting: retaining walls to the ground and a 0.9 m parapet, no roof, the ground opened
  over it. Where a way crosses such a stretch at grade, the roof stays as a lid 0.4 m under the
  way's ground, at whatever clear height that leaves: neither ever stands over the ground, which
  is where the boxes were. A face closes the ground above a roof at each portal and wherever an
  open stretch meets a covered one. Cuttings come from the road grading, which runs only where
  the rendered grid is 28 m or finer; where a package's finest tiles render a coarser one (roads
  that end at zoom 13, at a quality that caps the grid), its short underpasses are open stretches
  and lids.
- **Cuttings hold their ground.** Within a cutting's own carriageway (and at least three
  quarters of a grid cell) its floor is the ground, whatever the roads beside it want. Weighed
  against them, a carriageway at grade 9 m away held the Eastern Distributor's cutting at half
  its depth.
- **Troughs.** The ground is drawn on a grid, and where a cutting ends it slopes across a cell,
  16 m on a city tile at default quality. Cut down to the portal, that slope lay over the bore:
  its first stretch stood bare as a box, and a street or railway crossing over it was drawn down
  the slope and through it. So a cutting stops short of its portal, far enough that no vertex it
  holds shares a cell with ground past the portal (`terrainTunnelCutStart`: three quarters of a
  cell or the way's own footprint, a cell's diagonal, a station and a meter). The trough begins a
  cell and a half before that, where the ground has come down to the cutting's floor, so the way
  meets the trough's floor without a step (`terrainTunnelTroughLength`: about 64 m on a 16 m grid,
  35 m on an 8 m one, never more than 96 m). The last of the approach becomes a trough. The road grading
  (`tunnelApproaches`, applying `withTerrainTunnelApproaches`) hands that stretch to the tunnel
  as a piece marked `tunnelOpen`. The painter then leaves it, traffic runs on its floor, and the
  bores build it as walls with a parapet over the ground beside each, open to the sky and never
  roofed, with a lid where a way crosses. It begins at the cutting's floor where the cutting
  stops (`terrainTunnelTroughEnd`) and meets its tunnel end to end at the portal, so the roof
  still begins where the map's tunnel does. The ground at the portal and over the bore is left
  as the map has it. Between two tunnels (an underground station mapped without the tunnel) each
  end is a trough, and neither cutting digs into the other's trough. A stretch shorter than two
  troughs is all trough: Wolli Creek's 84 m between the Airport line's tunnels is.
- **Forks.** A tunnel that forks inside the hill is built when every branch reaches a portal (or
  another fork that does). A branch may leave partway along a line that runs straight on: the line
  is cut there. The floor at a fork is where a straight bore between the two portals that run most
  nearly through it would have it, raised no higher than the clear height and cover under the
  ground allow and within reach of the portals at the fork's grade. At a pedestrian fork with
  stairs, the branches meet at a shared landing whose depth can use the steeper stair grade.
  No portal's face stands over a fork. A branch with no way out is left out, and the line
  it leaves is built on through the fork.
- **Platforms.** A railway bore widens over a platform the map has beside its track, one that
  begins within the bore or a meter past its wall, out to the platform's far edge. It draws the
  platform at the height over its floor that the surface layer gives platforms by their track
  (0.9 m for a main line, 1 m for a metro, 0.36 m for light rail), with its faces down to the floor
  and a tactile strip along each edge beside a track. Two bores either side of an island platform
  each take the half nearer their own track, with no wall down the middle. The surface layer
  leaves out a platform whose nearest track runs in a tunnel or trough; drawn on the ground,
  Wolli Creek's platforms stood on the street eight meters over the trains that stop at them.
  `createTerrainTunnelObject` takes the tile's platforms as `options.platforms`; `withTerrainTunnels`
  passes them from the tile's land cover (`isTerrainPlatform`).
- **Bores that meet are one space.** A double track is two ways a few meters apart, each mapped
  as a tunnel, and a bore for each stood the inner wall of either in the middle of the other.
  Where two bores overlap at the same depth, each keeps the part of its cross-section that lies
  deeper inside it than inside the other (up to the line midway between twin tracks) and no wall
  stands along that line, only a step where their floors or roofs differ. Bores whose walls
  would stand less than 2 m apart are built out to that line too, and where the two end within
  12 m of each other along the way, the one that ends farther in is built out to the other's
  end, so both open in one mouth. The same rule opens a doorway where a cross-passage meets a
  bore and a chamber where two bores cross. Bores at different depths stay apart.
- **What stands over the floor follows the ground that is drawn.** The floor is fitted to the
  map's ground, read alike by every tile a bore passes. A stretch is roofed only where the
  ground the tile draws lies over the roof, a lid lies under the road as drawn, and an open
  stretch's walls end a parapet over the ground beside each of them. A bore is cut into pieces
  at its tile's edges so that each tile reads its own ground. The face over a portal stops a
  parapet above the ground drawn behind it, and is at least a 0.4 m curb along the roof's edge.

Openings cut the road and rail surfaces the surface layer draws as well as the ground, whether
the layer is built on the page or in its worker. A worker's marks are its own, so the worker
hands each mesh's mark back with it (`terrainGroundSurfaceKind`, `markTerrainGroundSurfaceKind`).
Before that, nothing cut the worker's meshes, and a railway crossing over a bore hung inside it.
Landmark openings now cut the map's bridge decks and airport pavement under them in the worker
build too, as they already did in a page build.

What a bore carries is laid on its floor by the same layer (`TERRAIN_TUNNEL_MESHES` names the
meshes). None of it is solid: a walker steps over a rail, and vehicles read the floor.

- **Track.** A railway bore has sleepers every 0.65 m and two rails at the gauge and height the
  surface layer lays them outside the portal, a walkway against each wall, and cable runs.
- **Roads.** A road bore has an edge line each side, lane lines where the surface layer and the
  traffic put lanes (`inferLaneCount` across the way's width, a solid line between two ways in
  one bore), a curb against each wall and, under cover, paneling to 2.6 m.
- **Lamps.** Under cover a railway bore has a lamp on each wall every 12 m, a road two rows on
  the roof every 8 m (one row under 6.5 m wide), and a path one row every 6 m. A lamp is an unlit
  bright face and the light it throws is a soft additive patch on the floor and the wall, as for
  street lamps: no light source is added. They show by day too. The surface renderer's
  `setNightFactor` passes its factor to `setTerrainTunnelNight`, and the patches count for more
  as the daylight goes.
- **Where bores share their space**, each lays its fittings only in its own part of the
  cross-section and stands nothing against the side that is open to the other.

`createTerrainTunnelObject(tile, context, groundAt, { fittings: false })` builds bare bores.

Fragments are clipped out of their tile buffers and joined across neighboring tiles before
grading, so tile boundaries do not create portals or conflicting floor heights. Searches are
bounded to 16 tiles. Unresolved long routes and branches are omitted rather than assigning a
terrain height to an underground tile boundary. A route end counts as a portal only where an
ordinary (non-tunnel) line continues from it: a gap between fragments of a longer buried line,
such as a city subway split into thousands of pieces, would otherwise grade the bore to the
street there and open the ground along its whole length. Tunnel inference runs at the finest source
feature level and above. Hiding the Human layer also removes its portal cuts and navigation
support; the original elevation heightfield always remains available for surface anchoring.

A way tagged as a tunnel only where it passes beneath bridges is an underpass, not a bore.
Mappers often tag a street that runs under a railway's bridges this way, and an elevation model
has no dip for it. Built as a bore, it stood on the ground as a 6.5 m box with the bridges
through it. `createTerrainPackageSemanticLayers` hands every reader of its road tiles such a way
as an ordinary one. The road painter draws it, grade separation lifts the bridges over it, and
traffic shows on it. The rule is `withTerrainUnderpasses` in `@bendyline/molen-terrain/kernel`.
A way qualifies when bridges cross over it at least every 30 m and within 15 m of each end
(`TERRAIN_UNDERPASS_REACH`). Lines with a surveyed `tunnelFloorElevation` stay tunnels. So do
lines the tile does not see whole and lines that continue as a tunnel.

Custom package hosts opt in with `createTerrainPackageSemanticLayers` (or its profiled variant),
passing `tunnels: { heights: elevationSource }` alongside their feature renderer. Share the
elevation source returned by `openTerrainPackagePyramid` with the terrain stream. With
`roadGrading` too, and its `transformHeightfield` on the stream, approaches are cut and bores
begin at their cuttings. `withTerrainTunnels` wraps a custom semantic renderer (its `portals`
option takes the road grading), and `sampleTerrainTunnel(root, x, y, z)` returns a visible
bore's floor and ceiling (an open stretch's wall tops) in the root's coordinate frame.
`sampleTerrainTunnelFloor(root, x, z)` answers without a height, for what follows the map's
line: the floor of the bore whose centerline passes nearest, which is how ambient traffic comes
to run on a bore's floor (see [Ambient life](ambient-life.md)).
Observers above the ceiling continue using the surface height. Static hosts can use
`createTerrainTunnelObject` with complete route lines and a ground sampler that covers the
whole route; its `portalGround` option starts a bore at the floor of its cuttings.

## Railways

Railway lines in the transportation layer (a `class`, `subclass` or `service` that names rail,
tram or train) are drawn as track rather than as roads, by the same surface renderer and worker.
Everything below is inferred from the map's classes and points and placed by fixed rules, so a
tile draws the same railway on every load and neighboring tiles agree.

- **Track beds.** Each track is a ballast band as wide as its sleepers plus a shoulder each side:
  about 3.6 m on a main line, 3.3 m on a siding and 3 m on yard, spur and crossover tracks. Main
  lines and sidings in the open stand on a prism whose shoulders slope about a meter down to the
  ground wherever no other track runs alongside. Yard ballast is darker and browner, and mapped
  railway land (the `railway` land use of yards and corridors) is ballast grey rather than lawn.
- **Sleepers and rails in the pavement material.** A track band is `TERRAIN_SURFACE_KIND.track`.
  With the pavement material (see [Pavement material](#pavement-material)) it draws sleepers and a
  pair of rails across the band's middle: concrete sleepers every 0.6 m on main lines and light
  rail, timber every 0.52 m on sidings, yards, spurs, heritage and disused track, and rails at the
  track's gauge with a polished head over a rusty web and foot. Both are box-filtered, so they stay
  antialiased at every distance and settle, as they shrink below a pixel, to the averaged dark
  stripe a track makes in an aerial photograph: a yard reads from the air as many parallel tracks
  on grey ballast. Track is standard gauge unless the style's `railGauge` gives the region's
  main-line gauge (1.067 m for Japan's conventional lines, 1.676 m for India's); light rail,
  trams, subways and lines named as Shinkansen stay standard gauge, and lines mapped as
  `narrow_gauge` are 1 m.
- **Monorails.** A monorail line is drawn like a light railway: a bridge deck where it is mapped
  as a bridge, a track bed elsewhere. A host that draws the guideway beams itself sets the detail
  `monorails: 'host'`, and the painter leaves those lines out altogether (`isTerrainMonorail`
  picks them). Pass `monorails: 'host'` to the road grading too, so it neither grades them as
  bridges nor raises embankments where a guideway meets its station. The Earth package's
  `EarthGuideways` is such a host (see [monorails](vehicles.md#monorails)).
- **Rails in 3D.** On the finest tiles each rail is also modeled: a 72 mm polished steel head on a
  rusty web 0.17 m deep, its head `TERRAIN_RAIL_HEIGHT` (0.21 m) above the ballast top. Rails run
  on unbroken through level crossings and over bridges and stay out of walking and driving
  collision. They are `TERRAIN_SURFACE_KIND.rail`: the pavement material polishes the heads and
  drops a rail wherever it would be under about a pixel and a half wide, where the track's drawn
  rails beneath it take over, so a yard seen from a plane never sparkles with broken rails
  (`setTerrainPavementRailFootprint` moves that edge: the Earth view keeps them to nine tenths of a
  pixel at High and Ultra, about 60% farther). Rails
  and wires also stop drawing for tiles more than 260 m (rails) or 200 m (wires) away, counting
  the camera's height above the ground as well as its distance.
- **Level crossings.** Where a road crosses tracks on the same layer, neither on a bridge nor in a
  tunnel, a concrete panel level with the rail heads covers the crossing, with short ramps down to
  the road; tracks within 30 m of each other along one road share one crossing. A main line or
  siding crossing a public road gets active warning: a crossbuck (R15-1) with a plate counting the
  tracks (R15-2P) when there is more than one, a pair of flashing lights (dark until a train
  comes), a raised gate arm on roads at least 5 m wide, and an equipment house beside the track.
  Yard, spur and service-road crossings get crossbucks only, and disused track nothing. Each
  approach also gets an advance warning sign 45 to 75 m up the road: the round yellow W10-1 in the
  United States, Canada and Mexico, a red-bordered triangle elsewhere. Signs stand on the side the region's sign profile
  drives on, and a one-way carriageway has a single approach.
- **Turnouts.** Where a track's end meets another track's side at a shallow angle, where three or
  more track ends meet, and at mapped `switch` points, a turnout gets a powered switch machine on a
  main line or a hand-thrown stand with its target and lamp elsewhere, beside the points and
  opposite the diverging track. Mapped `buffer_stop` and `derail` points get a buffer stop across
  the track's end and a yellow derail on its rail.
- **Signals.** Mapped `signal` points become color-light signals: a mast with three lenses on main
  lines, a dwarf signal beside yard, siding and tram tracks, and a signal bridge where three or
  more stand abreast over parallel tracks. Map data keeps no direction, so a signal faces the
  trains heading toward the nearest turnout it stands short of, or governs the trains it is mapped
  to the driving side of. Aspects are mostly green, yellow approaching a junction, and the odd red.
  Each lit lens is a self-lit lamp in one instanced draw per tile; `object.userData.railLamps`
  lists them.
- **Lineside signs.** Whistle posts ("W") stand 400 m ahead of crossings with active warning on
  main lines, unless another crossing comes first. Mileposts stand at mapped `milestone` points
  and, where none is mapped nearby, wherever a main line crosses a north-south line of a world grid
  a mile apart. "YARD LIMIT" boards stand on a main line about 150 m outside each stretch it runs
  beside yard tracks. Like road signs, they need fonts for their lettering.
- **Overhead catenary.** `railElectrification` on the surface style (or in `details`, which
  overrides it) decides which tracks are wired: `'light'`, the default, wires light rail, trams
  and subways in the open; `'all'` also wires heavy rail, for regions whose main lines are
  electrified (Japan, India, much of Europe, Sydney's suburban network); `'none'` draws no wires.
  Masts stand about every 60 m on heavy rail, 50 m on light rail and 35 m beside trams, at
  stations fixed in the world so wires run on across tile edges, and on the outside of a pair of
  tracks. Each mast's arms carry a messenger wire sagging between masts, droppers every 5.5 m and
  a level contact wire 5.2 to 5.6 m up, staggered from side to side; street trams carry a single
  contact wire. With WebGL, each wire segment also stops drawing beyond 140 m, where it would be
  far thinner than a pixel.
- **Platforms.** Mapped `platform` land is a raised slab with walls down to the ground: 0.36 m
  beside light rail and trams, 1 m beside subways, 0.4 m beside heavy rail in North America and
  0.9 m elsewhere, and curb height with no track within 40 m. Edges that face a track get a yellow
  tactile strip. Platforms on viaducts are left to the viaduct.
- **Disused lines** keep their track, with rusted rails, weeds through the ballast and the odd
  missing sleeper, but get no signals, crossing equipment or wires.
- **Rolling stock in yards.** With `details.railCars` (rail vehicle types: specs with a `rail`
  block), yard, siding and spur tracks hold cuts of coupled cars. Freight cars and the odd idle
  locomotive stand on heavy rail, and light-rail cars stand in light-rail yards. A cut is a unit
  train's cars of one kind and paint, or a mixed manifest in blocks. Cuts keep 32 m clear of each
  turnout's points and 14 m clear of road crossings. Tracks are split into blocks at stations fixed
  in the world, about 75 m apart. That way neighbouring tiles, and the coarser tile one level up
  (yards are filled that far out, for the view from the air), agree on which blocks hold cars and
  what they hold. `railCarOccupancy` scales how full they are (default 1: about three yard blocks
  in four, half of the sidings). The cars are ordinary parked-vehicle placements (`kind`, `spec`,
  `color`, standing on the rail heads), drawn with the parked cars when `parkedCars` is on. Far off
  each stands in as a silhouette of its `spec.rail.profile` (`railVehicleProxyGeometry` in
  `@bendyline/molen-client/vehicles`), and a host makes the near ones entities as it does a
  street's.

`railEquipment: false` (on the style or in `details`) keeps the beds and rails and drops the
equipment: signals, switch stands, crossing signs, lights and gates, lineside signs and catenary.
The Simple surfaces style turns it off.

```ts
import {
  createTerrainSurfaceRenderer,
  TERRAIN_SURFACE_STYLES,
} from '@bendyline/molen-terrain/client';

// A region whose main lines are electrified and on 1,067 mm gauge.
const surfaces = createTerrainSurfaceRenderer({
  style: { ...TERRAIN_SURFACE_STYLES.modern, railElectrification: 'all', railGauge: 1.067 },
});
// Later: tracks only, no equipment.
await surfaces.setOptions({ details: { railEquipment: false } });
```

Equipment has budgets of its own, scaled by `maxFixturesPerTile`: 25 boxes per fixture for
signals, stands, crossing gear and masts, as many again for wire segments, and up to 48 lineside
signs a tile. Rails in 3D take up to three quarters of `maxDetailElements`, in segments a few
meters long. Tracks are furnished most important first: main lines, then light rail, sidings,
trams, yards and spurs, then disused track. `stats()` counts `railTracks`, `railCrossings`,
`railSwitches` and `railSignals`. `placeTerrainYardCars` is the yard placement on its own.
`terrainRailTrack(feature, countries)` (a line's mode, service,
gauge and sleepers) and `TERRAIN_RAIL_HEIGHT` are exported from `@bendyline/molen-terrain/kernel`
as well, for anything that must run on the rails the renderer draws.

The [Protomaps layer reference](https://docs.protomaps.com/basemaps/layers) keeps a railway's
`kind_detail` (`rail`, `light_rail`, `tram`, `subway`, `disused` and others) and `service`
(`yard`, `siding`, `spur`, `crossover`), and its points layer keeps railway nodes: `switch`,
`signal`, `level_crossing`, `railway_crossing`, `buffer_stop`, `derail` and `milestone`. It keeps
no electrification, voltage, gauge, signal direction or aspect; those are inferred as described
above, not surveyed.

## Lines beyond roads

`createTerrainLinearObject(lines, context, profile)` is independent of road semantics. Lines use
normalized tile-local `[u,v]` points; profile dimensions use world units (meters in metric Earth
packages). A profile combines offset bands with optional dash patterns and repeated fixtures.
Compatible degree-two fragments join before rendering. The path sampler handles duplicate
points, arc-length spacing, continuous offset edges, bounded joins at bends, closed-loop seams,
and tile clipping. Bands can follow terrain or use absolute elevations. Streamed layer contexts
provide `surfaceResolution`, the actual ground-grid resolution after quality capping; custom
contexts may supply it when their rendered grid is coarser than the source heightfield. Ground
overlays use this grid without changing the logical heightfield used by simulation and collision.

For example, a rail profile combines ballast, two raised rails, and repeated sleepers:

```ts
import { createTerrainLinearObject } from '@bendyline/molen-terrain/client';
const track = createTerrainLinearObject(lines, context, {
  bands: [
    { width: 3.2, color: '#837f70', elevation: 0.25 },
    { width: 0.08, offset: -0.72, color: '#b8b8b2', elevation: 0.46 },
    { width: 0.08, offset: 0.72, color: '#b8b8b2', elevation: 0.46 },
  ],
  repeaters: [
    { spacing: 0.65, size: [2.4, 0.16, 0.22], color: '#76604b', elevation: 0.28 },
  ],
  maxElements: 20_000,
});
```

For a utility corridor, use narrow elevated bands and widely spaced pole repeaters. `size` is
width across the route, height, and length along it. Band `dash: [length, gap]` and `phase` use
world units along the path; callers can carry phase across tile fragments when their source
provides route chainage. `terrainLinePath` and `sampleTerrainLine` are exported for custom
attachment/model placement. The surface renderer's [railways](#railways) are built on it, and
traffic simulation is [ambient life](ambient-life.md).

## Road sign fonts

Pass `fonts` and optional `signFont` in surface options. The default Earth font catalog supplies
Overpass for highway, exit, speed and stop signs; source case and accents are preserved. Font
geometry is batched into the sign mesh and the worker receives font data only when it changes.
See [Fonts and lettering](typography.md) for the shared layout engine and custom typefaces.


## Road sign pattern library

The world-explorer sample includes **Road sign library** (`road-signs.html`), linked from its
main view. It renders twelve patterns in the United States and ten elsewhere (route markers and
mast-arm names are U.S. conventions; each region shows its own corner street names) from
synthetic semantic tiles through the production
detector, with country/state selectors, a 50-state route-marker collection, searchable cards,
rotatable 3D previews, and source-cue annotations. The samples
are demonstrations, not records of surveyed signs. All hardware positions are estimated.

| Pattern ID | Supported cues | Missing-data behavior |
| --- | --- | --- |
| `highway-overhead` | Connected motorway departure; `destination`, `destination:ref`, `junction:ref`, or nearby `motorway_junction` metadata | Regional exit label, if configured, only when topology establishes a departure |
| `highway-exit` | Same departure cues; smaller roadside assembly | No invented exit numbers |
| `all-way-stop` | Central `stop=all` or mapped controls on every incoming approach | Local junctions may infer all-way stops; explicit signals override them |
| `minor-stop` | Mapped approach stop | Minor approaches to an arterial may infer stops |
| `street-speed` | Literal `maxspeed` | Omit unknown, conditional, or variable limits |
| `freeway-speed` | Motorway plus literal `maxspeed` | Same rule, with a 40% larger panel outside the shoulder |
| `yield` | Mapped `highway=give_way` approach | No inference from ramps or roundabouts alone |
| `attraction` | Ramp `destination` with aligned `destination:colour=brown` | Nearby tourism POIs alone do not establish an exit or driving distance |
| `route-guide` | Motorway `ref`/`shield_text`, name, or destination | Omit when labels are unknown |
| `route-marker` | Exact supported `network` plus `shield_text`/`ref`; explicit state reference; local `SR`/`SH` plus state geography | Omit ambiguous or unsupported networks; never invent a route number |
| `street-name-mast` | Signal junction plus a named cross street; a `streetNames` style with `mastArms` | No panel without a named cross street at 30 degrees or more |
| `street-name-blade` | Two differently named streets forming a corner (at signals too, unless mast arms carry the names) | No post for unnamed roads, ramps, paths, freeways or junctions on structures |
| `street-name-wall` | The same corner cues, a `mount: "wall"` style, and building footprints | A low frame where no wall runs along and faces the street near the corner |

The MVT decoder retains `destination:colour` as `destinationColour`. Semicolon entries align
with the destination list, including empty entries. A single brown colour applies to the
whole destination list. Mixed green/brown destinations become separate boards, keeping only
the brown names on the attraction board. Exit numbers are included only when mapped.
See [OSM destination colours](https://wiki.openstreetmap.org/wiki/Key:destination:colour) and
[FHWA recreational sign guidance](https://mutcd.fhwa.dot.gov/pdfs/11th_Edition/mutcd11thedition.pdf).
Global pattern identities are independent of the regional appearance described below.
Directional/lane-specific destination suffixes, service logos,
temporary restrictions, and exact hardware surveys are not supported yet.

`TERRAIN_ROAD_SIGN_PATTERNS` from `@bendyline/molen-terrain/client` exposes the catalog.
Each `SurfaceSign` in `object.userData.roadSigns` carries `pattern`, `evidence`, `source`,
the resolved `appearance`, and an optional `roadId`. For an overhead exit or attraction board, that ID identifies the ramp
providing the legend. `source: 'mapped'` means the control or legend comes from mapped data;
it does not mean the gantry, pole, or exact sign location was surveyed. This metadata also
survives the surface-worker path. `createTerrainRoadSignObject(sign, context, { fonts })` renders
one detected sign with the same batched face/support geometry; dispose it with
`disposeTerrainSurfaceObject`. Coordinates remain local to the supplied tile context.

## Regional sign appearances

Patterns describe what a sign means and which map cues support it. A `TerrainRoadSignProfile`
supplies guide colours, speed-sign shape, native units, exit wording, stop/yield legends,
roadside placement and a font role. The first Earth presets are:

| Country | Motorway guides | Posted speed panel | Roadside placement |
| --- | --- | --- | --- |
| United States | Green | Rectangular, mph | Right |
| Great Britain | Blue | Circular, mph | Left |
| Germany | Blue | Circular, km/h | Right |
| France | Blue | Circular, km/h | Right |
| Italy | Green | Circular, km/h | Right |
| Switzerland | Green | Circular, km/h | Right |

Europe has no single guide colour. Destination category also matters: British primary routes
use green and local destinations white; French major destinations use green and other
destinations white; Italian non-motorway interurban routes use blue. The British and French
side-exit presets use white when the destination category is unknown. A uniform mapped
`destination:colour` of green, blue, white or yellow overrides the default panel colour;
light panels receive dark lettering. Mixed-colour panels remain approximate. The catalog's
`sources` link the relevant national references, and its `notes` state each preset's limits.

The Earth pack provides `road-signs` (`signs/catalog.json`) and `road-sign-regions`
(`signs/regions.atlas.json`). `loadEarthContent` loads these independently of buildings and
fonts. World explorer and `mountEarthView` select a profile from the terrain tile's centre,
using dedicated country and U.S. state outlines in the same Mercator coordinate frame.
Exact containment wins; a bounded 2.5 km nearest-outline fallback fills coastal gaps.
Right-driving countries are included too, so their interiors cannot inherit a nearby left-driving rule.
Architectural regions do not select signs. These simplified outlines can be imprecise near borders and
coasts. Countries without a preset use the neutral `generic` profile; it is not a national
standard and keeps source units visible. Country coverage is deliberately explicit.

Posted values are never converted or guessed from the profile: `50` means 50 km/h, while
`50 mph` remains 50 mph even under a metric preset. Circular signs omit the unit only when
it matches the country's convention. All presets except the U.S. require mapped stop controls
by default; a local crossroad alone does not establish an all-way stop. Explicit mapped
signals still win. `details.inferStopSigns` can override the profile's inference default.
The same regional driving side controls roadside signs, approach stop lines, signal heads and
the inner edge of a one-way motorway. Mapped one-way direction is preserved. Marking colours
and sign hardware remain medium-fi approximations rather than complete national standards.

Earth uses these country outlines for ambient traffic too. Japan, Australia, New Zealand,
Ireland, India, Thailand, South Africa and other left-driving countries and territories use
the `generic-left` profile where a national sign appearance is not supplied. It retains neutral
panels and explicit source units while placing signs on the left. Hong Kong and Macao have
separate outlines from mainland China. Selection uses the same terrain tile centre for roads
and traffic; simplified borders and coastal outlines can be imprecise.

Custom hosts can pass `signProfile` in `TerrainSurfaceOptions`. It takes precedence over the
optional fourth argument to `createTerrainSurfaceRenderer`, a `(x, z) => profile` resolver.
The host resolves the profile before dispatching a serializable worker job. To share Earth's
selection, call `createEarthRoadSigns(content.roadSigns, metersPerUnit)` from
`@bendyline/molen-earth/client` and pass its `profileAt` callback. Without sign content or an
explicit profile, standalone terrain rendering keeps its existing U.S. appearance.

`TerrainSurfaceOptions.drivingSide` overrides handedness for markings, signals and signs together.
`mountEarthView({ ambient: { drivingSide: 'left' } })` applies this override to its surfaces as
well as its traffic. Without an override, the Earth sign content selects the rule automatically;
without that content, the default remains right. Custom hosts can share
`createEarthRoadSigns(...).drivingSideAt` with `EarthAmbient`.

Profiles request roles such as `sign.gb` or `sign.de`; hosts can bind those roles to additional
compiled font faces. The shipped catalog currently falls back to Overpass for every country.

The Earth pack also provides `road-sign-profiles` (`signs/us-states.json`) and `route-shields`
(`signs/route-shields.json`). All 50 U.S. states have primary route-marker artwork and subdivision
profiles, which override the country appearance. U.S. regulatory panels stay shared;
municipal street-name blade styles are not inferred from state identity. View all state markers
at `road-signs.html?view=states`, or use `?region=us-wa` for Washington's full pattern set.

The decoder retains `network` and `shield_text` independently as `network` and `shieldText`.
Exact network identity takes precedence over geography. County, Interstate, U.S. highway,
business, toll and unsupported secondary networks are not mapped to primary state shields.
Tennessee specifically requires `US:TN:primary`. Missing/compound route numbers are omitted.
For custom hosts, pass `routeShields: content.roadSigns.shields` with the profile resolver.
The worker caches this vector library just like fonts; sign annotations retain network and
number without copying the artwork into every detection record. `profileForSubdivision`
provides explicit subdivision lookup alongside `profileForCountry`.

Artwork is a medium-fi adaptation of CC0 OpenStreetMap Americana symbols and authored shapes;
state borders use public-domain Natural Earth data. It is not a set of exact DOT fabrication
drawings. See `content/earth/signs/README.md` for licenses, source pins and offline regeneration.
It approximates Highway Gothic and does not supply exact Transport, DIN or Frutiger faces.
Route shields, detailed national panel layouts, lane arrows and multilingual exit plaques
remain future extensions. Source destination names are preserved rather than translated.
