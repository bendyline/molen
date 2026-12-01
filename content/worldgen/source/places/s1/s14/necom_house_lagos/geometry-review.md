# NECOM House geometry review

Inspected the whole tower, Marina-side podium and entrance, two exposures of the window grid, and rooftop beacon. The pale concrete slab, dark window rhythm and rust-colored mast remain visible at skyline. Street and closeup retain the podium canopy and roof equipment. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 3,716 triangles. Model extents 54.00 × 160.30 × 56.08 m in X × Y × Z. Deterministic rebuild verified SHA-256 `f06ed3c78d40e0610aefab3c428599c6b88374429ec6069e13cd9add2e8f143a`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `ae115abf1a75e2730f39193737695fe27b7fb613d9b2d30aef05aa2cab99a243`. |
| Authored skyline and district | 472 and 1,136 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 3,716 triangles at 6 draws. SHA-256 `56017f894ca4ff3ad2ab8e6f9e59a6f0dc6026935e703dd0f5a359c239a43057`. Closeup has 3,716 triangles at 6 draws. SHA-256 `56017f894ca4ff3ad2ab8e6f9e59a6f0dc6026935e703dd0f5a359c239a43057`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `8d153b22122cee9989c85faed58097d818dbcdeff8b088d30a94587380dd703a`. |

Published tower point used as provisional shaft center. The named OSM way has two mapped levels and a center about 36 m away, so it is treated as adjacent low complex evidence. Marina-facing heading, full shaft geometry and ground contact remain pending. Standard-viewer terrain tile 15/16693/15796 is absent from the local cache. The exact footprint and height split await native review.
