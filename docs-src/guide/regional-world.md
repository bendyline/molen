# Regional plants, wildlife, ground, and ordinary buildings

Earth content has three independent regional channels. Ecological geography selects vegetation
and ground palettes. Architectural geography selects building recipes. Wildlife combines ecology,
native-country limits, and mapped habitat. They share composable content packs and bounded
quality settings; plants/buildings use deterministic tile generation, while animals use a
separate deterministic population and movement loop.
Mapped land cover, building use, footprints, and measurements remain the local evidence.

## Content and downloads

| Pack | Regional content | Role |
| --- | --- | --- |
| `molen.ecology` | Ecological atlas, plant presets, habitat profiles | `ecology-atlas`, `regional-catalog` |
| `molen.wildlife` | Procedural animals, habitat populations, attributed native-country limits | `wildlife-ranges`, `regional-catalog` |
| `molen.earth` | Architectural region outlines | `atlas` |
| `molen.worldgen.default` | Architectural profiles, archstyles, shared materials | `regional-catalog`, `stylepack` |

`openPacksFromIndex` includes ecology and wildlife among the default Earth pack IDs. Hosts still supply the
index URL and opened packs; the kernel never fetches data. `loadEarthContent` discovers regional
catalogs across those packs, validates references, and passes plain documents to the worker.
An architecture-only catalog works without an ecological atlas. A catalog scoped to a different
style pack is omitted, so a custom style pack can retain the ecological content.

The ecological atlas and catalog total about 214 KB gzip. Its 567 procedural plant presets need no
GLB downloads. The architectural atlas is about 313 KB gzip; ordinary regional recipes are small
JSON files using the default pack's shared material graphs. Authored landmark GLBs continue to
use the existing geographically sharded, lazy model archives.

## Geographic evidence

