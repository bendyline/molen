# Oriole Park at Camden Yards geometry review

Inspected the open outfield and baseball diamond overhead, the three seating tiers, ground-level brick arches and warehouse window rhythm along Eutaw Street, and the district and skyline forms. The long eight-story warehouse is distinct from the filled brick grandstand envelope. Exact orientation, grade and the updated left-wall profile remain approximate. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 9,362 triangles. Model extents 231.91 × 39.20 × 313.60 m in X × Y × Z. Deterministic rebuild verified SHA-256 `267e1dd654d4bbb1ab140dfe8200b5d66e026462279dbd9468490eae98b6b9a1`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `78c43fad8d42d05603d714bc66c337b00981916b5a319a5503f96b75c441ed17`. |
| Authored skyline and district | 880 and 3,354 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 9,362 triangles at 9 draws. SHA-256 `ead3b6f452c41f0ecaedb3f1bf9b241e942b5d8305859d0778219feadff7046c`. Closeup has 9,362 triangles at 9 draws. SHA-256 `ead3b6f452c41f0ecaedb3f1bf9b241e942b5d8305859d0778219feadff7046c`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `982539998b95b647f99d1e35fd5367510828b6947faaba51ddc58489f9bdf3ae`. |

Ballpark way 1171328455 gives the main anchor. Separately mapped B&O Warehouse way 93170801 sets its center about 108 m east and 12 m south of that anchor. Cardinal model axes retain this offset. Home plate lies south-southwest of the field; actual field bearing, left-field wall layout and street or basement levels require native review. Terrain tile 15/9409/12489 is absent locally. Native span and ground grade remain unverified for both principal structures.
