# Hôtel Ivoire geometry review

Lagoon-side, rear and elevated views check the distinct hotel silhouettes, connecting lobby and pavilions. The poolside camera inspects the low canopy, fin spacing and staggered pool edge.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 11,424 triangles. Byte-exact regeneration passed. `sha256:1dd0d590542408626c9fd933750fcf9641d267b70964209194219efc3e3929c6`. |
| Imported model | Molen hash verification passed. `sha256:76054559a19ef5f0ce5ab8fed1a634f5c90879488af88298877fd2c1793ec528`. |
| Skyline | 864 triangles. File hash and budget verified. `sha256:b85ee5be4e31622a06c4ae80410e804767352e041d08b91f7317826db7866262`. |
| District | 2,703 triangles. File hash and budget verified. `sha256:b13c9ea57347e4a7221e0bc7543eca64495f48e4f8438eef5f0c2dfce9a01516`. |
| Street | 11,424 triangles. File hash and budget verified. `sha256:87bf60c2acc5e96cb8542577bb6cb91b07e70a1c7dafe4a9e1cc3ad3dd704054`. |
| Closeup | 11,424 triangles. File hash and budget verified. `sha256:87bf60c2acc5e96cb8542577bb6cb91b07e70a1c7dafe4a9e1cc3ad3dd704054`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:2746e0296876806238c183f961dac7ce0dd4d06433d469c01ac4db3b5f9f3b27`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The model origin is the midpoint of the individual named hotel building W429058299 and the rooftop restaurant N4281809700. The latter is independently documented at the top of the 100 m hotel tower. The bearing follows that two-building line. The separately mapped Hôtel Ivoire garden lies on the outward side and fixes the sign. Review individual building outlines and the pool terrace’s grade in the native scene.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
