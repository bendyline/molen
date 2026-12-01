# Media-TIC geometry review

The southeast oblique checks the triangle field and southwest cushions in a common view. Key features at pedestrian height are the open entrance area, green bracing and stacked dark glazing. Reverse and overhead views check the separate glass walls and rooftop panels.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 2,880 triangles. Byte-exact regeneration passed. `sha256:c7b52ca52699a5985e2a94e0d0938007e8d5c9d77bd541f06c2d65c73a6f9c2c`. |
| Imported model | Molen hash verification passed. `sha256:05dcf953c405d46f0b1f6bbb24f8f765a3724696ea576dd673a38694d50ea155`. |
| Skyline | 828 triangles. File hash and budget verified. `sha256:d1578d296c3c7aa4e0bc9290e804a43696eb2f7d3c3dbbbd0d086faf5b64c347`. |
| District | 1,948 triangles. File hash and budget verified. `sha256:e99bfbc30708abc3e808584414537a59e066d03739b24c1f5f6c5456d685511d`. |
| Street | 2,880 triangles. File hash and budget verified. `sha256:85418f34c7c613c48db18b52a69a9d489b4f91337e8a6d6d38e3ad4af757c0c5`. |
| Closeup | 2,880 triangles. File hash and budget verified. `sha256:85418f34c7c613c48db18b52a69a9d489b4f91337e8a6d6d38e3ad4af757c0c5`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:5e54eca29201b0a5027eba6cf029d1029178cac391b206c61cf3b834dd5851da`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

OpenStreetMap W208429163 names the building at Carrer de Roc Boronat and Sancho de Ávila. The ETFE supplier and architectural record identify the two sun-facing façades and establish an initial southeast bearing for the diaphragm. A city directory entrance pin lies east of the named building reference. Exact block edges and face bearings require map and native review.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
