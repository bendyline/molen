# UTEC vertical campus geometry review

From the Armendáriz side, the inclined ribs and projecting concrete levels shape deep shadows across the glass. The Barranco approach shows a progression of planted terraces. Viewed from the end, the sloping ribs remain separate from the recessed rooms and the public passages are legible.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 7,344 triangles. Byte-exact regeneration passed. `sha256:bb17e60205e2181fd498d6c8e61a7e332919f1a5a458e987c9c7235095ce4615`. |
| Imported model | Molen hash verification passed. `sha256:e271c58063b50fc6fb72a83947a524a6f1d19f412bffc4b6e66e0c41771c3ac4`. |
| Skyline | 672 triangles. File hash and budget verified. `sha256:171aaee015984bb77fa28ff515041ac05cb91c7ee0223bed2ca3653735111273`. |
| District | 3,384 triangles. File hash and budget verified. `sha256:4e46ac28423b69c9e033fbbae326da8eaa2e2d7f4af772a20e953e3050323684`. |
| Street | 7,344 triangles. File hash and budget verified. `sha256:89113af43c95417ecd8693ab7afc6723008fb40ed669f99cfd1bbc3542ebf327`. |
| Closeup | 7,344 triangles. File hash and budget verified. `sha256:89113af43c95417ecd8693ab7afc6723008fb40ed669f99cfd1bbc3542ebf327`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:cb8e38d1b7a23081a5600393c3cc168db0a8cdcb1f3b3aee6aa202983906bc24`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The architecture atlas and the named UTEC campus record locate the original 2015 building at the proposed point. Shell documents the open north frontage and terraced southern side. The initial south-southeast yaw uses the corridor suggested by the east-northeast original-block point relative to the neighboring mapped UTEC parcel feature. The surveyed outline and the height difference between the ravine and entrance remain pending.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
