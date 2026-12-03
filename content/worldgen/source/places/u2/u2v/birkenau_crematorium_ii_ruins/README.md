# Auschwitz II–Birkenau Crematorium II memorial ruins

The model represents the preserved present-day memorial ruins of Crematorium II: recessed brick-lined rooms, exposed concrete, collapsed roof slabs, the damaged stair-wall fragment and conservation supports. [Reference observations](reference-observations.json) record the four Museum daylight views, the Foundation's 2024 overhead preservation photograph and the reconstruction limits.

Four authored LODs contain **812 / 3,539 / 12,496 / 23,261 triangles**. Four shared surfaces cover muted red-brown brick, neutral gray concrete, loose debris and dark metal supports. Close, district and skyline views retain those material distinctions under noon, afternoon and shadow-free lighting.

The exact mapped ruin boundary fixes the approximately 105 by 55 metre T-shaped layout. It is site context, not an intact building envelope. Two bounded openings expose the western room and southern chamber, leaving public paving, rails, independent structures and surrounding landcover intact. Seven contact probes, 2,227 path samples and hide/unload ground restoration pass against stock Terrarium. No terrain grade is installed.

Depths, fragment positions and remaining heights are photo-based medium-fi estimates. Low perimeter contact follows the stock terrain's approximately 3.4 metre fall across the site; this is not an archaeological survey. Individual fragments, staining and conservation marks are simplified. The broader memorial grounds and northern Crematorium III are separate.

Portable captures show the asset without ground so the recessed geometry remains inspectable. Native captures exercise the production ground-opening and placement engine with stock PMTiles and Terrarium.

Run from the repository root:

```sh
node content/worldgen/source/places/u2/u2v/birkenau_crematorium_ii_ruins/models/generate.mjs --check
node packages/worldgen/scripts/import-structure-models.mjs --ids=birkenau_crematorium_ii_ruins
node packages/tooling/scripts/generate-landmark-lods.mjs --ids=birkenau_crematorium_ii_ruins
```

[QA](qa.json) and the [placement receipt](placement-report.json) bind the installed source and runtime hashes. Bulk captures and reference copies remain local.
