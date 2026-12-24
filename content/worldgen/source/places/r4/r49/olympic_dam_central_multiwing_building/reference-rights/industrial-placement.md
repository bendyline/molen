# Olympic Dam central multiwing building placement

Reviewed 2026-12-24 for `olympic_dam_central_multiwing_building`. The 2014 plant is an approximate visualization. Date continuity, exact function and surveyed levels are unresolved.

- [OpenStreetMap way 211360577](https://www.openstreetmap.org/way/211360577/history/1) in the [archived map extent](https://api.openstreetmap.org/api/0.6/map?bbox=136.83,-30.47,136.91,-30.42) gives the plan and bearing. All 20 vertices agree within 6 mm after transforming the original coordinates to the local frame. This measures conversion error only. [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.
- [Protomaps](https://build.protomaps.com/20261217.pmtiles) supplies OSM building polygons. The cutout accounts for the detailed and generalized shapes. Both were checked for overlap with independent buildings.
- [Mapzen Terrarium](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) from NASA, USGS and other open sources supplies terrain. [Original sample tile](https://s3.amazonaws.com/elevation-tiles-prod/terrarium/15/28841/19295.png). Keep the archived field, horizontal anchor and heading. The applied ground treatment is described below.
- NASA JSC, [ISS038-E-29810](https://commons.wikimedia.org/wiki/File:ISS038-E-29810_-_View_of_Earth.jpg) and [ISS038-E-29809](https://commons.wikimedia.org/wiki/File:ISS038-E-29809_-_View_of_Earth.jpg), public domain, January 2014. Pale roofs and dark industrial forms stand out on the light site. These views support broad contrast only. Individual finishes and small equipment are estimates.

The archived way dates to 21 March 2013. The original section description records the initial 1.2 m foundation depth and unmasked map. The following placement decisions supersede those two assumptions.

- Remove the duplicate building over this plan, including the repeated tile margins. The local overlap check covers 4 fragments and 42 other components on two levels.
- Put the shutter and crew door on open edge 12 (zero based), 5.5 m and 9.5 m from its first vertex. These positions are estimates. Keep both near the high side to keep the sill clear of the yard on both displays.
- Use 112.88 m for the sill and 106.53 m for the bottom of the concrete, deep enough for the low side. Leave the terrain untouched. Extend the sloping apron 8 m and descend in 14 modelled rises of 16 cm at the crew door. Terminate both in the ground. The higher display can cover several of the lower steps. This is an exterior fit, with no assumption of a traversable interior.
