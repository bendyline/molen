# Auschwitz II–Birkenau Crematorium III memorial ruins

The model represents the preserved present-day memorial ruins of Crematorium III: recessed brick-lined rooms, the western stair, a low field of collapsed concrete slabs, scattered brick rubble and exposed column stubs. [Reference observations](reference-observations.json) record the three Museum daylight views and the reconstruction limits.

Four authored LODs contain **569 / 3,674 / 11,244 / 23,456 triangles**. Four shared surfaces cover muted red-brown brick, weathered gray-brown concrete, earth-colored loose debris and dark exposed metal. Close, district and skyline views retain those material distinctions under noon, afternoon and shadow-free lighting.

The exact mapped ruin boundary fixes the approximately 106 by 57 metre T-shaped layout. It is site context, not an intact building envelope. Two bounded openings expose the western room and northern chamber, leaving public paving, rails, independent structures and surrounding landcover intact. Seven contact probes, 3,409 path samples and hide/unload ground restoration pass against stock Terrarium. No terrain grade is installed.

Depths, fragment positions and remaining heights are photo-based medium-fi estimates. Low perimeter contact follows the stock terrain's approximately 2.7 metre fall across the site; this is not an archaeological survey. Individual fragments, staining and conservation marks are simplified. The broader memorial grounds and southern Crematorium II are separate.

Portable captures show the asset without ground so the recessed geometry remains inspectable. Native captures exercise the production ground-opening and placement engine with stock PMTiles and Terrarium.

Run from the repository root:

```sh
node content/worldgen/source/places/u2/u2v/birkenau_crematorium_iii_ruins/models/generate.mjs --check
node packages/worldgen/scripts/import-structure-models.mjs --ids=birkenau_crematorium_iii_ruins
node packages/tooling/scripts/generate-landmark-lods.mjs --ids=birkenau_crematorium_iii_ruins
```

[QA](qa.json) and the [placement receipt](placement-report.json) bind the installed source and runtime hashes. Bulk captures and reference copies remain local.
