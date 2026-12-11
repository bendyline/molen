# Default structure library

Molen ships **120 procedural structures**: the original 16 styles and 104 additional interpretations
of real-world buildings. They share the default style pack's 80 material graphs and its
footprint-driven worldgen pipeline. Each entry has a stable style ID, taxonomy, country references, use, characteristic
details, and a representative footprint and floor count. These are original stylized studies,
not surveyed replicas or static meshes stretched to fit a parcel.

The generated runtime index is
[`structures/catalog.json`](https://github.com/bendyline/molen/blob/main/content/worldgen/structures/catalog.json), shipped in the
`molen.worldgen.default` content pack (role `structures`). All 120 styles are
registered in the default style pack. The editable source for each logical building lives in its
own copyable directory under
[`source/structures/`](https://github.com/bendyline/molen/tree/main/content/worldgen/source/structures); its `source.json` inventories
the local recipe or archstyle and definition metadata. Supporting architectural references are
maintained in the collection-wide
[`catalog.json`](https://github.com/bendyline/molen/blob/main/content/worldgen/source/shared/structure-library/catalog.json)
in the engine repository. Get the pack itself with
`npx molen pack fetch https://molen.dev/packs/index.json`.

## See and reshape every structure

Open the [structure library](https://molen.dev/play/world-explorer/structures.html) in the
browser, or use the **Explore 120 structures** link in
[World Explorer](https://molen.dev/play/world-explorer/).
The collection renders the actual shipped generators and shared material graphs. Search by name,
country, construction material or description; filter by taxonomy; select any card to change
width, depth and storeys, orbit, compare front and rear, or inspect the silhouette without textures.
The detail menu uses the production geometry tiers. The sheet shows complete exteriors; optional
enterable interiors are generated separately by the world renderer.

**Download model sheet** exports all 120 rendered entries as a labeled PNG. For reproducible
captures in the engine repository, build once and run:

```sh
pnpm -r build
node examples/world-explorer/scripts/capture-structure-sheet.mjs
```

This creates `artifacts/building-diversity/model-sheet.png`, 13 taxonomy sheets, front/rear/detail
and resized inspection frames for six representative structures, and `render-report.json`
with material failures, mesh counts and hashes. The report must contain 120 entries, 120 unique
IDs, and no failed materials or browser errors. The full sheet is normalized to fit each card;
dimensions beneath each study supply its real scale.

## Taxonomies

| Family | Examples |
| --- | --- |
| North American homes | Cape Cod, Craftsman, brownstone, ranch, timber barn |
| Latin American and Caribbean streets | Patio house, hacienda wing, sobrado, Chiloé shingles |
| Northern European vernacular | Nordic timber, croft, thatched farmhouse, boathouse |
| Western European town and country | Canal house, mansard apartments, half-timbered house |
| Mediterranean buildings | Palazzo, azulejo townhouse, Cycladic house, farmhouse |
| Eastern European and alpine buildings | Konak, timber cottage, gallery house, alpine inn |
| North African and West Asian buildings | Riad, courtyard house, earthen tower, stone house |
| African domestic and community buildings | Swahili house, Sahel townhouse, courtyard compound |
| South Asian buildings | Haveli, nalukettu, Newari townhouse, bungalow |
| East Asian buildings | Machiya, gassho farmhouse, hanok, siheyuan, square tulou |
| Southeast Asian buildings | Shophouse, tube house, timber house, limasan |
| Australian, New Zealand and Pacific buildings | Queenslander, villa, bach, community hall |
| Civic, commercial and working structures | Library, fire station, market, factory, clinic, retail |

## Place and resize a building

Supply a catalog entry's `style` to any normal `BuildingRequest`, `worldgenBuilding` component,
worldgen batch, preview or bake operation. Regenerate with a new footprint to change width/depth;
the wall bays, windows, roofs and ornament are rebuilt in meters. Changing `levels` changes the
storeys; supplied `height` remains the total envelope. Transformed and nonrectangular footprints
use the same analysis and safe roof fallback as existing styles.

```ts
const request = {
  identity: 'neighborhood:home-42',
  style: 'molen.worldgen.catalog.craftsman',
  labels: ['bungalow'],
  outline: [[0, 0], [16, 0], [16, 11], [0, 11]],
  levels: 2,
};
// generateWorldgenBatch({ buildings: [request], pack })
```

The default Earth atlas now has 45 geographic regions. Weighted variants sample a named stream
of stable building identity, so reordering features or regenerating a tile preserves its style.
Rules retain a fallback `style`; optional `variants: [{ style, weight }]` supplies the weighted
pool. Explicit building styles win. Measured heights and floor counts are retained, and known
tall buildings bypass low-rise residential variant pools. Geographic envelopes are broad visual
priors and do not identify the architecture of an individual mapped building.

## Park showpieces for your own places

Beside the resizable styles, the default style pack carries whole authored models that are
not generated from a footprint and that no map rule places. They are catalogued structures, so a
host places one by asset id and it streams with the same detail levels as a landmark:

| Asset id | What it is | Footprint (m) | Height (m) |
| --- | --- | --- | --- |
| `molen.worldgen.structure.attraction_bandstand` | Octagonal Victorian bandstand: brick plinth and steps, cast-iron columns and balustrade, bell-cast slate roof, lantern and finial | 9.1 × 10.5 (9.9 across the eaves corners) | 8.05 |
| `molen.worldgen.structure.attraction_fountain` | Round tiered fountain: stone basin of water, two bowls spilling white water, jet | 10.6 circle | 4.1 |
| `molen.worldgen.structure.attraction_pavilion` | Square park pavilion: timber posts and braces, half walls with benches, green shingled hipped roof | 7.6 × 7.7 | 6.3 |
| `molen.worldgen.structure.attraction_grandstand` | Covered community sports stand: six concrete terraces with timber benches, two ramped aisles, rail, board back wall, corrugated mono-pitch roof | 18.48 × 7.5 | 5.43 |
| `molen.worldgen.structure.attraction_skate_park` | Poured-concrete skate plaza on a level slab: mini ramp with coping, funbox and ledge, quarter pipe, bank to ledge, flat rail, planter kerbs | 30 × 22 | 1.7 |
| `molen.worldgen.structure.attraction_garden_shed` | Allotment tool shed: painted boards, pent felt roof, door and window, water butt, potting bench with pots | 4.1 × 3.79 | 2.53 |
| `molen.worldgen.structure.attraction_agility_course` | Dog agility equipment on a lawn: A-frame, dog walk, pipe tunnel, weave poles, bar and tyre jumps, pause table | 18.77 × 12.52 | 1.7 |
| `molen.worldgen.structure.attraction_sculpture_arch` | "Threshold": two curved weathering-steel plates leaning into a walk-through arch on concrete footings | 2.48 × 4.8 | 4.8 |
| `molen.worldgen.structure.attraction_sculpture_spheres` | "Balance": three brushed-steel spheres stacked off-centre on a granite plinth | 2.2 × 2.2 | 3.59 |
| `molen.worldgen.structure.attraction_sculpture_figure` | "The Reader": a larger-than-life bronze reader on a bronze bench, with room for a visitor beside it | 2.8 × 1.2 | 2.26 |
| `molen.worldgen.structure.attraction_sculpture_ribbon` | "Loop": a red steel ribbon in a leaning closed loop with one half-twist | 3.28 × 2.14 | 4.17 |
| `molen.worldgen.structure.attraction_sculpture_cairn` | "Three Cairns": balanced stacks of rough stones in a gravel circle | 5 × 5 | 3.2 |
| `molen.worldgen.structure.attraction_sculpture_sails` | "Wind Sails": three leaning masts carrying cambered saffron, teal and coral sails | 5.91 × 3.74 | 7.31 |
| `molen.worldgen.structure.attraction_backstop` | Ball-diamond backstop: curved chain-link screen on posts, sunken dugouts with benches, aluminium bleachers along both baselines | 34.5 × 17.11 | 4.5 |
| `molen.worldgen.structure.attraction_mini_golf` | Nine-hole mini golf on a paved plaza: felt fairways, a stone windmill the ball rolls through, a lighthouse, a bridge over a pond, a kiosk | 30 × 22 | 5.4 |
| `molen.worldgen.structure.attraction_splash_pad` | Children's splash pad: ringed rubber pad, spray arches, mushroom shower, tipping-bucket tower, a shallow puddle of model water | 15 × 15 | 5.42 |
| `molen.worldgen.structure.attraction_amphitheater` | Park amphitheater: fluted white shell over a timber stage (deck 1.1 m up, centred 9.5 m behind the origin) and lighting truss, paved orchestra, seven lawn terraces, stone aisles | 39.4 × 31.4 | 9.4 |
| `molen.worldgen.structure.attraction_conservatory` | Glass-domed palm house: a domed pavilion and two curved glass wings on a brick plinth, ramped entrance, palms and still water inside | 34.03 × 14.11 | 14.96 |
| `molen.worldgen.structure.attraction_swimming_pool` | Open-air lido: fenced paved deck, a 25 m racing basin with lanes and a learner basin sunk below it (model water), springboard, guard chair, changing house | 50 × 34 | 3.67 (basins to -2.36) |
| `molen.worldgen.structure.attraction_museum` | Neoclassical museum: podium and stepped ramp, eight-column portico with banners, arched-window wings, copper dome, a walk-in top-lit hall with exhibits | 56.2 × 34 | 24 |
| `molen.worldgen.structure.attraction_miniature_railway` | Miniature railway: a 7¼-inch gauge oval (22 m straights at Z = ±8.5, 8.5 m ends), station and platform on the +Z straight, tunnel mound, level crossing, engine shed, water tower | 42.92 × 29.97 | 4.85 |
| `molen.worldgen.structure.attraction_farm_barn` | City-farm barn: red gambrel barn with open doors and an enterable floor, hayloft hoist, lean-to stalls, feed store, rooster weathervane | 16.93 × 11.39 | 10.19 |
| `molen.worldgen.structure.attraction_balloon_base` | Tethered-balloon ground station: a ringed landing pad (deck 0.6 m up) with a winch and tether, railings and a ramped gate, mooring bollards, ticket booth, low fence | 25.75 × 25.54 | 8.39 |
| `molen.worldgen.structure.attraction_water_park` | Outdoor water park: a beach-entry leisure pool, a lazy river round a palm island with footbridges, a 14 m slide tower with three tube slides into a splash pool, a kids' pool, a changing house (basins sunk below the deck, model water) | 96 × 72 | 17.7 (basins to -1.85) |

The swimming pool and the water park draw their basins below the origin: a host places them with
a `groundCutout` of the basins (each module's `hostPlacement.notes` lists the outlines; a ring has
no hole, so the water park's lazy river, an annulus, goes in as two halves). The amphitheater, the
miniature railway and the balloon base are drawn for molen's `stage-show`, `miniature-train` and
`tethered-balloon` dioramas, which stand in their frame (a scene at the model's position, its yaw
the model's turn, `groundFootprint` half the model's ground footprint and `groundLift: 0`).

Each is authored at true size: meters, +Y up, the origin on the ground at its center and the
front (the bandstand's steps, the pavilion's open bay) toward +Z. A footing 0.7–0.8 m deep
below the origin, steps included, keeps it seated on gently sloping ground. Place one as a
[map override](earth-view.md#overrides-replacing-mapped-places) model, in a rectangle a little
larger than its footprint, and stand it on the highest ground under it so the footing fills the
low side:

```ts
view.overrides.set({
  id: 'bandstand-lawn',
  area: { center: [longitude, latitude], size: [24, 24], heading: 0 },
  surface: 'grass',
  models: [
    {
      id: 'bandstand',
      asset: 'molen.worldgen.structure.attraction_bandstand',
      position: [0, 0],
      ground: { footprint: [9.02, 11.73], fit: 'max' },
    },
  ],
});
```

Like any catalogued structure, a showpiece is drawn from the override's own `minLevel` (tile
level 11 by default), so it shows from afar. Each source bundle's README gives its `ground`
footprint and the slope its footing covers (about 0.6–0.7 m across the footprint). They are
static exteriors: the fountain's water does not move, and a walker meets each model's convex hull
rather than its deck or benches. Their generator and source bundles are in the engine repository
under
[`source/map-structures/`](https://github.com/bendyline/molen/tree/main/content/worldgen/source/map-structures).

### Authoring a showpiece

A showpiece is one deterministic generator module,
`packages/worldgen/scripts/attraction-<name>-model.mjs`, exporting one model object: its id
(`attraction_<name>`), title, brief, palette, `surfaces`, placement notes, review cameras and a
`build(out)` function that draws closed, outward-facing solids with the helpers in
`attraction-structure-kit.mjs` (`box`, `prism` for any outline, `sweep` for a ramp, terrace or
quarter-pipe cross-section, `lathe`, `plate`, `tube`, ...). The bandstand module is the worked
example.

Each key of `surfaces` names a component the builder draws with, and its material:

- a shared graph, `{ graph: 'concrete_plain', slot: 'foundation', roughness, metallic }`, textured
  with metric UVs (`projection: 'courses' | 'long-edge' | 'cylindrical'` where it matters);
- or a local plain material with a unique `name`. Several may share a slot. Add
  `alphaMode: 'BLEND'` with an alpha in `baseColorFactor` (and `doubleSided: true`) for glass, and
  `extras: { molenNightLight: { kind: 'lamp', color: '#ffd9a0' } }` for a lamp that glows at night
  ([night lighting](night-lighting.md)), and `extras: { molenWater: true }` for still water a
  walker wades and swims in (a flat surface; give the host the openings to cut with the override
  model's `groundCutout` when it lies below the origin).

In the engine repository, preview a module before registering it:

```sh
node packages/worldgen/scripts/preview-attraction-structure.mjs --module=packages/worldgen/scripts/attraction-skate-park-model.mjs
```

It builds the GLB exactly as the generator would and writes `report.json` (errors, warnings,
triangle and material counts, the floor and ramp area a walker meets, the steepest ramp) and a
review sheet beside a red 1.7 m figure under `.artifacts/attraction-preview/<id>/`, touching no
source bundle or index, so several authors can work at once. A model whose report has no errors is
registered with one line in `attraction-models.mjs`, then generated, imported
(`import-and-register-structures.mjs --ids=<id> --import-only`), given its detail levels and
captured like any other structure.

## Architecture and material authoring

`facade.details` adds shutters, balconies, timber framing or pilasters, awnings and verandas.
Details use the actual facade rhythm, a bounded perimeter allocation, and the existing
`facade-bands` tier flag. Structural openings, clipped edges and courtyard constraints take
precedence. Shutters, painted the dark tone of the trim, flank punched windows and, on houses with
walkable interiors, the structural window openings that replace them. A veranda wraps every
qualifying wall, so families whose lots sit close to the street leave it out. Dormers use
`roof.features.dormers` on eligible pitched wings. Simplified budget
representations omit ornament while retaining their footprint, primary roof and measured envelope.

The [standard material catalog](https://github.com/bendyline/molen/blob/main/content/worldgen/materials/README.md)
groups the shared graphs by construction. It includes several brick bonds, cut/rubble stone,
clapboard and board-and-batten, shingles, clay tiles, slate, thatch, rammed earth and metal roofs.
Physical repeat sizes live in `scripts/standard-materials.mjs`. Common textures are 256² and
prepared once per shared material set. Window graphs use cell UVs; solid surfaces use meter UVs.

To vary a structure in your own project, copy its `archstyle.json` (or write a new one), preview
it with `npx molen worldgen preview my.archstyle.json --out preview.png`, and ship your styles as
your own style pack with `molen pack build`. [Worldgen](worldgen.md) covers the format.

The library itself is maintained in the engine repository. Edit the applicable
`content/worldgen/source/structures/<style>/` bundle there. Generated styles use `recipe.json`;
the original styles carry their complete `archstyle.json`. After editing, from the repository
root:

```sh
node packages/worldgen/scripts/generate-structures.mjs
node packages/worldgen-earth/scripts/generate-structure-atlas.mjs
pnpm -r build
pnpm docs:gen
node examples/world-explorer/scripts/capture-structure-sheet.mjs
```

The worldgen build rejects stale generated catalog resources. Keep the model-sheet review in
the loop: inspect roof silhouettes, window proportions, trim contrast, shadows and resized
placements before accepting a recipe change. Kernel tests generate every entry repeatedly at
independent footprint scales and a supplied height, and verify valid deterministic geometry.
