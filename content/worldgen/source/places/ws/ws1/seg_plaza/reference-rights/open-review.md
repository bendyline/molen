# SEG Plaza · Open sources of the placement

2026-12-24 · This file covers the ground under the model. The model itself was reviewed earlier; its sources are in the other files of this bundle.

## Ground under the placement

- [ATLAS/ICESat-2 L2A Global Geolocated Photon Data (ATL03), Version 7](https://doi.org/10.5067/ATLAS/ATL03.007), T. A. Neumann and others, NASA National Snow and Ice Data Center, read 2026-12-24 through the [OpenAltimetry](https://openaltimetry.earthdatacloud.nasa.gov/) service. Licence, from NASA's catalogue record: "These data are freely, openly, and fully available to use without restrictions, provided that you cite the data". Passes of 2019-04-05 and 2019-10-04 (track 118), heights turned from the ellipsoid to the EGM2008 geoid with the [PROJ copy](https://cdn.proj.org/us_nga_egm08_25.tif) of the public-domain NGA grid (-3.25 m here). Facts taken: Zhenzhong Road 14.0 to 14.5 m, the lane north of the block 12.7 to 14.5 m, the paving at the south front 12.2 m falling to 10.6 m, Shennan Middle Road 9.2 to 10.0 m.
- [GEDTM30](https://doi.org/10.5281/zenodo.15645631), CC BY 4.0, read 2026-12-24: 13 to 14 m at the building. Compared, not used.
- [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), source-specific open-data terms, zoom 14, and the published planet terrain, read 2026-12-24: the heights at the outer edge of the grade.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL, read 2026-12-24: streets and buildings.

The site grade "SEG Plaza, Shennan Middle Road to Zhenzhong Road" follows the laser heights, level at 12.4 m under the building, and climbs evenly to the elevation data farther out. The model zero stands at 21.77 m, because the street level of the model lies 9.37 m below it (`grade` in site-controls.json): the street level comes to 12.4 m. Heights away from the laser lines are estimates, and the climb is a transition, not measured ground.