The ecological atlas derives from [RESOLVE Ecoregions 2017](https://developers.google.com/earth-engine/datasets/catalog/RESOLVE_ECOREGIONS_2017)
under CC-BY-4.0. It uses a quarter-degree grid with run-length encoded rows. Metadata retains 847
source entries, including rock and ice; 843 appear in the reduced grid. Small islands use
intersecting land polygons when a cell center misses land. Four very small source regions fall
below this resolution. This describes potential habitat, not current vegetation or species
observations. Actual local land cover controls whether a plant can be placed.

Architectural envelopes derive from [Natural Earth 1:50m country outlines](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/50m-admin-0-countries-2/),
which are [public domain](https://www.naturalearthdata.com/about/terms-of-use/). Exterior rings are
simplified at 0.02 degrees and coordinates rounded to 0.001 degrees. The shipped atlas groups 241
country/territory features into 51 broad envelopes, with ten subregions above them where a
building tradition changes inside one country or runs across several: the Pacific Northwest, the
US Southwest, the North American Northeast, the Cyclades, Mediterranean France, the English
limestone belt (Bath and the Cotswolds), central Italy, the Rif, and the western and central
Sahel. Each is a rectangle masked by its parent envelope's land. Exact containment wins; a
nearest-outline fallback fills otherwise unclassified coastal gaps within 15 km in local world
coordinates. Simplified outlines cut estuaries, lagoons and inshore islands off (central Lisbon,
Venice, Mumbai's Fort, Cartagena, Cádiz, Miami Beach), and a building stands on land, so the
nearest outline is its region. These envelopes are visual priors, not building-style surveys or
a political boundary service.

Ecological lookup uses a separate grid, so a national border does not move a forest. Each plant
candidate and each building centroid resolves its own profile. Ground meshes sample regional
palettes at vertices, and worker-generated surfaces use the same samples. Uncovered ecological
cells are visible in generation diagnostics and do not receive invented wild vegetation.

Bare and distant terrain receives the same ecological ground palette before detailed map
surfaces arrive. `createRegionalGroundColor` supplies the terrain stream's optional
`surfaceColor` callback (with an optional `colorTile` method that colors a whole tile's arrays in
one call, which Earth's regional palette provides: per-vertex calls boxed a quarter of a million
arguments per tile on the main thread); it runs before upload for both worker-prepared and local meshes and
returns linear RGB. An explicit host `style.ground` palette takes precedence in `mountEarthView`.
Nature-reserve, national-park and protected-area designations retain their protection metadata,
but do not paint over the physical habitat beneath them. Where the map has no land polygon, the
basemap's coarse classification of imagery still names the ground: a finer tile carries its
zoom-7 ancestor's classified forest, scrub, grassland, barren or glacier beneath its own land use
([terrain](terrain.md)), so southern Madagascar's spiny thicket is planted as scrub, not as bare
open ground with a tree every two hectares. With neither mapped nor classified cover, sparse
open-ground planting remains a prior, rather than inferred forest or a wildlife-presence claim.
A named neighborhood outline is read the same way. The Protomaps basemap reports one as land use
`other`, in place of any land use mapped on the same outline, so it paints nothing and labels no
ground. Unlike a protection boundary it also leaves yard trees and inferred homes alone.

## Composable catalogs

`molen/regional-catalog@1` contains `profiles`, `scatters`, optional `plants`, `animals`, `populations`, and exact-version
`requires`. The `overrides` list names items intentionally replaced from required catalogs.
Load order has no effect. Missing dependencies, accidental ID collisions, unused overrides,
missing references, and equal-priority overlapping profiles in the same channel are errors.

A profile matches any listed value within a dimension and all specified dimensions together:
`biomes`, `realms`, `ecoregions`, and architectural atlas `regions`. Higher `priority` wins
independently for `scatter`, `shore`, `buildings`, and `wildlife`. A botanical module can refine the vegetation without
changing buildings; a city architecture module can refine buildings without rearranging plants.
A profile's `shore` names a scatter whose rules apply on top of the habitat's own `scatter`: what
washes up and grows on beaches is much the same along most coasts, so it is kept once rather than
in every habitat. The bundled ecology catalog has a temperate shore (seaweed wrack, shells,
driftwood, dune grass) and a tropical one (shells, driftwood, beach vines), placed by distance from
mapped water.
A profile's `surface` repaints its `scatter`'s ground (`ScatterDoc.surface`) for the profile's
region alone: the habitat's plants on ground that is not the habitat's, without a copy of its
rules. The selection is the scatter with that surface under an id of its own
(`regionalRepaintedScatterId`: the scatter's id and the profile's last segment), so it composes
beside the habitat like a habitat of its own; its plants are the habitat's, placed on seeds of
their own. The bundled ecology catalog paints the towns of sub-Saharan Africa this way: the
rainforest's plants in Africa's moist forest ecoregions, the mangrove's on the Guinean, Central
African, East African and Madagascar coasts and the African savanna's in the Sudanian and Sahelian
savannas, each on the laterite earth Sentinel-2 shows round the houses, `fixed` against a host's
lawn and grey paving (the African savanna's own scatter carries its earth palette directly).

A profile's `rules` replant its `scatter` in the same way: each planting rule replaces the
scatter's rule of the same `id`, a new id is added after them, and `omitRules` leaves some out. A
region with its own trees and a habitat's shrubs, beds and ground cover costs only the rules that
differ. The bundled catalog's prairie parkland, southeastern pine, north woods, Pampas, Willamette,
Caribbean dry forest and Bengal delta are planted this way.

### Measured ground, water and roofs

The bundled catalog's colors and densities are measured, not guessed, in its authoring sources
(`content/ecology/source`), and a habitat matched to photographs by hand keeps its own numbers:

| Source | Holds | From |
| --- | --- | --- |
| `canopy-shares.mjs` | The share of parks, residential land and unmapped ground under trees, which `build-catalog.mjs` turns into trees a hectare for the habitat's own crown sizes | ESA WorldCover over OpenStreetMap land use |
| `canopy-shares.mjs` (`woodsClosure`) | How closed each habitat's woods stand, which sets the least density of its `forest` rule | Hansen Global Forest Change over WorldCover's tree class |
| `ground-colors.mjs` | Scrub, grassland, cropland, bare soil, beaches and town lawns, lifted a little to palette colors. Places mostly under trees are left out: a mapped wetland is often a swamp wood, and its color is its crowns' | Sentinel-2 surface reflectance |
| `leaf-tones.mjs` | How far each plant's leaves move for its woods to read as they do from above | The same, over woodland |
| `water-colors.mjs` | Each habitat's rivers, open water and ponds, and the named waters | The same, over water |
| `roof-tones.mjs` | What a roof's color loses in its material and gains in sunlight | About 25,000 roofs, orthophotos beside rendered frames |

Sunlight yellows what it falls on, and the paler a surface the more: about b* 4 on leaves, 6 on grass
and 8 on dry pasture, in the bundled catalog's own light. A color measured as reflectance would be
drawn that much too warm, so the sources take it off first (`SUNLIGHT` in `ground-colors.mjs`, and
the ground tone grid's `TERRAIN_GROUND_TONE.sunlight`). A lawn keeps at least as much yellow as green:
with all of it off, the deep green of Korea's towns came out teal.

A habitat's parks are painted from parks. Read from the same pictures over open grass inside mapped
parks (`measuredParks` in `ground-colors.mjs`), most are greener than the town's lawns and drier than a
golf course, so a park is drawn halfway from its reading to watered turf. A reading greener than a
course would be drawn as read; none of the 45 is (December 2026).

A catalog's `waters` name rivers, lakes and bays whose color is not their habitat's. Each has a
`path` of `[longitude, latitude]` points, a `reach` in meters to either side of it, and a `water`
color, a `river` color or both. The nearest path within its reach answers, as a share of that reach,
and what it leaves out stays the habitat's. A path is a corridor, not an outline: a pond inside it
takes the river's color. The bundled catalog's courses are in `water-courses.mjs`.

### Density, spacing and closed woods

A rule plants one candidate in each jittered cell of a grid, and `minSpacing` keeps neighbors
apart, so a rule can hold no more than about `900 / minSpacing²` plants a hectare however high its
`densityPerHectare`: 278 at 1.8 m, 625 at 1.2 m. A rule asking for more than its spacing allows
raises a `spacing_infeasible` notice. `clustering` thins further: with a `threshold` above zero, the
ground under it is bare, which suits a savanna and leaves holes in a closed wood. The bundled
habitats whose woods stand at least half closed use a threshold of zero for that reason.

A place grows the same plants in every view of it. The grid is counted from the projection's
origin, and its cells are a rule's meters at the latitude of the row of zoom-8 tiles the ground lies
in (`ScatterFrame.layoutUnitsPerMeter`), never at the latitude the view was opened at: spaced by
that, a view opened a street away stood shrubs where another had oaks. A host that builds its own
`ScatterRequest` in a frame whose scale depends on the view should pass the same value.

A tile keeps no more than its tier's cap of one rule's plants (12,000 at High on the finest
level). The plants kept grow wider where the cap thinned them, up to 2.2 times, each by how much was
cut around it, so a wood far from the camera covers the ground it covers up close.

`edges` gathers a rule along the mapped edge of its own ground: within `within` meters it plants for
`gain` times the cover, and away from the edge for `inside` times. Hedgerow trees stand round a field
this way, and not in it. With `canopy`, the share gathered is the tree cover the host observed
there, so a hedged county and an open one differ without a rule for either.

`canopy` rules follow the terrain package's canopy grid ([terrain](terrain.md)): parks, homes and
unmapped ground, and also fields, scrub, heath and mapped wetland, where the map says nothing of
trees and trees are planted only where they were seen. Mapped woods read it too, but only to open:
a wood stands as dense as its habitat's wherever a third of the ground or more was seen under trees,
and a clearing the map draws as wood (round a lighthouse, over a bare cliff top) stays clear.

What a canopy grid saw is a share of all the ground, roofs and streets with it, and the trees stand
in what is between them, their crowns over the rest. So a rule plants as many trees as cover the
share seen, in the share of the ground left open to it within 24 m (0.12 at the least), and a built
block shows about as many as were seen over it. Two things make room for them between houses:

- Trees up to 0.6 of their full height may stand at 0.45 of the rule's distance from an ordinary
  building or a road (never under 2 m from a road), since that distance is a grown crown's. A
  landmark keeps its own.
- Where the trees seen would cover more than 0.6 of the ground open at the rule's own distances,
  trees of any height stand at those nearer ones, no larger than 0.7 of their size: a tight block's
  trees are in its side yards, against its fences and on its verges.

`densityPerHectare` is what a rule may plant in the gaps, so a rule that follows a canopy grid
needs far more than its habitat's average. `build-catalog.mjs` gives town and park rules 150 to 260
trees a hectare, with `full` and `unknown` to match. At the 76 of its woods, Hollywood's narrow
lots, an eighth of their ground under trees, could hold a fiftieth.

`standHeight` is how tall a rule's taller plants stand as authored, in meters. Where the canopy grid
measured the height of the trees (`heights`), the rule's plants scale by the ratio, from 0.3 to 1.35
of their size, mapped woods included: wind-cut thicket on a dune, a young plantation and an old
forest are then three heights of the same species. A crown narrows by the square root of the ratio,
as a stunted tree's does, and a low stand is planted closer to cover as much, up to the rule's
density. `build-catalog.mjs` sets it from the species of each tree rule (the height under which
four fifths of the crowns' area stands); crops, orchards and shrubs have none.

`altitude` bounds a rule by the ground's height, and its `fade` (meters) passes one rule into another
round the bound instead of along a contour line: a plant's own height in the range is seeded, so two
rules that share a bound (`max: 500` and `min: 500`, both with `fade: 300`) trade places over it.
`uplandTrees` in `build-catalog.mjs` writes such a pair: Japan's hills are cedar above 400 m, the
Black Forest and its like spruce and fir above 500 m.

### Closed canopies: stands

A rule with a `stand` draws its wood as patches of crowns that meet overhead, the same crowns at
every distance. Trees placed one by one cannot: a rain forest holds some 150 crowns a hectare, a
tile's cap keeps half of them, the next coarser tile a twentieth and the one after a few hundredths,
each widened to cover the ground, so a wood changed its trees at every change of level.

```json
"standHeight": 28,
"stand": {
  "spacing": 8,
  "gaps": 0.05,
  "crowns": [
    { "model": "molen.ecology.plant.tropical_canopy", "weight": 4, "width": [7, 12], "height": [0.74, 0.95] },
    { "model": "molen.ecology.plant.tropical_emergent", "weight": 1, "width": [14, 20], "height": [1, 1.25] }
  ]
}
```

`spacing` is the meters between crowns, `gaps` the share of them missing, `width` a crown's in
meters and `height` its top as a share of `standHeight` (which a stand needs, and which follows a
measured canopy as any rule's does). The ground is a lattice of cells about 40 m wide, each one of
four layouts of crowns turned by quarters; blocks of four cells and squares of sixteen are kinds of
their own made of exactly those layouts. So a tile places about a thousand patches whichever of the
three finest levels it is, and the crowns in them are the same ones. A patch still ends where the wood
does: each crown (each sixteenth of a coarse patch) has a bit, cleared on a road, a building, water, a
cliff or ground the map gives to something else, by the crown's own place, so a clearing has one edge at
every level.

What a crown is drawn as depends on where the camera is alone (`StandObject`):

| Distance | Crown whose plant is full from above: conifers, broadleaves | Umbrella crown of a rain forest | Palm |
| --- | --- | --- | --- |
| to 86 m | Its plant model | Its plant model from under the crowns; from above, the mesh's tree | Its plant model |
| to 420 m | The same plant, in the patch's shared mesh, with the wood's shade under it | A tree of the mesh with leaf cards on its boughs, fewer from 95 m | Its plant model to 95 m |
| past it | A dome of boughs, or a conifer's spire, losing rings and sides, and past 5 km the smaller crowns | The same | The same |

Without its leaves (`leafless`, a season's variant) a tree hides nothing, so it is its trunk and
branches to 1.4 km and a dome the color of twigs and floor after that. The distances are High's: each
crown changes at one of its own about them, so no ring runs round the camera, and
`createWorldgenSemanticRenderers` brings them nearer below High.

Levels are toned to look equally light, which is checked in pictures of a wood drawn wholly as either
side of a change; retouching a level (`stand-geometry.ts`) means checking its `seen`, `own` and `spire`
again, with `STAND_PLANT_GAIN` on the near side.

Two woods that meet up a hill, each with an `altitude` limit at the same height and the same `fade`,
share the lattice: each place in the blend has a tree of the one or the other. Give them the same
`spacing`, or their patches differ.

The rule's `populations` still say what is planted where stands are not drawn: Economy quality
(`maxStands` 0), WebGPU, `createWorldgenSemanticRenderers({ stands: false })`, and tiles coarser than
the third. The bundled rain-forest habitats have one (`RAINFOREST_STAND`, laid out from drone
photographs of the ZF-2 plateau north of Manaus), and so do the closed temperate and boreal ones
(`closedWood` in `build-catalog.mjs`), whose gaps come from `woodsClosure`. Open woodland, savanna and
parkland keep single trees. Stand trees are drawn, not placed; within 110 m of the camera their trunks
are there to walk and drive into.

Architecture catalogs may name `stylePack`, matching the resolved style pack's `name` identity
(the default is `molen-worldgen-default`, distinct from its content-pack ID).

Use the registered schemas through `molen schema get regional-catalog` and
`molen schema get ecology-atlas`. The low-level API accepts already-loaded data:

```ts
import {
  createRegionalEnvironment,
  createRegionalLibrary,
} from '@bendyline/molen-worldgen-earth/kernel';

// Validate dependencies and architectural references against the host's resolved pack.
const library = createRegionalLibrary(catalogs, pack);
const environment = createRegionalEnvironment(
  { atlas: ecologicalAtlas, catalogs: [...library.catalogs] },
  metersPerUnit,
  architecturalRegionResolver,
);
const selection = environment.at(worldX, worldZ);
```

Pass this environment to the Earth tile adapter/renderer; pass its `docs` to the corresponding
worker bridge. The worker and renderer must use the same documents. `ModelLibrary` accepts the
environment's `library.plants` as its fourth constructor argument (including any derived seasonal
variants). Geometry is cached separately by preset
and LOD, and released when its last consumer drops it. Content hashes include regional documents;
placement seeds stay tied to individual scatter IDs/versions rather than unrelated catalogs.

## Plant and building selection

The plant families cover broadleaf, conifer, palm, cactus, succulent, bamboo, banana, grass, fern, reed,
mangrove, deadwood, shrub, thicket, forb, vine, mat, fallen-wood, clipped hedge, and rock silhouettes. Habitats combine canopy, understory, ground cover, open land,
parks, yards, verges, orchards, and wetlands. Regional refinements keep American cacti out of Old World wild
desert profiles and avoid applying Australian eucalyptus profiles to New Zealand.

A scattered plant varies from 0.75 to 1.2 times its preset's size. Palms vary more, 0.4 to 1.15
times: a park's or a yard's palms are of every age, so a coconut is drawn from about 6 to 22 m tall
rather than never below 11 m. A mapped palm with no `height` tag gets the same spread. Plantation
rows (`crop_*` rules) keep an even 0.85 to 1.05, as they were planted together.

Three forms draw the Old World's dryland silhouettes. A broadleaf `bottle` swells its trunk a third
of the way up and keeps it stout under a crown of a few thick limbs (baobabs, Australia's boab,
Pachypodium). In the cactus family, `candelabra` holds a crown of upright candles on a short woody
trunk (tree euphorbias), and `clump` raises several columns from one base (Madagascar's
Didiereaceae, organ pipes). Madagascar's south-west, its spiny thicket and succulent woodland
(ecoregions 99 and 100), has a habitat of its own on red sand: octopus-tree clumps, candelabra
euphorbias and silver-grey spiny thicket under scattered baobabs and Pachypodium, where the acacia
scrub of mainland Africa stood before. The mainland's savannas gain baobabs and candelabra
euphorbias, its xeric scrub the euphorbias. Their `taxa` give a mapped baobab, boab, bottle tree
or tree euphorbia anywhere its form.

RESOLVE files the Gangetic plains and the East Deccan (ecoregions 228, 238 and 287) as tropical
moist forest, but they are monsoon country: moist deciduous forest where any is left, and otherwise
farmland, village groves and avenues of mango, neem, peepal and jamun 10–20 m tall. Their habitat
(`south_asian_monsoon`) plants South Asian avenue evergreens and seasonally dry broadleaves with a
few taller canopy trees, where the rest of Indomalaya's moist forest has a rainforest's 24 m canopy,
35 m emergents and forest palms; Delhi's thorn woodland (`aravalli_thorn`) is its drier neighbour.

Each of the 189 plant forms has a base, spreading, and slender preset, available in
every applicable habitat and crop rule. Optional `shapeSeed` varies branch/frond arrangements,
crown contours and stem profiles independently of the placement seed. Dimensions, crown height,
trunk lean and restrained foliage tones also vary; these are visual forms, not additional taxa.
All 21 procedural families share the existing near/medium/far triangle limits.

### Brush and ground coverage

Shrubs and thickets have multiple stems and foliage at several heights, drawn up close as leaf
cards (with blossoms where they flower) and further off as solid lobes; clipped hedges, globes
and topiary pads are coated in cards up close ([medium-fi](medium-fi.md)). Grass and reed `patch`
recipes contain five tussocks with seed heads; fern colonies contain three overlapping plants.
Herb patches, trailing ground vines, low moss/litter mats, fallen trunks and small trees fill the
space below the canopy. Humid tropical `climber` recipes add vines around their own generated
trunk and hanging from their branches. They do not attach to arbitrary mapped trees or buildings.

Natural forest, wood, scrub and heath receive an `understory` scatter layer. Open grassland and
savanna receive sparser brush. Cultivated polygons, parks, gardens and residential land do not
receive wild overgrowth from these rules; yards and parks are planted instead (see
[Yards, parks and verges](#yards-parks-and-verges)). Explicit wetland labels permit sedge patches; desert
profiles retain sparse dry forms and never acquire humid forest plants.

The optional clustering `sharedSeed` coordinates broad patches across vegetation layers while
keeping each rule's placements independent. `detailScale` adds smaller clumps and gaps inside
those patches. These are deterministic visual density fields, not a simulation of individual
plants competing for sunlight or measured local occupancy. Low vegetation uses smaller path and
building clearances than trees; road surfaces, buildings and water remain excluded.

Earth tiles reserve `maxUnderstoryInstances` / `maxUnderstoryModels` separately from canopy and
groundcover. At the finest level, Economy allows 450 brush instances/two models, Balanced
1,800/four, and High 2,800/six. One coarser level retains 80/250/400 instances respectively;
coarser levels omit brush. Groundcover instance caps are 0/6,500/10,000, with
0/seven/ten model slots. Economy keeps simplified shrub masses while omitting fine blades and
litter. These are per-tile limits, not whole-scene frame-rate guarantees.

A model slot is what a walker reads as variety: a tile draws only its commonest species in each
layer, and the rest take the place of their rule's commonest one. Ground cover and beds, which
have no distant form, stop drawing about 165 m from the edge of their quarter of the tile at
High on a 1080-line view (sooner at lower quality). That is nearer than before, and it is what
pays for the larger counts: a tuft a quarter of a kilometer off is a pixel or two.

### Yards, parks and verges

Planted ground has its own scatter layer, `garden`, with its own budget
(`maxGardenInstances` / `maxGardenModels`: 700/three at Economy, 5,000/nine at Balanced and
9,000/fourteen at High on the finest level), so a wood in the same tile cannot thin a
neighborhood's planting and the planting cannot thin the wood. Each habitat plants by role:

| Rule | Land | What it places |
| --- | --- | --- |
| `yard_shrubs`, `yard_beds` | Residential land and inferred yards | Garden shrubs and clipped globes, with flower beds, ornamental grasses, ferns and mulch gathered round them |
| `yard_ornamentals` | The same | Small flowering and red-leaved trees, columnar conifers, hedge runs |
| `lawn_flowers` | Yards and parks | Clover, daisies and other low flowers in mown grass |
| `park_shrubs`, `park_beds` | Parks, gardens, cemeteries, greens | Larger shrub borders and planted beds |
| `street_planting` | Commercial, retail, civic, school and hospital land | Sparse landscaping shrubs and hedges |

Shrubs and beds share one density field, so a yard is planted in pockets a few meters across
with lawn between them. Rough ground is separate and stays in the wild layers: `verge_grass` and
`verge_brush` put rank grass, weeds, wildflowers and pioneer brush on unmapped ground, `waste_ground`
puts weeds on industrial and railway land, and `outcrops` puts stones on open dry, cold and
desert ground.

The 83 forms added for this are regional lists, not a planting survey: rhododendron, hydrangea
and sword fern in Pacific Northwest yards, sheared azalea mounds and cloud-pruned pines in
Japan, oleander, lavender and pencil cypress round the Mediterranean, hibiscus and croton in the
tropics, bottlebrush in Australia. A preset's optional `bloom` color draws blossom as part of the
plant's own mesh, and small ornamental trees carry theirs as the spring color of their
`phenology`, so a cherry is pink in its spring months.

A tile draws each garden model once per quarter, so the layer chooses its models quarter by
quarter and by role: each rule's commonest species there first, then each rule's second. A street
therefore differs from the next, and the few trees and hedges are not crowded out by the beds.
Lists are nearly flat for the same reason.

Limits: hedge runs are placed like any other plant, at a random bearing, and do not follow a lot
line or a fence. Blossom on shrubs and beds does not follow the month.

### Town trees

Much of the world's towns have buildings on the map and no land use beneath them, and the wild
plants of the country round them are not what grows there: over central Medellín, forest on the
basemap's zoom-7 cover, stood a thousand rainforest trees to each zoom-15 tile, crowns wider than the
houses. So unmapped ground where buildings cover 6% or more (`TOWN_GROUND_COVERAGE`; a hamlet's
street is 4–5%, a village 8–15%) is planted as `residential`: the region's town trees at the share
seen over built-up ground, and a quarter of a garden's shrubs and beds (`TOWN_GARDEN`), since much
of that ground is courts, lots and streets the map lacks. It thins as the ground is paved over, down
to nothing in a dense block; where a canopy grid saw the trees, they stand as seen. Mapped land, and woods a
land-cover grid saw between the houses, keep their own plants, and the ground's color is unchanged.

A forest habitat names its towns' trees apart from its woods' (`parkTrees`, `homeTrees` in
`build-catalog.mjs`). Meta and WRI's canopy height map over the built-up ground of 850 zoom-12 tiles
finds a town's taller trees much the same everywhere: 6 to 10 m in the middle case, 10 to 18 m in the
leafiest tenth. So a tropical town plants avenue evergreens, fruit trees and palms, with a rain tree
or a fig here and there in its parks, whatever stands in the forest beyond it.

### Tufts of grass

Grass is not a scatter rule. A lawn or a meadow is two tufts a square meter, a few hundred
thousand a tile, and a camera sees the few thousand within some tens of meters. So a tile holds
no placements for them. Its finest level carries a turf cover (`WorldgenBatchOutput.turf`): a
mask of where its ground grows grass and which sward, a meter a cell, stored as runs (about
10 KB for an airfield, 70 KB for a dense suburb). The host stands tufts from it around the camera.

The Earth binding decides what grows grass from what the ground is painted as:

| Ground | Sward |
| --- | --- |
| `grass`, `park`, `garden`, `cemetery` | Mown turf, 15 cm |
| `aerodrome` | Airfield grass, 26 cm |
| `verge` (beside [country roads](surface-rendering.md#roadsides)) | Roadside grass, 22 cm, unless the region's grass is sand |
| `meadow`, `grassland` | Standing grass, 50 cm |
| `orchard`, `wetland` | Rough grass and marsh tussocks |
| `open_ground`, `residential`, `scrub`, `heath` | Grass only where the region paints them green |

The last row is the palette's call: unmapped land is a verge in a temperate town and sand in a
desert, so those classes grow grass when the habitat's `surface.colors` lead in green. Courts,
greens, fairways, crops and woodland floor grow none. Grass stops at the edge of what is paved:
a street's sidewalk, a runway, a house's wall, water, and ground the land cover paves over as
built-up.

Lying [snow](snow.md) buries it: a tuft sinks by the snow's depth where it stands and is left out
where the snow is deeper than it is tall, so a mown slope under 20 cm is white and a meadow shows
its tips.

`createTurf` (from `@bendyline/molen-worldgen/client`) makes a `THREE.LOD` that a renderer hands
the view camera each frame. Every tuft within 28 m stands, they thin out to 68 m, and each
shrinks over its last 8 m, so the sward frays into the ground's own texture. A tuft's place,
size and tone come from its position alone, on a lattice anchored in the world, so the same
tufts stand whenever a camera returns. Each takes the color of the ground under it, darker at
the root and paler at the tip. Tufts draw at three levels: 22 narrow bent blades within 9 m, 14
straight ones to 26 m, and 7 broad ones beyond. Short grass reaches less far than tall grass.
They cast no shadows and take no part in walk collision.

Earth varies the first two distances by up to about 14% between neighboring tufts.
A whole ring of plants no longer changes shape at once. The same plants still stand
in the same places. Set `stagger` on `createTurf` from 0 (the library default) to 0.2.
The spread is stable across visits and preserves the mean area of each level.
The blades spread outward at the base, joining short strokes on the ground between tufts.

The nearest tuft has a tall center and broader outer blades that bend across one another.
Its shoulder and tip share the same triangles at every bend, for 132, 28 and 14 triangles
per tuft across the three levels. The ground material and `terrainGroundTurfColor` share
the same muted green tint so the blades fade into the ground. Regional dry grass and straw
keep their warm colors. For a matched review, compare an unmown verge with a sports field
in the same light. The sports field shows just the ground material.

The mask grows grass over a tunnel, as the hill over a bore grows it, and scatter plants it
there too. Where a bore lies under less ground than its roof's depth (its portals' mouths, an
open cutting), the terrain cuts the drawn ground away down to it, and nothing planted stands
there. The host's `GroundOpenings` (from `@bendyline/molen-worldgen/client`) names the squares
near a mapped tunnel; the tufts, the plants on painted crowns and the instanced scatter (through
a `GroundOpeningGuard`, which draws a hidden instance at no size) ask for each root in them
whether it lies within one of the bores round the terrain stream (`sampleTerrainTunnel`). The
roads layer can draw a bore after the plants are up, so they ask again whenever the tile's other
layers are shown, hidden or replaced (`GroundOpenings.version`).

The Earth view does this for each finest tile at Balanced and High quality. The worldgen
renderers' `turf` option sets the distances and a density multiplier, or `false` turns it off;
Balanced draws about a third of High's triangles, and Economy draws none.

Limits: tufts do not move with the wind. The mask is as fine as its cells, so grass can stop a
meter short of a curb. A sward's color is its land class's, without the ground's dry and lush
patches. A landmark model with no mapped footprint can have tufts standing through its floor.

### Shrubs on painted crowns

Dry ground paints its own shrubs. A scatter document's `surface.detail` gives each land class a
brush level, and the terrain ground material paints round shrub crowns at that level: one
candidate per 8 m cell, 2 to 5 m across, covering a tenth of the ground at full brush. Desert and
scrubland keep their brush tone to the horizon without a model per shrub. Each crown is drawn on
its own only while it is large on screen (under about 0.25 to 0.75 m per pixel; flat and smaller
than that, it read as a splotch painted on the ground), shaded as a low grey-green dome lit on
the sun's side, with a leafy outline; farther out the ground takes the crowns' mean color.

A rule with `crowns` stands a plant on each of those crowns. The plant sits at the crown's
center and is fitted to its width by the population's `width` (the model's crown width in meters
at scale 1); a wider crown also stands taller. The ground hands each crown to its plant: given a
host's plant reach (`setTerrainGroundCrownReach` in `@bendyline/molen-terrain/client`), it paints
a crown exactly where its plant is not drawn, crossfading as the plant shrinks away, so a shrub
never stands on its own painted disc. Without one, the painted crowns give way within about 25 to
60 m of the camera. The regional catalog gives every habitat with ground detail a `ground_crowns`
rule: creosote-like resin bush, dryland shrubs and thorn thickets in deserts, and the habitat's
own brush elsewhere.

Crowns are kept whole, because a crown left without its plant would fade to bare ground as it
was reached. `keepByTier` only switches the rule off (the catalog runs it on the finest tiles
alone), and a host's quality keep does not thin it. The plants come out apart from the rest of
the scatter, as the batch's `near` placements (`WorldgenBatchOutput.near`), bounded only by the
batch's `maxNearInstances`: a tile of steppe or desert a few kilometers across paints tens of
thousands of crowns, more than any instance cap holds. Capped with the rest of their layer, a
zoom-13 tile of open steppe (about 42,000 crowns) planted between one crown in twenty and one in
five, and the others faded from dark discs to bare ground in front of a driver.

A host draws only the plants around its camera. `createNearPlacements` (from
`@bendyline/molen-worldgen/client`) makes a `THREE.LOD` that a renderer hands the view camera
each frame: every plant within 120 m stands, they thin out to 300 m, and each shrinks over its
last 12 m. Each plant stops at its own distance in that band, its crown's `reach` byte
(`NearPlacements.reach`, from the ground's lattice), so the same plants go and come back and the
ground paints each crown again exactly there (`nearPlacementReach` gives the ground the same
numbers). Plants within 50 m draw at their near level and the rest at their medium level, a few
hundred to a thousand in view. The Earth view does this for each finest tile and hands the
ground the reach (the worldgen renderers' `nearPlants` option sets the distances, or `false`
turns it off), and its tiles keep up to 250,000 plants each, about 43 bytes apiece.

The crown pattern is a host input (`ScatterSampleInput.crowns`): Earth tiles supply it, and
without it a `crowns` rule places nothing. Limits: the brush is matched by land class and
building coverage, so where two mapped land classes overlap and the ground and scatter pick
different ones, a crown at that edge can have no plant. Economy, which skips the finest
vegetation tier, shows the painted crowns only. From a camera well above the ground (a few
hundred meters), the plants are gone and the brush is the ground's tone.

The brush milestone's 234 recipes produce 324 appearances including deciduous seasons. All geometry
is generated and shared by recipe and LOD; the brush expansion adds about 25 KB to the compressed
ecology pack and no GLB downloads. Reproduce comparison captures with
`node content/ecology/source/preview-regions.mjs --brush` and
`node content/ecology/source/preview-diversity.mjs --brush` in the engine repository.

Scatter populations can supply weighted `variants: [{ model, weight }]`. The parent `model`
is their interchangeable fallback and its `weight` still controls species proportions. Variant
selection uses an independent random stream, keeping positions, density, crop rows and ordinary
quality thinning intact. A tile reserves a base form for each retained species before admitting
extra variants into spare model slots. Unretained forms use that base instead of disappearing;
Economy and distant views therefore show fewer forms without increasing draw limits. A species
past the tile's model budget likewise takes its rule's most common retained species, so a tight
budget simplifies a mixed stand rather than thinning it; a rule with no retained species, such
as a lone crop row, still drops out. Weights therefore also decide what a tight budget shows:
it keeps a tile's most numerous species, and minor ones appear only where it has room. Variant
recipes must be suitable for the same habitat and placement-scale bounds as their parent.

Mapped trees preserve source `species`, `genus`, `leafType`, `height`, and `crownDiameter` when
available. Exact species names take precedence over genus names; preset `taxa` names match
case-insensitively. These choose a representative silhouette, not a botanically exact specimen.
Observed trees may be planted outside their native habitat. Unknown trees use compatible local
park-tree populations, with the legacy measured broadleaf/conifer form as a fallback. Crown
width and height scale independently to source measurements.

Observed land-cover `crop`, `trees`, and `irrigated` tags survive semantic decoding. Supported
crop tags select olive, date palm, coconut, oil palm, coffee, tea, banana, rubber, and grapevine
forms. Untyped orchards use a regional fruit-tree prior. `rows` on a scatter rule specifies
between-row `spacing`, along-row `interval`, `angle` in degrees, and bounded `jitter`. Rows share
the global placement grid across tile boundaries and retain nested quality subsets; density can
thin the grid but cannot overfill it. The default row bearing is an inferred presentation choice,
not a surveyed field orientation. Crops are confined to mapped cultivated polygons or explicit
crop tags; bare desert does not imply an irrigated oasis.

Scatter rules may require `nearWater: { maxDistance, classes? }`. This gates placement against
mapped water at the exclusion raster's resolution; it does not infer groundwater or tides.
Water polygons preserve dry island holes. `awayFromWater: { minDistance, classes? }` is its
complement: no mapped water within the distance. Two rules on the same classes, one near and one
away at the same distance, split a stand between them without overlapping. Mangroves in an
ecological coastal envelope require nearby mapped water for generic forest/scrub, or mapped
wetland/mangrove land cover. Riparian populations use mapped river/lake proximity and gentler
slopes. Missing water data can therefore underpopulate a real habitat instead of planting wetland
trees far inland.

The atlas labels a quarter-degree cell by the ecoregion at its centre, and RESOLVE's mangrove
polygons cover estuaries and bays, so a cell centred on one is a mangrove cell however much land
it holds: central Rio de Janeiro (Corcovado), Bangkok, Lagos, Panama City and Recife are. The
mangrove habitat therefore grows tropical moist forest in woods and scrub 250 m or more from
mapped water (`inland_forest`, `inland_scrub`), mangroves along the water, and tropical trees in
its parks.

## Seasonal appearance

`mountEarthView` and `createEarthWorldgen` accept `vegetationMonth: 1..12`. The equivalent low-level
setting lives in `RegionalEnvironmentDocs` and is passed unchanged to workers and cache keys.
Omitting it keeps neutral leaf-on appearance. The World Explorer freezes the current UTC month
for its mount; `?month=1..12` selects a repeatable month and `?month=0` disables the seasonal cycle.

Only presets with explicit deciduous `phenology` change. Derived spring and autumn colors and
bare winter branching keep the same mature dimensions, instance positions, individual variation,
and placement seeds. The coarse calendar reverses the southern hemisphere and extends dormancy
at high latitudes. Tropical locations stay leaf-on; evergreen plants do not become bare. This
does not infer local weather, snow, tropical wet/dry seasons, crop harvest dates, or climate change.
Remount with another month to change appearance.

The month also chooses the ground's season. A scatter rule set's `surface.seasons` lists colors
some classes take for part of the year: `{ title, months, colors }`, months in the northern
calendar (south of the equator the same season falls six months later). The catalog gives the
dry-summer habitats one (Koppen Cs: the Pacific coastal conifer lowlands from July to September,
California, the Mediterranean basin, central Chile, the Cape and southwest Australia from June to
September): mapped `grass` nobody waters, the verges and airfield infields, cures to straw, as
summer aerial photographs show it. Watered parks, pitches and gardens stay green, and so do
natural meadows, which in the Pacific ecoregions stand mostly in the subalpine. A season's colors
are what the ground is made of in those months, so a host palette (`style.landcover`) does not
repaint them, as with `surface.fixed`. Without a month the ground keeps its growing-season
colors. Snow on the ground is the weather's `snowCover`,
set and changed without a remount and independent of the month; it dusts every plant above its
snow line, leafless or not ([Snow cover](snow.md)).

### Undergrowth on a wood's floor

Shrubs and saplings under trees stand near the camera only. Past them the ground of a wood
(`forestClasses`) is painted with undergrowth: leafy masses a few meters across over browner gaps
of litter, with relief the sun lights, settling to one tone where a pixel covers more than a
couple of meters. In `landcoverDetail` it is the second component below zero, minus how thick it
stands: -1 where a wood is given no detail of its own. A profile that wants a bare or a thin floor
names the class in its surface `detail`. The class's own color is its crowns' from above, so within a
few hundred meters the floor is toned toward litter: paler and browner where the trees' shadows are
drawn on it, and past them as dark as they left it, or every gap between crowns would light up. Like all ground detail it blends across the boundary of
two classes with their color.

### Alpine tree line

Mountain forest gives out with height. The Earth tile adapter gives scatter a tree line by
latitude, about 3,900 m in the tropics, 2,400 m at 45° N and 800 m at 65° N, and lower in the
southern hemisphere outside the tropics (1,300 m at 45° S). Trees and brush (the canopy and
understory layers) thin from full density to none over the 350 m below it, so closed forest opens
into scattered trees before it stops, and glaciers and summits stay bare. Ground cover and crops
are not limited, and individually mapped trees stay where the map puts them. It is a coarse
climatic prior, as the plant calendar is: no aspect, continentality or local species. The arctic
tree line at sea level comes from the ecological atlas's tundra, not from this. A scatter rule's
own `altitude` limits still apply; pass `treeline` to the worldgen kernel's scatter sampler to
use the mechanism elsewhere.

The ordinary architectural catalog supplies 820 recipes across 43 construction families and nine
uses: detached homes, attached homes, apartments, commercial, towers, civic, industrial, farm
buildings, and places of worship. Three families (Japan; China, Korea and Taiwan; mainland
Southeast Asia) add a tenth, the halls of their temples. Mapped use wins over neighborhood inference. Taller measured
residential buildings select compatible apartment recipes; source footprint, height, and levels
still control the generated geometry. Named precedents from the 120-entry structure library
remain available explicitly. Without evidence of age, a family does not randomly
assign an iconic historic building type to an untyped home; the styles of a dense centre are
chosen by [place](#architectural-styles-by-place). An untyped building on park, zoo,
recreation-ground or playground land, at any size, takes its family's civic recipe: a pavilion,
museum or comfort station, not a house. A building the map types as a house keeps its house.

A family is what an ordinary building in its regions is made of and roofed with: several wall
materials and roof coverings, each with its own palette and texture scale (brick colors stay on
brick), a roof pitch, the share of flat roofs, the colors shutters and doors are painted, and
which way a house in a row turns its ridge. Britain's is brick, render and coursed sandstone
under slate with eaves to the street; the Low Countries' dark brick under pantiles with gables to
it; Germany's pastel render and half-timber under steep clay tile; the Mediterranean's warm
render and rubble stone under barrel tile; the Cyclades' limewash under
flat roofs; the Maghreb's and South Asia's render under roof terraces; sub-Saharan Africa's and
the Pacific's under corrugated sheet.

A flat roof has the color of its deck (`deck` in `architecture-styles.mjs`). The named styles below
that American, Japanese and new city centres are made of have white coatings, pale membranes and
gravel, in the shares read roof by roof in Washington, St. Louis and Nara; terraces are limed or tiled
round the Mediterranean and in Arabia, earth in Iran and the Sahel, dusty concrete in South Asia,
weathered concrete in Latin America and Southeast Asia, some of it sealed in red in Mexico (Sentinel-2
over quarters that are nearly all roof); and the rest keep the middling greys of a northern block.

A family also says which roof forms its houses take, whether they carry a front gable, and what
they are glazed with, since a street's silhouette and its windows place it as surely as its
walls. Houses are hipped more often than gabled in Florida, California, Hawaii, Australia and
Southeast Asia; Central Europe clips a share of its gables to a half-hip; Japan, China, Korea,
Bali and the Malabar coast build the gablet, a hip with a small gable under each ridge end; New
England keeps a few gambrels. A third of North American detached houses on a plain rectangular
plan, and a share in Britain, Germany and Australia, stand a cross gable on their front wall
(about one house in seven of a Seattle suburb: the others have a cross wing already, or too
short a wall). Sash windows glaze Britain, the
Low Countries, the American Northeast, Australia and New Zealand; tall many-paned casements
France, Germany, Iberia, Italy and Latin America; louvre windows the tropics; sliding panes
Japan, China and the Sunbelt.

Seven families stand for places inside a country, or a country inside the group it was mapped
with, that build unlike their neighbours: the Sunbelt (California, Nevada and Florida: stucco
under low hipped shingle and tile), Hawaii (board and batten and block under broad hips with
deep eaves), Bali (brick, render and grey stone under steep hipped clay tile, the odd thatched
pavilion), the Malabar coast and Sri Lanka (render and laterite under pitched Mangalore tile,
where the north of the subcontinent builds terraces), Siena (brick, inside a Tuscany of stone
and render), Germany with Alsace, and Portugal (whitewash, tile-faced fronts and granite). Each
is a rectangle masked by its country's land, or a country's own outline, in the region atlas. Where a town's larger buildings are built like its houses,
its flats, shops and civic buildings take the family's walls and keep a pitched roof through the
height those roofs were built to. They are also drawn as masonry blocks: storeys of 3.15–3.5 m
over a 3.7–4.3 m ground floor (so a mapped 21 m is five floors, not seven), windows taller than
wide over a low sill, a plinth, a string course to each floor and a cornice under a flat roof.
Elsewhere a block is rendered concrete under a flat roof, and one of its three facades is an
older building: brick in North America, Australia, the Pacific and South Africa, the family's
own wall materials in the rest, with the same tall windows, plinth and cornice. A town whose
blocks were all built in one decade reads as an office park.

A block of flats with no mapped height is guessed a storey taller than the family's row houses:
two to three floors in the Cyclades and the Sahel, three to five around the Mediterranean, four
to five in the North American Northeast. The upper figure is also the most the Earth binding
lets any unmeasured building of the region be guessed at; see
[how tall an unmeasured building is](worldgen.md#how-tall-an-unmeasured-building-is).

The US Southwest is built low: its ranch houses are one storey and only some (about one in six,
one in three of the largest) have a second; its strip shops and untyped buildings are one storey
with a few of two, its duplexes one or two and its garden apartments two, a block in six three.
Nothing unmeasured there is guessed over three storeys, and one invented house in eight has a
second storey (three in ten elsewhere). Before this, Yuma's 4th Avenue drew half its houses and
shops with two floors and its apartment blocks with up to five.

A building is its region's before it is anything else. The basemap does not keep a building's
type, and most towns have no land-use polygon, so each profile ends in rules for footprints
that are neither typed nor on labelled land: small ones are the family's houses, ones that share
their walls its row houses, large or tall ones its flats or commercial blocks. A footprint over
35 m takes the glass-and-panel tower recipe only with a floor plate of 250 m² (50 m where towns
are built in masonry): a slender shaft is a bell tower or a minaret. See
[rows, shops and places of worship](worldgen.md#rows-shops-and-places-of-worship) for how
party walls, businesses and religion are read from the map.
Homes, attached homes, apartments, commercial buildings and towers each have three weighted
recipes per family: base, compact facade, and open facade. Civic, industrial and farm buildings
and places of worship, which stand alone in a street, have one. The facade names do not resize the
mapped building. Explicit recipe IDs remain available, and identity-free selection keeps the base recipe.

On Earth, about 62% of ordinary mapped buildings take the weighted facade variant in common
with nearby buildings of the same use. Staggered 144 × 108 m cells approximate a block.
The cells are laid out on the globe, in bands of latitude, so they carry across tile
boundaries and stay the same wherever a view is anchored or re-anchored. A shared `streetIdentity` lets
buildings of the same style draw related roof forms, wall and trim materials, palette entries
and bay spacing. Each plan still has to qualify for its roof. Each building keeps its own
height, slight color variation, window openings, door paint and props. Inferred lots keep
their existing choice of style. A host map override keeps its own identity and colors.

### Architectural styles by place

A family says what a region's houses are made of. The streets of its towns are of their period and
their city: Haussmann's Paris, the Gründerzeit blocks of Vienna, Chicago's commercial fronts, San
Francisco's bay windows, Lima's box balconies, Jeddah's lattice houses, Yerevan's tuff, Singapore's
shophouses, Hong Kong's walk-ups. The architectural catalog has 104 such styles
(`molen.worldgen.world.*`), from the Italian palazzo and the classical exchange to Art Deco,
panel housing, Brutalism and the glass tower, each with its own ornament. It says in what
proportion they stand in 74 regions and round some 1,000 cities and towns. Those take in 453 of the
547 cities outside Europe that GeoNames gives a million people; the others, 79 of them in China, read
their region's:

- `styleMixes` gives a place its shares. A mix names atlas `regions`, or `places`: circles on the
  globe (`at: [longitude, latitude]`, `reach` in meters) for a city whose streets differ from its
  region's. Where circles overlap, the city nearest for its reach answers, except that a circle
  drawn round the middle of a wider one, as an old town's is in its city's, answers first. A place's
  `centre`, in meters, is the part of the circle that is downtown whatever the map shows. `tables`
  holds the shares by kind of building, and `local` lists the region's own family styles, which
  every table may give a share to under the name `local`.
- `stylePlans` says which buildings read which table, once for many places: a list of rules, each
  with the `when` of a style rule and the `shares` of the tables it draws on. The catalog has three:
  one for regions whose larger buildings are built like their houses, one for the others, and one
  for those where an ordinary block of flats is a tower.
- `styleStoreys` says how high each style was built. A plan's rule may name the `storeys` it is for,
  and then draws only on styles that reach them, so a tower of thirty floors is never a shophouse.

The two together are weighted style rules, read ahead of the family's own. What none of them
matches falls through to the family, so a village stays in its region's houses. A catalog without
them, or a region without a mix, builds as before. Two mixes for one region, an unknown plan and a
style the pack does not have are errors.

Most of the shares apply in a dense town centre, which the Earth binding reads off the map: a
building has the `setting` `core` where 42% or more of the ground round it, itself left out, is
built on, never below 28%, and by its own draw between. The densest block beside it counts at 80%
of its worth, so a front on a square or a quay belongs to the centre behind it. That needs a map
with the buildings on it, and much of Delhi, Dakar or Bamako has none. Inside a place's `centre` the
`setting` is `downtown` and the map is not asked, and the shops and row houses invented for unmapped
lots there are in the city's styles too, at their height. Those lots are laid out as rows on the
street, not as houses in yards, whatever the region's own `lots` say. In the bundled catalog the blocks,
rows and public buildings of both are in named styles by share; outside them blocks of flats, tall and
public buildings and two rows in five are, and detached houses stay the family's. Buildings the
map gives a use (a bank, a hotel, a museum, a ministry) are built in the place's styles too; a
station, a mall or a sports hall keeps an exterior of its own.

A place's mix goes by the age of its whole region's housing, and most of the world's housing is
young, which is right for a street picked at random and wrong inside Évora's walls or on Lijiang's
lanes. So 268 historic centres that still stand (UNESCO's inscribed centres, and others widely
described as preserved) have mixes of their own, made from their region's: the same styles, two thirds
of the buildings from before 1919, and little that is plainly modern among the rest. Their circles
are drawn close round the walls or the old grid, and are `centre` from edge to edge: a small house in
an old quarter is a house of its center, not of its suburbs. The table is `architecture-old-towns.mjs`;
a town needs only a name, a position and a reach there, unless the houses its region builds today are
not its old ones: then the entry names those (`old`), and what has been built in their form since (`since`).

Old streets are often mapped a block at a time, one outline with no name, height or use round a dozen
houses and their courts: half of the building area in York and Edinburgh, two fifths in Venice and
Matera, a third in Mexico City. Drawn as mapped, each was a hall under one flat roof. In a dense
centre whose town is not tall, such an outline is cut into plots about as large as the houses round it
(`divideBlocks` in `block-plots.ts`), and every plot is a building from there on, with its own style,
color, storeys, roof and party walls, stepping down a hill on its own ground. Cuts run back from the
street and fall on the outline's own jogs where it has some near; plots with no street or court are
low back buildings. An outline that is named, has building parts inside it, or stands on a works' or a
school's land, stays whole; a few houses mapped inside one keep their ground, and the rest is cut
round them. One with a height or a floor count stays whole too, unless the town is mapped by the
block. In Toledo and York large jogged outlines are half of all building area, and "4 floors" on one
says how tall the street is; in Paris, Milan or Prague they are 10 to 20 % of it, palaces and other
large buildings. A block too large for any one map tile to hold (a hillside of Matera, a quarter of
Toledo) is cut by each tile for its own side, up to the tile's edge, where both close it with a blank
wall.

The shares are an estimate, built from two parts that can be corrected apart. How old a place's
buildings are comes from a census where an open one was read (the 2021 EU census for much of
Europe, the American Community Survey for the United States) and is a judgement elsewhere. Which
styles each period built there is a judgement from the general literature; no survey counts
buildings by style. In the engine repository both are in
`content/ecology/source/architecture-mix.mjs` and, for groups of cities outside Europe,
`architecture-mix-cities.mjs` beside it, with the source of each figure. City positions there are
OpenStreetMap's (ODbL) and populations, which set how far a centre reaches, are GeoNames' (CC BY 4.0).

```json
{
  "stylePlans": [
    {
      "id": "my.plan",
      "rules": [
        {
          "when": { "setting": ["core", "downtown"], "areaMin": 60 },
          "shares": { "centre": 1 },
          "local": "flats"
        }
      ]
    }
  ],
  "styleMixes": [
    {
      "id": "my.lyon",
      "title": "Lyon",
      "places": [{ "title": "Lyon", "at": [4.835, 45.76], "reach": 6000, "centre": 1200 }],
      "plan": "my.plan",
      "tables": {
        "centre": { "molen.worldgen.world.haussmann": 60, "local": 40 }
      },
      "local": { "flats": ["molen.worldgen.regional.french.apartments"] }
    }
  ]
}
```

Distant shells use the same grouping with a bounded set of representative colors for each
style. The colors are approximate when the map combines several footprints. To test a region,
compare a few streets in different towns that select the same `architectureProfile` and one
street outside it. In a standalone worldgen batch, give neighboring requests the same
`streetIdentity` to share construction choices. Leave it out for independent draws.

For inferred vacant lots, the family's `lots` pattern first decides whether a block is rows at
the street or houses in yards (rows in most of the world, by a share and a rhythm per family;
yards in North America, Australia and the Pacific). In a block of yards, regional `lotPlans`
weights select cottages, L-shaped ranches, courtyards, compact homes, attached-garage plans or
commercial shopfronts. The US Southwest has
its own stucco-and-ceramic-tile family; Washington uses the North American siding-and-shingle
family, with a share of shingled and brick houses. Each inferred lot reserves a path or driveway to its frontage street. Mapped land use
selects residential versus commercial pools; see [building infill](worldgen.md#inferred-buildings-where-outlines-are-missing).

Near-detail ordinary facades include a bounded single, double, or service entrance. The inferred
entrance fits an eligible exterior wall, reserves a ground-floor window bay, and yields to known
structural openings, open ground floors, and raised buildings. It is a visual entrance; it does
not create a traversable opening or claim a surveyed door position. A building drawn with the
simplified facade a crowded tile falls back to keeps the same entrance as a bare door leaf. Industrial and farm recipes
also include high windows and larger service doors.

## Agricultural land use

All 44 habitat profiles supply an independent `agriculture` channel, refined by eleven worldwide
agricultural overrides (including the Corn Belt, Cerrado/Pampas, Indus/Gangetic plains and Japan's
smallholdings). It activates only on
mapped or retrieved farmland, cropland, orchards, vineyards, plantations and pasture. Climate
alone never turns natural habitat into a farm. Ordinary farmland receives agricultural
appearance from the ecology pack without another download.

The 23 crop recipes cover maize, soybean, small cereals, rice, cotton, sugarcane, sunflower,
rapeseed, root vegetables, sorghum, market-garden vegetables; olive, fruit, date, coconut,
oil-palm, coffee, tea, banana, rubber and grape cultivation; and pasture/fallow surfaces. Ten annual forms each have three
procedural variants. The complete catalog now has 567 plant recipes and 858 appearances with
crop stages and deciduous seasons. Several source tags share a visual recipe: wheat, barley
and rye use the small-cereal model. Preserve the source `crop` tag when presenting observations;
`cultivation.crop` identifies a rendering recipe.

Selection uses explicit `crop`/`trees` tags first, then a sufficiently confident retrieved crop,
then a deterministic regional mixture. Iowa's temperate mixture favors maize and soybeans;
Mediterranean profiles include olives and vines, Asian profiles include rice, and tropical
profiles include cane and plantation forms. These mixtures are authored visual priors, not
acreage statistics or a claim about this year's crop. The current Protomaps basemap collapses
some agricultural classes to farmland and does not generally retain crop tags, so inference
remains important even where field outlines are mapped.

Where the terrain package carries a land cover grid, a field most of whose ground was classified as
grass draws from the mixture's pastures, and one classified as cropland from its other crops, so a
Welsh hillside is grazed and the plain below it plowed. `pasture` in a profile's agriculture is the
region's own pasture color, in place of the crop's one color for the world.

The pure `prepareAgricultureTile` adapter derives matching surface and scatter parameters in
workers and the renderer. It retains holes, rejects roads/buildings/water and steep slopes,
reserves headlands, aligns plants to world-anchored rows, and excludes competing wild brush
inside cultivated fields. Known field identifiers retain their variation across clipping;
a supplied full-field anchor also stabilizes regional selection.

Farmland that only a land-cover classification saw has no fields in it: it is a stain cut at the
tile's edge. From zoom 13 it is divided the way farmed country looks from the air (`inferredFields`):
neighborhoods some four fields across, each with fields lying its own way, or all on the compass
where the land was surveyed in square miles. A profile's `fields` (`{ width, length, compass }` in
meters) is the region's usual field, 160 × 320 m by default: 400 × 800 m on the compass in the
Midwest, 45 × 100 m across monsoon Asia. Neighborhoods are a world grid with its corners moved, so
tiles agree across an edge, and a tile that would hold more than some 400 fields joins them in blocks. Fields are
cut round the woods, scrub and water inside the farmland, and a scrap of farmland under a hectare is
left as the ground round it.
A coarser tile keeps the farmland's color. What a land-cover grid calls farmland was seen plowed, so it
draws no pasture.

A mapped outline is divided the same way when it is far larger than a field: four of the region's
usual fields, or, where fields are too large for a fine tile to hold that many, nine tenths of the
tile. Mappers often draw the farmland of a whole commune as one shape: in Beauce, Picardy,
Lincolnshire and Skåne a single outline fills a zoom-15 tile, and was one crop to the horizon.
Outlines the size of a field, an authority's parcels (`agriculture.fieldId`), orchards, vineyards and
the smallholdings' own plots stay as they are.

Other unnamed polygons are divided
on a fixed projected grid, clipped to agricultural land. These visual divisions are not surveyed
parcels. Derived `cultivation` metadata records recipe, `mapped`/`classified`/`inferred` evidence,
source, observation year where known, growth stage and row angle.

A profile may also say how a region farms. `soil` is the region's soil color, between the rows
and on bare ground, in place of each crop's generic light loam. `plots` (`{ width, length }` in
meters) marks smallholdings: on the finest tiles (zoom 14 and finer) each field is divided into
plots about that size, laid along the field's own edges on a world-anchored lattice, and each plot
takes its own crop from the mixture, so a mapped block of fields draws as a patchwork rather than
one crop. Coarser tiles draw the field whole. Plots sown alike share a `cultivation.planting` and
one scatter rule. A crop marked `continuous` (market-garden vegetables) is grown in succession the
year round: each field or plot is at its own stage, sown, growing, mature or cleared, whatever the
month. The Japanese profile (the Taiheiyo and Nihonkai ecoregions; Hokkaido keeps the temperate
prior) uses all three: vegetables, paddy and orchards in plots of about 20 × 50 m on dark
andosol. Like the mixtures, plots are a visual prior, not surveyed parcels.

Near views instance bounded plant patches and orchard trees. Distant views retain soil/crop
bands through an antialiased procedural shader without downloading textures or drawing each
plant. Agriculture has a separate instance/model budget: finest-level Economy 500/2, Balanced
3,500/5 and High 6,500/8. Annual patches disappear at medium detail; Economy uses their surface
patterns. Both WebGL and node-material paths consume the same field attributes, including
worker-built landcover. Custom ground materials must opt into `{ agriculture: true }` and use
landcover geometry's attributes; use a separate material for bare elevation meshes.

An explicit vegetation month selects sown, growing, mature, ripe or stubble appearances; the
default is mature. Coarse authored calendars shift six months in the southern hemisphere.
Tropical crops stay mature without a source calendar. Retrieved sowing/harvest months are
absolute calendar months and override that shift. This is illustrative growth, not a crop
rotation, weather, irrigation or multiple-cropping simulation. Mapped barns, sheds, stables
and generic buildings inside mapped farmyards select the regional farm architecture. A field
never invents a building footprint.

### Optional global retrieval

A terrain package may declare a compact `agriculture` source:

```json
{
  "urlTemplate": "https://your-host.example/agriculture/worldcover-2021-v1/{z}/{x}/{y}.json",
  "level": 10,
  "source": "esa-worldcover-2021-v200",
  "year": 2021,
  "maxTileBytes": 131072
}
```

This is a hosting example, not a deployed release. Earth View and World Explorer consume it
automatically for geospatial XYZ packages, after overzooming and joining semantic archives.
They share up to 32 parent-grid requests between visual layers, bound uncompressed responses,
validate coordinates/provenance and retain the basemap on missing or failed requests. Hydrology
does not request agricultural data. Add the source's license and attribution to the terrain
package; large source rasters stay outside ecology content packs.

`molen/agriculture-grid@1` uses a small palette and row-major `[count, paletteIndex]` runs.
Index zero is unknown/non-crop; a positive entry without a crop supplies only agricultural
extent. Optional crop, source confidence, irrigation and calendar information refine appearance.
Cells supplement missing land use; mapped surfaces and explicit crops take precedence.
Area-weighted majority observations refine untagged farmland while retaining mapped outlines.
At most 256 additional polygons are admitted per semantic tile.

The sibling Qualla repository's `pipeline/agriculture/` compiler reads range-addressable
[ESA WorldCover 2021 v200](https://esa-worldcover.org/en/data-access) COG windows and reduces
cropland class 40 to conservative sampled-majority cells. Its default is 64×64 cells per level-10
tile: about 612 projected meters per cell, with smaller ground distances toward the poles.
It supports every continent and bounded resumable shards. Source URLs, recipe/payload hashes,
year, attribution and exact covered tile inventory accompany each dataset. A partial shard
is never advertised as global coverage.

Optional categorical COG adapters support global
[WorldCereal 2021 products](https://esa-worldcereal.org/en/products/global-maps), including maize
and spring/winter cereals, and regional refinements. WorldCereal's cereal class is not a specific
wheat observation. Raw classification rasters are required; colored map previews are unsuitable.
The checked six-continent WorldCover sample is historical extent data, not crop-type evidence.
Production hosting and larger geographic builds are separate Qualla release operations.

`preview-agriculture.mjs` captures controlled six-region farm compositions, growth stages,
inference, near/far views and shader paths. `preview-diversity.mjs --agriculture` builds real GLB
review assets and exercises public import, inspection, simulation and capture APIs. Fixtures
are labeled separately from observations; inspect live terrain before claiming local accuracy.

## Wildlife and habitat sound

The optional `molen.wildlife` pack adds an independent `wildlife` profile channel, `animals`, and
`populations` to regional catalogs. It depends on `molen.ecology.regional@1`; opening packs in a
different order does not change selection. Earth and World Explorer load it by default when it
is in the host's pack index. `ambient: { wildlife: false }` disables animals in `mountEarthView`;
World Explorer accepts `?wildlife=0`. Frozen captures retain the existing ambient opt-in rule.

The catalog has 111 recipes: three adult body/coat forms for each of 21 named mammal taxa and of
sixteen functional groups (birds, reptiles, fish, insects, and an unnamed cat and rabbit). These are modest visual variations, not claims
about sex, age or subspecies. Each trio shares habitat/range/season gates and divides the previous
visual density equally; total expected abundance and population caps stay unchanged. Mammal country membership comes from Mammal Diversity Database v2.5 under
CC BY 4.0. A quarter-degree Natural Earth map-unit grid preserves overseas territory distinctions.
The range document compresses to about 30 KB; the recipe catalog adds about 7.5 KB (41 KB as a content pack). No animal GLBs
are downloaded. Source hashes, transformations, licenses, and limitations ship in the pack.

Country membership is a coarse limit, not within-country occupancy. Named taxa require an
attributed range plus compatible biome/realm and actual mapped land cover. Recent introduced
populations and uncertain country memberships are omitted. Large/rare mammals also require
explicit mapped conservation habitat, and water-dependent animals require mapped nearby water.
An uncovered range cell cannot authorize a named mammal. Unnamed functional groups deliberately
make no precise species claim. These choices and visual densities are authored priors, not a census.

Seven of the functional groups live in towns: small songbirds, a crow-sized dark bird, pigeons,
waterfowl grazing lawns within 60 m of mapped water, butterflies, cats and rabbits. They carry no
taxon and no range: habitat places them, within broad biome limits for the waterfowl and
butterflies and on temperate Nearctic and Palearctic ground for the rabbit. Their
visual densities are several times the wild groups', because roads and houses leave only part of
a block to stand on and a small bird is seen from tens of meters, not hundreds.

Wildlife reads the finest displayed land-cover and human-feature tiles. Residential land is the
`yard` habitat: its lawns and gardens are usable between the houses and streets, which keep their
buffers. Gardens, cemeteries, village greens, recreation grounds and golf courses count as `park`,
and a park, lawn or wood mapped on residential land is that habitat, in whichever order the map
lists them. Unknown terrain, commercial, industrial and other built-up land, roads, buildings,
water inappropriate to the animal, and steep slopes reject placement.
Island/courtyard holes remain usable. Swimming animals share the rendered water datum; flight
uses a bounded clearance, and a flying animal may cross a road on its way but never a building
(the habitat has no building heights). The 20 Hz kernel uses stable world-grid candidates,
independent seeds, plain restorable state, bounded wandering, and path substeps. Earth quality
sets the population, the nearest candidates first: 6, 8, 12, 16, 24 and 32 animals from Minimum
to Ultra (`earthPerformanceTier(level).ambient.animals`). Distance and pose caps follow quality
too. Models share recipe geometry, use one opaque skinned draw per animal, and
dispose with the terrain stream. Tiny animals disappear at short distances.

An explicit vegetation month also suppresses the generic insect/lizard groups in the coarse
cold season and changes the arctic-fox coat. It does not simulate migration or actual weather.
Birdsong uses the sound pack's curated regional catalog when present: location, observed habitat,
the sky's calendar month and local sunlight select the recordings. The initial eight CC0
recordings cover conservative areas in North America, Europe, Japan, Australia, the Amazon,
South Africa and Mauritius; uncovered places stay quiet. Monthly gains are authored activity
priors, not a migration simulation. They are independent of the named visual mammal taxa.
Crickets still use the generic recording gated by regional habitat and season. Both retain
weather, height and vehicle suppression. Composing hosts supply `EarthAudioFrame.location`
and `regionalAmbience` from `EarthWildlife.ambience`; older packs without a birdsong catalog
retain the generic bird soundscape. A listener on a street or path hears the habitat the road
runs through; inside a building's footprint or on built-up land there is none. The habitat
reported in residential land is `yard`, so a birdsong profile is heard there only when its
`habitats` name it. See [Sound and music](audio.md).

## Authoring and verification in this repository

The authoring source is in `content/ecology/source/`. Run `build-catalog.mjs` for plants/habitats
and `build-architecture.mjs` for regional archstyles and bindings; both support `--check`.
`packages/worldgen-earth/scripts/generate-structure-atlas.mjs` derives the runtime architectural
atlas from the checked-in reduced country data and geographic assignments.

Large upstream geography stays outside runtime packs. The Python converters under
`packages/worldgen-earth/scripts/` accept an explicitly supplied source ZIP and use the pinned
authoring requirements there. Source URLs, hashes, licenses, and reduction methods travel with
the data or its notice. Regeneration does not require downloading the upstream datasets during
ordinary builds.

`content/wildlife/source/build-catalog.mjs` builds the animal recipes and supports `--check`.
`build-wildlife-ranges.py` takes explicit, checksum-pinned MDD CSV, metadata CSV and Natural Earth
map-unit ZIP inputs. `content/wildlife/source/preview-animals.mjs` imports, inspects and captures
procedural bind poses through the public asset pipeline; it does not verify live animation.

`preview-plants.mjs`, `preview-regions.mjs`, and `preview-architecture.mjs` produce local review
artifacts. Landscape fixtures exercise the real scatter adapter but bake placements for portable
capture; they do not measure live instancing performance. Review real streamed locations as well
as fixtures, including camera movement, terrain slopes, boundaries, and quality changes. Follow
the [medium-fi style guide](medium-fi.md) for geometry, color, and LOD budgets.

`preview-live-viewer.mjs` accepts a local terrain package and geographic camera position, captures
the streamed Explorer in fixed daylight, and records loading failures, draw/geometry counts,
wildlife counts, and measured frame intervals. `profile-live-tile.mjs` separates scatter and
building CPU costs on real decoded map tiles. `preview-mounted-viewer.mjs` exercises the public
`mountEarthView` API through orbit, walking, driving and flight. Browser measurements describe
the reviewing machine; they are not portable device performance guarantees. The reusable terrain
extract builder accepts an explicit source release, bounds, package name and snapshot date, so
these small local QA extracts retain their own provenance.

`content/wildlife/source/preview-motion.mjs` captures changing skinned poses from the actual
wildlife renderer and deterministic movement system. It complements the static asset previews.
After completing those captures, `content/ecology/source/build-review-gallery.mjs` assembles a
searchable local gallery at `.artifacts/regional-world/review.html`, with separate live terrain,
controlled landscapes, building families, wildlife poses, and public API camera modes. It retains
the known visual limitations beside the evidence rather than treating successful capture as
art approval.

Fine habitat transitions, richer wildlife behavior/body variation, and detailed city/rural
architectural overrides need finer evidence and additional authored content. The repository's
`content/ecology/coverage-plan.json` records implementation, acceptance evidence, and these
remaining fidelity limits.
