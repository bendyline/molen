# Jiangsu Grand Theatre geometry review

Inspected the four-hall site plan, the approach to concert and opera, the asymmetric silver panel bands and glass undercroft, and the district and skyline reductions. Each shell and the open paths between them stay visible. The terrace and native grade remain approximate. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 5,472 triangles. Model extents 288.50 × 51.00 × 381.00 m in X × Y × Z. Deterministic rebuild verified SHA-256 `ea29186b808ba9070e962e15a17662c5f1a85e8887c44f044b923b6c9084cade`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `18fa460821dc2aef7069669134ee8d36cc40bfea654592e4dba946a80f7d1100`. |
| Authored skyline and district | 936 and 2,976 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 5,472 triangles at 7 draws. SHA-256 `aa33f7a865f878bc6b5bb5956a6d6bc85c4e7347a8d8e560e049754d00243cf6`. Closeup has 5,472 triangles at 7 draws. SHA-256 `aa33f7a865f878bc6b5bb5956a6d6bc85c4e7347a8d8e560e049754d00243cf6`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `232a64386a5a6d35b32c8585efeb0eebc6144612cded71fc913c65638e0b3bf9`. |

The campus reference and cardinal axes place all four halls from separately named OpenStreetMap building points. Approximate local centers are Opera [−57.6,132.5], Concert [37.8,99.1], Drama [71.7,−32.3], Variety [−45.3,−116.9] m east and south. Shell envelopes and terrace outline are interpreted. The standard terrain tile 15/27189/13305 is absent from the local cache. Native elevations and the campus perimeter require map and terrain review.
