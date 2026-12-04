# Bocconi University SANAA campus geometry review

Reviewed the campus at skyline and district scale, then checked the rounded gray and silver facades in the garden and Sarfatti approach views. The aerial view resolves open centers in the school volumes and the separate sports hall. The revised garden camera confirms the rounded building edges and planted shared court from outside the volumes. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 9,936 triangles. Model extents 179.00 × 32.32 × 171.00 m in X × Y × Z. Deterministic rebuild verified SHA-256 `9f8feb94e05d2813f54b3699cef7dee4e6c6c9bf7c43ad4d6ced03d2d318b82f`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `ae7c85351db391a7663b6f8356c4774b36bf173c3ce25c50cd3c5c5988fde87b`. |
| Authored skyline and district | 964 and 3,550 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 9,936 triangles at 6 draws. SHA-256 `2791d645a3f15958c319449658a056afeee95f7af349009d65e55827870a20a6`. Closeup has 9,936 triangles at 6 draws. SHA-256 `2791d645a3f15958c319449658a056afeee95f7af349009d65e55827870a20a6`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `03237e19e5bdfeb94359d25277714d947dd9438fe56425932da7a062a7f87e4f`. |

OSM way 313228673 maps the SANAA extension. The separately mapped sports center way 700481758 fixes its southeastern center relative to the school approach on Via Sarfatti to the north. Exact independent footprint controls and z15 tile 17220/11729 were not retained. Native grade and individual building fit await browser review.
