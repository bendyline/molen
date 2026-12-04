# Qingdao Jiaodong Airport main terminal geometry review

Reviewed the skyline and district starfish silhouettes and the aerial, curbside and airside street and closeup geometry. Corrected the curved pier roof winding after the first capture and checked that all five roof surfaces read from above. The broad check-in glass wall and jet bridges remain distinct at the finer scales. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 10,640 triangles. Model extents 794.22 × 42.29 × 754.00 m in X × Y × Z. Deterministic rebuild verified SHA-256 `d2925d58af473758720a71c46306ff70e1cddda37b5d3162d46126f5885a73ca`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `415c658bc292bd401c944ed776a59921227721a571b806f2cba3134f3d4845a0`. |
| Authored skyline and district | 968 and 3,808 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 10,640 triangles at 7 draws. SHA-256 `c5d0da60c5f1f85f1f1283ed42536976bf41d5f3fb34cf02cc79db838a7ed05b`. Closeup has 10,640 triangles at 7 draws. SHA-256 `c5d0da60c5f1f85f1f1283ed42536976bf41d5f3fb34cf02cc79db838a7ed05b`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `60a0bbd2d22de10bdceb052c95702cc4ccf967414ac434fe4baaf884168205cb`. |

OpenStreetMap way 472034975 maps T1. The site plan and mapped station put the landside transportation arrival south of the terminal, so model +Z uses a provisional southward axis. The generated five arms are schematic, and the exact terminal footprint and z15 terrain tile 27314/12826 are unavailable locally. Native T1 contact with access road and apron levels awaits review.
