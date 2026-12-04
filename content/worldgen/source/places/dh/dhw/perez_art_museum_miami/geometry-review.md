# Pérez Art Museum Miami geometry review

The park and bayside views check raised gallery blocks, slender supports and open approaches. Low and elevated cameras check vegetation hanging from the canopy and the pattern of timber infill and open cells.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 6,916 triangles. Byte-exact regeneration passed. `sha256:728917fa5412f23ca955084dfe568f4b8267fe737f3b43c46a0a430e5050fb26`. |
| Imported model | Molen hash verification passed. `sha256:fac9ed856eb28ac73144aceca1dae3f23e2ab5171e64eaca7675d3d13ba6a4cc`. |
| Skyline | 804 triangles. File hash and budget verified. `sha256:c06ad954d791dc96be20469bcd112cfd2fd7b72bdaecfd9f7ca49d5f9b6e4af9`. |
| District | 3,536 triangles. File hash and budget verified. `sha256:955e40e9de5d5f0ced273da2febbab3658470b6eb18f2bf4f0bb8ac4296abe49`. |
| Street | 6,916 triangles. File hash and budget verified. `sha256:f995146cf40b3d3492f4f5e53706a771606f0861e52dacb62cc95f40e35e630a`. |
| Closeup | 6,916 triangles. File hash and budget verified. `sha256:f995146cf40b3d3492f4f5e53706a771606f0861e52dacb62cc95f40e35e630a`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:96f8476427a029c9fabdd904f7027e6875ce2d07bee99f3a94396d524c320c09`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

OSM W484587327 identifies the current Museum Park building. The museum’s own floor plan labels the bay stairs and Baywalk to the east and the public park and main ramp to the south. This defines a nominal south heading. The final bearing and floor contact need review against live waterfront geometry.

The retained raw Terrarium tile 15/9085/13953 gives 2.816 m at the anchor and about 2.407–2.663 m at three additional plan controls. This is a source-grid check. Live native footprint, material lighting, vertical reference and grade remain pending.
