# Osanbashi Yokohama International Passenger Terminal

Long horizontal passenger terminal on a fixed pier, with connected folded timber promenades, four grass banks, low dark glazing and a stepped event plaza.

The Port of Yokohama plans control the exterior form. The surveyed land elevations and mapped pier control the trial datum and shoreline fit. See [site-reference.json](site-reference.json) and [geometry-review.md](geometry-review.md) for the native review status.

`node content/worldgen/source/places/xn/xn7/osanbashi_passenger_terminal/models/generate.mjs`

## Preview ground

The preview samples the [Qualla world 2026-10 height grid](https://qualla.com/_data/terrain/qualla-world/2026-10/terrain-package.g2-20261127.json) at zoom 13. It applies the Osanbashi Pier, city approach to the traffic plaza correction in Earth site-grades.json using the Geospatial Information Authority of Japan DEM5A under GSI terms of use. The marine stage uses Qualla zoom 15 water polygons derived from OpenStreetMap contributors under ODbL 1.0. The outer corners of the review plane clamp to the sampled area. The 513 by 513 grid spans 602 m, rotated to the model axes and relative to 0 m above sea level. The placement report records the source tile hashes and the two height checks.
