# Auschwitz I memorial gate guardhouse

The model represents the preserved present-day Auschwitz I timber guardhouse, including its gate-end wing and integral watch room. Its long gable roof, five brick chimneys, framed windows and gate-end return follow the Museum’s daylight photographs and exact mapped footprint. [Reference observations](reference-observations.json) separate source facts from photo estimates.

Four authored LODs contain **168 / 1,298 / 4,196 / 6,246 triangles** and use six or seven draws. Six shared material graphs cover the timber, trim, roof, brick, footing and metal. Window glass uses a local portable material. The muted gray-brown timber, charcoal roof, pale trim and red-brown chimneys were compared with the ordinary daylight references.

The mapped main block has one storey and a gabled roof. The watch-room part has a four-level tag without a numeric height. PMTiles’ 5/8/14 m values are derived; the model’s eaves, roof and watch-room elevations are photo estimates. The Museum lists roof conservation through December 2026, so the photographed envelope is retained without temporary works.

The placement replaces only the parent building and three integral parts. It keeps the reviewed gate, all nine independent nearby building records and all roads. Stock Terrarium supplies the ground datum. Six contact checks, 80 gate-passage rays and 948 path samples pass.

Run from the repository root:

```sh
node content/worldgen/source/places/u2/u2v/auschwitz_i_memorial_gate_guardhouse/models/generate.mjs --check
node packages/worldgen/scripts/import-structure-models.mjs --ids=auschwitz_i_memorial_gate_guardhouse
node packages/tooling/scripts/generate-landmark-lods.mjs --ids=auschwitz_i_memorial_gate_guardhouse
```

[QA](qa.json) and the [placement receipt](placement-report.json) bind the installed models and placement. The targeted review inspected three portable and thirteen native views, including all LODs, afternoon lighting and shadow-free mode. It used the production semantic renderer with cached stock map and terrain and checked unloading. Bulk images and reference copies remain local.
