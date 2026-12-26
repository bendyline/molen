# Jin Mao Tower · Open sources of the model and the placement

2026-12-25 · The entrances were rebuilt on 25 December 2026 from the sources below. The older records of the tower itself are in the other files of this bundle; the review of this version does not rest on the architect's picture named there, which is not openly licensed.

## The entrances and the tower

- [20090426 5223 Shanghai Jin Mao Tower (edited)](https://commons.wikimedia.org/wiki/File:20090426_5223_Shanghai_Jin_Mao_Tower_(edited).jpg), Jakub Hałun, 26 April 2009, CC BY 4.0, looked at 2026-12-25: the north entrance roof from the air, a barrel vault with its ridge pointing outward, metal panels with dark joints across it, open in front and at the side, on a pale pier at the outer corner. Read from it: rise of the vault about 4 m, eaves about 8 to 9 m, both within about 1 m.
- [Shanghai Tower view 2016 5](https://commons.wikimedia.org/wiki/File:Shanghai_Tower_view_2016_5.jpg), Fredlyfish4, 22 September 2016, CC BY-SA 4.0, looked at 2026-12-25: the south and east entrance roofs from above, both barrel vaults with about 14 panels in their length and a different middle strip along the ridge; the link to the podium in the west with a flat pale roof and two long glazed strips.
- [Jinmao Tower (1555799)](https://commons.wikimedia.org/wiki/File:Jinmao_Tower_(1555799).jpg), Robbie Sproule, 18 November 2004, CC BY 2.0, looked at 2026-12-25: the whole tower with its setbacks, corner ribs and crown, and the podium.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL, read 2026-12-25, kept in map-parts.json: the tower body at street level (way 188377486), the four roofs over the wings (ways 167061961, 167061956, 167061957 and 524263611, all tagged building:part, min_height 8, height 10, round roof across, heights estimated) and the drives under them (ways 961638143, 961638127 and 961638128).
- Published facts, already recorded in spec.json: 420.5 m, 88 floors, observation deck at 340.1 m, completed 1999.

Estimates: the eaves stand at 8 m as mapped; the vaults rise 3.5 m, between the map's 2 m and the 4 m read from the photograph. Two piers, 1.3 m square, stand under the outer corners of each roof, clear of the drives; the photograph shows one of them, wider. The arched ribs underneath, the glazed middle third and the skylights of the link are drawn by rule. No photograph from the street under the roofs was found.

## Ground under the placement

- [ATLAS/ICESat-2 L2A Global Geolocated Photon Data (ATL03), Version 7](https://doi.org/10.5067/ATLAS/ATL03.007), T. A. Neumann and others, NASA National Snow and Ice Data Center, read 2026-12-24 through the [OpenAltimetry](https://openaltimetry.earthdatacloud.nasa.gov/) service. Licence, from NASA's catalogue record: "These data are freely, openly, and fully available to use without restrictions, provided that you cite the data". Passes of 2018-10-24, 2021-07-19, 2024-01-13, 2025-07-11 and 2026-01-09 (track 392), heights turned from the ellipsoid to the EGM2008 geoid with the [PROJ copy](https://cdn.proj.org/us_nga_egm08_25.tif) of the public-domain NGA grid (11.77 m here). Facts taken: Dongtai Road between the towers 1.8 to 2.3 m, Century Avenue 2.1 to 2.3 m, Lujiazui Ring Road 2.0 to 2.4 m, the open ground west of the World Financial Center 2.5 to 3.7 m.
- [GEDTM30](https://doi.org/10.5281/zenodo.15645631), CC BY 4.0, read 2026-12-24: 4.2 to 5.8 m at the tower. Compared, not used.
- [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), source-specific open-data terms, zoom 14, and the published planet terrain, read 2026-12-24: the heights at the outer edge of the grade.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL, read 2026-12-24: streets and buildings.

The site grade "Shanghai Tower, Jin Mao Tower and World Financial Center, Century Avenue to Dongchang Road" follows the laser heights over the whole block and is level at 3.0 m under each of the three towers. The model zero stands at 2.95 m, 5 cm in the ground, because the model has no foundation below its zero. Heights between the laser lines are estimates, and the climb outside the streets is a transition, not measured ground.
