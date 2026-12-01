# Hanoi Museum geometry review

The oblique views check four increasing setbacks and an occupied-looking base under the largest slabs. The aerial view checks the pinwheel skylights and the foreground illustrates the shallow garden pools.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 3,592 triangles. Byte-exact regeneration passed. `sha256:ce53445b9268a3092ca5a3bf0965cda9044531cb0547c0c4bf2b2c2f7543c9b4`. |
| Imported model | Molen hash verification passed. `sha256:97ead5d67e24c421c6f7ca8b77da6b8b96bf393841566e6ead40c659eebb40a0`. |
| Skyline | 484 triangles. File hash and budget verified. `sha256:bf20503cbe09f4f3aa81888bda695359089c188614d62372f103c5b810e3c9d1`. |
| District | 1,992 triangles. File hash and budget verified. `sha256:620f688bb3dae39425944260328354718c7cd6295a2fdb7c963d68935e505dbe`. |
| Street | 3,592 triangles. File hash and budget verified. `sha256:4403e84b23ceb767a8ed2151376590cdc79d4c1d3c3776bbf905fb98a72192a4`. |
| Closeup | 3,592 triangles. File hash and budget verified. `sha256:4403e84b23ceb767a8ed2151376590cdc79d4c1d3c3776bbf905fb98a72192a4`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:d84deab0abb541e308b74487c8751a8185f49d5158173f0af7f62b66055b42cc`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

Use the building outline W208255133 in Mễ Trì. Wider museum references disagree by about a block, so the named mapped building supplies the model origin. The square is provisionally south-facing, with native bearing and individual basin locations pending.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
