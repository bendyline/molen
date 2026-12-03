# Auschwitz I memorial entry gate

The model represents the preserved present-day memorial gate assembly with striped iron posts, curved historical inscription, open mesh leaves, lamp fittings and raised barrier. The open visitor passage, the inverted B and the two curved rails are represented in the exterior geometry. [Reference observations](reference-observations.json) record the ordinary daylight photograph and Museum sources. The approximately five-metre sign span calibrates proportions. Other dimensions and fine lettering are photo estimates.

The four authored LODs contain **628 / 2,592 / 4,532 / 6,500 triangles**, with two shared materials and two draws each. Painted metal supplies dark iron and pale bands. Concrete supplies the small footings. The skyline tier retains the posts, sign curve, open leaves and barrier while omitting subpixel lettering and fine mesh.

The installed placement uses the named archive point and visitor path for position and orientation, with the stock Terrarium elevation. It preserves all 13 surrounding building records and every path. The neighboring buildings use stock procedural materials and the footprint follows stock terrain. Earth viewer passage checks use the visible geometry. Physics hosts would need separate collider shapes around the posts and leaves.

Run from the repository root:

```sh
node content/worldgen/source/places/u2/u2v/auschwitz_i_memorial_entry_gate/models/generate.mjs --check
node packages/worldgen/scripts/import-structure-models.mjs --ids=auschwitz_i_memorial_entry_gate
node packages/tooling/scripts/generate-landmark-lods.mjs --ids=auschwitz_i_memorial_entry_gate
```

[QA](qa.json) and [placement receipt](placement-report.json) bind the installed source, runtime LODs and compiled placement. Three portable and thirteen native views were inspected, including all four tiers, afternoon lighting and shadow-free mode. The native fixture uses cached stock PMTiles and Terrarium with production semantic renderers and shared materials. It checks passage clearance, post contact, nearby paths, retained surroundings and unloading. The targeted review covers the exterior, materials, terrain fit and streaming. Bulk images and research copies remain local.
