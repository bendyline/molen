# Auschwitz I Block 11 memorial exterior

Preserved Auschwitz I Block 11 memorial exterior, with its elongated brick mass, hipped roof and chimney row, short-end entrance and steps, small high upper openings, barred lower windows and concrete basement covers.

The exact archived building feature is `35184402034401`. The source uses its 44.9 m long footprint and signed axis, with the mapped 12 m height and the Museum’s two ordinary daylight exterior photographs. [Reference observations](reference-observations.json) distinguish mapped dimensions from photographic estimates. The asset represents the preserved memorial exterior; it does not reconstruct camp activity or interiors.

Four authored LODs contain **298 / 1,164 / 4,216 / 6,376 triangles**, each with six draws. Five shared metric surface graphs provide brick, tile, concrete, timber and painted metal. Muted local glazing is untextured. The small pale 11 plaque is vertex-tinted geometry. No photographs or duplicate texture bitmaps are embedded.

Compared the two unmodified Paweł Sawicki / Auschwitz-Birkenau State Museum daylight photographs with all twelve native views and three portable views. Corrected an initially too-orange brick tint to subdued rose-brown (#a59690), and shifted the roof to dark gray-brown (#655e60). Shared brick and tile remain distinct; the photograph’s bright courtyard side and shaded entrance were treated as lighting differences, not different wall paint. Gray concrete (#96968b), brown frames (#746955), dark gray-green iron, muted glazing and the small pale 11 numeral plaque retain their contrast at street/district/skyline scales and afternoon lighting. Fine weathering and mottled individual brick colors are simplified in medium-fi. Portable fallback retains the same tint hierarchy without the shared graph microtexture.

The named PMTiles feature 35184402034401 supplies the exact footprint, signed long axis and 12 m tagged height. The northwest short-end entrance agrees with the photo and independently mapped access path; the courtyard is northeast (-Z). Stock Terrarium varies approximately 0.385 m across the footprint. Six foundation contacts pass without changing terrain. The live semantic renderer retires exactly one owned block only after model load, retains 22 independent building records, preserves every road vertex, and leaves 275 nearby through-route probes clear. The source entrance branches lead to the photo-observed exterior steps; no interior or physics navigation is claimed. A failed-load phase restores all 23 procedural shells. All model geometry disposes on unload while the ground remains.

The neighboring blocks retain stock procedural materials. The courtyard walls and memorial are outside this bundle. Fine facade dimensions and the partly unseen reverse elevation remain medium-fi reconstructions, as recorded in the spec.

Run from the repository root:

```sh
node content/worldgen/source/places/u2/u2v/auschwitz_i_block_11/models/generate.mjs --check
node packages/worldgen/scripts/import-structure-models.mjs --ids=auschwitz_i_block_11 --check
node packages/tooling/scripts/generate-landmark-lods.mjs --one=content/worldgen/assets/places/u2/u2v/auschwitz_i_block_11/asset.json
```

[QA](qa.json) and the [placement receipt](placement-report.json) bind the source, installed asset, all LODs and compiled geographic placement. Twelve native views and three portable views were inspected. Bulk renders and research copies remain local.
