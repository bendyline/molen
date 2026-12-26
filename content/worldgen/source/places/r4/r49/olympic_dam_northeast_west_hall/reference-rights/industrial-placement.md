# Olympic Dam northeast west hall placement

Reviewed 2026-12-24 for `olympic_dam_northeast_west_hall`. The 2014 plant is an approximate visualization. Date continuity, exact function and surveyed levels are unresolved.

- [OpenStreetMap way 721614855](https://www.openstreetmap.org/way/721614855/history/1) in the [archived map extent](https://api.openstreetmap.org/api/0.6/map?bbox=136.83,-30.47,136.91,-30.42) gives the plan and bearing. All 4 vertices agree within 2 mm after transforming the original coordinates to the local frame. This measures conversion error only. [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.
- [Protomaps](https://build.protomaps.com/20261223.pmtiles) supplies OSM building polygons. The cutout accounts for the detailed and generalized shapes. Both were checked for overlap with independent buildings.
- [Mapzen Terrarium](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) from NASA, USGS and other open sources supplies terrain. [Original sample tile](https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/28843/19294.png). Keep the original height field, horizontal anchor, heading and neighboring grades.
- NASA JSC, [ISS038-E-29810](https://commons.wikimedia.org/wiki/File:ISS038-E-29810_-_View_of_Earth.jpg) and [ISS038-E-29809](https://commons.wikimedia.org/wiki/File:ISS038-E-29809_-_View_of_Earth.jpg), public domain, January 2014. Pale roofs and dark industrial forms stand out on the light site. These views support broad contrast only. Individual finishes and small equipment are estimates.

The same hall crosses two coarse and four detailed buffered tile polygons. Enclose their combined boundary with a 12 mm tolerance. Retain both closed panels on edge zero, 8.5 m and 12.5 m along the edge where the open foreground is nearly level in both displays. Set the sill at 98.16 m on the rendered datum for a low step on the detailed approach. The section and trim are generic estimates.
