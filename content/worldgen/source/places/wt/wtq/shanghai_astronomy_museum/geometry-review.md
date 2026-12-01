# Shanghai Astronomy Museum geometry review

The top view shows the three offset forms. The plaza camera shows the bronze soffit and daylight through the open oculus. The rear view separates the embedded planetarium sphere from the concave skylight. The dish’s concentric glazing strips and the glazed plinth stay legible in the district view.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors and geometric shading. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 7,630 triangles. Byte-exact regeneration passed. `sha256:daf75e816faf42c01db743152a27e113d4a077d86f181c714851512fe356bfb5`. |
| Imported model | Molen hash verification passed. `sha256:bc7f61a31a0d5a21dceec8a5a7f6666268809e5646feded30b95683f42d1af55`. |
| Skyline | 840 triangles. File hash and triangle budget verified. `sha256:9dc52bfc70251dff4d0b9054b59d13aad4388e2a8a738bb7305b657105230a61`. |
| District | 2,398 triangles. File hash and triangle budget verified. `sha256:2f61e936d27bc8c761673f6b700357502bf071a7bf1f5d1c7bb25b5aa1e15d21`. |
| Street | 7,630 triangles. File hash and triangle budget verified. `sha256:a394cf2b28d20406ab1de836dd08b9ee42221d8028c6cb5c5a86f4a52b8810e6`. |
| Closeup | 7,630 triangles. File hash and triangle budget verified. `sha256:a394cf2b28d20406ab1de836dd08b9ee42221d8028c6cb5c5a86f4a52b8810e6`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:b4101d80a7591b14eca4d3347ccbfec51a8e796832479d347d4e4777367ec552`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The draft geographic record uses the named OpenStreetMap way and documents the source of its approximate heading. This session has no retained standard basemap tiles or terrain grid over this footprint. The placement awaits a standard-map footprint and grade review.
