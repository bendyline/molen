# Aalto Theatre geometry review

The park-side views check the curved granite volume against staggered wings and the low entrance canopy. The rear-oblique view checks the inclined green copper roof and the stagehouse within its profile.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 1,771 triangles. Byte-exact regeneration passed. `sha256:99ba10623b1a25489326ecfd53b2b4f724edcce3f005a0749a4ed22ee9ac6d7f`. |
| Imported model | Molen hash verification passed. `sha256:862e7822fecd354535ff33a8f3cd2076199a0fc3f94d9d50edf5000ffcb06486`. |
| Skyline | 275 triangles. File hash and budget verified. `sha256:347542ff991683641630ed2c999b6be81ff912ed091f5ce6a3c2a2f8e83a54ef`. |
| District | 1,076 triangles. File hash and budget verified. `sha256:b07de76c7db50752ec6d21c159c3087207962603fa5484f720ef7196a4519a30`. |
| Street | 1,771 triangles. File hash and budget verified. `sha256:9bd27b9c0e47cdcbc3cead2af9d23af02b0d0d720d07551cf3cf11530ef77752`. |
| Closeup | 1,771 triangles. File hash and budget verified. `sha256:9bd27b9c0e47cdcbc3cead2af9d23af02b0d0d720d07551cf3cf11530ef77752`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:b39db8e07152d86d29e8b3662681e43a484519a099a151fabac5a10dd32c4591`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The named Aalto opera house uses OSM N280397516, corroborated by GeoNames 8629694. Baukunst NRW and a published aerial site reading locate the main entrance at the northwest corner. The first-pass heading follows the local bearing from the theatre point to the documented northwestern Stadtgarten photograph. Check the curved north and west walls and canopy against the native building outline.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
