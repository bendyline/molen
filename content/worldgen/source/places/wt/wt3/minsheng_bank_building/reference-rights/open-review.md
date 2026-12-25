# Minsheng Bank Building · Open sources of the placement

2026-12-24 · This file covers the ground under the model. The model itself was reviewed earlier; its sources are in the other files of this bundle.

## Ground under the placement

- [ATLAS/ICESat-2 L2A Global Geolocated Photon Data (ATL03), Version 7](https://doi.org/10.5067/ATLAS/ATL03.007), T. A. Neumann and others, NASA National Snow and Ice Data Center, read 2026-12-24 through the [OpenAltimetry](https://openaltimetry.earthdatacloud.nasa.gov/) service. Licence, from NASA's catalogue record: "These data are freely, openly, and fully available to use without restrictions, provided that you cite the data". Pass of 2018-10-31 (track 499), heights turned from the ellipsoid to the EGM2008 geoid with the [PROJ copy](https://cdn.proj.org/us_nga_egm08_25.tif) of the public-domain NGA grid (-14.33 m here). Facts taken: the lake beside the tower 17.8 m, Jianshe Avenue 21.1 to 21.3 m, Xinhua Road 600 to 700 m south of the tower 21.6 to 21.9 m.
- [GEDTM30](https://doi.org/10.5281/zenodo.15645631), CC BY 4.0, read 2026-12-24: 21 to 23 m at the tower. Compared, not used.
- [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), source-specific open-data terms, zoom 14, and the published planet terrain, read 2026-12-24: the lake at 25.3 m and the streets as the viewer draws them.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL, read 2026-12-24: streets, lake and buildings.

The site grade "Minsheng Bank Building, Xinhua Road" fits the drawn streets and the drawn lake, which lie about 5 m and 7.5 m above the real ones. The model zero stands at 25.31 m, because the street level of the model lies 1.19 m above it (`grade` in site-controls.json): the street level comes to 26.5 m. This is a display height, not the height of the ground above the sea, which is about 21.5 to 22 m here.
