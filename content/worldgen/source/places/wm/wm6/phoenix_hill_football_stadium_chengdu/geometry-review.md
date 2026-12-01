# Phoenix Hill Sports Park Football Stadium geometry review

Inspected the open 64 m roof and grass pitch directly above, the textured wrap and approaching podium at street height, two roofside views and both reduced profiles. Field lines, continuous colored stands and the asymmetrical ring are visible. The roof cables and exact park contact are simplified. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 6,428 triangles. Model extents 285.00 × 64.00 × 322.00 m in X × Y × Z. Deterministic rebuild verified SHA-256 `ea76b517bea095d527defca2fe19f4b77436de17cdcb37eb9a7762e938bc4d76`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `408d0097253496b8ae1723b7546e8a0047781d44080ea6097c58fbeeeecbe577`. |
| Authored skyline and district | 644 and 2,396 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 6,428 triangles at 8 draws. SHA-256 `992f82f8b4c9c0b801301de1fb076ea2605015dcb698233cfdfa8f0fd936bb1c`. Closeup has 6,428 triangles at 8 draws. SHA-256 `992f82f8b4c9c0b801301de1fb076ea2605015dcb698233cfdfa8f0fd936bb1c`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `214ec4ef4226c003f3ba0f7c0d7023307dd105a011b78ae5433013a564eb88b0`. |

Uses named OSM soccer pitch way 1077631197, inside the standalone football bowl and about 26 m from the general stadium point. +Z is approximately along the nominal south-southeast pitch axis. The selected rotation and platform contact await exact mapped verification. Terrain tile 15/25857/13438 is absent locally. Adjacent indoor sports arena and connecting club are outside this football venue asset. Native platform slope remains pending.
