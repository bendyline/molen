# Greenland Puli Center, Jinan geometry review

Reviewed on 2026-12-01 from three exterior angles and at all four runtime detail levels. Full height and detail views show the tapered, rounded triangular glass tower, vertical silver fins, separate low retail base and narrow crown spire. The silhouette persists at every level while the façade fins thin at district detail.

Council on Vertical Urbanism reports 303 m architectural height with 61 levels. Exterior photographs inform the triangular plan, broad ribbon effect of closely set fins, rectangular podium, and crown. Floor heights, exact spire head and podium footprint remain estimates.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 365 | 1000 | 1 |
| district | 1727 | 4000 | 5 |
| street | 7357 | 16000 | 5 |
| closeup | 7357 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:3f7f17c2b7156aa49393e35c52a50c4143a9ebd9f7de20e069789c3f363fdab2. Runtime sha256:58b964d3db731e9d21f9d6fce022bec1f5b43bf2b9981c112e38fcb18c6cb35a. Preview sha256:5fe8215c677aa047f7378772c960fa5cbc815a73c4e9d88644a53f0def43fb15. Geometry review sheet sha256:dbe925d5a96f9944e4118eb48db3936253ed0d199603914c9b8ee44a3f544868.

OSM identifies the overall Greenland Puli campus and maps the tower itself as a building outline. The anchor is the area centroid of that outline. The heading turns the triangular plan so its sides follow the outline's straight sides, with the model +Z corner on its south-west corner. Adjacent freestanding retail buildings are outside the modeled asset. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Tower outline](https://www.openstreetmap.org/way/571837629)

Commercial imagery references were removed on 2026-12-15. The anchor moved 20.6 m to the centroid of the OSM tower outline and the heading changed from 0 to -0.8657 rad to follow its sides.
