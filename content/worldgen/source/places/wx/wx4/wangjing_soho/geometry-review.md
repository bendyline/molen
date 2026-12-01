# Wangjing SOHO geometry review

The overview shows three sloped peaks with separate silhouettes, continuous pale spandrels and darker lower glazing. The aerial view separates the broad northwestern and eastern towers and the taller southern tower around the central opening. Each runtime tier retains the three peaks and the crown leans.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors and geometry shading. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 14,004 triangles. Byte-exact regeneration passed. `sha256:57fc806d3d03ddd06ed3beeaeeb93adf00473be7207b9c1265b4147e38cfe66d`. |
| Imported model | Molen hash verification passed. `sha256:48cb687e10cf0bcf9d5b100303ec75e9ff69b65882ee00b5e7c44a50c8e8080e`. |
| Skyline | 912 triangles. File hash and budget verified. `sha256:1ec1e5290904298d9e2db02b05c6abf5f49da14f145ca497108f7fddcd62883e`. |
| District | 3,384 triangles. File hash and budget verified. `sha256:3a9f52898fe49023399018d402ff5082a34058b715988b41d01f3efac7b49212`. |
| Street | 14,004 triangles. File hash and budget verified. `sha256:eb34197bc414b17d67cfe3b7cb3791690dafeee6d75bd674d562cb690e99abfb`. |
| Closeup | 14,004 triangles. File hash and budget verified. `sha256:eb34197bc414b17d67cfe3b7cb3791690dafeee6d75bd674d562cb690e99abfb`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:cf928ca047d6231c803bf7b3e7351e49b3b90ab5b250567f3fbb657d7486f1c6`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The draft anchor lies between the three named OpenStreetMap building centers. The relative center positions use the three published points and the official site plan places the 200 m tower south of the other two. Terrain and individual facade footprints remain to be fitted.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
