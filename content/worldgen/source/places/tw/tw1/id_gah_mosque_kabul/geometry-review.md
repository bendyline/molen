# Id Gah Mosque geometry review

Inspected the four detail levels from the forecourt, along the low arcades and from above behind the hall. The repeated narrow openings, taller central iwan, four slender pinnacles and roof dome field distinguish this mosque from the shorter, taller Abdul Rahman Mosque. The near steps and courtyard water channel retain their axial placement. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 9,876 triangles. Model extents 146.40 × 20.54 × 98.00 m in X × Y × Z. Deterministic rebuild verified SHA-256 `f570c40e9cfe1a94ce4eeb6ab602f4140f4487e4a550dcb06ed8c094c982e4b2`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `55c0ed82aa97392a5e1ab99abb471cb00c1198a1f2f3d217317a97df8f8a260f`. |
| Authored skyline and district | 980 and 2,148 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 9,876 triangles at 7 draws. SHA-256 `1c6e1b9e5368aea93bebc61b6d89c6cab4e4043b09d4b54e43c28d9ae1edd95b`. Closeup has 9,876 triangles at 7 draws. SHA-256 `1c6e1b9e5368aea93bebc61b6d89c6cab4e4043b09d4b54e43c28d9ae1edd95b`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `f9b4a3d62e40ce6c0bf45bae8a725b140d5914a084db1bd35e326ca507d99f05`. |

OpenStreetMap way 199407058 identifies the long prayer hall. Model +Z points toward the courtyard on the east-northeastern side, using the reciprocal of the local west-southwestern qibla direction as an approximate facade normal. That angle is an inference. The exact local footprint and z15 terrain tile 22681/13032 are absent. Native facade azimuth and courtyard-to-terrain contact await visual review.
