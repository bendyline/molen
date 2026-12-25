# Taipei 101 · Open sources of the placement

2026-12-24 · This file covers the ground under the model. The model itself was reviewed earlier; its sources are in the other files of this bundle.

## Ground under the placement

- [20 m digital terrain model of Taiwan, 2026 edition](https://data.gov.tw/dataset/178729), Ministry of the Interior, Department of Land Administration, [Open Government Data License, version 1.0](https://data.gov.tw/license), read 2026-12-24 from the file `DEMg_tawiwan_20m_20260228_g14_update.tif` that was already on this machine (the download server refused our request that day). Heights in TWVD2001. Facts taken: 8 to 9.6 m within 150 m of the tower, nearly level.
- [ATLAS/ICESat-2 L2A Global Geolocated Photon Data (ATL03), Version 7](https://doi.org/10.5067/ATLAS/ATL03.007), T. A. Neumann and others, NASA National Snow and Ice Data Center, read 2026-12-24 through the [OpenAltimetry](https://openaltimetry.earthdatacloud.nasa.gov/) service. Licence, from NASA's catalogue record: "These data are freely, openly, and fully available to use without restrictions, provided that you cite the data". Passes of 2020-03-05, 2020-06-04, 2021-09-01, 2023-02-28 (track 1070) and 2020-05-24 (track 895), heights turned from the ellipsoid to the EGM2008 geoid with the [PROJ copy](https://cdn.proj.org/us_nga_egm08_25.tif) of the public-domain NGA grid (19.68 m here). Used as a check: 9.0 to 9.4 m on lanes 470 m east of the tower, 9.5 to 9.7 m on Xinyi Road 565 m west; the median difference to the ground model is +0.7 m over 360 readings.
- [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), source-specific open-data terms, zoom 14, and the published planet terrain, read 2026-12-24: the heights at the outer edge of the grade.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL, read 2026-12-24: streets, buildings and water.

The site grade "Taipei 101, Xinyi Road to Songshou Road" follows the ground model round the building, level at 9.0 m under it, and climbs evenly to the elevation data farther out. The climb is a transition, not measured ground. The model zero stands 5 cm lower, at 8.95 m, so that the foot of the tower reaches into the ground.
