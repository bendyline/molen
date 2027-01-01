# Auditorio de Tenerife Adán Martín

Swept white concrete wing over a tapered concert hall, paired glazed roof lights, dark screened entrances under two arch shells, a folded west prow and basalt steps.

Qualla world rank 1. Static exterior, meters, +Y up. See [measurements and rights](reference-observations.json) and [review](qa.json). Source materials are shared graphs, without bitmap generation or animation.

From the Molen root run `node content/worldgen/source/places/et/eth/auditorio_de_tenerife/models/generate.mjs`, then repeat with `--check`.

Exterior study of the auditorium alone. No interior, retaining wall, breakwater, flagpoles or surrounding streets.

Fit the wing to the 60 m span and about 100 m plan projection. Interpolate its spine with a cubic profile, and mirror the photographed seaward arch on the city side. Height, curvature, rear bearing, foyer depth, and connection sections estimated from perspective views.

Stairs, roof lights, screens and vents use regular modules estimated from photographs. The off-white shared finish approximates trencadís at distance. No individual tesserae, copied textures, or survey-grade geometry.

The plaza models the immediate steps and a buried toe. Level 15 terrain varies by about 9.75 m across the site, so the exposed depth and visible steps vary. The toe extends 8.3 m below model zero to engage the low southeast corner. This is a rendering allowance.

## Verification on 29 December 2026

The source generator produced an identical GLB on its second run. The imported GLB has 135,997 vertices, six primitives, six shared materials and no embedded textures. No texture prompt was used. The skyline, district, street and close-up models have 866, 3,954, 15,315 and 51,885 triangles. All levels passed with zero reversed faces and zero unbacked sheets. See [import metrics and hashes](import-report.json), [preview](preview.png) and [frame decisions](qa.json).

Use the following commands from the Molen root. On Windows the outward-face tool may need a Node resolve hook that converts absolute drive paths to file URLs. This review used that translation without changing the checker.

```sh
node --import=./packages/worldgen/scripts/install-deterministic-math.mjs content/worldgen/source/places/et/eth/auditorio_de_tenerife/models/generate.mjs --check
node packages/worldgen/scripts/import-structure-models.mjs --ids=auditorio_de_tenerife
node packages/tooling/scripts/generate-landmark-lods.mjs --ids=auditorio_de_tenerife
node packages/tooling/scripts/check-medium-fi.mjs --ids=auditorio_de_tenerife --strict
node packages/worldgen/scripts/check-outward-faces.mjs --ids=auditorio_de_tenerife
node packages/tooling/scripts/check-structure-models.mjs --ids=auditorio_de_tenerife
node packages/worldgen-earth/scripts/build-placement-catalogs.mjs
node packages/worldgen/scripts/capture-structure-models.mjs --ids=auditorio_de_tenerife --reflections --antialias --fit-shadows
node examples/world-explorer/test/visual/capture-landmark-library.mjs --ids=auditorio_de_tenerife --reflections --adaptive-clipping --bounded-placement
node examples/world-explorer/test/visual/capture-medium-fi.mjs --ids=auditorio_de_tenerife
node packages/tooling/dist/cli.mjs asset inspect molen.worldgen.structure.auditorio_de_tenerife --verify --project content/worldgen/project.json
node packages/tooling/dist/cli.mjs validate content/worldgen/source/places/et/eth/auditorio_de_tenerife/scene.json --project content/worldgen/project.json
node packages/tooling/dist/cli.mjs sim run content/worldgen/source/places/et/eth/auditorio_de_tenerife/scene.json --project content/worldgen/project.json --ticks 30 --hash
```

The simulation returned `sha256:a63bc162ab07ca2a857d9c639e92a6a392d5c973712abd0cac1a64d28425eee3`. The placement render uses flat test terrain. The separate Qualla terrain check sampled the exported base edges at intervals of at most 25 cm against the interpolated Balanced ground. The landing check used a triangular grid with spacing up to 1.25 m along its two parameter axes. The source observations record the terrain generation, fallback and clearance results. Recheck placement if the terrain changes.
