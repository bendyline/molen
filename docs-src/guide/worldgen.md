# Worldgen: styled buildings from outlines, props from land labels

`@bendyline/molen-worldgen` turns any outline into a styled building and any labeled polygon into
deterministic prop placements. It knows nothing about maps: give it an outline in meters, a few
opaque labels, a style, and a stable identity, and it returns typed-array mesh buffers. The
sibling package `@bendyline/molen-worldgen-earth` is the binding that feeds it real map data: it
adapts `molen/terrain-semantics@1` tiles (Protomaps / OpenStreetMap footprints and land use) into
those requests, resolves regional looks from a lon/lat atlas, and plugs the result into the terrain
streamer as tile layers. A dungeon generator and the Earth renderer call the same functions.

## 1. The two layers

The [default structure library](structure-library.md) contains 120 resizable structures in 13
taxonomies, drawn with the default style pack's 80 shared material graphs. The world explorer's `/structures.html` model sheet renders
every entry and provides dimension, texture and detail controls.

For enterable buildings and lazy ground-floor furnishings, see [Building interiors](building-interiors.md).
For compact global ecological data, regional plant families, and ordinary building profiles, see
[Regional world content](regional-world.md).

```text
@bendyline/molen-worldgen           world-agnostic core
  /kernel   formats, footprint analysis, roofs and walls, batch generator, GLB encoder, seeds
  /client   buffers to three.js meshes, instanced boxes, style-pack loader

@bendyline/molen-worldgen-earth     Earth binding (terrain-semantics, OSM classes, lon/lat)
  /kernel   molen/region-atlas@1, tile adapter, tile-edge ownership, budgets by quality
  /client   TerrainSemanticTileRenderer implementations, atlas loader

molen.worldgen.default  content pack: the shipped looks (styles, scatter rules, structures)
molen.earth             content pack: world.atlas.json (which style applies where), business catalog
```

