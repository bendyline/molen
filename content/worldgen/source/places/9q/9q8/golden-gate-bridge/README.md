# Golden Gate Bridge — suspension-section asset

![Golden Gate Bridge lit Molen scene preview](preview.png)

The modeled suspension section is 1,966 m long, with a 1,280 m main span and two 343 m side spans.
Towers rise 227 m above the water datum. The model places the roadway approximately 70 m above that
datum. The large dimensions follow the
[Golden Gate Bridge District's dimensions](https://www.goldengate.org/bridge/history-research/statistics-data/design-construction-stats/).
The tower openings, paired cable curves, deck truss and red-orange steel follow public-domain views
by Jet Lowe for HAER and Peter Craig. Portal chamfers, bracing, rails and the road section are visual
approximations. The [reference record](reference-observations.json) identifies each source.
The bridge runs along +X. +Y is up, with the water and tower-base datum at zero.

The authored skyline and district models use 908 and 3,396 triangles. Street and close-up use 11,204
triangles and four local materials. The preview above comes from the bundled scene at tick 30.

Runtime asset: `molen.worldgen.structure.golden_gate_bridge` in
`content/worldgen/assets/places/9q/9q8/golden-gate-bridge/`. The source GLB is
`models/source.glb`; `source.json` pins its hash and imported sidecar. Rebuild, import and inspect
from the repository root:

```sh
node packages/worldgen/scripts/generate-site-structures.mjs
node packages/worldgen/scripts/import-structure-models.mjs --ids=C01
node packages/tooling/scripts/generate-landmark-lods.mjs --one=content/worldgen/assets/places/9q/9q8/golden-gate-bridge/asset.json
node packages/tooling/dist/cli.mjs asset inspect molen.worldgen.structure.golden_gate_bridge --project content/worldgen/project.json --verify
```

The study covers the suspension section in its preview scene. It has no geographic placement. The
approach viaducts and roadway connections are outside this bundle. Its collision hull encloses the
section and does not provide a usable ground surface for walking or driving.
