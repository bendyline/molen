# Museum of Art Pudong

This model depicts the 30 m art museum designed by Ateliers Jean Nouvel beside Shanghai's Huangpu River. It follows the archived PMTiles footprint and uses the long west edge to orient the paired mirror halls. Warm-white granite, recessed plaza-side glass, stone steps and walkable roof terraces distinguish the exterior at close and distant views.

The modeled scope is the main building. The wider waterfront landscape, separate signal tower and pedestrian bridge, artworks, exhibit imagery, signage and live lighting effects are outside the model. The envelope, window recesses, stairs and rooftop details are simplified from exterior reference views. Geographic placement is a draft pending site and terrain review.

From the repository root, run:

```sh
node content/worldgen/source/places/wt/wtw/museum_of_art_pudong/models/generate.mjs
node packages/worldgen/scripts/import-structure-models.mjs --ids=museum_of_art_pudong
node packages/tooling/scripts/generate-landmark-lods.mjs --ids=museum_of_art_pudong
node packages/tooling/dist/cli.mjs validate content/worldgen/source/places/wt/wtw/museum_of_art_pudong/scene.json --project content/worldgen/project.json
```

See [site-outline.json](site-outline.json) for map provenance and [sources.json](reference-rights/sources.json) for reference use. The [preview](preview.png) is an offline exterior view.
