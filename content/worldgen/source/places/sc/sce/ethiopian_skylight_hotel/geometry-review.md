# Ethiopian Skylight Hotel geometry review

The front camera checks the contrast between the terracotta wings, wide arrivals canopy, and stacked gardens. The high view distinguishes the three slabs and the central roof glazing. The plaza view checks canopy clearance and the central arrival island.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 6,538 triangles. Byte-exact regeneration passed. `sha256:0c4aed4b7d5f63fb6d268a1f7385c75b6e2eaf8cc0f0bf2125c61980b83f6a46`. |
| Imported model | Molen hash verification passed. `sha256:c04798afa3a9a5da59a00eac0cb7b6b2ed7e97b8650ed847769ff0df37d0526a`. |
| Skyline | 926 triangles. File hash and budget verified. `sha256:87a1ac1beccc907223faede14cb29429ac75dd7d2e96adbbecf35438d2250063`. |
| District | 3,910 triangles. File hash and budget verified. `sha256:7b5e528393d329aafc973c438660f9d00af63b9642b5cf5f65da7b529b366567`. |
| Street | 6,538 triangles. File hash and budget verified. `sha256:2621143550e1277c7121ce1220b0814b894726472a1cbb39b0016201167b10eb`. |
| Closeup | 6,538 triangles. File hash and budget verified. `sha256:2621143550e1277c7121ce1220b0814b894726472a1cbb39b0016201167b10eb`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:4cc013e5e3c00cfda897e14b139989fdf96d6dad7809bc0fd6abef5602ad3df8`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

OpenStreetMap way W963995768 is described as hotel blocks C, D and E. The Phase II hotel factsheet identifies those as the 2023 651-room building. The project assessment locates the airport road on the south side. The draft places the modeled main drive southward. Exact façades, ring-road offset, and grade require native review.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