The npm packages carry code only. The default looks are content packs (`molen/pack@1` zips),
published with each release at `https://molen.dev/packs/`. In a project,
`npx molen pack fetch https://molen.dev/packs/index.json` downloads them into `packs/` and pins
them in project.json, and an app serves the same zips from wherever it hosts them. Their sources
are [`content/worldgen`](https://github.com/bendyline/molen/tree/main/content/worldgen) and
[`content/earth`](https://github.com/bendyline/molen/tree/main/content/earth) in the engine
repository.

The core package has no terrain dependency and a test forbids map vocabulary in its sources. Core
inputs are `BuildingRequest` (identity, labels, outline, optional height/levels/minHeight, and a
`waterline` for a building that floats) and
`ScatterRequest` (labeled polygons, exclusions, an anchor frame, a keep fraction). Outputs are
`MeshBuffers` (positions, normals, uvs, 8-bit colors, indices, material groups) and
`PlacementSet`s (10 floats per instance: position, yaw, scale, tint).

## 2. Quick start

World explorer, real data, in the browser:

- [molen.dev/play/world-explorer](https://molen.dev/play/world-explorer/): styled Sammamish
  buildings in the Human mode.
- [`?synthetic=1&lineup=1`](https://molen.dev/play/world-explorer/?synthetic=1&lineup=1): one
  building of every footprint class along a road.
- [`?style=none`](https://molen.dev/play/world-explorer/?style=none): flat extrusions, no pack.

From code, one building from one outline, no map involved:

```ts
import { openPack } from '@bendyline/molen-pack';
import { createBuildingObject, createVertexColorMaterialSet } from '@bendyline/molen-worldgen/client';
import { resolveStylePackDocuments } from '@bendyline/molen-worldgen/kernel';

// The default style pack, from wherever the app hosts it.
const styles = await openPack('/packs/molen.worldgen.default.zip');
const pack = await resolveStylePackDocuments(await styles.readJson('stylepack.json'), (path) =>
  styles.readJson(path),
);
const style = pack.archstyles['molen.worldgen.fantasy.hall'];
const hall = createBuildingObject(
  { identity: 'room:hall-1', labels: ['hall'], outline: [[0, 0], [24, 0], [24, 10], [0, 10]], levels: 2 },
  style,
  { name: pack.root.name, version: pack.root.version },
  { materials: createVertexColorMaterialSet() },
);
viewer.renderer.worldRoot.add(hall);
```

Headless, in Node, the same thing produces buffers you can hash or encode:

```ts
import { encodeGlb, generateWorldgenBatch } from '@bendyline/molen-worldgen/kernel';

const out = generateWorldgenBatch({ buildings: [request], pack });
const glb = encodeGlb(out.buildings);   // core glTF 2.0, one primitive per material group
```

From the command line (or the MCP tools of the same names), without writing code. The commands
need a style pack: pass `--pack` (a content pack zip, a pack source directory, or a
`stylepack.json`), list one in the project's `packs`, or set `MOLEN_PACKS`. In a project:

```sh
npx molen pack fetch https://molen.dev/packs/index.json          # once: packs/ + project.json pins
npx molen worldgen preview --out preview.png --angles 4          # the lineup of every shape class
npx molen worldgen preview my.archstyle.json --out preview.png   # a style file, injected into the pack
npx molen worldgen bake --outline "0,0;18,0;18,9;10,9;10,14;0,14" --style molen.worldgen.fantasy.hall --out assets --id keep
npx molen worldgen bake hall.batch.json --out assets --id hall  # a molen/worldgen-batch@1 document
npx molen worldgen stats path/to/terrain-package.json --auto --dump tile.batch.json
```

`preview` generates in Node and renders the buffers, props, and scatter in headless Chromium
from turntable angles (the MCP tool returns the images). `bake` writes a glTF asset with a
`molen/asset@1` sidecar under an assets root, so a dungeon scene references the hall as a plain
`gltf` renderable; roof props and scatter are instanced placements and are reported, not baked.
`stats` opens a real terrain package off disk, generates one tile twice, and reports counts,
footprint and roof histograms, sizes, timings, and whether both runs hashed the same; `--dump`
writes the adapted batch (`molen/worldgen-batch@1`, identities of clipped pieces suffixed so
they stay unique) for `preview` and `bake`. A `molen/worldgen-batch@1` document is the
interchange: ground (`flat` or `slope`), building requests, optional mapped props and a scatter request, rules,
and a detail tier; `molen schema get worldgen-batch` prints its schema. Two example batches live
in the engine repository's
[`content/worldgen/fixtures/`](https://github.com/bendyline/molen/tree/main/content/worldgen/fixtures),
beside the pack source but not packed.

## 3. Authoring a look: `molen/archstyle@1`

A style is one JSON document under a pack namespace. `molen schema get archstyle` prints the
full JSON Schema with units on every field; `molen validate styles/x.archstyle.json` reports
pinpoint errors with did-you-mean hints for palette names. The sections:

- `applicability`: which labels and contexts the style is meant for (informational; a pack or
  atlas rule binds it, and a notice fires when a rule and the style disagree).
- `massing`: floor heights, the `heightFallback` chain used only when a request carries neither
  `height` nor `levels` (ordered `when` rules, last one is a catch-all), how the platform follows
  the ground (`platform-average` keeps within 4 m of the mean, `platform-max` sits on the highest
  point), the exposed foundation, wing decomposition limits, and tower setbacks (see
  [Towers: setbacks, tops and glass](#towers-setbacks-tops-and-glass)).
- `roof`: weighted `choices` among `flat | gable | hip | half-hip | gablet | pyramid | shed |
  mansard | gambrel`, each with a pitch range and optional eligibility
  (`when: { elongationMin: 1.15 }` keeps gables off square plans). A `half-hip` is a gable whose
  peak is clipped back to a small hip (a jerkinhead); a `gablet` is a hip with a little gable
  under each end of its ridge (a Dutch gable, East Asia's hip-and-gable). Roofs are built per
  wing: an L becomes two gable wings meeting in a valley. `features.crossGable` stands a gable
  on one long wall of a ridged roof (`probability`, and its `width` as a share of the wall), its
  ridge running back into the slope: the front gable of a suburban house on a plain rectangular
  plan. It is part of the roof's shape, kept at every tier that keeps the roof, and left off a
  wall too short or a roof too low to carry one, and off any building of more than one wing: an
  L has its cross wing already, and the gable could stand where that wing joins. A gable 1.7 m
  or more above the eave carries a window at the tiers that draw the facade's.
  Outlines that do not decompose, cut pieces at tile edges, and anything beyond `maxWingSpan` fall
  back to flat (with a parapet when the choice has one) or, for small irregular plans, a skillion.
  A parapet is drawn no taller than 0.9 m (`MAX_PARAPET_HEIGHT`) whatever the choice asks for, so
  a walker who lands on a flat roof can jump onto it and over; under a mapped `height` the wall
  below keeps whatever the parapet gives up. Its faces are trim, or the wall carried on up with
  `of: 'wall'`; its coping is always trim. With `fallback: 'hipped'` a footprint the chosen
  pitched form cannot cover (an irregular plan, a block round a courtyard, a hall wider than
  `maxWingSpan`) takes slopes rising from every wall to a level deck instead of going flat, and
  under a `mansard` choice the slopes are the steep lower pitch. A plan too thin to inset keeps
  the flat or skillion roof. `partyRidge` turns the ridge of a building that shares walls with
  its neighbours (a request's `partyEdges`): `between` runs it from party wall to party wall,
  eaves to the street, and `along` runs it along them, a gable to the street. Such a roof is
  gabled, since a hip would slope down onto the neighbours.
- `facade`: bay widths, window rhythm, base bands, and cornice. Windows and trim are generated
  geometry with cell UVs for glass and metric UVs for solid materials.
- `materials` and `palettes`: one weighted material choice per part (wall, roof, trim, foundation,
  window) and named palettes with HSL jitter. Per-building variation costs nothing: a palette pick
  plus jitter becomes a vertex tint, and metric UVs get a seeded offset.
- `props`: attachments (chimneys, rooftop units) with anchors, counts, and spacing.
- `lod.tiers`: which features survive at each detail tier; beyond the last tier the building is an
  instanced tinted box.

Every choice is sampled from a named stream of the building seed, so editing the roof section
never reshuffles the palettes.

### Materials, windows, and props

A part's `materials` entry lists weighted material references. `palette:#rrggbb` is a flat
color that lands in the vertex tint (it never costs a mesh group); `matgraph:<pack material id>`
is a procedural texture document from the pack's `materials` map. Textured parts declare
`uvScale` (meters per texture repeat); the generator emits UVs already divided by it, so a wall
material shared by several styles still repeats at each style's scale. With `tint: 'multiply'`
the sampled palette color multiplies the texture, so pack textures are authored light (the
default pack asserts a mean luminance of at least 0.55 for every tinted material). Windows use
`tint: 'none'` and `uv: 'cell'`: every window is one texture repeat.

A material choice may name its own `palette`, which replaces the part's palette when that choice
is picked. The material and the color are otherwise independent picks, so without it a brick wall
can draw a concrete grey and a concrete panel can draw brick red. A choice may also carry its own
`uvScale`, so a style that mixes brick, render and boarding draws each at its own course and
board size instead of stretching all three to the part's scale. `materials.flatRoof` is an
optional roof material used only when the style resolves a flat roof (a flat choice or the
wide-footprint fallback). A pitched style keeps shingles or tile on its slopes and puts light
membrane or gravel on its flat tops. Tile-edge cuts and dropped roof shapes keep `roof`, so a
clipped house still matches its neighbors from above.

`facade.windows` places windows per bay and floor: `punched` (one window per bay, seeded
`probabilityPerBay`), `ribbon` (one strip per floor), `grid` (glazing filling the bay, in one of
three rhythms per building, below), or `none`; `groundFloor: 'storefront'` adds ground-floor glazing even when upper windows are
`none`. Window height caps the storefront glass below a solid wall band; window width controls
its pane spacing. `windows.glass` lists the tints a style's glass may take (`blue-grey`,
`green-grey`, `bronze`, `silver`); without it a building draws any of them by its window rhythm and
wall. `facade.bands` adds a
base band, floor lines, and a cornice from the trim material. Glazing uses surface quads, gated
by `facade-texture`. The `facade-bands` feature adds raised window surrounds, sills, bounded
storefront mullions, and projecting bands with exposed upper and lower faces. Structural entrance
frames remain open at every tier; simplified frames omit depth and hidden faces to conserve the
geometry budget. Shared linear-filtered worldgen textures use mipmaps and anisotropic filtering.

`facade.details` adds near-detail ornament fitted to the live outline: an `entrance`, `shutters`,
`cornerBoards`, `balconies`, `framing`, `awnings`, a `veranda`, and a `porch` (a step in front of
the entrance under a small canopy on two posts, 44 vertices, on the seeded `probability` share of
the style's buildings). `paint` lists the colors a building paints its shutters and door leaf,
one drawn per building; without it they take the trim darkened.

`facade.details.ornament` holds what makes an architectural style: window `heads` (cornices,
pediments, arched hoods), `arches`, a `ground` floor of arcades or shops, `rustication`,
`quoins`, a giant `order` of pilasters or columns, `belts`, a `cornice` with dentils, modillions
or brackets, a balustraded `parapet`, a `pediment`, a columned `portico`, a stepped or curved
`gable`, `dormers`, `oriels`, `balconies` of iron or stone, vertical `piers`, sun `screens`, a
`portal` and a corner `turret`. Each is fitted to the building's own bays and storeys and drawn in
its trim, or in its wall's stone with `material: "wall"`. A list is a choice made once per building
and a `probability` a share of buildings, so one style is a street of different houses. Ornament is
part of `facade-bands`: near buildings have it and simplified ones do not. One building spends
1,200 to 9,000 vertices on it by the length of its fronts, and a row that does not fit is left out
whole. It dresses the building's fronts, its longer free walls; a request's `streetEdges` names the
outline edges that face a street, and then the walls behind stay plain. A narrow plot reads by the
same rules as a wide one: a front too short for the style's bay takes one bay drawn in to fit, a row
of pilasters or piers has one at each end, and the door of a front two windows wide, or of one with
`oriels` from the ground, stands in a bay of its own beside them. On falling ground a front that
stands more than about half a storey below the building's level floor has its ground floor, shops and
door at its own street, with the storeys between dressed as upper ones; a front with an interior's real
door in it keeps the floor that door opens from.

A request's `setting` names the surroundings a building stands in, for rules to match with
`when.setting`. The Earth binding sets `core` in a dense town centre and `downtown` in the
[middle of a city its catalog lists](regional-world.md#architectural-styles-by-place).

A request's `partyEdges` names the outline edges it shares with a neighbouring building. The
walls are built, since neighbours differ in height, but take no windows, bands, ornament,
storefront or entrance, and no interior opening. A request's `crown` adds what a building is
known by from a distance, in the style's own wall and roof materials: a square tower under a
`spire` or a low-capped `belfry` at one end of the long axis, a `dome` on a drum over the middle,
a `minaret` at a corner, or a stepped `shikhara`. A crown is sized from the footprint, stands
inside it, and is omitted on one narrower than 3.5 m. A spire's or a belfry's tower rises about
twice the wall, but no more than 45 m over the base unless that is needed to clear the roof by
its own width: a tower taller than a parish church's is a mapped one.

A request's `keepClear` lists the roads and tracks that pass close to the building, each a
straight stretch of centreline (`a` to `b`, in the outline's local meters) with the half width
that must stay clear of it (`KeepClearStretch`). Nothing the style builds out from the walls
reaches into them. Each wall of the outline as built measures the room in front of it, out to
the near edge of a stretch that passes in front of it, less 0.25 m (`KEEP_CLEAR_MARGIN`). On that
wall a veranda, its posts and canopy, awnings, a porch, balconies and a door's steps keep within
the room: a veranda cut shallower than 0.8 m is a hood with no posts and one shallower than
0.45 m is left off, and steps that would run into the road turn to run along the wall. A roof
has one overhang all round, so its eaves keep within the least room of any wall. The walls
themselves stay where the outline puts them. `wallRooms(ring, keepClear)` gives the room per
wall for other pipelines.

A request's `stack` says where it stands among mapped parts stacked on one another, as a tower's
stages are. A `capped` stage has another standing on it: it ends in a plain deck, with no roof of
its own, parapet or rooftop. A `tower` stage has tiers of small plain openings (punched, at most
1.1 m by 2.6 m) in place of a storey's windows, and no storefront. `spire` gives the top stage a
pointed roof over its whole outline, rising the given share of the stage's height: a spire, a
belfry's low pyramid or a minaret's cone, which takes the mapped top. A request's
`materialIdentity` seeds its wall, roof, trim and window materials and their tints in place of its
own identity and street, so buildings that give the same value are built of one brick and one
roofing. A stage standing on another (a `minHeight` above zero) has no plinth band.

`props` attach pack or builtin models: `roof-ridge` walks the ridge of the dominant wing
(chimneys), `roof-flat` fills a flat roof with `margin` from every edge (rooftop units),
`roof-edge` lines the outer edges at the parapet (canales), and `ground-any` sets models on the
ground just out from the outer walls, `spacing` apart and `margin` from the corners, spread
evenly round the building and clear of its entrance (foundation shrubs on regional houses). A
batch keeps them off its party walls and out of the other footprints it holds, and as far from a
neighbour's wall as from the building's own, so a row of houses plants only its open sides.
Prop models are pack assets
(`assets` map, a `molen/asset@1` sidecar next to `model.glb`); the default pack generates its
materials and prop models from `scripts/generate-pack.mjs` and the build checks they are current.
Placements come out of the batch as `props:<model>` placement sets, instanced like scatter.

### Building scale and missing measurements

Supplied `height` sets the total envelope, including roof and raised clearance. When `levels`
is also present, it controls the number of storeys: floor spacing fits the available wall height
instead of deriving extra window rows from a nominal floor height. Without levels, the estimate
accounts for the taller ground floor and reserved roof space. Budget variants retain the same
window positions even when they omit the parapet.

The default commercial glass texture has one vertical row per generated storey. Untyped buildings
and low-rise uses with no height or levels default to one or two storeys, independent of footprint
area; explicitly identified offices retain their taller fallback rules. Big-box retail defaults
to one tall storey with storefront glazing and solid walls above. These are conservative visual
defaults, not recovered building measurements. Source heights and levels take precedence.

### Towers: setbacks, tops and glass

```json
"massing": {
  "setbacks": [
    { "aboveHeight": 40, "inset": 3 },
    { "aboveHeight": 75, "inset": 2.5 }
  ]
}
```

`massing.setbacks` steps a tall building back as it rises, the way a zoning envelope or an Art
Deco tower does. Each step insets the stage below by `inset` meters, starting at the first floor
line at or above `aboveHeight`, so a step always lands between storeys. The building keeps its
total height and its mapped footprint; only the upper stages narrow. A ledge with the roof's
parapet runs round each step, and an upper stage counts its floors from the wall base, so its
window rows line up with the stage below. A step is skipped when it would leave a stage narrower
than 6 m or under a quarter of the plan, when fewer than two floors stand above it, or when the
outline does not inset cleanly. Setbacks step a freestanding building of one piece: a cut piece at
a tile edge, a block round a courtyard, a terrace building with party walls and a mapped building
part keep straight walls, since a part's outline is already its stage.

A flat roof 28 m or more above the ground (`TOWER_TOP_MIN_HEIGHT`) ends in a finished top inside
its parapet, chosen per building from its seed and height:

| Form | What stands on the roof | Offered from |
|---|---|---|
| `plant` | A louvred screen round the chillers and fans, 3.2 to 5.6 m tall | 28 m |
| `penthouse` | A room clad like the walls, its plant screened on top | 45 m |
| `stepped` | Two or three tiers of the roof's own outline, each inset, under a coping | 45 m |
| `spire` | A smaller penthouse under a spire stub | 90 m |

Above 120 m a stepped crown may end in a spire stub too. A top is sized from the roof it stands
on, keeps at least 1.4 m in from the parapet, and moves to the thickest leg of an L or a notched
plan; a roof with no room for it stays bare. Its body takes at most 22% of the building's
height, and on a part standing on another at most 35% of that part's own wall. Under a mapped
`height` the body stands inside the envelope: the top of the plant room is the mapped top, and
only a spire rises past it, as an antenna would. `roof-flat` and `roof-edge` props keep to the top
stage and off the top. The plan depends on the building's seed, footprint and height alone, so
every detail tier draws the same top: the nearest tier adds louvres and copings when the style
keeps `facade-bands`, the next draws the boxes and tiers plain with the spire stub, and coarser
tiers drop the stub.

Terrace buildings and mapped building parts get a top too, unless another part stands on the roof
or rises through it, as a tower part rises through its podium. The batch finds those itself
(`coveredParts`, passed to `generateBuilding` as `roofCovered`). A cut piece, a courtyard block,
a car park and a building with a mapped `crown` keep a plain roof.

Glazing takes one of four tints per building, `GLASS_TINTS`: blue-grey, green-grey, bronze and
silver. `grid` and `ribbon` facades draw from all four, bronze more often on warm walls and the
blue and green tints more often on cool ones. Punched windows stay blue-grey or silver. Each tint
is jittered a little per building and held at the default glass's luminance, so the tint moves the
hue and never the value. Textured glass multiplies its texture by the tone, the flat windows of a
budget tier take the tone itself, and the distant look's flat levels carry it too, so a tower
keeps its glass color from the street to the horizon. Glass in a structure model or a landmark
keeps its authored color. A host with its own material set can tint generated glass the same way
through `WorldgenMaterialSet.generatedMaterialFor`; without it, generated glass is untinted.

A `grid` facade takes one of three rhythms per building, from its facade seed:

- **Curtain wall** (the default): thin mullions and shallow spandrels.
- **Piers**: solid piers of 0.5 to 0.68 m between the bays, capped at 30% of the bay.
- **Bands**: thin mullions and deep spandrels of 0.85 to 1.05 m between floors.

A `ribbon` facade varies its strip height by up to 14%. Bay width and floor height stay the
style's, so windows line up with the storeys at every tier, and each rhythm keeps at least 80% of
the curtain wall's glass.

## 4. Seeds and identity

```text
building seed:  wg1|b|<pack.name>@<pack.version>|<style.id>@<style.version>|<identity>
aspect seed:    <building seed>|massing | roof | facade | palette:<name> | material:<part> | props:<id>
prop salt:      wg1|p|<pack>@<version>|<scatter.id>@<version>|<rule.id>   then hashCoord(cellX, cellZ, salt)
```

The identity is caller-owned and opaque. The Earth binding uses the source feature id (`f:<id>`)
because tile cutters clip one building into two tiles and the id is the same on both sides; without
an id it quantizes the centroid to 0.5 projected units (`c:<qx>,<qz>`). Bumping a pack version, a
style version, or the seed scheme is the only way to re-roll a world.

## 5. Placement rules: `molen/scatter@1`

A scatter rule set maps land labels to weighted species with density per hectare, clustering noise,
slope and altitude limits, clearances from roads, buildings, and water, and a keep fraction per
detail tier. A polygon may ask for more or less of everything (`density`) or of one layer's rules
(`layers`), as a town's yards hold their trees and few garden plants. The set also carries the surface
colors the land-classification layer paints. Rules bind
builtin procedural species, model ids from the pack, or an imported namespace such as `molen.entities`.

A road's clearance is for traffic and sight lines, so exclusions of kind `paths` (footpaths,
cycleways, tracks) take at most `SCATTER_PATH_CLEARANCE` (1.5 m, a trunk's room) of it: crowns
overhang a park's paths as they do in life, where at a road's 5 m a lawn crossed by paths lost most
of the trees a canopy map saw on it (Washington's National Mall).

A placed landmark's ground (kind `landmarks`, from the structure index: its `buildingCutout` or
`groundCutout`, else the mapped building at its anchor) takes `SCATTER_LANDMARK_CLEARANCE` (2.5) times
a rule's clearance from buildings, so trees stand some 15 m off it and ground cover a meter. Real
grounds keep a view of the building they were laid out round, and a mosque of 47 m or a mansion on
its hill behind the crowns a house may have at its wall cannot be seen from the air. Before this a
landmark with no mapped building under it had trees growing through its model. Bridges and other
landmarks that replace roads clear nothing.

The sampler walks a jittered grid anchored to the request frame, not to the batch, so a cell yields
the same candidate for every caller that covers it: neighbouring tiles never duplicate or miss a
prop, and a coarser tile shows a nested subset of its children (the keep fraction and every cap
thin by the same per-cell acceptance draw). Per batch it rasterizes the labeled polygons and the
exclusions (roads and waterways as ribbons, buildings as dilated rings), then per rule visits only
the cells under matching polygons, applies clustering noise, slope and altitude limits, picks a
species by weight, and draws scale, heading, and tint from independent streams of the cell hash.
Output is one `PlacementSet` per model (stride 10: position, yaw, scale, tint), ordered by cell.

On the client, `ModelLibrary.prepare(ref)` turns a glTF scene into one merged vertex-colored
geometry (material colors baked in, so an authored tree with two materials is one draw), keeps
builtin primitives (`builtin:tree.conifer`, `builtin:shrub`, `builtin:rock`, ...) for packs
without assets, and `createInstancedPlacements(set, geometry, material)` uploads a placement set
as one `InstancedMesh`. The legacy regional scatter packs use procedural fir, pine, oak, and
birch (`builtin:tree.conifer.fir|pine`, `builtin:tree.deciduous.oak|birch`), clustered shrubs, and
irregular rocks. Their opaque crowns, bark, and vertex colors share one geometry and material per
species: no texture downloads, alpha cards, or per-tree scene objects. Conifers have a closed,
scalloped crown that conceals the upper trunk; broadleaf crowns use overlapping foliage clumps.
Tiles below the finest level use cached coarse crowns (132 triangles per conifer, 124 per
broadleaf tree; 60 per shrub and 20 per rock), sharing the same material and instance transforms.
The Earth renderer batches vegetation per terrain tile, split into quarters on the finest tiles
(a batch picks one detail level for all its plants, so a camera inside a whole-tile batch drew
every tree in it at near detail), and switches each batch from near to medium to distant
geometry by its projected error, with 15% hysteresis to avoid flicker. A batch chooses again
only when the camera, the batch's placement, the lens or the error policy changes, so a still view
costs no per-batch matrix work. Distant crowns are
opaque: a cone for conifers and one lumpy volume for broadleaf trees. Cells share geometry,
materials, and instance buffers across levels and can be frustum-culled independently; no
per-frame placement uploads are needed.
`propLod: false` disables this camera LOD, and the explorer exposes `?propLod=0` for comparison.
The explorer's `AssetCache` still resolves authored GLBs for custom packs and building props.

Ground cover is the knee-high layer under all of this: `builtin:groundcover.tuft` (a grass
tussock) and `builtin:groundcover.fern`, each under 70 triangles, plus small shrubs and stones.
A rule joins it with `"layer": "groundcover"`, which gives it its own instance and model budget
(`maxGroundCoverInstances`, `maxGroundCoverModels`), so thousands of clumps never thin the trees
or take their model slots. Ground cover models draw only at the near level; the medium and far
levels are empty, so the clumps stop drawing at 65% of the distance a shrub would hand over to
its medium level (about 165 meters from a batch's edge at High on a 1080-line view) instead of
shimmering. `"layer": "understory"` and `"layer": "garden"` are two more pools with budgets of
their own (`maxUnderstoryInstances`, `maxGardenInstances` and their `…Models`): shoulder-height
wild brush, and planted ground such as yards and park borders. The garden pool keeps models by
role, each rule's commonest species first, and chooses them separately in each quarter of the
batch, which is how a host draws them. The Earth
adapter labels land that no map polygon covers `open_ground` (the `OPEN_GROUND_LABEL` export), as a
tile-wide polygon that every mapped polygon paints over, so verges and unmapped meadows can carry
ground cover too. The default packs place it in meadows, parks, yards, forest floors and open
ground, on the finest tile level only, and not at Economy quality. In temperate and wet habitats
the regional catalog's `open_trees` rule also plants a few clustered groves of park trees on open
ground (14 per hectare before clustering), so unmapped institutional lawns and verges are not bare.

A population's optional `widthScale: { min: 0.8, max: 1.25 }` multiplies X/Z independently of
its uniform `scale`, allowing tall narrow trees, broad bushy trees, and spreading shrubs in the
same draw. Width uses its own cell-hash stream, so changing it preserves positions, heights,
headings, tints, and the subset shared by neighbouring tiles and detail tiers. Omitting it keeps
uniform scaling. Default vegetation rule sets are version 2 (new planting seeds); architecture
seeds are unchanged.

## 6. Packs: `molen/stylepack@1`

A style pack's source directory looks like this (the default pack's is
[`content/worldgen/`](https://github.com/bendyline/molen/tree/main/content/worldgen) in the engine
repository); `molen pack build <dir>` turns one into a content pack.

```text
my-stylepack/
  stylepack.json           name, version (seeds), namespace, id → path maps, defaults, imports
  styles/**/*.archstyle.json
  scatter/*.scatter.json
  materials/, assets/      matgraph documents and prop sidecars (later phases)
```

`defaults.rules` is the pack's own ordered style selection (`when` over labels, context, area,
height presence, elongation, rectangularity) and `defaults.style` closes the chain. Loading a pack
validates every document and cross-checks ids, material kinds, and model sources; a dangling id
fails loudly with the candidate list. `resolveStylePackDocuments(root, readDoc)` is the pure
resolver: give it a content pack's `readJson` and it reads everything from one zip.
`loadStylePack(baseUrl)` fetches an extracted directory in the browser.

A runtime that only draws a pack can skip its asset sidecars: `resolveStylePackDocuments(root,
readDoc, { assets: 'listed' })` (and `loadStylePack(baseUrl, { assets: 'listed' })`) takes the
manifest's asset table as it is and reads no sidecar, with the same result and hash; read a
sidecar when the asset is first used and check it then with `checkAssetSidecar(doc, id, path)`.
The default pack lists ~5,900 sidecars (~25 MB), so this is most of what a first load fetches. The
Earth view resolves this way, and its landmark streaming checks each sidecar as it loads.

The resolved pack's `hash` is a canonical hash over every document, which costs about 200 ms of
the ~340 ms the default pack takes to resolve on a desktop. A runtime that already has an identity
for the documents can pass it: `resolveStylePackDocuments(root, readDoc, { hash:
pack.manifest.contentHash })` validates as before and takes that as the `hash`. Use it where the hash
keys something within one engine version (the Earth view's tile cache does); leave it out where the
hash must be reproduced from the documents alone.

## 7. Earth binding: `molen/region-atlas@1`

An atlas lists prioritized regions (a lon/lat bbox and/or polygons) with ordered style rules and a
scatter set, plus a worldwide default chain. Precedence for a building is: region rules, region
default, atlas default rules, atlas default style, pack rules, pack default style. The region is
resolved once per tile at its centre; when a tile straddles regions every building resolves at its
own centroid. Atlas geometry is projected once into the package's world meters, so lookups are
comparisons.

When a composable regional environment is supplied, its architectural channel precedes this
legacy chain and every building resolves at its own centroid. Its separate ecological channel
selects each vegetation candidate by habitat geography. See [Regional world content](regional-world.md).

The adapter also decides tile-edge ownership: a footprint that appears complete in two tiles is
rendered by the tile holding more of it, and a footprint cut by both buffers is rendered piecewise
with seam walls and a flat roof. Both tiles reach the same verdict from their own copy.

Buildings that stand on the same ground are reconciled before generation, since two buildings on
one footprint put coincident walls and roofs in the same place, which z-fight. The basemap carries
no relation between an outline and its parts, so the footprints decide: a `building_part` belongs
to the smallest outline holding all of it, and the outline is generated as its parts and what
remains round them. A mapped building lying at least 90% inside a larger one is treated as its part
when the larger one has little ground of its own left round what it holds (a grouping relation such
as Miami International's "North Terminal", drawn on the same ways as "Concourse D", or a second copy
of the same footprint), or when the inner one is mapped at least as tall (a tower on its podium).
Of two copies of one footprint, the one with a height or floor count, a use or a name is kept. A
building inside a taller one with ground of its own (a kiosk under a canopy, a shop in a hall) is
left as mapped, since cutting it out would open a pit in the roof. Raised buildings (a minimum
height above zero) and invented ones are never nested.

Parts that overlap one another are reconciled too. A stepped or lobed tower is often mapped as
parts that all start at the ground, each tier drawn whole inside the one below, so wherever two are
flush their walls and window grids would stand in one plane. A part, or a mapped outline that did
not take the part as its own, whose heights lie within an overlapping part's (it starts no lower and
ends no higher) leaves the ground they share to that part and is generated as what remains outside
it. Of two parts spanning the same heights, the same one keeps the shared ground in every tile.
Parts and outlines without a mapped height are left as mapped.

An outline whose ground is three quarters its parts (counting the parts lying mostly in it, adopted
or reaching past it) is all parts. It leaves every one of them its ground, lower ones too, and what
it keeps round them stands no taller than the lowest of them, under their labels when it has none
of its own. The Westerkerk's outline (35.2 m, untyped) and its parts were drawn on different nodes:
the 15 m hall reached a few meters past the outline, so the outline did not take it, and what the
outline kept round the tall nave stood as a 35 m block of flats over the hall's aisles.

Once every piece has its request, the pieces that are one building are joined (`building-stacks.ts`).
A raised part rests on another when its base meets the other's top (within 1.5 m) and the two
share at least half of the smaller one's plan. That holds for a stage set back inside the one
below, and for one reaching past it: a water tower's tank on its shaft, or the Hawaii State
Capitol's slab over its office block, chambers and columns. Each set of pieces resting on one
another is one stack. Its stages share the materials and street of its largest piece on the lowest
ground. A stage the stages resting on it cover by at least 30% is `capped`, and a stack slender
enough to be a shaft (below) is a `tower`. Stages the map does not type take the type and style of
the first stage that has one. A part typed only as what it is (`roof`, `balcony`, `column` and the
like) never gives its type to the rest. Where no stage is typed, every stage takes the style of
the largest by volume: the style rules choose by each stage's own size, and gave the Capitol's
stages three styles and three wall materials. A tower the map does not type at all
(`building:part=yes`) standing against a place of worship is that place's tower, in its labels and
style. The Westertoren is five such stages against the Westerkerk. The Oude Kerk's tower is a square
base to 30 m under two octagons, to 40 m and to 58 m. Generated one by one, each stage was a
building of its own: its own roof, plinth band, brick and house windows.

Stock Protomaps buildings should be extracted through zoom 15. At zoom 14 and below the
basemap merges footprints and rounds heights; zoom 15 retains individual features and the
available unrounded heights. The adapter consumes height, minimum height, and building parts.
The basemap writes a floor count it was given without a height as `levels × 3 + 2` m and drops
the count: most of the heights it carries are counts (70% of a central Seattle tile's, 96% of
Sydney's). From zoom 15 the Protomaps decoder reads a whole building's height of that shape
back into `levels`, keeping the height, and tags it `molen:levels-from-height`
(`TERRAIN_LEVELS_FROM_HEIGHT_TAG`); heights of 100 m and more are left as measurements (see
[How tall an unmeasured building is](#how-tall-an-unmeasured-building-is)). The basemap keeps
no roof shape, roof material, or original building type for ordinary outlines. Missing attributes
remain estimates; residential land use is evidence of likely use, not a zoning or floor-count
record.

Building context uses several points across the footprint. Mapped land use takes precedence over
physical cover such as grass or woodland; among overlapping uses, the smaller polygon wins.
Explicit building classifications override generic labels. Residential context selects residential
styles even for large or long townhouse footprints, with a conservative two-floor fallback for
larger footprints. Roof eligibility sees supplied or resolved floor counts: the default residential
styles prefer pitched roofs through three floors and flat roofs from four upward. The Southwest
style also allows flat roofs on low buildings. Wide, clipped, or unsuitable footprints can still
require a flat roof for geometric reasons.

### Rows, shops and places of worship

A map draws a terrace or an old town's block as footprints that touch, and nothing in it says so.
The adapter probes every outline edge of a ground-standing mapped building: an edge whose far
side, 0.6 m out at three points along it, lies inside another building's footprint is a party
wall. Those edges become the request's `partyEdges`. A building of at least 40 m² that gives
22% of its outline to neighbours (the end house of a terrace gives a quarter, a house with a
garage against it a seventh) also gains the `attached` label (`ATTACHED_LABEL`), which the
regional rules send to their row-house styles. A mapped part and what remains of its building
are one building, not each other's neighbours; generalized footprints, a host's buildings and
inferred ones take no part. `associatePartyWalls(pieces, tileSize)` and `isAttached` are
exported for other pipelines.

Streets are drawn close to the walls that line them: a fitted street's asphalt stops 0.6 m
short of the nearer wall. So that a veranda's posts or a porch never stand in the carriageway,
the adapter gives every ground-standing building with walls of its own (not generalized
blocks, nor one raised more than 2 m off the ground) the stretches of road and track that come
within 3 m of its footprint as the request's `keepClear`, at most 24, the nearest. Streets,
service roads, motorways and aeroways count at the width they are drawn, railways and tramways at
a train's half width (1.7 m); footpaths, tunnels, bridges and ways on another layer do not. The
tile's segments are gridded once, where the tile is generated (a worker, given one), and each
footprint reads a few cells: on a synthetic town tile of 5,400 houses and 15,000 road segments,
about 9 ms in all.

A recognized business gives its building a frontage and a sign. Whether it also replaces the
building depends on the region. A regional profile with a style rule for the class `shop_shell`
(`SHOP_SHELL_CLASS`; the default catalog's North American, Southwest and neutral profiles) builds
every low building with a business as a store, as an arterial strip is. Elsewhere the building
stays its region's unless it is purpose-built: free-standing on retail or commercial land, a
catalog chain's own building, or a single footprint of 600 m² or more. A shop in a row or under
flats keeps its walls and roof.

A POI that names a whole building (a hotel, a museum, a library, a theatre, a civic office)
changes its inside at any size and its outside only from the size of one: 900 m² or a mapped
15 m for a lodging, 400–500 m² for the others. A guest house in a town house stays a town house.
Size alone is not enough in an old town, where a hotel, a school or a museum occupies a building
of the street: a footprint that is one of a row with no height mapped keeps its region's
exterior, and so does one that holds four other businesses or a second institution, since old
centers are often mapped a block to an outline (`BuildingUseEvidence.shared`).

The exteriors for uses are modern and flat-roofed, the same worldwide, so an old town keeps its own
even for a building that is a hotel, an office, a school, a theatre, a museum, a library or a town
hall outright. Which towns those are is the region's style's to say: one whose blocks keep pitched
roofs up to four storeys or more. Up to that height, and up to 4,000 m², a hotel or an office stays
the building the region chose and the public uses take the region's `civic` style. Taller or larger,
or where a region's blocks are flat-roofed already, the use's own exterior stands. Hospitals,
stations, sports halls, malls and skyscrapers are shaped by what they do and always have theirs.

What does carry over is the color of the deck. A worldwide exterior has one set of flat-roof colors,
and coverings differ by place: more than half of Hollywood's large roofs are coated white against
the sun, one in ten of Antwerp's. A building given such an exterior therefore takes its deck color
from the flat covering of the style its region had chosen for it (`applyRegionalDeck`, passed on as
`known.roof.color`, so near and distant looks agree). A color the map gives comes first, and only
flat roofs under the coated membrane are recolored.

A temple in East Asia is a precinct: thirty roofs of one kind, of which a map names one or two and
outlines the rest. Where a region's rules build temples a way of their own (a rule for the class
`temple` that does not also name `church`), the adapter labels the untyped halls round a named
temple `temple` too: freestanding buildings of 16 to 1,800 m² and no more than three storeys, within
90 m of a named one or 48 m of a hall already joined, out to 260 m, that no street passes within
14 m of and whose land is not marked as homes, shops, a school and so on. A hall comes off a path or
a yard and a house off a street, which is what tells them apart. It asks this at the finest tiles
only, where outlines are whole. The Japanese, Chinese and Korean, and mainland Southeast Asian
families have such a rule: timber or plastered halls under tall tiled roofs with deep eaves.

### Floating homes

Houseboats moored along a dock (Lake Union, Portland, Sausalito, Amsterdam's canals) arrive as
plain footprints drawn out on the water. The adapter reads a mapped building as a floating home
(`associateFloatingHomes`) when it is house-sized (30 to 450 m²; larger ones over water are
covered moorages and boathouse halls), at least three quarters of its corners and its middle lie
in a lake, river, canal or sea polygon of 2,000 m² or more (never a pool or a fountain), less
than a third of them on a `pier`, and two more such buildings lie within 40 m of it: floating
homes are moored in rows, while a lone small building over water is most often a boat lift's
canopy or a private boathouse. It is labelled `floating_home` (`FLOATING_HOME_LABEL`), takes the
pack's `molen.worldgen.use.floating_home` style when the pack has one, whatever its tenants, and
its request carries `waterline`: the height the host draws that water at, worked out as the
terrain's water surface is (`floatingWaterLevel`; the adapter's `water` option names the host's
offset and sea level, the Earth view's by default). A request with a `waterline` ignores the
ground under its outline. It stands on a rectangular float in the style's foundation material,
up to 1.15 m wider than its walls on each side (less round a narrow house) and reaching 0.8 m
below the water, whose deck is the style's
foundation height above it (clamped to 0.2 to 1.2 m), and everything it carries stands on that
deck.

### How tall an unmeasured building is

A basemap carries a height or a level count for about one building in ten, and in many towns
for none (of 37 town tiles surveyed in November 2026, 21 had heights on 2% of their buildings or
fewer). Storeys therefore come from four places, in this order:

1. **A mapped height.** The wall and roof fill it exactly; the style's storey height decides how
   many rows of windows that is, and the rows are stretched to fit. With levels besides (mapped,
   or read back out of a Protomaps height), the levels are the rows. Read as a measurement, the
   8 m the basemap writes for two levels was three of a Southwest house style's floors, and the
   11 m for three was four.
2. **Mapped levels.** That many rows, at the style's storey height.
3. **A dense-district prior** (`districtLevels`): an unmeasured block of 250 m² or more on ground
   that footprints cover by a third or more, on commercial land or none, rises from 3 toward 10
   levels as the cover does.
4. **The style's fallback** (`massing.heightFallback`).

The last two are guesses, and a guess is bounded by its surroundings. `measuredStoreys(tile,
size)` reads how tall a place is built from its own map: the storeys four in five of its
measured buildings stay within, once at least eight footprints of 60 m² or more carry a height
or a level count (a smaller one is a mast or a minaret). A level count is read as it is and a
height alone at 3.2 m a storey, so a street of two-level houses the basemap wrote as 8 m counts
as two storeys, not three. `guessCeiling` is that figure or the
region's ordinary block of flats, whichever is greater: the upper end of the fallback of the
style the region's rules give a block of flats, three storeys in the Cyclades and five in
Naples. The district prior stops at the ceiling, and every mapped building with neither a height
nor levels carries it as the request's `fallbackLevelsMax`, which the recipe applies to a
fallback in levels (a hall's fallback in meters is one tall room and is left alone). A use says
what a building is for, not how tall it is: the hotel style's own fallback is five to twelve
storeys, and without the ceiling five lodgings in Mykonos were drawn seven storeys or taller
and one in Chefchaouen twelve.
Dense ground alone is not a downtown either; a medina covers as much of its ground at two
storeys. Where a core's towers are measured, its unmeasured blocks still rise with them.

A mapped height is the wall's height, not always a count of floors. `shaftLevels(height, area)`
recognizes a shaft: a whole building of under 250 m² (the plate a regional profile asks of its
tower style) standing 20 m or more and five and a half times its footprint's side, as a bell
tower, a tower house, a minaret, a chimney or a lighthouse does. It is drawn with a tier of
openings every 11 m in its region's masonry. Divided into storeys, the Torre del Mangia (102 m
on 21 m²) was 29 floors of flats. A slender part of a larger tower is that tower's and keeps
its storeys, and so does a building whose levels the map counts. Levels read back out of a
Protomaps height do not count: they are tiered like a height alone, which is how most mapped
shafts arrive. A stack of stages is tested as one shaft, from its top down to the base stage's
plan.

A place of worship takes its region's `worship` style and a crown from its religion, which the
basemap carries as the POI's `kind_detail`: `worshipCrowns(religion, regionId, areaM2)` returns a
dome for Orthodox and Oriental churches (by region), a spire or a belfry for Western ones, a dome
and a minaret for a mosque, a stepped tower for a Hindu or Jain temple, and nothing for
traditions told by their roof and walls alone. A footprint from 25 m² is recognized when it
carries the POI's id or holds its point alone; a hall up to 3,000 m² when the point is the only
business in it. These are the commonest forms for a region, not a record of the building.

The pieces of one place of worship are one building: those that touch, each labelled one by a POI
or by the basemap's building kind (`church`, `mosque`, `temple` and the other `worship` classes),
take the largest one's style, materials and street. A mapped tower among them carries the crown
its use would have generated. That tower is a shaft, or a nearly square piece (no more oblong than
about 2:1) rising higher than the largest one, at least two and a half times its plan's side.
Its top stage gets a spire, a belfry's cap or a minaret's cone, by the same tradition and region
as `worshipCrowns` (`towerSpireShare`), and no spire, belfry or minaret crown is generated beside
it. A domed tradition's tower keeps its style's roof. A spire takes at most three fifths of a top
stage and two fifths of a tower of one piece. The regional `worship` styles have no floors. A
hall's storey is 9.5 to 11 m with one window to a bay, 5.5 to 7 m tall and 1.8 to 2.4 m up, so a
church is a tier of tall lights, two where it rises to a clerestory, not four floors of flats.
A storey count on a place of worship, the map's or a dense district's guess, counts ordinary
storeys of 3.2 m, as a distant shell reads it: it becomes the hall's height (unless one is
mapped), and the hall's storeys are fitted within that. A shaft's tiers are kept.

### Inferred buildings where outlines are missing

Earth views enable neighborhood building infill by default. `mountEarthView` and
`createEarthWorldgen` accept `buildingInfill: false` to disable it, or
`buildingInfill: { seed: 42, density: 0.7 }` to choose a world seed and keep fraction.
The lower-level renderer and tile generator opt in with the same option. The explorer exposes
`?buildingInfill=0` and `?infillSeed=42` for comparisons.

Infill makes one row of lots on each side of residential, minor and collector streets. Frontage
anchors repeat every 16 projected meters, with small gaps and varied widths. Every lot reserves an
unobstructed approach from its street to its entrance or garage; homes never form landlocked rows
inside a block, but for the packed quarters below. Visible ground-following paths and driveways connect the entrances to the roadside.
Separately mapped sidewalks move the building setback behind the sidewalk while retaining access.
Inferred homes without an attached garage also receive a simple driveway to the front of the
house when the corridor is clear. Garage approaches and paths connect to the roadside. Weighted
`lotFences` (`none`, `timber`, `masonry`, `rail`) select low decorative yard boundaries, including
some fully open yards. Front fences leave gaps around every path and driveway and stay behind
mapped sidewalks. Fences follow the terrain, exclude vegetation, use a cheaper shape with simplified
nearby buildings, and disappear on distant tiles. They do not add physical collision barriers. Yard choices use an
independent identity salt, so decorating a lot does not move or re-roll its house.
Mapped footprints, occupied landmark extents, other streets, water and incompatible land uses
such as parks, farmland, schools and parking exclude the entire parcel, including its approach.
Slopes above 0.3 or more than three meters of height variation also exclude it.
A named neighborhood outline excludes nothing, because it marks a place and not its ground. The
Protomaps basemap reports one as land use `other`, in place of any residential or industrial use
mapped on the same outline, so streets inside it are judged like streets without a land-use label.

Mapped residential, commercial and retail land-use polygons provide district evidence. Commercial
and retail areas select commercial styles and shopfront plans; residential areas select homes.
Without a land-use label, at least three nearby classified buildings with a 70% commercial majority
can select commercial use. Otherwise a dense network of at least three separate street corridors
establishes residential demand. Density considers streets within 240 meters and accounts for tile
edges: 650 meters of road in the full window, or 300 meters with explicit suitable land use.
Highways, paths, service roads, bridges and tunnels do not establish demand. Mapped buildings keep
priority in the shared rendering budgets.

Without a land-use label, the 650 meters are counted in local streets: `residential`,
`living_street`, or a `minor_road` with no finer class. A meter of any other street (an
`unclassified` lane, a `tertiary` or `secondary` road) counts as a third of a meter, so a
network of lanes and through roads must be three times as dense as a network of residential
streets before it reads as a neighborhood. A dense grid of collectors still does; lanes between
fields do not. Counted alike, they lined the countryside with houses: checked against Spain's
cadastre on the zoom-13 world package (November 2026), a fifth of the buildings invented round
Alicante and a third of those round Oviedo stood where under 1% of the ground is built. Any of
these streets still carries lots once the place qualifies, and mapped residential, commercial or
retail land use qualifies a place as before.

Streets alone cannot say whether a frontage is empty or only unmapped. Where a tile carries
built-up evidence (`TerrainSemanticTile.builtUp`, from a terrain package's `builtUp` grid; see
[terrain](terrain.md)), lots are invented only in blocks where the evidence exceeds what the
tile's own footprints cover by 0.15 of the ground. Blocks are the 2^n evidence cells nearest
480 m across (4 x 4 cells of a zoom-18 grid, a quarter of a zoom-15 tile), and a tile whose
blocks are all closed lays out nothing, which is also the cheapest path. `buildingInfill:
{ builtUp: { minDeficit } }` sets another margin and `{ builtUp: false }` ignores the evidence; a
tile without evidence is not limited. `createBuiltUpGate` returns the blocks, their evidence and
footprint shares for inspection.

The margin is a difference over blocks because of how such evidence errs. Measured on zoom-15
tiles against three cadastres with GHSL's 100 m built-up surface (November 2026), the layer reads
villa suburbs and bare dry ground several points higher than the footprints there. On a map
holding 98% of Alicante's real buildings, ungated infill invented 50,700 more, under 2% of them
on a real building. Asking that footprints stay under half the evidence in each cell still left
22,000; the block difference leaves 1,200, and 115 of 21,500 round Oviedo. On a map holding 15%
of Bogotá's buildings it keeps 96% of the 77,600 invented there, of which 92% stand on a real
building. Generating the two Spanish study areas takes a third less time. The price is that a
sparse place with no footprints at all (evidence near 0.10) stays empty.

A house in a yard is one street pattern among several. The regional house style's optional
`lots` says how the lots it invents line a street: `rows` is the share of blocks built as rows,
fronts wall to wall at the back of the footway; `units` how many fronts stand to each 16 m of
frontage (three is a 5.3 m tube house, one a 16 m front); `setback`, `depth` and `levels` their
ranges; `gap` the share of frontages left open; `compact` fills a detached lot's frontage
close to the street; and `upper` is the share of houses in yards with a second storey (default
0.3; a block leans one way by up to 0.15 either side, and the US Southwest's is 0.12). A block
of 128 m is rows or yards as a whole, so one street keeps one
pattern, and within a row the storeys and rear walls step from house to house while the fronts
hold the street line. Each front is its own building with its own door and path, its side walls
are party walls (`partyEdges`), and its style is the one the region's rules give the label
`terrace`. The default catalog builds rows in most of the world: a Moroccan medina, a British
terrace, Hanoi's tube houses and a Mexican street of continuous fronts are not suburbs. North
America, Australia and the Pacific keep houses in yards.

Blocks of rows may also have **rows behind the street's own** (`BACK_ROWS`), one behind the other
across courts of 3 to 6 m: one row where the built-up evidence has 20% more of the ground built
than the map, two from 27% and three from 35%. A walled quarter is houses from lane to lane, and
some of the largest are hardly mapped: satellites have 33 to 43% of old Yazd, Kashan and Isfahan
built and the map 2 to 6% (December 2026), and a row to each street left them rings of houses round
bare ground. The same blocks have houses along their **lanes** (`LANES`: footways, pedestrian ways,
alleys and service lanes), wall to wall and about 4 m apart, since those are the streets of a quarter
older than cars: one zoom-15 tile of Fez has 27 km of them and 5 km of streets. A lot on a street
comes before one on a lane, and both before a row behind; all give way to whatever is mapped. A
suburb's paths still run between back gardens, and a tile without evidence has only its streets' lots.

The regional style's optional `lotPlans` weights select reusable, resizable plans: `cottage`
(recessed porch), `ranch` (L-shaped), `front-garage`, `side-garage`, `courtyard`, `compact`, and
`shopfront`. `createLotBuildingPlan(shape, width, depth)` is exported by worldgen's kernel for
other procedural authors. Plans use local +Z inward from the frontage and return entrance anchors
and an optional attached garage. Garages have their own single-storey mass and broad door.
These plans only supply missing outlines; existing mapped outlines remain authoritative.
The Southwest pool favors stucco, ceramic tile, ranches, courtyards and garages; the North American
pool used in Washington favors siding and asphalt shingles. Other regional pools use their own
materials and plan weights, with conservative cottage/ranch/compact forms when no style defines a pool.

A versioned seed and geographic frontage anchor determine each home's identity, footprint and floor
count; that identity seeds its architectural appearance. Unloading and revisiting unchanged map
data reproduces the same buildings, including through the worker path. Feature order and road
direction do not reshuffle them. Reducing density retains an unchanged subset; generation settings
and exclusion geometry participate in cache keys. Records carry the `inferred` label and an
`infill:v3` identity; they are visual estimates, not recovered footprints or verified addresses.
Changes to source data, styles, seed or algorithm version can change the result. The frontage-based
v3 algorithm regenerates older layouts once; subsequent visits reproduce the new layout.

Infill uses detailed footprints at the finest two terrain levels and skips generalized
building data. The level below the finest is filled only where its tiles are zoom 14 or finer;
the finest level is filled down to zoom 13, so a package whose finest tiles are zoom 13 (a
planet-wide release that keeps its detail levels few) still invents the houses of the streets
around the camera. Inferred lots are capped at 3,072 per tile, and a tile larger than zoom 14 may
hold as many for each zoom-14 tile's area (12,288 at zoom 13), before shared rendering budgets.
A zoom-13 tile is costly to fill: a dense town tile lays out about 6,300 buildings in 0.6 s of
worker time and takes about three times as long to generate as it does without infill. The batch
draws at most `maxBuildings` (4,000 on the finest level at Balanced), mapped buildings first and
then invented ones largest first, so a tile that invents more loses its smallest garages and row
units. Where mapped footprints alone fill that budget, as in a downtown, a request that draws
buildings invents none; scatter-only requests still lay out every lot, so plants keep off them.
Entire parcels stay inside their owner tile, leaving a small margin at tile edges. A neighboring
halo participates in corner-lot conflict resolution. Coverage depends on the roads and exclusions
available in that tile. These are synthetic lots, not surveyed parcels or zoning; missing land-use
data can still allow buildings on genuinely vacant land. Industrial land remains excluded.
The same inferred footprints and approaches exclude vegetation in scatter-only requests when the
source supplies matching semantic layers.

### Inferred trees around homes

Atlas region bindings and the worldwide default accept `treeFillFactor` from 0 to 1. The
shipped atlas uses 0.35 in North America, overridden by 0.9 in the Pacific Northwest and 0.3 in
the Southwest; South Asia uses 0.6, Japan 0.3, the Iberian Peninsula 0.35 and every other region
0. These are configurable visual priors, not measured canopy percentages or a global climate
dataset. Fill is resolved at each home's location, including region edges.

Iberia's value is a floor that was checked, not a measurement. Against orthophotos of Alicante
and Oviedo (November 2026) a fill of 0 left low-rise districts nearly treeless: tree crowns over
0.5% of the unbuilt ground among Alicante's houses and villas, where 10% of it is green. At 0.35
they cover 3.6% there and 12% among Oviedo's houses (70% green, most of it pasture), and no kind
of neighbourhood in either city is planted more heavily than its photograph. The two cities
differ too much for one number to be right in both.

For complete low-rise footprints of 45–700 m², the Earth adapter adds an irregular yard patch
roughly 18–26 meters beyond the home. Explicit house classifications qualify; small untyped
buildings also qualify when land use does not contradict residential use. Known commercial
buildings, elevated parts, tall buildings, and generalized or source-clipped footprints do not.
No residential land-use polygon is required. Unknown parcels and driveways cannot be recovered
from absent data, so this remains an estimate of open space.

The patch and its tree acceptance/species/size use a named `yard-trees` stream of the building
seed. The shared world grid supplies candidate positions: overlapping yards have one stable
owner per cell, feature ordering does not reshuffle trees, and lowering fill or detail keeps
surviving instances unchanged. The serialized scatter polygon carries its optional uint32
`seed`. Existing unseeded scatter retains its previous placements.

Mapped woodland, parks, parking, playing fields, farmland, barren ground, and other incompatible
land cover are cut out before planting. Road, building, water, and mapped-tree exclusions still
apply, as do slope/altitude limits and instance budgets. Neighboring buffered footprints
participate even when their building mesh belongs to another tile; trees emit only inside the
current tile. Coverage still depends on the footprints supplied in the source tile buffer. When
a terrain package declares `features.buildingDetail`, classification and building rendering share its
detailed footprints and mapped trees. The same depth limit and missing-coverage fallback apply
to both; water rendering does not wait for building detail.

The dedicated `home_canopy` scatter rule controls species, spacing, setbacks, and detail tiers;
custom packs opt in by supplying this rule label. Species use the tile's regional scatter set,
as with other vegetation. House infill runs in scatter-only worker requests and uses the same
instanced vegetation and camera LOD as forest scatter. No individual tree records are required.

A supplied building height is the total ground-to-top envelope, including the roof and any
minimum height. Roof geometry fits inside it instead of being added above it. Roof props may
project above that envelope. Parts spatially contained in an outline replace the covered area;
uncovered areas of the original outline remain. Related pieces receive a shared `groundOutline`
for fitting their platform to terrain, and raised parts retain their minimum-height clearance.
Containment is a spatial inference because stock Protomaps does not publish parent relation IDs.

### Street trees

Built-up streets get a row of trees along each side, behind the sidewalk or in the planting strip
beside a mapped one, or in pits in the sidewalk where buildings stand at the back of the walk. The Earth adapter plants them with the scatter pass (`streetTreeRequests` in
`@bendyline/molen-worldgen-earth/kernel`) on sites from molen-terrain's `planStreetTrees`, which
the surface reads too, so its poles and curbside cars keep clear. Each site's species comes from
the region's ecology: the broadleaves and palms at least 5 m tall that its `street_trees`, `park`
or `home_canopy` rules grow there, with the planted street forms (`street_*`, `avenue_*`)
favoured, one species to each finest tile (a pit takes its tile's row species). Where the ecology grows no such tree, or a view has no
regional ecology, there are none.

Street trees are prop requests placed ahead of the scatter: at most 25% of a finest tile's
`maxInstances` and 15% one level coarser, where 40% of the sites are planted (the same trees, in
the same species, as the finer tile). Coarser tiles have none. Like any point placement of a model
the scatter also plants in the tile, they are drawn in the scatter's set for that model, so
street trees of a species the yards grow add no batch of their own. The sites drop any that land on an
[inferred home's](#inferred-buildings-where-outlines-are-missing) lot or driveway. Turn them off
with `features.streetTrees: false` on the batch adapter, or `streetTrees: false` on
`createWorldgenSemanticRenderers` and `createEarthWorldgen`. Spacing, setbacks and clearances are
in [Surface rendering](surface-rendering.md#street-trees).

### Golf courses, cemeteries and sports pitches

A map names these places but does not carry what makes them recognizable, so the Earth adapter
lays that out. `prepareLandSites(tile, geometry)` from `@bendyline/molen-worldgen-earth/kernel`
returns the tile with extra land cover after its own, and `landSiteProps(tile, geometry)` returns
point placements. The renderers and the batch adapter call both; a custom pipeline calls them the
same way. Everything is a visual estimate: it reads as the place from the air and on foot, and is
not the surveyed course, the real graves or the pitch as it is painted.

| Mapped land | What is added | Detail levels |
| --- | --- | --- |
| `golf_course` | `golf_fairway`, `golf_green`, `golf_tee` and `golf_bunker` ground | Fairways and greens on the finest three levels, tees and bunkers on the finest two |
| `cemetery`, `grave_yard` | Headstones: tinted `builtin:box` placements in rows | Finest level |
| `pitch` | `sports_turf`, `sports_court`, `sports_blacktop` and `sports_dirt` ground, `sports_line` markings | Ground on the finest two levels, lines on the finest |

Golf holes sit on a fixed world grid of squares 640 projected meters across. Each square holds
parallel corridors at least 70 m wide, running east-west in some squares and north-south in
others, and each corridor holds holes end to end: short, medium and long ones, each with tees, a
fairway that doglegs a little, a green in a collar of fairway-height turf, and greenside and
fairway bunkers. The layout is clipped to the mapped course and kept off its mapped water, woods,
sand and buildings. A green, tee or bunker is drawn whole or not at all; a fairway may end at the
course boundary. The rough is the course's own grass. Because the grid is anchored to the world,
not to a tile, every tile, level and visit draws the same holes. A third argument `{ seed }`
re-rolls them, and the headstones; the built-in renderers use seed 0.

Headstones stand in sections 64 projected meters across with grass lanes between, in rows 5 m
apart, 2.4 m from stone to stone. One section in eight is open lawn and the rest are 30–90%
occupied. Most stones are upright slabs, a fifth flat markers, a few tall monuments, in five stone
colors. Stones stay 2.5 m inside the boundary, 1.5 m from buildings and water, and clear of roads,
drives and paths; they may stand under the cemetery's mapped trees. A tile draws at most 3,000:
past that, whole sections stay lawn so the others keep their rows. Each stone belongs to the tile
its base is in, and `ModelPlacementRequest.color` (sRGB red, green and blue in 0–1) carries its tint.

A pitch's game is read from the outline's size and shape:

| Outline | Read as | Markings |
| --- | --- | --- |
| Rectangle 85–130 m long, at least 1.9 times its width | Football field | Boundary and a yard line every ten yards |
| Other rectangle 45–130 m long | Soccer field | Touchlines, halfway line, center circle, penalty and goal areas |
| Rectangle 20–45 m long, over 31 m or at least 2.05 times its width | Tennis court | Doubles court, singles sidelines, service boxes, net |
| Other rectangle 20–45 m long | Basketball court | Boundary, center line and circle, keys, three-point arcs |
| Rectangle 10–20 m long | Court | Boundary |
| Near-square fan filling 68–90% of its bounding rectangle | Ball diamond | Skinned infield, foul lines, and from 70 m foul lines a grass infield and mound |
| Anything else from 45 m long | Field | None |

A rectangle under 10 m long, or any other small outline, is left as the map has it.

Markings are each sport's standard dimensions, scaled down where the outline is smaller. Home
plate is where the two long edges of a fan would meet, so a backstop that cuts that corner off
does not hide it. A pitch the source cut at a tile edge cannot be measured, so both tiles draw
their piece as turf; the tile that holds a diamond's home plate adds the infield when all of it
fits inside that tile. A court cut that way is turf too.

Palettes name the added classes like any other land cover. `LAND_SITE_COLORS` supplies defaults
under the pack's and the host's colors: irrigated turf keeps one green in every habitat, so a
desert course is green fairways in tan rough. Added ground has crisp edges, and no vegetation rule
plants on it unless a pack names its class.

### Container terminals

A port's container yard is rarely mapped as more than an outline, and a basemap's land use often
carries no port at all, so `containerYards(tile, geometry)` from
`@bendyline/molen-worldgen-earth/kernel` lays one out from what a tile does say. It returns
container stacks as tinted `builtin:box.containers` placements and quay cranes as `builtin:box`
beams (`props`), and the blocks as rings (`exclusions`) that plants keep off. The batch adapter calls it at the finest level, on the
mapped tile, so a building request and a scatter-only one agree; stacks take at most two fifths of
the tile's instances (`maxStacks`, never more than `MOST_STACKS`, 4,000), and past that whole
regions of a yard stay bare. `tileQuays(tile, geometry)` returns the quays it found.

| Step | Rule |
| --- | --- |
| Quay | A straight edge of a water polygon of 3 ha or more: 150 m of shore within 4° and 3 m of a line, with water 100 m out from it (a basin or the sea; a canal is no berth) |
| Yard | Within 420 m of a quay on its land side: ground the tile names a port (`port`, `harbour` or `container_terminal`, as class or subclass), or unmapped or `industrial` ground whose built-up evidence (`TerrainSemanticTile.builtUp`, read over land) is 30% or more and 18 points above the mapped footprints' coverage. Never ground under another mapped use, nor within 45 m of a residential street |
| Rows | Containers end-on to the quay, 2.75 m apart, 30 rows to a block and a 10 m lane between blocks. Each row is laid inland from a 34 m apron slot by slot: a mapped way or building is a lane, four boxes without one are followed by a 15 m lane, and the row ends at a public road (motorway, trunk, primary, secondary, tertiary) or past 30 m that is not yard. A block with fewer than 12 slots of yard in all its rows (a lot by the shore) stays bare |
| Stacks | One box per stack: 2.44 m wide, 12.19 m long (or a pair of 6.06 m), 2.59 m a tier. A region of a yard about a block across is 80–100% full (one in twelve empty) and stands 2–4 high, three stacks in ten one higher or lower. A dozen weathered line colors, white and grey commonest. Drawn as `builtin:box.containers` (below) |
| Cranes | Every 85 m along a quay where the tile's own ground behind is yard, three in five stations: legs 30 m apart across the apron and 17 m along it, a boom 40 m up reaching 52 m over the water and 26 m behind, an apex, a machinery house and a trolley, in one of four liveries per 1.5 km of quay. Beams stand on `ModelPlacementRequest.lift`: world units above the ground sampled at `at`, so a beam keeps one height over a shore |

Rows and crane stations sit on a lattice along the quay, at a fixed projected pitch from a world
origin and turned to the quay's direction rounded to 2°; each block measures inland from the quay
line at its middle. Two tiles of one terminal draw the same rows, and every stack, crane and beam
belongs to the tile its base is in. A third argument `{ seed }` re-rolls fill, heights, colors and
liveries.

A tile's own water reaches only the source's clip buffer past its edges (about 15 m), so the yard
behind a quay in the next tile would find no quay. The third argument's `around` carries what the
tiles around say, in the tile's frame: `containerYardsAround(geometry, neighbours)` moves each
neighbour's own `tileQuays` and `tileYardFences` (its public roads) into it, and keeps those that
reach. The quays are the ones the neighbour lays its own yard from, so its rows carry on across
the edge, and its public roads end a walk from them as the tile's own do. `mayHoldContainerYard(tile)`
is the cheap test of whether to gather them (a port, or built-up evidence of 30% somewhere). The
batch adapter passes `SemanticAdapterOptions.yardsAround`; the worldgen renderers gather it for a
finest tile from the feature tiles a host hands them (`WorldgenRendererOptions.neighbourTiles` or
`setNeighbourTiles`; the Earth view passes terrain's `TerrainPackageSemanticLayers.featureTiles`),
working out each neighbour's quays and fences once per decoded tile. Across the edge a tile knows
only those: a walk from a neighbour's quay crosses that tile's ground as yard by the evidence at
this tile's edge until a fence, so a block straddling the edge may meet the neighbour's rows a few
meters off where the neighbour shifted its rows round its own buildings.

`builtin:box.containers` is the unit box drawn as a stack of shipping containers (worldgen's
`containerStackMaterial`, WebGL): its width is one container's and its height a whole number of
tiers, each `TIER_OVER_WIDTH` (8 ft 6 in over 8 ft) of the width, so the tier count is read from
its proportions; its local z is the container's length. Each tier shows its top and bottom rails,
every tier below the top wears a paint of its own (one of `CONTAINER_PAINTS` or the stack's color,
lighter or darker), the long walls their corner posts and corrugation and the ends their door
frames, meeting line and locking bars. The top keeps the stack's color, so a yard from above is
what its placements say. Every line is filtered by the pixel and fades below one, and the rails are
balanced by lighter wall so a far stack keeps its mean. It is one draw and 12 triangles a stack as
before; the cost is a few arithmetic operations per container pixel.

What it reads as: from the air a terminal's colored stripes, its lanes and its row of cranes, and
from a truck lane walls of boxes and gantries against the sky (Shinagawa, Tokyo, mapped with no
land use; Harbor Island, Seattle, mapped `industrial`). Stacks and crane legs are solid to walkers
and vehicles, as every box placement is. Limits: a host that passes no `around` leaves ground beyond
its tile from a quay (more than the source's clip buffer away) paved; a quay two tiles away is
never read (a zoom-15 tile spans the 420 m reach up to about 68° of latitude); coarser tiles draw
no containers.

## 8. Budgets and quality

`worldgenTileBudgetForQuality(quality, levelBelowMax)` caps buildings and vertices per tile. The
numbers are sized for real footprints: a zoom-15 suburb puts 800 to 1,600 houses in a zoom-14
tile, and a downtown about 1,700 footprints and parts.

A batch spends its budget in priority order, largest footprints first. That suits a view from the
air; for someone on the ground the buildings that matter are the nearest. `WorldgenBatchInput.focus`
(`{ x, z, radius }` in the buildings' frame) queues the buildings within `radius` of a viewer
nearest first, ahead of every other, so the same budget details and opens the doors of what the
viewer can walk up to. The Earth renderers set it themselves, with or without interiors: once the
position passed to `updateInteriors` is within 25 m of the ground and moving at a walk, the finest
tiles within 90 m are regenerated round it, and again each 36 m it moves (never while it is inside
a building, and the tile shown stays until its replacement is ready). In a dense Seattle tile of
1,091 buildings, where the largest 75 were detailed, that details the nearest 148, out to 140 m.
A driver gets the same further apart: from 10 to 34 m/s the buildings are chosen round a point
four seconds ahead along the car's travel (at most 100 m), and again after six seconds of it, and
only the tiles within 40 m of that point are regenerated. `focusViewer(position)` gives the
renderers a driver's position without streaming interiors round it. At a five-second step and a
90 m reach a street driven at 15 m/s showed half as many frames again over 33 ms as with nothing
chosen; at these it showed a tenth more.
A focused batch also keeps half of `maxBuildingVertices` from the buildings outside its focus
while the passes below reserve walls, roofs and simplified facades, so a batch with more
buildings than its budget has walls for still details the nearest: in a 3 km tile of 11,558
buildings, none of which had been detailed, 142 round a walker were. The rest of the tile then
has more stand-ins. First every building gets
walls and its roof shape (the style's coarsest tier); only when even that does not fit does a
building become an instanced stand-in. Then buildings gain a simplified facade while it fits, then
the largest (`detailedCount`) gain full detail. The simplified facade preserves the authored
footprint, roof shape and, where the active style tier permits them, a window on every floor:
walls with up to three bays keep their real windows, and longer walls draw each floor's punched or
grid windows as one strip whose window texture repeats once per bay, four vertices a floor and
wall. Budget tiers keep their building's textures: a shell or a simplified facade is drawn in
its style's siding, render, brick, stone and roofing, since a texture costs no vertex. Each
textured surface is a material group, and a batch has `maxMaterialGroups` of them: six stay for
the flat colors, and the rest go to the textured surfaces that cover the most of the batch,
chosen before anything is built. A building's walls and windows count by its wall area and its
roof by its plan (the foundation and trim of the buildings that will be detailed count too), and
a building round a viewer on the ground counts eight times over. Every building, detailed or
not, then draws each surface in its texture where that group was chosen and in its vertex color
where it was not, so what goes flat in a crowded district is its rarest roof covering or window
and never a whole house. (Handing groups to whole buildings first come first served left a
quarter of central Honolulu's buildings and two fifths of Los Angeles's flat, and could leave a
batch no group for any window once its shells' walls and roofs had taken them.) A batch
with fewer than 12 groups (Economy's 8) keeps the older order: budget tiers flat, textures for
the detailed buildings alone, first come first served. Interior
openings come with full detail only: cut into every budget facade they would cost a crowded
neighbourhood its windows. High admits 24 material groups at the finest level and Balanced 22,
including the flat
fallback slots. The fallback omits raised window surrounds, trim bands, overhangs, separate
foundation meshes, and roof props. Simplified and coarse buildings extend their walls below the
lowest sampled ground, keeping roofs and windows level without gaps on downhill sides or extra
vertices and draw calls. Stand-ins do the same; intentionally elevated `minHeight` parts retain
their clearance.

Stand-ins are instanced: one `builtin:box` each (set `buildings:box`), and for a pitched building
a `builtin:roof.gable` on top of it (set `buildings:roof.gable`), ridged along the longer side.
The box is then the walls, in the wall color, and the roof has the roof's. The roof is a second
instance so that it can stand as high as the building's own roof would: the style's slope times
half the plan's depth (`distantRoofHeight`: the two slopes of a gambrel, a mansard's low skirt, a
deck on a plan too deep for a ridge, nothing where the style leaves such plans flat), and at most
0.4 of a mapped height, which is ground to ridge. A single shape whose roof was a fixed share of
its height drew a two-storey house at 45 degrees and a six-storey block at 60 in a region whose
styles ask for 17 to 26, and drew its walls in the roof's color. From the air a neighbourhood of
stand-ins reads as its roofs. `buildingBoxGeometry(modelRef)` returns the shared geometry for
either; `builtin:box.gable`, the old single shape, remains as a prop model. A host that makes
stand-ins itself calls `roofStandIn(box, look, height, measured)` for the same roof, or
`standInPlacement`, which does. Buildings beyond `maxBuildings` are stand-ins too, up to
`maxStandIns` (default 0, which omits them; `worldgenTileBudgetForQuality` sets 8,000 to 24,000 on
the finest level and 24,000 to 60,000 behind it): a 1.2 km tile of central Bogotá holds 10,600
footprints against 6,000 buildings at High, and the 4,600 smallest were missing. Once 48
buildings in a row have not fitted the vertex budget, the rest of a batch become stand-ins
without their walls being built first and thrown away.

A flat-roofed stand-in has its roof's color too. Its box is then `builtin:box.walls`, the box's
four sides with no top or bottom (set `buildings:box.walls`), under a `builtin:roof.flat` cap in
the roof's color (set `buildings:roof.flat`), so a dark membrane roof or a pale gravel one reads
from above as the full building's does. `roofStandIn` and `standInPlacement` give such a box its
`roofColor`; a box without one stays a single `builtin:box`. On WebGL, stand-in walls show their
storeys (`standInWallMaterial`, applied by `createInstancedPlacements` to building stand-in sets,
not to props drawn as boxes):

- **The band.** A darker band where each 3.2 m storey's windows are, and lighter wall between
  them, in proportions that keep the facade's mean color, so a district of stand-ins keeps its
  brightness.
- **The fade.** The band fades out once a storey spans less than about a pixel, so distant walls
  draw their plain color instead of shimmering.

The band is a few lines in the wall shader and costs no geometry or draw calls.

A dense tile behind the finest level is mostly stand-ins: a 2.4 km tile there draws 3,800 of
35,000 footprints as buildings at High. The Earth adapter therefore works up in full only as
many footprints as the vertex budget could draw at all (`maxBuildingVertices / 24`, the largest
first, and every building a host placed) and makes the rest stand-ins itself, from each outline
and its style's look: `standInPlacement` boxes an outline along its longest edge, a
`DistantLook` now carries the style's `height` and whether its roof is `pitched`, and
`WorldgenBatchInput.standIns` takes the boxes as given (no style, analysis or record; counted in
`buildingsIn` and `buildingsBoxed`). That tile fell from 3.9 s and 5.3 GB of allocation to 2.2 s
and 2.7 GB, with the same buildings and boxes. The finest level is never split this way: a viewer
may stand beside any of its buildings. A worker pool also bounds the footprints it has in flight
(`POOL_FOOTPRINTS_IN_FLIGHT`, 36,000: three dense finest tiles or one tile of the level behind),
because a worker's heap grows with its tile's footprints and every isolate of a tab shares one
4 GB limit. The most urgent tile waits for room; ordinary towns never reach the bound. Quality and
detail remain tile-based, not camera-distance updates per building. `worldgenBuildingCellSize`
batches the finest level's buildings into 512 m cells and coarser levels' into 1024 m cells, since
each cell is a draw.

Generation is cooperative: the renderer yields between chunks of both reservation and detail
work, and aborts when a tile is evicted. The explorer HUD reports buildings, boxes, and generation
time per tile.

Detail tiers come from the level below the finest (tier 0 at the finest level, 1 one level
below, ...) plus one at economy quality. A style's `lod.tiers` say which features survive each
tier: roof shape, roof features, facade windows, facade bands, props; beyond the last tier the
building is a stand-in. `maxMaterialGroups` caps the mesh groups (draw calls) of one batch:
the surfaces whose groups it has no room for are drawn in vertex colors, and
`stats.materialsCollapsed` counts the buildings with any such surface (see the reservation
passes above for which surfaces keep their textures).

Scatter is bounded the same way. `maxInstances` caps the props of one batch as a whole (the
sampler thins uniformly across rules by the same acceptance draw, so a tighter budget is a subset
of a looser one) and `maxInstancesPerRule` caps one rule. The tile budgets shrink both with the
detail level: a tile one level below the finest covers four times the area with a fraction of
the instances, two levels below keeps a sparse hint, and coarser tiles carry no props. Visible
cells draw only their active LOD; keep `maxPropModels` small because each model needs a draw per
visible cell. For the same reason a point placement (`props` on the batch) of a model the scatter
plants in the batch joins the scatter's `scatter:<model>` set rather than standing in a
`mapped:<model>` set of its own. The per-tile placement budgets still bound the resident instance data. Balanced quality
allows 6,000 nearby placements, 2,400 one level below, and 800 two levels below. Economy uses
2,200 / 800 / 200; high uses 9,000 / 3,600 / 1,200. Ground cover has its own budget on the finest
level only: 6,500 placements and 7 models at Balanced, 10,000 and 10 at High, none at Economy.
Planted ground (the `garden` layer) has 5,000 placements and 9 models at Balanced and 9,000 and
14 at High on the finest level, a few hundred one level below, and 700 and 3 at Economy.
The forest rules fill nearby crowns while
understory is limited to the finest tier; parks and yards retain lower densities and all
placements retain road, building, and water clearances.

## 9. Wiring it yourself

```ts
import { loadStylePack } from '@bendyline/molen-worldgen/client';
import { createRegionResolver, createWorldgenSemanticRenderers, loadRegionAtlas } from '@bendyline/molen-worldgen-earth/client';

const { pack } = await loadStylePack('/worldgen/default/');
const atlas = await loadRegionAtlas('/worldgen-earth/default/world.atlas.json');
const regions = createRegionResolver(atlas, { metersPerUnit });
const worldgen = createWorldgenSemanticRenderers(pack, { atlas, regions, metersPerUnit, quality });
const layers = await createProfiledTerrainPackageSemanticLayers(pkg, {
  baseUrl,
  landcoverLayer: { renderer: worldgen.classification },
  featuresLayer: { renderer: worldgen.humanFeatures },
});
```

## 10. Off the main thread, cached, and queryable

`createWorldgenSemanticRenderers` takes a `generator`: by default tiles generate on the calling
thread in cooperative chunks; `createWorldgenWorkerBridge(worker, { pack, atlas, metersPerUnit })`
sends each tile (semantics, geometry, a transferable height grid) to a Worker that runs
`installWorldgenWorker(self)` from `@bendyline/molen-worldgen-earth/worker` and hands back
transferred buffers; aborting a tile cancels its generation between chunks. Both paths sample
the ground through the same height grid, so their output is byte-identical (a test asserts it).
A `cache` (`createWorldgenTileCache`) keeps generated tiles in CPU memory keyed by pack, atlas,
quality, features, and address, so a tile that leaves and re-enters residency is uploaded, not
regenerated. The explorer enables this worker by default; `?worker=0` selects the in-thread diagnostic path.

Land-cover polygon draping and vertex welding also run in a separate worker in the explorer.
`createTerrainLandcoverWorkerBridge` (terrain client) supplies the renderer’s `landcoverGenerator`;
the host’s worker entry calls `installTerrainLandcoverWorker`. It transfers an independent copy of
the height samples and returns indexed geometry, preserving the rendered terrain grid. Only one
job runs at a time in this worker; cancelled queued jobs are skipped. Road/parking construction
also uses a dedicated surface worker in the explorer. Archive decoding, scene assembly, and GPU
uploads still happen on the main thread.

A change of level in a `ScreenSpaceLod` dissolves over `fadeMilliseconds` (default 400, 0 for
a cut). Buildings and other models a host builds at several levels use this class. Both levels
draw for the length of the fade, the old one fading out and the new one fading in through
screen-door twins of their materials. The twins draw complementary halves of a fixed dither
pattern, so each pixel shows one level or the other, and nothing is sorted or blended. A level
asks for its twins ahead, every half second until they are built, and a change before they are is
a cut. A fade the camera turns back from ends at once on the level it wants. Instanced
vegetation swaps geometry within one batch, so its individual changes remain cuts. Earth
spreads those changes across cells with a deterministic 6% variation in the projected
threshold. Prepared opaque standard materials can dissolve on WebGPU as well as WebGL.

A shared `lodPolicy: ScreenSpaceLodPolicy` enables projected-screen-size LOD for vegetation and
buildings. Instanced vegetation measures the camera's distance to each batch's bounds, not to its
bounding sphere: a tile-wide batch's sphere reaches hundreds of meters above the canopy, so an
aerial camera would otherwise draw every plant in the tiles below at near detail. A level with no
leaf cards (a tree's distant level, rocks and props) draws with an opaque twin of the alpha-tested
scatter material: a shader that can discard switches off hidden-surface removal on tile-based
GPUs, so a distant forest drawn with the card material shaded every layer of crowns behind the
first. For the same reason a level drawn with cards hands over to the next at a quarter of the
projected error its geometry alone would allow (a crown's cards overlap several deep), and the
distant level neither casts nor receives sun shadows. In place of the shadows it does not
read, the WebGL scatter material shades a plant's crown as one among its neighbours while the
sun's shadows are drawn: the top in the sun, the rest in shade, more so the lower the sun. From
the air the distant level starts a few hundred meters out, and without that the trees near an
aircraft were a dark disc among bright ones. Leaves also let sunlight through: every
foliage surface glows with about a quarter of what its color reflects (`LEAF_THROUGH`), in full on
leaves turned from the sun and less on those facing it. With real leaf reflectances (4 to 8%) the
shaded side of a crown otherwise had only the sky's fill and drew nearly black. With the policy's `distantShadows` the distant
level casts as well (and still receives none; the horizon level below never casts), so the
ground past the near trees carries tree shadows too. That draws every tree out to the horizon
level into the shadow map: over a wooded town at High detail 350 more draws and 0.85 million
more triangles a frame, and 1.9 ms more main thread, so it is off unless a host turns it on.

On WebGL, plant sets at their distant levels can be drawn together. Build the sets that stand on
the same ground with one `origin` (and one `cellGrid.corner`, so that their cells line up), add
them to a `PlacementSetGroup` and call its `mergeDistant()` before the group is first drawn. Each
cell then has one more batch, which draws every set whose distant level the camera is far enough
for, while nearer sets draw themselves. The sets share one buffer of instances with it, so it
costs eight bytes a plant, and its shader reads the distant models' vertices from a small texture.
The semantic renderers do this for each tile's plants. Sets with a material other than the scatter
material, with `vanishPixels`, or on WebGPU stay as they are. Plants drawn together cast no
shadows, so `distantShadows` turns merging off, as does the policy's `mergeDistant: false`, which
a renderer that ignores three's `onBeforeCompile` needs.

`createInstancedPlacementLod` takes an
optional fourth, horizon model (`ModelLibrary.prepare(ref, 'horizon')`): a conifer's far level
keeps three plain skirts, so a stand of firs is not a field of cones from a few hundred meters,
and hands over to the one-cone horizon model where 2.5 m of error fits the budget (about 930 m
at 2.5 pixels on a 1080-line view). A broadleaf or mangrove tree in leaf, 2.5 m or taller, has
one too: its far crown with fewer faces and no trunk (30 triangles for 56), reaching a little
further and a little lighter so that a wood keeps its cover and tone where the two levels meet.
For every other model the horizon model is the far model and adds no level. That handover reads the policy's `horizonPixelError` (default
`maxPixelError`): a host that relaxes `maxPixelError` with camera height, to shed leaf cards,
keeps `horizonPixelError` at its base value, or every conifer under an aircraft is the cone. A
batch within a quarter of a handover's distance asks for the material across it, so its shaders
are built by the time it gets there. A level drawn with leaf cards costs the screen its cards
cover, layer on layer, in the view and again in the sun's shadow map (the lighting is the lesser
part: the same crowns drawn unlit took the same GPU time), and two things keep that to the crowns
that need it. With `detailCells: { size }` a batch at a level that draws cards is drawn as one
batch per cell of that many meters, each cell choosing its own level, and is the single batch
again from its first level without cards: a batch shows one level for all of its plants, measured
from its nearest point, so a camera at the edge of a quarter tile of forest drew every crown in it
with cards. The semantic renderers pass 160 m. And a batch whose crowns cover more than half of
the ground it spans (closed forest: 0.9 to 2.3 in a quarter tile of rainforest, measured over a
hectare at least so that a few street trees are never dense) keeps less of its card levels' reach
in proportion, down to 0.3 of it: beyond the nearest trees a closed canopy reads the same drawn as
solid crowns, while a park's or a street's trees, each seen whole against the ground, keep theirs.
Over forest east of Belém at Balanced (2560 x 1330, an NVIDIA laptop GPU, 100 m up) the crowns
drawn with cards went from 10,300 to 1,500 and the GPU's frame from 43 ms to 12-23 ms; in a low
flight across it, from 46 ms to 25 ms. With `vanishPixels` a batch stops drawing
once its largest instance spans fewer pixels than that from the batch's nearest point (15%
hysteresis): the semantic renderers pass 1.5 for street props and signs, which from a few
kilometers were a draw each for a pixel or less, but not for plants, as a distant forest is the
sum of its trees. A set whose batches can draw nothing for the view camera (each too small to
see, or a model that is near detail only and out of its reach, as most of a garden's species
are) leaves the scene's walks altogether, where each batch used to be visited every frame to hide
its mesh again: the object `createInstancedPlacementLod` returns decides that for its batches,
and a `PlacementSetGroup` holding several sets decides for all of them before three visits any,
so such a set costs a frame nothing. What is drawn is the same. From 1,400 m over a suburb two
thirds of 1,970 plant sets were in that state, 4,700 of the 11,600 objects three walked, and a
frame's render went from 16.3 ms to about 14. Buildings retain their structural faces while distant materials and facade details
simplify; geometry attributes are shared across spatial cells and levels. `setQuality(preset)`
changes future generation and queues resident architecture for replacement, one building batch
at a time. The previous buildings stay visible until their replacements are ready; roads remain
in place. Preset changes and eviction cancel obsolete replacements. Policy mutations immediately
affect resident LODs; existing scatter keeps its generation density until reloaded. Generation
cache keys include effective budgets/tier offsets; `setCacheBudget(bytes)` trims the cache in place.
See [Adaptive rendering performance](adaptive-performance.md) for the explorer's device feedback
controller, live terrain budgets and measurement limits.

Gameplay can ask what was generated: `createWorldgenIndex(records, placements)` buckets a batch
(or several tiles, with `add`) and answers `buildingAt(x, z)`, `buildingsNear(x, z, r)`, and
`propsNear(x, z, r)`; `installWorldgen(world, index)` registers it on a kernel world as a side
channel (never in world state or its hash) and `worldgenScriptApi(handle)` exposes it to scene
scripts as `molen.worldgen.*` through `buildWorld`'s `scriptExtensions`.

Scenes that are not maps carry a `worldgenBuilding` component (style id, outline in the entity
frame, holes, height or levels, labels, seed, tier): `createWorldgenEntityLayer(client, { pack })`
renders every such entity on a live client under its `transform`, rebuilding when the component
changes and disposing when the entity goes away.

## 11. Limits

- Inputs include land classes, vector footprints and optional business/prop points; nothing samples imagery. See [recognizable places](recognizable-places.md).
- Protomaps business identity comes from optional POIs at the finest detail level. Buildings mostly carry `kind: building`; rules lean on footprint metrics, height
  presence, and the surrounding land use. Context is available when land use and buildings share
  one archive (the Sammamish package does).
- Roofs of clipped tile-edge pieces are flat; secondary wings share the main eave height. The
  hipped fallback ends in a level deck, not ridges: there is no straight skeleton.
- Party walls are found between separately mapped footprints. A terrace mapped as one long
  outline is still one building under one roof.
- Crowns are five forms, placed by rule (a tower at one end, a dome over the middle), not where
  the real building has them, unless the map has the tower. A mapped tower's spire is one plain
  pyramid over its top stage's outline, with no lantern, clock or openwork.
- Tower tops are four forms chosen by seed and height, not the real building's crown, and
  setbacks follow the style, not the building's mapped stages. A cut piece at a tile edge gets
  neither, so a tower split by a tile seam keeps a plain roof.
- Windows are surface quads, not openings; the `wall-any` prop anchor places nothing yet.
  `ground-any` props do not know where driveways and paths run, so on a lot that is paved to the
  wall one can stand on the paving.
- Builtin vegetation uses spatially batched distance or screen-space LOD. Custom GLBs retain their authored
  geometry; they need authored LOD assets or simplification before the same reduction is possible.
- Baked assets hold the building mesh only; props and scatter stay instanced placements.
- The entity layer places buildings statically (no tweening) and needs prop models prepared
  through a `ModelLibrary` to show roof props.
