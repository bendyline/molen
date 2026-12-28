# Qingdao Citizen Fitness Center stadium geometry review

The 2026-12-27 revision fits both roof rings to OpenStreetMap relation 19986461 and replaces the approximate campus position with the center of its outer way. See [current review](qa.json) and [placement evidence](placement-report.json) for the revised stadium.

## Original draft review (superseded)

Inspected the helical outer shell and saddle rim from plaza and high oblique views. The open bowl, alternating gold and blue stands, blue track with lane markings and green football pitch remained legible at district and finer levels. Corrected stand and track surface winding before the final comparison. The views were rendered with CPU triangle depth, vertex colors and embedded material factors. Packed shared surfaces and native Earth placement await browser review.

| Model or evidence | Review result |
| --- | --- |
| Master | 11,148 triangles. Model extents 288.40 × 50.26 × 308.80 m in X × Y × Z. Deterministic rebuild verified SHA-256 `c11fac47f21693fd4e22d3b60b91e72242dc1b64732c4c1058a263a8858af083`. |
| Imported model | CLI import and file hash verification passed. SHA-256 `5c23d8f3cd0713fdb60b02c7590222fdaa117599f072b7bb6a9d7dd48c2ae5e4`. |
| Authored skyline and district | 912 and 2,544 triangles. Both passed geometry validation and visual inspection. |
| Street and closeup | Street has 11,148 triangles at 7 draws. SHA-256 `a1ae2e3dc8fc762e4696313f9b89d54e04ad047ba8b294217ec3fb60fec5c858`. Closeup has 11,148 triangles at 7 draws. SHA-256 `a1ae2e3dc8fc762e4696313f9b89d54e04ad047ba8b294217ec3fb60fec5c858`. |
| Portable scene | Bundle and scene validation passed. Preview ran for 30 headless ticks. |
| [Geometry preview](preview.png) | Whole-exterior CPU view. SHA-256 `767400492d5aba91f736f3338bb0c2893565a595407d7605ed99c3e38ad269db`. |

The draft placement is an approximate locality within the OSM campus way 966627394; the earlier Amap-derived point was withdrawn on 2026-12-15. Model +Z is approximately south toward the adjacent campus platform, with the field axis interpreted from the campus plan. Exact stadium polygon, surveyed bearing and z15 tile 27326/12841 are absent locally. Native field axis and raised-platform contact remain unverified.
