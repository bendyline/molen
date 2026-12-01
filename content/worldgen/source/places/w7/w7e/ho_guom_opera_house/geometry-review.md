# Hồ Gươm Opera geometry review

Street and elevated views check tall repetitive columns, shallow roof curvature and a recessed glass plane. The side camera examines the column wraps and profile of the auditorium enclosure.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 8,632 triangles. Byte-exact regeneration passed. `sha256:56226e95230451a152d33322f96a71d91c08814c6641ebd53ed9246f876cfa5c`. |
| Imported model | Molen hash verification passed. `sha256:bbf2ee7d8722d0b5b641eacd49df2f5676ff74c473a1603243b3e39739afb87e`. |
| Skyline | 624 triangles. File hash and budget verified. `sha256:7ba2b4aa6f548806f901a154466785e7b0549c3035b7eed708a96b3e69dcfb0b`. |
| District | 2,860 triangles. File hash and budget verified. `sha256:c03fd3962c183ca33067e6e701f2fde2956036aae2f2f21832f5f448f38dbf0e`. |
| Street | 8,632 triangles. File hash and budget verified. `sha256:30428c1f8c33ed87b9d05c86e0f9b09055544f765b53677e2b30f59fd07cce09`. |
| Closeup | 8,632 triangles. File hash and budget verified. `sha256:30428c1f8c33ed87b9d05c86e0f9b09055544f765b53677e2b30f59fd07cce09`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:365e1a998768f81d48880d954bf3ee50d797c44bceefde3bcb084e3e40a903a5`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

OpenStreetMap W1189686007 names the 2023 theatre at 40–40A Hàng Bài. The registered address and the geotagged exterior photo confirm the east frontage. Heading follows the line from the mapped building center to that public sidewalk observation. Native review should resolve the precise facade tangent and approach grade.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
