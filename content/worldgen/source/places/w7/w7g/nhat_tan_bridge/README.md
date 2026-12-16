# Nhật Tân Bridge

![Molen preview](preview.png)

Nhật Tân Bridge with five concrete A-frame towers, two planes of cable fans, the six-span Red River deck, curved approach viaducts, median, roadway markings and lamp standards.

Run `node packages/worldgen/scripts/generate-nhat-tan-bridge.mjs` to rebuild the source master. Append `--check` to compare the exact bytes. Use `--ids=nhat_tan_bridge` for targeted import, LOD generation and placement.

The PMTiles road traces set the curved approach alignment. The published 1500 m cable-stayed section (150 + 4 x 300 + 150 m) is centred on the Red River crossing of the signed axis in the standard PMTiles water polygons (water from -1109.0 to 66.6 m), which places the five pylons 300 m apart about station -521.2 m. Approach piers stand evenly at about 45 m from a support 30 m inside each mapped carriageway end to the main-span ends; caps sit one 0.4 m bearing below the 2.65 m approach girder, pier footings 2 m and pylon footings 0.5 m below the standard terrain grid. The replacement corridor follows the mapped car and motorcycle paths, which occasionally fall just outside the physical bridge outline.

Pylon top elevations use the published tower-height pattern in an approximate sea-level frame. Standard Terrarium determines visible foundation contact and road joins. Bathymetry, engineering clearances and physical-device performance were not surveyed.

Original geometry follows the repository license. Map data is © OpenStreetMap contributors under ODbL-1.0 via Protomaps. Terrain samples are described in terrain-grid.json. Ordinary pictures stay local and are not redistributed or used as textures. Current acceptance is recorded in qa.json.
