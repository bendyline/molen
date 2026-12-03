# Birkenau International Memorial monument

Preserved Birkenau International Memorial exterior: two-panel stone pylon above rough block courses, curved central sculpture and unequal uprights, long low asymmetric abstract stone frieze, shallow terraces and dark tablet row west of the railway terminus.

Exact archived monument point `17592516146740` and plaza polygon `35184425997215` provide the geographic frame. [Reference observations](reference-observations.json) distinguish those map facts from estimated physical proportions.

Four authored LODs contain **908 / 3,396 / 6,274 / 6,610 triangles**, with **four draws each**. Three shared metric graphs supply granite, fine paving and cast bronze. No reference photographs or duplicate texture bitmaps are embedded.

Compared the unmodified Auschwitz-Birkenau State Museum daylight views and Steven Lek 2018 frontal photograph with twelve installed native views and three portable views. Cool charcoal-gray sculpture (#696d70) and slightly lighter pylon panels (#707477) remain distinct from pale neutral gray-beige paving (#b9b8ae), gray borders (#a8aaa4) and dark patinated tablets (#555b57). An initial weathered-limestone binding gave an olive tint and was replaced with the existing neutral granite graph. Fine paving uses the canonical stone graph at an effective 0.8 m repeat. The observed tonal hierarchy remains readable in both native daylight directions and all four LODs. Stone tool marks, individual square setts and tablet inscriptions are simplified for medium-fi; raised bands do not fabricate readable wording. Portable untextured fallback keeps these vertex tints but omits shared graph microtexture.

Exact archived monument POI 17592516146740 (OSM node/330102324) and pedestrian plaza polygon 35184425997215 establish identity and north-along-frieze/east-facing orientation. The plaza is explicitly not treated as the sculpture footprint. The physical composition is proportionally reconstructed from daylight photos and kept in the western portion of the plaza. Native rail 35184396297590 terminates east of the modeled terraces; pedestrian connector 35184890223559 and separate lines of grouped footway 35184402034130 remain open. All three nearby procedural buildings remain unchanged in stock, placed and asset-failure modes, with no retired shells. Road geometry is identical; 544 route probes per LOD find no model collision. Eight terrace probes agree with the explicit DEM +0.395 m finish and +0.15/+0.30 m steps to within 1 mm. This is a semantic-renderer surface offset, not terrain grading. No ground, building, road or water mask is installed. Original map data, terrain and water are unchanged; independently mapped ruins remain separate. Unload disposes model geometry while retaining native ground. Conservative route gaps, step segmentation, sculpture dimensions and exact tablet placements remain documented medium-fi approximations, not a surveyed monument plan. Nearby stock watchtowers retain generic procedural exteriors.

Run from the repository root:

```sh
node content/worldgen/source/places/u2/u2v/birkenau_international_memorial_monument/models/generate.mjs --check
node packages/worldgen/scripts/import-structure-models.mjs --ids=birkenau_international_memorial_monument --check
node packages/tooling/scripts/generate-landmark-lods.mjs --one=content/worldgen/assets/places/u2/u2v/birkenau_international_memorial_monument/asset.json
```

[QA](qa.json) and the [placement receipt](placement-report.json) bind the source, installed asset, four LODs and compiled geographic placement. Twelve native views and three portable views were inspected. Bulk captures and research copies remain local. The portable standalone asset omits surrounding terrain, so its grade-following terraces are reviewed for contact in the native scene.
