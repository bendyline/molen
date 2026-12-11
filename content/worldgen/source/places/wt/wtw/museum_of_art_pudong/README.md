# Museum of Art Pudong

This model depicts the 30 m art museum designed by Ateliers Jean Nouvel beside Shanghai's Huangpu River. It follows the mapped footprint and orients the paired mirror halls toward the Bund. It includes the pale granite exterior, roof terraces and the 53 m footbridge from the second-floor side entrance to the waterfront path.

The main building and footbridge passed a medium-fi exterior and geographic review in World Explorer. The review documents the modeled granite terrace, local terrain corrections and approximate bridge support and landing. The wider campus, separate signal tower and exhibition interiors remain outside the exterior model.

From the repository root, run:

```sh
node content/worldgen/source/places/wt/wtw/museum_of_art_pudong/models/generate.mjs
node packages/worldgen/scripts/import-structure-models.mjs --ids=museum_of_art_pudong
node packages/tooling/scripts/generate-landmark-lods.mjs --ids=museum_of_art_pudong
node packages/tooling/dist/cli.mjs validate content/worldgen/source/places/wt/wtw/museum_of_art_pudong/scene.json --project content/worldgen/project.json
```

See the [model review](geometry-review.md), [native placement review](native-placement-review.json), [map provenance](site-outline.json), [research and rights record](reference-rights/sources.json) and [preview](preview.png).
