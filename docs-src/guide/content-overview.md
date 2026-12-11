# Content overview: baked models and runtime generation

Molen's 3D content is made by code in one of two ways. Either a generator runs ahead of time and
writes a GLB model, or the engine builds the geometry in the page from data such as a map
outline. This page lists each kind of content and which content pack or package carries it. It
also explains how a baked landmark takes over from a generated building.

## Two ways to make geometry

| Property | Baked model | Generated at runtime |
| --- | --- | --- |
| Made | Ahead of time, by a generator script | In the page, usually in a worker |
| Ships as | A GLB with a `molen/asset@1` sidecar | Code in an npm package, plus styles and recipes in a content pack |
| Shape | One fixed model | Fitted to its input: an outline, a height, a region |
| Repeatable | The same bytes on every machine | The same mesh for the same identity and input |
| Examples | A named tower, a P-51, a park bandstand | A row of houses, street trees, a pedestrian |

Landmarks and generated buildings share the default style pack's material graphs, and every model
and style follows the [medium-fi style guide](medium-fi.md), so a landmark and the generated block
around it read as one scene. A baked model and its generated counterpart must agree on scale,
pivot, front direction, palette and detail tier; see
[static and procedural parity](3d-art-guidelines.md#static-and-procedural-parity).

## What ships where

Get the content packs into a project with
`npx molen pack fetch https://molen.dev/packs/index.json` ([Projects](project.md) covers hosting
them). The code is in the npm packages.

| Content | Made | Carried by | Guide |
| --- | --- | --- | --- |
| Named landmarks | Baked, with four detail levels | `molen.worldgen.default` model archives, placed by `molen.earth` | [Earth view](earth-view.md#geographic-structures-and-regional-styles) |
| Park showpieces | Baked, placed by your host | `molen.worldgen.default` | [Structure library](structure-library.md#park-showpieces-for-your-own-places) |
| Windmills and turbines | Baked, placed on matching map features | `molen.worldgen.default`, rules in `molen.earth` | [Earth view](earth-view.md#reusable-mapped-categories) |
| Vehicles and aircraft | Baked, with entity types | `molen.entities` | [Reusable entities](entities.md) |
| Scene trees and boulder | Baked, with entity types | `molen.entities` | [Reusable entities](entities.md) |
| Ordinary buildings | Runtime, from a map outline and a regional style | `@bendyline/molen-worldgen`, styles in `molen.worldgen.default` | [Worldgen](worldgen.md) |
| Structure library | Runtime, 120 resizable styles | `molen.worldgen.default` | [Structure library](structure-library.md) |
| Building interiors | Runtime, from the building's use | `@bendyline/molen-worldgen` | [Building interiors](building-interiors.md) |
| Roads and sidewalks | Runtime, from map tiles | `@bendyline/molen-terrain` | [Surface styles](surface-rendering.md) |
| Plants and ground cover | Runtime, from procedural recipes | `molen.ecology` | [Regional world content](regional-world.md) |
| Wild animals | Runtime, from procedural recipes | `molen.wildlife` | [Regional world content](regional-world.md#wildlife-and-habitat-sound) |
| People and animals | Runtime, from figure descriptors | `@bendyline/molen-figures` | [Figures](figures.md) |
| Material textures | Runtime, baked from material graphs | `molen.worldgen.default` | [Materials](materials.md) |
| Terrain | Height and map tiles | A tiled-world package your host serves | [Terrain](terrain.md) |
| Sounds, lettering, stars | Data files | `molen.sounds`, `molen.earth`, `molen.sky` | [Sound](audio.md), [Fonts](typography.md), [Sky](sky.md) |

> [!NOTE]
> The trees in `molen.entities` are baked models for placing in your own scenes. The Earth view's
> default vegetation comes from the procedural recipes in `molen.ecology` instead, so changing an
> entity tree does not change its forests.

## Generated buildings

`@bendyline/molen-worldgen` builds a styled building from an outline in meters, a few labels, a
style (`molen/archstyle@1`) and a stable identity. It returns typed-array mesh buffers, not a
file. The same identity and input always produce the same building, so two tiles or two players
agree on it.

In the Earth view, `@bendyline/molen-worldgen-earth` feeds it real map data. Footprints, heights,
building parts and land use come from the terrain package's map tiles. Where the map is silent,
the adapter estimates heights and floor counts, finds party walls between touching outlines and
infers buildings where outlines are missing. [Worldgen](worldgen.md) documents each rule.

The look comes from the building's region. A `molen/region-atlas@1` atlas lists regions with
ordered style rules. When the host also supplies composable regional catalogs, their architecture
channel takes precedence and picks a style for each building at its own centroid. The default
style pack carries hundreds of regional styles beside the
[120-structure library](structure-library.md). Ecology and wildlife are separate channels, so a
botanical module can change the vegetation without touching buildings; see
[composable catalogs](regional-world.md#composable-catalogs).

To see or keep a generated building:

```sh
npx molen worldgen preview my.archstyle.json --out preview.png   # render it headlessly
npx molen worldgen bake --outline "0,0;24,0;24,10;0,10" --style molen.worldgen.catalog.brownstone --out assets
```

`worldgen bake` writes a glTF asset and its sidecar. The bake holds the building mesh only;
attached signs and furniture stay separate placements.

## Baked models

A baked model exists in up to four forms, all derived from one generator's output:

| File | What it is |
| --- | --- |
| `models/source.glb` | The generator's output in the source bundle: the editable master, never served |
| `model.glb` + `asset.json` | The imported runtime model; the sidecar records hashes, bounds, collision and materials |
| `model.skyline.glb` … `model.closeup.glb` | A landmark's four detail levels (`skyline`, `district`, `street`, `closeup`), listed in the sidecar |
| `model.ktx2.glb` | A compressed-texture variant that `npx molen asset pack` derives for textured models |

The shipped packs carry `model.glb` and, for landmarks, the detail levels. The Earth view loads a
landmark's skyline level first and picks finer levels by on-screen error and remaining budget. [Logical source bundles](source-bundles.md)
describes the source side, and [3D model assets](3d-model-assets.md) the import and the KTX2
variant.

## Where baked meets generated

The map does not mark which buildings are landmarks: a landmark's mapped outline is a generated
building like any other until a placement takes it over. A placement in `molen.earth` binds a
model to a longitude and latitude, and the viewer then removes the mapped building it covers:

- With `replaceFootprint` or `buildingCutout`, mapped buildings go only once the landmark's model
  has loaded. A model that fails to load leaves the generated building standing.
- Without the style pack's regional model archives, landmarks are drawn as generated buildings.
- A bridge's `replaceRoads` does the same for mapped bridge lines, and only after the model loads.
- A host replaces a mapped place with its own buildings or models through an
  [override](earth-view.md#overrides-replacing-mapped-places); [Site fitting](site-fitting.md)
  finds room for one.

Generic models work the other way. A map rule places the same windmill or wind turbine model on
matching map features, and a named landmark is never used as such a stand-in.

## How the baked models are built

In the engine repository, every GLB is built from source in Git, almost always a generator
script. Most landmarks have their own `generate.mjs` in their source bundle; batch generators
cover families such as bridges, stadiums, lighthouses and the vehicle fleet. The exceptions are
five vehicle masters committed as binaries, and one example's generator is Python. GLBs themselves
are not in Git: CI builds the whole set into a bundle named after a hash of its inputs and
publishes it as a release, which `pnpm assets:fetch` downloads and `pnpm assets:build` reproduces
from source byte for byte.
[Repository GLBs](https://github.com/bendyline/molen/blob/main/content/ASSET-PACKS.md) has the
pipeline, the authoring loop and the review rules, and the
[content README](https://github.com/bendyline/molen/blob/main/content/README.md) maps each
`content/` directory to its pack. A
[decision record](https://github.com/bendyline/molen/blob/main/content/WHY-GENERATORS.md)
explains why the models are generator scripts rather than JSON meshes, binaries or the output of
a model-generation tool.

Your own models follow the same shape at a smaller scale. Write a deterministic generator, import
its output with `npx molen asset import`, and render it before accepting it.
[3D model assets](3d-model-assets.md) walks through it.

## Read next

- [Worldgen](worldgen.md): styles, placement rules, packs and the Earth binding
- [Earth view](earth-view.md#geographic-structures-and-regional-styles): landmark placements
- [3D model assets](3d-model-assets.md): authoring, importing and packing your own models
- [Medium-fi style guide](medium-fi.md): the look every model and style aims for
