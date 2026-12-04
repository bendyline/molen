# Surface regression data

`sammamish-landcover.json` contains the land-cover extract at zoom 15, x 5275, y 11439
from `examples/world-explorer/public/terrain/sammamish/world.pmtiles` (2026-09-06 fixture).
It covers the overlapping forest, park, meadow and residential polygons
northeast of the camera at 47.635587, -122.0428172 where sparkling triangles were reported.
The regression checks that only the last covering feature is meshed at each sampled point,
including inside holes, instead of relying on tiny height offsets to hide lower surfaces.

`landcover-clip-failures.json` holds three land-cover clips that polygon-clipping 0.15.7 throws
on with exact coordinates ("Unable to pop() left SweepEvent", "Unable to complete output ring"),
each reduced to the polygon being cut and the fewest covering polygons that still throw. They
come from the classification layer's input (after land-site layouts) for two tiles south of
Bellevue in `examples/world-explorer/public/terrain/seattle-bellevue-sammamish` (2026-10-23
package), seen from 47.59, -122.165: a tile whose clip throws shows no land cover, and the terrain
stream then held the ground around it at a coarse level. Feature order matters: the first
feature is the one cut, and the rest cover it in the order the original tile did.

`sammamish-parking.json` is a cropped semantic extract of zoom 15, x 5276, y 11442 from
`examples/world-explorer/public/terrain/sammamish/world.pmtiles` (2026-09-06 fixture).
It preserves the shopping-center service aisles, nearby roads, buildings, and planted islands.
Coordinates are normalized to the original tile. The real-data test checks pavement between
repeated aisles without depending on network access.

`sammamish-service-courts.json` contains cropped semantic extracts from the same archive at
zoom 15: 5275/11442, 5276/11442 and 5276/11443. They cover the service-road courts west of
228th Avenue NE, the shops south of NE 4th Street, and the office loop farther south reported
in the terrain Human view. Source coordinates, clipped tile-edge geometry, building footprints
and land-use exclusions are retained. These fixtures exercise angled aisles, missing site
boundaries, tile seams and enclosed access-road loops without fetching external data.

`yuma-alleys.json` is a cropped semantic extract of zoom 15, x 5951, y 13234 from
`examples/world-explorer/public/terrain/yuma/world.pmtiles` (2026-10-23 package): about 225 m
around the point where the back alley north of East 30th Street meets South Arizona Avenue
(32.67459, -114.61653), the lane behind 2940 S Arizona Ave the owner reported. Coordinates are
normalized to the original tile, lines and land use are clipped to the crop, and buildings are
kept whole where their centroid lies inside it. `tileSize` is the tile's width in meters and
`mouth` the alley's end on the avenue. The regression checks that the alley is drawn as dirt
behind the houses and keeps its paved apron at the avenue.

`brooklyn-street-fit-clip.json` is from Qualla's zoom-14 tile x 4825, y 6161 (Downtown Brooklyn,
with its zoom-15 building detail composed in, roads after grading), captured from the page
2026-11-28: the `layer` -2 footprint under Atlantic, Flatbush and 4th Avenues (about 336 by 366 m,
two holes, centered near 40.6844, -73.9779, where the Atlantic Av-Barclays Center station lies)
and the 23 roads of the tile that pass within 60 m of it, coordinates exact and normalized to the
tile. Fitting streets to it as a wall noted 719 cut strips against it, and polygon-clipping 0.15.7
never returned from that cut: Qualla's World view froze over Lower Manhattan, which streams this
tile. The regression checks that an underground footprint is left as mapped, and that the same
footprint at street level is cut in finite time (coordinates on the clipper's millimetre grid).

© OpenStreetMap contributors; Protomaps Basemap. ODbL-1.0. See the source package's
`LICENSES.md` and `SOURCES.json` for attribution and provenance.
