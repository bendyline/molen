# Ground sources

Corrections to the published ground, its cover and its water. Each JSON file is one record, so two
branches that correct different places do not edit the same file.

| Folder | One file is | File name |
| --- | --- | --- |
| `site-grades/<gh2>/<gh3>/` | ground set to surveyed heights, usually under a landmark | `<id>.json`, by the geohash of `anchor` |
| `landcover-patches/<gh2>/<gh3>/` | reviewed cover inside an outline | `<id>.json`, by the middle of `outline` |
| `landcover-palettes/<gh2>/<gh3>/` | a color for one mapped cover feature | `<id>.json`, by the middle of `bounds` |
| `water-features/` | the level or shore of one mapped water feature | `<map feature id>.json` |
| `landcover-colors.json` | the color of each cover name the patches use, in alphabetical order | |

The geohash only files a record; it approves nothing about the location. A record belongs to one cell
even when it reaches over a border: the compiler lists the ground each region's grades really
cover, so both sides find it. Water features have no cell because a river has no one place, and
because the feature ID is how the map, the app and an author all look one up.

`basis`, `reference`, `name` and the other notes stay here. The compiler drops them.

## When two records cover the same ground

`priority` decides, and the higher number wins: the grade whose height stands, or the patch that is
painted on top. It is 0 when absent. Set it when a small record lies inside a larger one, such as a
terrace on its plaza. Records of equal priority are taken in order of cell and ID, which is stable but
means nothing. Grades only compete within a stage: `beforeRoads`, ordinary, and those with a
`surfaceSpacing`.

## Editing

Edit, add or delete the files directly, or use `readGroundSources(kind)`,
`writeGroundSource(kind, record)` and `removeGroundSource(kind, id)` from
`packages/worldgen-earth/scripts/ground-sources.mjs`. A write moves the file when the record changes
cells. Name a grade after its place with `-ground` or the part it levels at the end: a symbolic
landmark and a grade cannot share a name.

After building the library packages, compile what the app reads:

```sh
node packages/worldgen-earth/scripts/build-ground-catalogs.mjs
node packages/worldgen-earth/scripts/build-ground-catalogs.mjs --check
```

The worldgen-earth build and the world-explorer pack build run it too. It names every misfiled,
duplicate or invalid record at once and writes `terrain/compiled/`, which Git ignores:

- `site-grades/index.json` and `site-grades/regions/<geohash>.json`. A region is a geohash2 cell, or a
  geohash3 cell where that would pass 192 KiB. Elevation grids are packed as whole centimetres, or
  millimetres where a height is finer, less what the neighboring samples predict.
- `landcover-patches.json` and `water-features.json`, one small file each.
