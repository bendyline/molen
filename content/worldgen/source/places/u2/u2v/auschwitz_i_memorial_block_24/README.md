# Auschwitz I memorial Block 24

The model represents the preserved present-day brick exterior of Auschwitz I Block 24, with its half-hip roof, two storeys, entrance projection and framed windows. [Reference observations](reference-observations.json) record the Museum photographs, attributed exterior details and limits of the reconstruction.

Four authored LODs contain **248 / 3,710 / 6,542 / 7,436 triangles**. Five shared surfaces cover brick, tile, wood, concrete and painted metal; glass remains local. The muted red-brown brick, faded terracotta roof, dark frames and pale glazing bars were compared with ordinary daylight references at close, district and skyline distances.

The full west-tile map polygon gives an approximately 45 by 13.5 metre block with a shallow southwest entrance projection. Source tags record two storeys, 12 metres overall and a 5 metre half-hip roof. Small openings, cross gables and remote roof fittings use photo-based medium-fi approximations. Interiors and adjacent camp structures are outside this model.

The installed placement replaces the parent way and its clipped east-tile duplicate while preserving the separately reviewed gate and guardhouse, eighteen other building records and all paths. Stock Terrarium supplies the datum. Six contact checks, 80 gate-passage rays and 2,303 path samples pass.

Run from the repository root:

```sh
node content/worldgen/source/places/u2/u2v/auschwitz_i_memorial_block_24/models/generate.mjs --check
node packages/worldgen/scripts/import-structure-models.mjs --ids=auschwitz_i_memorial_block_24
node packages/tooling/scripts/generate-landmark-lods.mjs --ids=auschwitz_i_memorial_block_24
```

[QA](qa.json) and the [placement receipt](placement-report.json) bind the installed source and runtime hashes. The targeted review inspected three portable and thirteen native views, including all LODs, afternoon lighting and shadow-free mode, and verified unloading. Bulk images and reference copies remain local.
