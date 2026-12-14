# Kathipara Interchange geometry review

Inspected the whole signed overview, cloverleaf plan, public-road approach and road/metro stack. Four green ramp islands and the elevated Blue Line approach remain separate at skyline. Matched the schematic ramp ends to both sampled trunk profiles, then checked the documented graph contains all twelve directed road movements. Individual merge geometry and branches remain approximate. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 5,960 triangles. Model extents 690.89 × 19.09 × 603.18 m in X × Y × Z. Deterministic rebuild verified SHA-256 `ecff38427cdaf8158e4e11ca1cc45d1dabbe800359081905adde00fdbace79a5`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `357ac2d78b28d6460a2dd9b9b22b223c3d00d1ac9737c99aa5a0d0ce317fb5b4`. |
| Authored skyline and district | 710 and 3,478 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 5,960 triangles at 6 draws. SHA-256 `fa8f8abbb49df81e6acdc57fc933f9ff3061f44c0f8a15dc1107b150182eafb6`. Closeup has 5,960 triangles at 6 draws. SHA-256 `fa8f8abbb49df81e6acdc57fc933f9ff3061f44c0f8a15dc1107b150182eafb6`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `e279fd9674879b2a2d02035b391f30882318a639be715d4ec659ee25e6fe7c22`. |

Approximate central junction reference. Signed +X follows the Anna Salai arm toward Guindy. The upper Inner Ring–GST flyover, lower crossing, loop ramps and existing Alandur–Guindy metro approach are reconstructed using named road and station connections. Native centerlines, piers, lane-level merge endpoints and grade remain unverified. The standard-viewer tile 15/23684/15189 is absent from local cache. Earth terrain and generated-road replacement are pending.

## December 11, 2026 native review

The retained terrain and vector tile now support a fitted model candidate. Its four loops follow nine mapped elevated paths, and eight local handoffs meet the adjoining native roads. The [placement diagnostic](native-placement-diagnostic.json) records the captured candidate, exact feature masks and inherited grade errors on nearby native streets. Placement remains on hold until those grades can be recomputed and visually checked.
