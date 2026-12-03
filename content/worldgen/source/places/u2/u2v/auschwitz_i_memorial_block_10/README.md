# Auschwitz I Block 10 memorial exterior

Preserved Auschwitz I Block 10 standing exterior: elongated red-brown brick block, dark gabled tile roof with chimney row, northwest entrance with three upper windows and two lower windows, red metal double door with barred transom, number-10 plate and light, and dark timber-covered courtyard windows.

The exact archived standing-building feature and named POI are 35184402034396. Its mapped footprint and tagged height anchor the separate model. [Reference observations](reference-observations.json) record the three ordinary Museum photographs and distinguish dimensions inferred from them.

Four authored LODs contain **284 / 1,840 / 6,490 / 7,900 triangles**, with **six draws each**. Five shared metric graphs provide brick, flat tile, concrete, timber and painted metal; muted glazing is one local untextured material. No duplicate texture bitmaps or photographs are embedded.

Compared three ordinary Museum photographs with twelve native views and three portable views. The revised warm red-brown brick tint (#b58c82) corrects the initial overly tan study. Dark brown-gray tile (#655853), charcoal timber window coverings (#363b36), weathered red metal door (#89574b), gray concrete (#95958a) and galvanized gray gutters (#737c79) remain distinct. The black number-10 plate has pale geometric numeral strokes. The courtyard photo establishes the dark covered openings on the left block; the street photo establishes its gabled end, unlike the independently placed hipped-roof Block 11. Both daylight directions and all four detail levels preserve this hierarchy. Individual brick mottling, shutter wear and roof distress remain simplified medium-fi; no reference photographs are embedded. Portable fallback keeps the vertex-tint hierarchy without shared graph microtexture.

Exact archived building and named POI 35184402034396 identify Block 10 (OSM way/29945564). Its approximately 44.9 by13.6 m footprint, signed southeast axis and12 m tagged height control placement and scale. The courtyard-facing southwest side is native +Z; the photographed northwest entrance is -X. Six foundation contacts pass against unchanged stock Terrarium, whose corner elevations span approximately0.50 m. Independently placed Block 11 and its courtyard are loaded in the native review. The stock phase already retires only Block11; adding Block10 retires its full polygon and overlapping clipped fragment from two cached tile records, while failure restores both. Counts23/21/23 therefore represent two records of one owned physical block, not two buildings. All21 unrelated procedural records remain, every road vertex is identical, and386 through-route probes per LOD are clear. The two short-end entrance branches meet exterior steps; no interior navigation is claimed. No ground, road, water or terrain grading mask is installed. Unload disposes model geometry while ground remains. The existing courtyard and Block11 assets and their placement hashes are verified unchanged.

The source does not reconstruct camp activity or interiors. The partly unobserved southeast end repeats the visible architectural vocabulary and remains a documented approximation. Remaining campus buildings retain their independent stock or authored exteriors.

Run from the repository root:

    node content/worldgen/source/places/u2/u2v/auschwitz_i_memorial_block_10/models/generate.mjs --check
    node packages/worldgen/scripts/import-structure-models.mjs --ids=auschwitz_i_memorial_block_10 --check
    node packages/tooling/scripts/generate-landmark-lods.mjs --one=content/worldgen/assets/places/u2/u2v/auschwitz_i_memorial_block_10/asset.json

[QA](qa.json) and the [placement receipt](placement-report.json) bind the source, installed asset, four LODs and compiled placement. Twelve native views and three portable views were inspected. Captures and research copies stay local.
