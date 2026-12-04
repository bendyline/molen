# San José City Hall geometry review

Inspected skyline and district separation of tower, rotunda and council wing, plus the street and closeup views from Santa Clara Street and the opposite side. The tall narrow office slab, rising glass dome ribs, western tower screen and low three-story council mass remain legible. The near plaza retains its arc and distinct entrances. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 10,636 triangles. Model extents 187.30 × 86.87 × 73.00 m in X × Y × Z. Deterministic rebuild verified SHA-256 `0b84996f20a882bce2ece3141eaeb8677016511914bb8250c91eeadd0b7ae204`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `d0d22edeffff6354b26a45b0a423cb73a4ff888fd671ff5cc1683d4faff2e110`. |
| Authored skyline and district | 708 and 3,420 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 10,636 triangles at 7 draws. SHA-256 `bf9031f34522db10ba672709e51e7fccf2ed70e2199babb8192159758d2476a0`. Closeup has 10,636 triangles at 7 draws. SHA-256 `bf9031f34522db10ba672709e51e7fccf2ed70e2199babb8192159758d2476a0`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `2fcfdbb4b49110c8c8fc27860bfcb7e1f4dcf0b2d08a2f156cf70ac108d67b1a`. |

The rotunda center anchors the model. OSM ways 356876850 and 356876849 locate the tower and council wings separately, and +Z addresses the East Santa Clara Street plaza on the northwest side. The placement retains the three observed footprint centers. Exact orientation and surface contact await a native review. Retained Terrarium pixels provide local coarse grades. Native plaza edge and foundation contact still need review.
