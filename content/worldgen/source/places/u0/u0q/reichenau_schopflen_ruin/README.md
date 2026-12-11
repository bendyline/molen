# Schopflen Castle Ruin

A medium-fi reconstruction of the independently mapped roofless enclosure on Reichenau’s causeway, with its west doorway and contained public observation platform. It replaces only OSM way 23868094; adjacent houses, mapped paths, road, shoreline and vegetation remain separate.

The shared raw-limestone surface uses muted gray/beige stone tints and shallow irregular rubble. The viewing deck and two-level railing use shared gray painted metal. Ordinary Theo Keller daylight photographs are recorded in [reference observations](reference-observations.json), including source URLs, hashes and limits; the photos are not redistributed.

[Site controls](site-controls.json) and [mapped frame](map-frame.json) define the exact geographic registration. The [draft native review](draft-native-placement-review.json) records the actual stock-PMTiles viewer fit, including a 0.186 m first-step rise and retained neighboring buildings/routes. Portable staging uses a neutral inspection plane at Y −0.55; it does not substitute for that geographic proof.

The 6.2 × 5.5 m platform, its 7.04 m local height and two 24-step flights are functional photo-based reconstructions. No source publishes a 48-step count. Preserved walls are reported up to about 9 m high and 2.5 m thick; the working section is 2.15 m. Individual stones, hidden stair details and the exact crest are not surveyed.

Run the generator to rebuild the deterministic master:

```sh
node content/worldgen/source/places/u0/u0q/reichenau_schopflen_ruin/models/generate.mjs
node content/worldgen/source/places/u0/u0q/reichenau_schopflen_ruin/models/generate.mjs --check
```

The four authored exports are declared in spec.json. Runtime IDs remain stable; the asset import and LOD tools consume the geographic source and asset registries. After installation, replay the native fit and bind portable/shared/medium-fi QA to the canonical source and runtime hashes.
