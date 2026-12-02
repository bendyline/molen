# Auschwitz I Block 11 memorial courtyard

Preserved Auschwitz I Block 11 memorial courtyard: the two brick end closures, open northwest iron gate, dark reconstructed memorial panel on the southeast wall and low fine-gravel finish between the separately represented Blocks 10 and 11.

Exact archived court polygon `35184402034406` and memorial point `17592515873386` provide the placement. The two ordinary Museum daylight photographs support the current memorial exterior, estimated wall/gate heights and palette. [Reference observations](reference-observations.json) distinguish map facts from photographic estimates.

Four authored LODs contain **478 / 976 / 2,042 / 3,994 triangles**, with **4 / 5 / 5 / 5 draws**. Five shared metric graphs provide brick, raw basalt, fine gravel, painted metal and concrete coping. The skyline tier omits coping. No photographs or duplicate texture bitmaps are embedded.

Compared the two unmodified Paweł Sawicki / Auschwitz-Birkenau State Museum daylight photographs with twelve native views and three portable views. Warm subdued rose-brown brick (#a59690) remains distinct from the cooler charcoal-gray memorial panel (#697375), dark gray-green iron (#4e5550), light neutral gray-beige gravel (#aaa69c) and restrained coping (#92918a). The panel keeps its broad dark joints and muted variation without becoming black or glossy. Gravel uses the same shared graph at a declared 0.25 m repeat, correcting initially oversized grains to approximately 10 mm. The hierarchy holds in the morning/afternoon native rigs and in district/skyline LODs; the portable fallback retains the tints without shared graph microtexture. Weathering is intentionally simplified for medium-fi, and transient flowers/flags are not reconstructed.

Exact stock PMTiles court polygon 35184402034406 and memorial point 17592515873386 locate the 12.05 m southeast closure between independent Block 10 and Block 11 footprints. The existing canonical Block 11 is loaded as a companion; adding or failing the courtyard leaves all 22 remaining procedural buildings unchanged and never retires an additional shell. Native road geometry stays byte-identical; 167 nearby route probes and twelve gate rays per LOD remain clear. Fifteen surface probes verify the gravel finish at bare DEM +0.395 m: about 15 mm above the existing semantic area at +0.38 m and below the unchanged pedestrian path at approximately +0.428 m. This is an explicit renderer-surface offset, not a terrain-height claim. Stock terrain and water are unchanged; no road, ground, water or building cutout is installed. Model geometries dispose on unload while ground remains. The source gravel is trimmed behind the entry wall; the untouched native paved-area edge still produces a thin pale line outside the wall base. Stock Block 10 still has a generic procedural exterior; this courtyard asset does not claim to correct that independent building.

The stock representation of Block 10 remains generic, so the complete campus is not claimed as visually finished. The courtyard keeps the pre-existing access route even where its stock surface differs from the photograph. Geometry below the finish is a buried wall foundation; standalone captures omit the surrounding terrain.

Run from the repository root:

```sh
node content/worldgen/source/places/u2/u2v/auschwitz_i_block_11_memorial_courtyard/models/generate.mjs --check
node packages/worldgen/scripts/import-structure-models.mjs --ids=auschwitz_i_block_11_memorial_courtyard --check
node packages/tooling/scripts/generate-landmark-lods.mjs --one=content/worldgen/assets/places/u2/u2v/auschwitz_i_block_11_memorial_courtyard/asset.json
```

[QA](qa.json) and the [placement receipt](placement-report.json) bind the source, installed asset, LODs and compiled geographic placement. Twelve native views and three portable views were inspected. Bulk captures and research copies remain local.
