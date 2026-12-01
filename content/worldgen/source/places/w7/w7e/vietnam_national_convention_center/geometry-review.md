# Vietnam National Convention Center geometry review

The water-plaza and rear oblique cameras check the wave profile from the low eaves to the high central crest. The entry view inspects the soffit, glazing rhythm and shelter beneath the broad roof.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 6,822 triangles. Byte-exact regeneration passed. `sha256:5999e36a7da16bb7e6e8c1f69038c10f296955941d2562c349a16666d120a929`. |
| Imported model | Molen hash verification passed. `sha256:a1dd67297dddec45f6ff6110018c1d29752e7ba75a46c7c5147a4480a767743c`. |
| Skyline | 646 triangles. File hash and budget verified. `sha256:f0064894c6055fa66dc44ca2d3ce4cd31355907373c4ce0c58fd342d6e9f27cd`. |
| District | 3,198 triangles. File hash and budget verified. `sha256:1a706d3255b39af8e20753b6c9062330f4b5373f3ca3aeae6fc231dc66807464`. |
| Street | 6,822 triangles. File hash and budget verified. `sha256:8ba8910c2e4e9c5e3f9627545191484873b79f1fd08184ca50c4a2312927ba2e`. |
| Closeup | 6,822 triangles. File hash and budget verified. `sha256:8ba8910c2e4e9c5e3f9627545191484873b79f1fd08184ca50c4a2312927ba2e`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:9049ea0d94161ea8beb512c170208f7301711694942884a3224efbb975470f38`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

OpenStreetMap W208251764 identifies the exact convention building rather than the much larger convention precinct. The working 0.670 radian heading follows the line from the named building center to the published Gate 1 location. Confirm the roof, arrival axis, pool geometry and grade independently against the live scene.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
