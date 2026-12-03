# Hjemmeluft eastern visitor boardwalk

The mapped 1,069.68 m eastern Hjemmeluft loop, five viewing spurs and southern access, assembled from nine exact archived lines. The 1.8 m gray timber deck, 1.02 m pale rails and low supports are medium-fi photo estimates. Eight branch pads connect the fifteen graph chains without cross-rails blocking the junctions.

Four authored levels: **546 / 3,922 / 14,688 / 54,152 triangles**; master 139,696 triangles. They use the same shared timber graph and contain no embedded images.

Inspected five current installed native views and three portable views against the cached ordinary Alta Museum aerial credited to Karin Tansem. Weathered gray decking (#93948e), pale warm-gray railing (#cbc9bf) and darker support timber (#777970) preserve the reference contrast. All slots and tiers reuse the neutral shared wood_plain graph with metric UVs and vertex tints; no embedded image copies. Portable lighting makes the pale rails brighter; the ordinary July Earth views show the intended muted gray timber. Exact member spacing and individual tread geometry remain photo reconstruction limits. Independent rock, woodland and shoreline colors were neither altered nor approved.

The deck follows unchanged native Earth road-graded stock z14 Terrarium ground. Across five installed views, all 825 ground contacts remain identical before/after; maximum authored/native difference is 1.916 mm. The single mapped access at [23.19159686565399,69.95010776275868] meets footway 35184701789320 at -1.537 mm after the native 0.43 m paving lift. Nine exact bridge-grade rows prevent the generic elevated strip, and one existing adjoining path profile changes without geometry/property changes. Same-ID independent bridge lines, the accepted western model, unrelated routes, buildings, water and landcover are preserved. Boundary buffer deduplication moves crossings by at most 0.120 m. No bare terrain or water mutation is installed.

This target is only the connected 1,069.68 m eastern Hjemmeluft visitor loop, five viewing spurs and its southern entry. It excludes the accepted western boardwalk, a separate small eastern bridge and the wider UNESCO rock-art property.

The archived centerline is exact to its PMTiles representation. The 1.8 m deck width, 1.02 m pale rails, post/picket spacing and weathered-gray palette are medium-fi estimates from the existing ordinary Museum aerial. They are not surveyed construction dimensions.

No archived eastern line is tagged steps and the cached aerial does not establish individual treads. Sloped decking follows the existing ground; precise stair/tread reconstruction remains unverified. Some short stretches reach about 40% grade under the retained coarse native terrain and level junction pads.

The height profile follows unchanged native Earth road-graded z14 Terrarium ground, sampled at 825 stations. Nine exact source-grade rows prevent the generic elevated bridge strip; one adjoining path profile changes while its geometry remains intact. No bare terrain, water or landcover correction is included. Different host terrain must replay the join proof.

Rock-sheet detail, missing woodland, nearby museum architecture, the dark diagonal native strip behind the entry and the shore palette remain independent scopes. This model does not repair or approve them.

The current streamer chooses detail by the instance anchor. The long loop can display a sparse distant tier near an outer spur; all authored tiers retain the same connected route, with bounded simplification.

[QA](qa.json), [placement receipt](placement-report.json), [reference observations](reference-observations.json). Bulk render evidence stays local.

Targeted replay:

    node content/worldgen/source/places/us/us2/alta_hjemmeluft_east_boardwalk/models/generate.mjs --check
    node packages/worldgen/scripts/import-structure-models.mjs --ids=alta_hjemmeluft_east_boardwalk --check
    node packages/tooling/scripts/generate-landmark-lods.mjs --one=content/worldgen/assets/places/us/us2/alta_hjemmeluft_east_boardwalk/asset.json
    node .artifacts/unesco-alta-east-boardwalk/validate-installed.mjs
    node .artifacts/unesco-alta-east-boardwalk/raycast-installed.mjs
    node .artifacts/unesco-alta-east-boardwalk/capture-installed.mjs --candidate
    node .artifacts/unesco-alta-east-boardwalk/capture-portable-installed.mjs
    node .artifacts/unesco-alta-east-boardwalk/analyze-installed.mjs
    node .artifacts/unesco-alta-east-boardwalk/finalize.mjs --check
