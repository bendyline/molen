# Qingdao International Conference Center geometry review

Reviewed the stacked roof eaves and tall continuous marina windows at skyline and district scales, then checked the columns, broad deck and glazing in the street and closeup views. The angled upper view resolves both dark rooftop panel fields and the separation between the two low roof halves. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 7,360 triangles. Model extents 225.00 × 27.61 × 103.05 m in X × Y × Z. Deterministic rebuild verified SHA-256 `71374366987576322e40139bf11e9b13d78bd7d49680dd8cbb898eb010c79a76`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `9ab318a314cb99666f175bc862aafe481c2a2d7348c43538b67fe953660f917b`. |
| Authored skyline and district | 728 and 1,820 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 7,360 triangles at 7 draws. SHA-256 `8c60f317140509e6c08c46fc9f4782768d10b75220d65fdcc01864eb5fb4c441`. Closeup has 7,360 triangles at 7 draws. SHA-256 `8c60f317140509e6c08c46fc9f4782768d10b75220d65fdcc01864eb5fb4c441`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `d37ac8b8fd55cf0d80f75255131f465ab2829ec6477d2ac84a1327c5569b4ebb`. |

OpenStreetMap way 539970698 maps the Fushan Bay venue. Model +Z faces west-northwest toward the closest marina piers, corroborated by the operator's marine-facing gallery and two geotagged photos across the harbor. Exact local coastline, boardwalk contact and z15 tile 27342/12861 are unavailable for native fit review. Native shoreline grade and eave orientation remain draft.
