# Mellat Park observation wheel geometry review

Inspected the complete wheel silhouette, paired footings, axle and boarding platform at all four levels. The lower close view resolves the splayed support legs and suspended colored passenger cabins. The oblique view separates the two rims and cross bracing. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 10,864 triangles. Model extents 76.33 × 79.96 × 32.58 m in X × Y × Z. Deterministic rebuild verified SHA-256 `6fe7b022e4d2f5204929f521d7744acf15236deace11e697283c77bc4f0fb6bf`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `6cb0b108018ba1a33cd4b25667e591eb56def4a79a9bd2756eb410343647ee9c`. |
| Authored skyline and district | 576 and 3,200 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 10,864 triangles at 6 draws. SHA-256 `f3bc00e2cd4989f755effcc4d94e9e781cb24080d8ff85dfcc68237c4f754595`. Closeup has 10,864 triangles at 6 draws. SHA-256 `f3bc00e2cd4989f755effcc4d94e9e781cb24080d8ff85dfcc68237c4f754595`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `4487d2b34960c370853f11e43ed9e6e46ac588c18fcc3a680384f692fc8d83e0`. |

The ride-specific published coordinate is inside the mapped Mellat amusement area. OSM does not map the wheel itself. +Z south is a provisional viewing heading while the surveyed wheel plane and boarding side remain unresolved. Exact retained terrain z15 21802/12831 is absent. Wheel location, actual plane and footings need native visual confirmation.

Commercial imagery references were removed on 2026-12-15. No placement value depended on them.
