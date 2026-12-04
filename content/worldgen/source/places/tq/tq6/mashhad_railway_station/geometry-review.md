# Mashhad railway station geometry review

Inspected the long station roof at skyline and district scale, then examined the oval concrete piers, the recessed glazed entrance and the broad plaza steps in the street and closeup captures. The high view confirms the continuous curved canopy and the more compact enclosed hall below. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 6,268 triangles. Model extents 183.00 × 22.54 × 61.81 m in X × Y × Z. Deterministic rebuild verified SHA-256 `7e1c17cf036478368cbb0effa13704bf3d8bf6897f82a5cfa84ca3dd04b1bf0e`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `841427572ff9363509105fc0a3446ae961bd5084b463468c49e986b1de8ef775`. |
| Authored skyline and district | 620 and 2,496 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 6,268 triangles at 6 draws. SHA-256 `5221cec88512c17ca4e8f2a56037138b5446f519cbabf17d07cf507ec885da85`. Closeup has 6,268 triangles at 6 draws. SHA-256 `5221cec88512c17ca4e8f2a56037138b5446f519cbabf17d07cf507ec885da85`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `b7ec7bd033ef2e31f854b4d932f901632082c06bbfe630334ce4499db47f58c1`. |

OpenStreetMap way 50772503 distinguishes the 1966 hall from the railway stop and station approaches. The separate railway metro reference is southwest, consistent with the current Rah Ahan Square arrival. +Z serves that public elevation with a provisional bearing. Exact retained native polygon and z15 tile 21811/12833 are absent. Native station approach and finished rail/road levels remain pending review.
