# Merkur Spiel-Arena geometry review

The elevated view exposes the 110 metre roof opening, the green pitch, rounded seating sections and two recessed parked panels. The approach camera checks the rectangular screen and integrated southeast hotel approach.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 4,880 triangles. Byte-exact regeneration passed. `sha256:7cbd26f523561dade2fcb30f33e776bca5cbad83c1900ea1c67eab67da1adee1`. |
| Imported model | Molen hash verification passed. `sha256:3da3d77d01fe4cee3c03f247e28c7f5ad35486c876ef2684c90893c48af1bed3`. |
| Skyline | 776 triangles. File hash and budget verified. `sha256:18814a62df1cb10b820c271e61337ae8a62321e244bc55e143f83f82c6a1b6c5`. |
| District | 2,540 triangles. File hash and budget verified. `sha256:66c3bec6019db339d3c93dcffc05077c26e386ddb664f429f94db7212f3c09d7`. |
| Street | 4,880 triangles. File hash and budget verified. `sha256:394a62340e1cb63cc16c473c91c589d703d1788ec56a8056dc56b3547014abcc`. |
| Closeup | 4,880 triangles. File hash and budget verified. `sha256:394a62340e1cb63cc16c473c91c589d703d1788ec56a8056dc56b3547014abcc`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:d5ba2b791b3bf01a8c7d792a795f1cd36f4679f4384262f104b69a256291d037`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The stadium outline W24547706 supplies the anchor. UEFA’s north-arrow map identifies the north/south venue arrangement, with the mapped hotel node on the southeast part of the envelope. The south-facing draft uses a nominal 0 radian heading. A native outline should resolve the precise roof bearing and southeast hotel setback.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
