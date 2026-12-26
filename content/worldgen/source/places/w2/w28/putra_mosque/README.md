# Putra Mosque

![Molen preview](preview.png)

Putra Mosque with its court: mapped square waterfront podium,pink pointed arcade facades and upper abstract lattice fields,stepped pale main hall,windowed drum,large pink dome with original coarse cream diamond rhythm,eight smaller domed pavilions,bronze finials,tall tiered minaret,open halls of flaring granite columns under flat metal roofs on three sides of the court,gate pavilion with pointed doorway,lake terrace with its buttressed wall and pointed windows and the two gateways over the service roads. Historic arabesque artwork,calligraphy,furnished interiors,fences,planting,the lakeside promenade with its red granite wall and the water surface are excluded.

## Evidence and reconstruction

Published dimensions and reconstructed details are separated in spec.json. Primary references:

- [Reference](https://commons.wikimedia.org/wiki/File:PutraMosque_Front.JPG)
- [Reference](https://commons.wikimedia.org/wiki/File:Putrajaya_-_Putra_Mosque.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Masjid_Putra_-_Main_Prayer_Hall.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Masjid_Putra,_Putra_Jaya_KL_Malaysia_-_Photo_Bart_Sakwerda.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Masjid_Putra,_Putrajaya.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Ngozi_Osadebe_at_the_Central_Mosque_in_Kuala_Lumpur_Malaysi.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Putra_Mosque_-_Disabled_Parking.jpg)
- [Reference](https://commons.wikimedia.org/wiki/File:Putra_Mosque_10.jpg)

Six existing shared256² sandstone,raw limestone,ceramic tile,marble,painted metal and bronze graphs;seven merged roles including local opaque glazing. Metric UVs,linear tints,no embedded images or unique atlas. Coarse diamond/grid rhythm is original abstraction and does not copy historic tile/calligraphy artwork.

## Model and axes

28,939 triangles; 86,817 vertices; 7 material groups; 3,476,932 bytes. Native bounds: -64.639, -27.300, -87.400 to 126.600, 94.990, 86.000. Source hash: `sha256:ec333fb2e2f6471444a7f17f1e386f61dd98c3989537e4b1d4b13f853e706e23`.

{"x":"estimated entry/minaret towardpositive X","y":"up","z":"cross axis"}

Base at 39.16 m above sea level, so that the paving of court, mosque and terrace (model height -4.66 m) lies at 34.5 m, the height of the plaza in front of the gate as the explorer draws it (34.0-34.5 m; Protomaps 2026-10-14 with Mapzen Terrain Tiles). Round the lake terrace the drawn ground lies at 20.6-22.4 m and at the two service roads at 22.4-26 m, so that about 12 m of the terrace wall show; the aerial photograph gives about 11 m down to the promenade and 12.5 to 13 m down to the service road. The walls go down to 11.9 m, below the lake bed of every map level. The earlier base took one terrain sample in the middle of the mosque (42.07 m) and set the paving about 3 m above the plaza. Exact court, plaza and water levels, stairs and foundations are not surveyed. In the preview terrain the ground inside the outline is lowered to just below the paving; the explorer cuts it open there.

## Reproduce

Run `node packages/worldgen/scripts/generate-additional-landmarks.mjs --ids=putra_mosque` (or add `--check`). The generator preserves manually edited masters by checking their baseline hashes. Import through the standard authored-model workflow with optimization disabled; then capture all QA cameras, including shared-surface views.

## Pending work

- Retained Q2344561 /relation8518759 identity,anchor,undirected axis,10-vertex outer envelope and all five inner rings remain unchanged in the source record. Current named mosque POI and podium ring share id52776566652007. The large inner ring is occupied by separately mapped hall geometry and the four circular rings by mapped domed pavilions;they are not treated as open courtyards. All current parts fully inside the retained outer envelope,plus three explicit minaret controls,are selected. The minaret sits outside the square podium. Front facing,rooftop roles,arcade/lattice rhythm and exact vertical datums remain approximate. The court hall, gate, terraces and side gateways east and round the podium are modelled too (reconstruction.plans.court).
- All original selected height/min_height tags are retained verbatim. The 25 m hall,33 m drum,63 m main shell,29/35/40 m inner pavilion stages,19/25/30 m outer stages and100 m minaret control the visualization nominally. The dome receives an estimated4 m finial. The separate65 m ring part,84 m center pole and60/35 m tower parts have unresolved component/datum semantics;their values are preserved without forcing incompatible geometry. Tier positions,spire profiles,arcades,eaves and precise stage dimensions are estimates,not surveyed measurements. The court is measured from two open photographs whose cameras were fitted to mapped corners, in metres above the paving: court roof 9.6 (fit 10.1 +/-0.5 from the air, 8.4-9.2 from the plaza), gate 24 (fit 24.0 +/-0.7; the map's height tag says 20), side gateways 6.0 +/-0.5, gate front 5 m in front of the mapped outline. Below the paving the same fit gives: promenade 11, service road 12.5 to 13, arch of the gateways 17.4 wide from 5.35 to 3.6, terrace windows 1.2 wide from 5.0 to 2.1, broad piers every 12.2. The same fit puts the edge of the mosque's lower roof near 15 m, below the tagged 19 m that the model keeps.
- Base at 39.16 m above sea level, so that the paving of court, mosque and terrace (model height -4.66 m) lies at 34.5 m, the height of the plaza in front of the gate as the explorer draws it (34.0-34.5 m; Protomaps 2026-10-14 with Mapzen Terrain Tiles). Round the lake terrace the drawn ground lies at 20.6-22.4 m and at the two service roads at 22.4-26 m, so that about 12 m of the terrace wall show; the aerial photograph gives about 11 m down to the promenade and 12.5 to 13 m down to the service road. The walls go down to 11.9 m, below the lake bed of every map level. The earlier base took one terrain sample in the middle of the mosque (42.07 m) and set the paving about 3 m above the plaza. Exact court, plaza and water levels, stairs and foundations are not surveyed. In the preview terrain the ground inside the outline is lowered to just below the paving; the explorer cuts it open there.
- Open pictures guide color,roof,turret,arcade,minaret and court vocabulary. Fine lattice,arabesques,inscriptions,interiors,current condition,court and lake levels,foundation engineering and physical-device/full-city performance are unverified or abstracted. The lakeside promenade with its red granite wall is not modelled;the drives under the court end behind their arches.

This bundle follows the medium-fi standard. Medium-fi appearance and geographic fit are reviewed separately. Hash-bound visual acceptance is recorded separately after capture inspection.

## Additional geographic data

©OpenStreetMap contributors;Protomaps;Mapzen/USGS terrain.
