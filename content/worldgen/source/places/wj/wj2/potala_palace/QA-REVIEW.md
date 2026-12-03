# Potala Palace

![Native placement](site-preview.png)

The crimson Red Palace and five gilt roof pavilions rise above the white retaining walls and east and west wings. Three stepped exterior routes follow the southern hill. An open White Palace court is edged by timber galleries and a tiered ceremonial entrance.

The 58,343-triangle source rebuilds byte for byte. Skyline, district, street and close-up use 977, 3,945, 15,333, 52,297 triangles. Skyline and district total 445,032 bytes. Six GLBs validated and 36 current views were inspected.

All four tiers pass five roof crest, six court floor, four gallery, 21 stair route and 13 retaining-wall checks. The viewer retains 64 independent building records and 59 transportation records. Failed loading restores the mapped palace footprint.

The daylight photographs show deep red upper plaster, white retaining walls and wings, dark timber and gilt roofs. The red and white masses remain distinct at skyline and district distance. The gold roofs resolve at district distance, and the dark window frames and timber bands read in the closer views. With the same camera, Neutral tone mapping restores saturation to the red plaster. White daylight and neutral review ground further separate the white walls from the hill. The placed gallery preview already shows these contrasts. Its sunlit upper façade reads brighter and warmer than the deep red in the reference photographs. [Daylight references](reference-observations.json) · [Placed preview](site-preview.png)

The mapped palace footprint, hilltop terrain and path junctions control placement. Building heights, the court plan, wall batter, and the stair profiles are exterior reconstructions from photographs. The open court and exterior stairs represent the visible route. The detailed model represents the rooflines and façades, including approximate window and gilt ornament spacing.

Rebuild with `node packages/worldgen/scripts/generate-potala-palace.mjs`. Append `--check` to compare exact bytes. Use `--ids=potala_palace` for targeted import, LOD, placement and readiness.
