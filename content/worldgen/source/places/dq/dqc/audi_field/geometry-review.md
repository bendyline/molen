# Audi Field geometry review

Inspected the open pitch, two separate roof lines, tall west stand and its solid underside from street level, the east and end stands, and both reduced silhouettes. The stands leave pronounced open corners, and the west suite stripe stays visible. Exact street, thresholds and orientation remain pending. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 4,672 triangles. Model extents 149.00 × 32.50 × 171.00 m in X × Y × Z. Deterministic rebuild verified SHA-256 `45b5fbff14d933141078c4d8ef43e76e11c91d8afed9f1dbe59f41ba2f60e122`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `1a3c76d7be9f1446afffafbc12597fe0020b70a6d9d78375ea7ac0e9b81a2013`. |
| Authored skyline and district | 908 and 2,496 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 4,672 triangles at 8 draws. SHA-256 `61b3390251ff65094f985170962787f9c46397e31b6a82a1ab99f3480afaecd1`. Closeup has 4,672 triangles at 8 draws. SHA-256 `61b3390251ff65094f985170962787f9c46397e31b6a82a1ab99f3480afaecd1`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `56ffa5d59617d61cb83896b59ee78e82086c5d3ac85c436e242744cec6f6c601`. |

OSM stadium way 910656537 gives the nominal estate center. +Z south and +X east match the public seating plan compass and north-south pitch. Exact field center, footprint and grade require native alignment. Standard terrain tile 15/9374/12538 is absent locally. Exact stadium-to-street ground contact remains unverified.
