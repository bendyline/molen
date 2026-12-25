# Sun Yat-sen Memorial Hall, Taipei · Open sources of the placement

2026-12-25 · This file covers the ground under the model. The model itself was reviewed earlier; its sources are in the other files of this bundle.

## Ground under the placement

- [20 m digital terrain model of Taiwan, 2026 edition](https://data.gov.tw/dataset/178729), Ministry of the Interior, Department of Land Administration, [Open Government Data License, version 1.0](https://data.gov.tw/license), read 2026-12-25 from the file `DEMg_tawiwan_20m_20260228_g14_update.tif` that was already on this machine. Heights in TWVD2001. Facts taken: 7 to 8 m in the park, nearly level.
- [ATLAS/ICESat-2 L2A Global Geolocated Photon Data (ATL03), Version 7](https://doi.org/10.5067/ATLAS/ATL03.007), T. A. Neumann and others, NASA National Snow and Ice Data Center, read 2026-12-25 through the [OpenAltimetry](https://openaltimetry.earthdatacloud.nasa.gov/) service. Licence, from NASA's catalogue record: "These data are freely, openly, and fully available to use without restrictions, provided that you cite the data". Passes of 2020-06-04, 2021-09-01, 2023-02-28, 2023-08-29 and 2026-02-22 (track 1070), heights turned from the ellipsoid to the EGM2008 geoid with the [PROJ copy](https://cdn.proj.org/us_nga_egm08_25.tif) of the public-domain NGA grid (19.67 m here). Facts taken: paving west of the hall 8.6 to 8.7 m, beside the fountain 8.6 to 9.0 m, Zhongxiao East Road 7 to 8 m, Renai Road 8.0 m, water of the park lake 7.5 to 7.9 m. In the middle the laser reads 0.6 m above the ground model (235 readings).
- [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), source-specific open-data terms, zoom 14, and the published planet terrain, read 2026-12-25: the heights at the outer edge of the grade.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL, read 2026-12-25: streets, buildings and water.

The site grade "Sun Yat-sen Memorial Hall Taipei, Zhongxiao East Road to Renai Road" follows the ground model, raised to the laser heights, and is level at 8.6 m under the hall. The model zero, the foot of the terrace, stands at 8.6 m. East of Yixian Road the grade climbs evenly to the elevation data; that climb is a transition, not measured ground.
