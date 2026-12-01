# Abrehot Library geometry review

The approach and eye-height views check the seven columns, roof cantilever, glazed entry and warm side wall. The west side and roof views show the mapped rectangular mass and grade-reaching plinth. The entrance apron follows the retained terrain for the short distance from the stair toe to the forecourt.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

| Check | Evidence |
| --- | --- |
| Source master | 3,878 triangles. Byte-exact regeneration passed. `sha256:b8db307b229586f0bec7c4dcaec15e4e609651b1c5ff1ca38f55d5c0ba585f52`. |
| Imported model | Molen hash verification passed. `sha256:51b0536357e4ebbbd8ef55e8e028b1225dd15456b0b90013cface6d306de4141`. |
| Skyline | 624 triangles. File hash and budget verified. `sha256:5c1f5a1b26f21887a949adbedfb1def30cfa98bb4ca7347c574e54d404ae4f00`. |
| District | 2,572 triangles. File hash and budget verified. `sha256:22186165d1acbf0b07fe16dced7f517663f0f3652ebf565f0a94d808088ccedb`. |
| Street | 3,878 triangles. File hash and budget verified. `sha256:6592c9cffe39b0d18c0e5e713fcdc6ff38270dfa0fdb308075817ea36d309723`. |
| Closeup | 3,878 triangles. File hash and budget verified. `sha256:6592c9cffe39b0d18c0e5e713fcdc6ff38270dfa0fdb308075817ea36d309723`. |
| LOD recipe | `sha256:512544782597cc657fd1794035e03fbe46bf116cb841ec4b94d23f8d53021ed0`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. `sha256:7cce2eecd0850d8aedbe08d7ffaeba6655dbc2fe5b9fc830c1f1858a38cb5d88`. |
| [Preview](preview.png) | CPU review view. `sha256:4cddbc40eb302a15f3e93cffab3a960f7f18984eda833f33284c582446eaed8e`. |

The named OSM outline is 66.46 × 64.44 m. The east entrance opens toward the mapped pedestrian forecourt. Original Terrarium samples account for the change in grade from the rear footing to the broad entrance stair. The adjusted footing and the short contoured apron were inspected in World Explorer. The [native placement review](native-placement-review.json) binds the exact scene captures, placement, four runtime tiers and retained basemap and elevation archives to their hashes.
