# Kerkouane North Tower ruins

Present coastal tower masonry with pale ashlar outer walls, darker rubble returns, a diagonal opening and unroofed compartments. The source uses registered aerial controls and captioned daylight photographs; individual stones and wall heights are medium-fi exterior estimates. [Reference observations](reference-observations.json) and [review](source-review.json).

The four authored LODs contain **360 / 2,100 / 4,464 / 19,776 triangles**, with two shared materials and two draws each. Raw limestone keeps the outer ashlar pale beige-gray; weathered limestone gives the interior rubble its darker gray-brown contrast. All six sampled open spaces remain clear in every tier.

The terrain-relative placement follows a bounded **approximate 2.5 m terrace**, within the official Nabeul description of 2–3 m above the sea. The mapped shoreline stays at sea level; the bluff width and individual thresholds remain estimates. Both archived paths and neighboring buildings are retained. The stock zero-elevation evidence is preserved in [stock-grade-hold.json](stock-grade-hold.json), with its former hold superseded by [terrace-evidence.json](terrace-evidence.json). The remainder of the town and separate necropolis need their own work.

Run from the repository root:

```sh
node content/worldgen/source/places/sn/snx/kerkouane_north_defensive_tower/models/generate.mjs --check
node packages/worldgen/scripts/import-structure-models.mjs --ids=kerkouane_north_defensive_tower
node packages/tooling/scripts/generate-landmark-lods.mjs --ids=kerkouane_north_defensive_tower
```

[QA](qa.json) and [placement receipt](placement-report.json) bind the installed source, runtime LODs, placement and named grade. The portable scene is a neutral model-local stage. The separate native review uses the archived PMTiles, stock Terrarium plus the installed grade, production semantic renderers and shared materials. All 12 native views and the portable view were inspected, including all four tiers, afternoon lighting and shadow-free mode. Bulk review images and reference copies remain local.
