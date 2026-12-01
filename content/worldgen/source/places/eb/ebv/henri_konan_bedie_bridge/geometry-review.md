# Henri Konan Bédié Bridge geometry review

The wide view verifies the continuous low profile and pier rhythm. Near-water, carriageway and shore views check the twin decks, individual pier pairs, markings and short abutments.

Reviewed the master from four cameras and each runtime tier from the pier-profile camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 7,380 triangles. Byte-exact regeneration passed. `sha256:5061f01ecef36ef27c827af0d2697b48e4a766dd949bf4d40f64ab0b7330be16`. |
| Imported model | Molen hash verification passed. `sha256:2d8efb52e60f8bfaac3418c3513104276b2d22a370a9df665ca16e1436ce407f`. |
| Skyline | 908 triangles. File hash and budget verified. `sha256:be6327a2346ef8085ffb5d2586bef4afffa8a3b54eb9e961fccad584493aab2d`. |
| District | 3,968 triangles. File hash and budget verified. `sha256:576a29fe73903e185eb1e40806cb99d8d4650ae1e6ee6f9720209b46ba35a36c`. |
| Street | 7,380 triangles. File hash and budget verified. `sha256:2f5bb53d449dfe2aed56bfc2b7a494798866df35dbc3268bb3820aaff4cd8b7f`. |
| Closeup | 7,380 triangles. File hash and budget verified. `sha256:2f5bb53d449dfe2aed56bfc2b7a494798866df35dbc3268bb3820aaff4cd8b7f`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:351eb5ba317ead09bc1e5ffa53c6fbcc84b03d58c18b42de45c3c725c86fbf41`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

OSM W371655658 identifies the physical lagoon viaduct. Independently published northern and southern points on the route establish a first-pass southeast bearing. The mainland toll route, dike and broader interchange extend beyond the model. Review the nominal sea-level datum, alignment, paired carriageway road cuts, both abutments and any drivable collision before replacing native roads.

The bridge is a sea-level draft. The lagoon surface is nominally Y=0. Native water, terrain, carriageway overlays, fit, and collision are pending.
