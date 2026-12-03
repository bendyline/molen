# Hjemmeluft western visitor boardwalk

Only the mapped 565.95 m western Hjemmeluft visitor boardwalk, merged from two clipped lines of archived feature 35184571210150. A continuous 1.8 m deck, pale 1.02 m railings, low terrain-following posts and the one-sided middle-path opening are reconstructed at medium fidelity from the existing Museum aerial. Construction dimensions and spacing are photo estimates; route coordinates are archived map evidence.

Four authored levels contain **978 / 2,688 / 9,688 / 62,600 triangles**, with two or three material draws. All reuse the shared metric wood graph; no embedded images. The 105,824-triangle master is preserved.

Compared the cached ordinary Alta Museum daylight aerial (Karin Tansem) with all five native views and three isolated views. The weathered medium-gray deck (#93948e), pale warm-gray rails (#cbc9bf) and darker supports (#777970) retain the photographed contrast. The shared neutral wood_plain grain repeats in metres across all slots and tiers; no copied photograph, embedded texture image, golden fresh-timber tint or concrete material replaces the timber. The stronger isolated lighting brightens the rails, while the normal July Earth view keeps them pale gray. Existing rock, shoreline and woodland colors were not altered or approved by this model pass.

Retained stock z14 Terrarium determines the absolute deck profile; no bare-terrain or water adjustment is installed. Two exact source-grade rows (41 and 24 vertices) replace the generic 3 m inferred bridge rise only on their matching western line geometry. The narrow model mask removes only that bridge strip. All unrelated road geometry/properties, buildings, landcover and water pass before/after comparison; 15 independent eastern bridge lines across the compared tile levels remain unchanged. The east footway retains its geometry and receives only a 20 m junction-height hint. Across five native views, 407 ground contacts agree with authored samples within 1.4 cm; the middle, south and east access steps are -1.21 mm, -4.48 mm and +0.002 mm after the native 0.43 m paving lift. The middle railing is open toward its actual path. The cached package is the tested elevation basis; a different host terrain source should replay these contacts.

The current structure streamer selects detail by instance-anchor distance. Near the western end of this long asset it can choose the sparse district rails despite a nearby deck; all four authored levels remain valid, but more local detail selection is a separate engine improvement.

The wider UNESCO rock-art property, eastern boardwalk network, woodland omission, rock terrace fidelity and independent museum architecture remain outside this reviewed target. Native proof uses the normal Earth viewer with current installed content overrides against the cached stock archives; hosted public packs are refreshed separately at the batch boundary.

[QA](qa.json), [placement receipt](placement-report.json) and [reference observations](reference-observations.json) bind current source, installed model, four tiers and scoped height controls. Bulk images remain local.

Targeted replay:

    node content/worldgen/source/places/us/us2/alta_hjemmeluft_west_boardwalk/models/generate.mjs --check
    node packages/worldgen/scripts/import-structure-models.mjs --ids=alta_hjemmeluft_west_boardwalk --check
    node packages/tooling/scripts/generate-landmark-lods.mjs --one=content/worldgen/assets/places/us/us2/alta_hjemmeluft_west_boardwalk/asset.json
    node .artifacts/unesco-alta-boardwalk/validate-installed.mjs
    node .artifacts/unesco-alta-boardwalk/raycast-installed.mjs
    node .artifacts/unesco-alta-boardwalk/capture-installed.mjs --candidate
    node .artifacts/unesco-alta-boardwalk/capture-portable.mjs
    node .artifacts/unesco-alta-boardwalk/analyze-native.mjs
    node .artifacts/unesco-alta-boardwalk/finalize.mjs --check
