# Mode Gakuen Spiral Towers geometry review

## Geographic preview, 26 December 2026

The new model supersedes the draft and its native placement diagnostic. It follows the 15-vertex OSM street outline and uses the published height of 170 m. The three tapering wings turn around the central shaft. Four open photographs show the different roof levels, landing pad and diagonal glazing grid. See [qa.json](qa.json) for credits and the current hashes.

The southwest entry faces Sasashima. The apron follows way 54177362 with a 1.7% inset and suppresses only that mapped building. All 915 perimeter samples and 225 low vertices lie within a millimeter of the staged ground, with both elevation sources checked at the base. Sampled nearby footpaths clear the wall by at least 3.7 m. The viewer approach at 10.2 m is about 8 m above the open GSI bare-earth readings. The alignment is approximate and the terrain climbs steeply beyond the northwest corner of the grade.

The model check and byte-exact rebuild passed. Skyline, district, street and closeup use 856, 3,845, 11,219 and 11,219 triangles. The current review covers 39 browser images and eight terrain images. See [placement-report.json](placement-report.json) for the sampled heights and sources.

## Earlier draft

The two opposing views check that the tapered wings remain distinct around the core. Ordinary glazing bands and oblique lines read differently as the viewpoints change. The street camera checks the entry roof and the diagonal grid at the lower shaft.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 6,547 triangles. Byte-exact regeneration passed. `sha256:c83e945a9a8d460c01e16d32f62195034c8fafca7e959c865a7e8f1ac6fc6ae7`. |
| Imported model | Molen hash verification passed. `sha256:9ed1c09eeadddb144782009bf5da8affa929c7d39a44a78589adbce8ff582aa9`. |
| Skyline | 627 triangles. File hash and budget verified. `sha256:23ae9a50507dea340aba18b33840f0d9065245b15481a8e21bcc5862709fa555`. |
| District | 3,235 triangles. File hash and budget verified. `sha256:008bd772df99baa102be063162330e0decadd59bcfece79139bd826f09f1639c`. |
| Street | 6,547 triangles. File hash and budget verified. `sha256:d6cd36c9e7bb0931d0f9e4846ea8c1ca9c416e392f0a08a5f4edabba5c072983`. |
| Closeup | 6,547 triangles. File hash and budget verified. `sha256:d6cd36c9e7bb0931d0f9e4846ea8c1ca9c416e392f0a08a5f4edabba5c072983`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:2a63999b83ceca5d803ecc345fca0bcde98204e4065042fc7a0036f92f203955`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

OpenStreetMap W54177362 is the named school building. Japan’s MLIT places the building on the northeast corner of Sasashima intersection. The approach side faces southwest on the draft. The base street lines, exact lowest-wing orientation and local grade await native review.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
