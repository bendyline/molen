# Azuri Towers geometry review

Inspected the complete three-tower group, waterfront podium, overhead separation, and balcony frames. The higher tower and stepped rooftop equipment distinguish the silhouettes. The revised facade has thicker pale vertical frames and balcony undersides. Reprojected the three mapped tower centers into the signed local frame for the relative placement. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 6,512 triangles. Model extents 109.60 × 146.00 × 107.70 m in X × Y × Z. Deterministic rebuild verified SHA-256 `3c504aade5dc8711bc80414fb558b2fcc0271f5718d126aa70dd4cf159e311a1`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `21861c46b3f47e2d5b623d66d95de3f79a93ed1dcccbd5639bffed4cdbe86387`. |
| Authored skyline and district | 340 and 2,000 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 6,512 triangles at 7 draws. SHA-256 `27d498e63e19c8c82e2280adb47564abdab55d6035b53e0e748591f91f6aefc6`. Closeup has 6,512 triangles at 7 draws. SHA-256 `27d498e63e19c8c82e2280adb47564abdab55d6035b53e0e748591f91f6aefc6`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `cb494c7a67fbd6a0487190b589f36fdd9d35123eb197be80860ff00bc6ed8ce4`. |

Mapped complex anchor. Signed positive X comes from Oban to Orun, with positive Z pointing toward Zuna. All three tower centers use the mapped points projected into the model frame. Native footprints, shoreline and podium grade are pending. The standard-viewer terrain tile 15/16694/15799 is absent from the local cache. The reclaimed waterfront grade and renderer appearance remain pending.
