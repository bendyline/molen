# Boudha Stupa

Three stepped terraces below a white stupa dome, ring of niches, four painted faces, stepped gilded spire, parasol and radial prayer flags.

Qualla world rank 2. Static exterior, meters, +Y up. See [measurements and rights](reference-observations.json) and [review](qa.json). Source materials are shared graphs, without bitmap generation or animation.

From the Molen root run `node content/worldgen/source/places/tu/tuu/boudha_stupa/models/generate.mjs`, then repeat with `--check`.

The model covers the central stupa. It excludes the encircling compound wall, wheel houses, shrine buildings and worshippers.

Use three distinct mapped terrace outlines and the mapped dome center. Scale heights to a 36 m total with a 36 m dome diameter. The upper elevation tags differ significantly. Tier heights, skirt depth, finial and dome curvature are estimated.

Draw the eyes as simplified geometry on each face. Use 108 dark niches with small gilded relief marks. Individual figures, gold tooling, inscriptions and printed prayers are omitted.

Model flag bundles with repeated five-color cloth along sagged lines from the spire to four representative corner poles. Flag counts and seasonal arrangements vary. The northern stair runs follow the terrace projections approximately.

## Verification on 29 December 2026

The source generator produced an identical GLB on its second run. The imported GLB has 100,494 vertices, six primitives, six shared materials and no embedded textures. No texture prompt was used. The skyline, district, street and close-up models have 880, 3,960, 14,483 and 50,318 triangles. All levels passed with zero reversed faces and zero unbacked sheets. See [import metrics and hashes](import-report.json), [preview](preview.png) and [frame decisions](qa.json).

Use the following commands from the Molen root. On Windows the outward-face tool may need a Node resolve hook that converts absolute drive paths to file URLs. This review used that translation without changing the checker.

```sh
node --import=./packages/worldgen/scripts/install-deterministic-math.mjs content/worldgen/source/places/tu/tuu/boudha_stupa/models/generate.mjs --check
node packages/worldgen/scripts/import-structure-models.mjs --ids=boudha_stupa
node packages/tooling/scripts/generate-landmark-lods.mjs --ids=boudha_stupa
node packages/tooling/scripts/check-medium-fi.mjs --ids=boudha_stupa --strict
node packages/worldgen/scripts/check-outward-faces.mjs --ids=boudha_stupa
node packages/tooling/scripts/check-structure-models.mjs --ids=boudha_stupa
node packages/worldgen-earth/scripts/build-placement-catalogs.mjs
node packages/worldgen/scripts/capture-structure-models.mjs --ids=boudha_stupa --reflections --antialias --fit-shadows
node examples/world-explorer/test/visual/capture-landmark-library.mjs --ids=boudha_stupa --reflections --adaptive-clipping --bounded-placement
node examples/world-explorer/test/visual/capture-medium-fi.mjs --ids=boudha_stupa
node packages/tooling/dist/cli.mjs asset inspect molen.worldgen.structure.boudha_stupa --verify --project content/worldgen/project.json
node packages/tooling/dist/cli.mjs validate content/worldgen/source/places/tu/tuu/boudha_stupa/scene.json --project content/worldgen/project.json
node packages/tooling/dist/cli.mjs sim run content/worldgen/source/places/tu/tuu/boudha_stupa/scene.json --project content/worldgen/project.json --ticks 30 --hash
```

The simulation returned `sha256:c94c61b71faec8741c52574c4af47b1bab9e9a359890242c056895a661078c0f`. The placement render uses flat test terrain. The separate Qualla terrain check sampled the exported base edges at intervals of at most 25 cm against the interpolated Balanced ground. The landing check used a triangular grid with spacing up to 1.25 m along its two parameter axes. The source observations record the terrain generation and fallback. The clearance results are in the geographic review. Recheck placement if the terrain changes.
