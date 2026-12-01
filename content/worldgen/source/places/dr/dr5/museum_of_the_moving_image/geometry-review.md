# Museum of the Moving Image geometry review

The courtyard view shows the pale-blue triangular pattern, folded rear silhouette and dark glass base. The street view shows the window grid and new portal against the older loft. The aerial review shows both attached masses.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors and geometry shading. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 3,076 triangles. Byte-exact regeneration passed. `sha256:56d8a919077558711c0d8023c360142c910bce6d9c47052ce5e818a61232c935`. |
| Imported model | Molen hash verification passed. `sha256:11cbd14b95de0f3bb19a210516fa091711e40a2e0d98094e04ac15690a1db6a7`. |
| Skyline | 448 triangles. File hash and budget verified. `sha256:7c74a953026164ebdf8d8dacb73d8ec527dc1f6632198c907bf5c8ad30737257`. |
| District | 1,438 triangles. File hash and budget verified. `sha256:bf2cc0943f876d63036d230f53b8c2747147642faa30cfd5c1a8df183fd2a473`. |
| Street | 3,076 triangles. File hash and budget verified. `sha256:eda090e1cb4f635b2b7dfd3c071590b46b8f929ff3419d21c64979abee834242`. |
| Closeup | 3,076 triangles. File hash and budget verified. `sha256:eda090e1cb4f635b2b7dfd3c071590b46b8f929ff3419d21c64979abee834242`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:f9caa6edb8e7b9f03b544dbe1ddc6c6a24ee7f8ea00e8101416d51d1c31f8d8d`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The named OpenStreetMap museum node supplies the draft anchor. Museum address, public entrance and site accounts place the older loft on the 35th Avenue frontage with the addition behind it. The draft yaw follows the approximate street grid. Building footprint geometry and exact bearing remain to be confirmed.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
