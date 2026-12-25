# Las Campanas Observatory: ground, sources read on 2026-12-25

This note covers the ground under the 38 buildings. Shapes, floors and colors rest on the sources named in operating-site-20261217.json and architectural-facts.json and did not change.

- [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), source-specific open-data terms, zoom 14, and the published planet terrain, read 2026-12-25: the two grounds that the viewer draws, sampled at 4721 points along all 38 outlines, as raw heights and as the drawn triangles.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, ODbL: the 38 building outlines of plan-controls.json, compared with the published map tiles on 2026-12-25. The model shows each of the 38 mapped buildings in every detail level, so the mapped blocks are removed (`replaceFootprint`).

## What was set by rule

- The model zero has a fixed height of 2394.8 m. That is the zoom 14 terrain at the point 5 m east of the Magellan building, the height from which all floors were derived. The planet terrain reads 2393.9 m there.
- 19 foundations go deeper, each to 0.3 m below the lowest drawn ground along its outline (see `viewerGroundReview` in terrain-contact-review.json). Real foundation depths are not known.
- The two terrains differ by up to about 3 m on the steep ridges. Uphill walls stand up to 6.5 m in the ground (way 136126238) and downhill walls show up to 6.7 m of foundation (way 136126245).
