# Open review of the ground under the Kasbah of the Udayas

Read on 2026-12-25. The sources below allow commercial reuse. They serve only the ground and the placement. The references of the forms are in [README.md](../README.md).

| Source | Author | Licence | Facts taken |
| --- | --- | --- | --- |
| [Terrain tiles, Terrarium, zoom 15](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), kept as a 3 m grid in `terrain-grid.json` | Mapzen; NASA, USGS and other open elevation sources | Open data, see the attribution page | Heights of the hill inside the walls |
| [OpenStreetMap](https://www.openstreetmap.org/way/283378687), way 283378687 and the lanes inside the walls | OpenStreetMap contributors | ODbL 1.0 | Course of the service road on the northwest slope |
| [GEDTM30](https://doi.org/10.5281/zenodo.15645631) | OpenGeoHub | CC BY 4.0 | Comparison: 31.1 m in the middle, 0.5 m at the river |

## Estimates and their rule

- The houses and walls of the model were made for the terrain tiles as they are. The road grading of the explorer drew the service road as a broad shelf and cut up to 8.8 m into the hill inside the walls. The entry "Kasbah of the Udayas, hill inside the walls" in `content/earth/terrain/site-grades.json` puts the tile heights back there, after the road grading.
- The tiles are no survey. GEDTM30 has the middle of the hill 2.4 m lower. No laser pass of ICESat-2 crosses the kasbah.
