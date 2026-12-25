# CITIC Tower, Beijing · Open sources of the placement

2026-12-24 · This file covers the ground under the model. The model itself was reviewed earlier; its sources are in the other files of this bundle.

## Ground under the placement

- [ATLAS/ICESat-2 L2A Global Geolocated Photon Data (ATL03), Version 7](https://doi.org/10.5067/ATLAS/ATL03.007), T. A. Neumann and others, NASA National Snow and Ice Data Center, read 2026-12-24 through the [OpenAltimetry](https://openaltimetry.earthdatacloud.nasa.gov/) service. Licence, from NASA's catalogue record: "These data are freely, openly, and fully available to use without restrictions, provided that you cite the data". Pass of 2019-08-12 (track 697), heights turned from the ellipsoid to the EGM2008 geoid with the [PROJ copy](https://cdn.proj.org/us_nga_egm08_25.tif) of the public-domain NGA grid (-9.03 m here). Facts taken: the street west of the tower 37.7 to 37.8 m, the open ground north of Guanghua Road 37.7 to 38.8 m.
- [GEDTM30](https://doi.org/10.5281/zenodo.15645631), CC BY 4.0, read 2026-12-24: 21 to 34 m at the tower, which is the building pit. Not used.
- [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), source-specific open-data terms, zoom 14, and the published planet terrain, read 2026-12-24: the streets as the viewer draws them, and the heights at the outer edge of the grade.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL, read 2026-12-24: streets and buildings.

The site grade "CITIC Tower Beijing, Guanghua Road" fits the drawn streets, which lie about 6 m above the real ones. The model zero stands at 48.4 m, because the street level of the model lies 4.4 m below it (`grade` in site-controls.json): the street level comes to 44.0 m and the plaza floor to 17 cm above it. This is a display height, not the height of the ground above the sea, which is about 38 m here.
