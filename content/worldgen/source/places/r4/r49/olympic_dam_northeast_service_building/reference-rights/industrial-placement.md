# Olympic Dam northeast service building placement

Reviewed 2026-12-24 for `olympic_dam_northeast_service_building`. The 2014 plant is an approximate visualization. Date continuity, exact function and surveyed levels are unresolved.

- [OpenStreetMap way 211360617](https://www.openstreetmap.org/way/211360617/history/1) in the [archived map extent](https://api.openstreetmap.org/api/0.6/map?bbox=136.83,-30.47,136.91,-30.42) gives the plan and bearing. All 6 vertices agree within 2 mm after transforming the original coordinates to the local frame. This measures conversion error only. [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.
- [Protomaps](https://build.protomaps.com/20261223.pmtiles) supplies OSM building polygons. The cutout accounts for the detailed and generalized shapes. Both were checked for overlap with independent buildings.
- [Mapzen Terrarium](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) from NASA, USGS and other open sources supplies terrain. [Original sample tile](https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/28843/19294.png). Keep the original height field, horizontal anchor, heading and neighboring grades.
- NASA JSC, [ISS038-E-29810](https://commons.wikimedia.org/wiki/File:ISS038-E-29810_-_View_of_Earth.jpg) and [ISS038-E-29809](https://commons.wikimedia.org/wiki/File:ISS038-E-29809_-_View_of_Earth.jpg), public domain, January 2014. Pale roofs and dark industrial forms stand out on the light site. These views support broad contrast only. Individual finishes and small equipment are estimates.

The generalized map combines this hall with one other roof across a tile boundary. Rejoin the tile fragments, divide at the open lanes and shared wall, and allow 13 mm per axis for tile precision. Trim the outline against adjacent fine polygons. No independent mapped building intersects the correction.

Place the inferred shutter and crew door 21 m and 25 m along edge 0, counting edges from zero. They face the surrounding yard. Use the higher display grade to set the estimated sill at 102.95 m. Descend 1.95 m over the loading apron after a 0.38 m landing. The adjacent crew stair descends by 9 rises of 0.16 m. The foundation extends to -4.7 m relative to the local datum to meet the lower ground. These are generic static exterior estimates, without a surveyed doorway or equipment layout.
