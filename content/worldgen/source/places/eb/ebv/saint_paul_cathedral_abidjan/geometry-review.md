# St. Paul’s Cathedral geometry review

The oblique views check the inclined cross and seven cables against the broad blue-gray roof. The low camera checks the glazed forecourt elevation and canopy.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 904 triangles. Byte-exact regeneration passed. `sha256:a6cf5ceccdda7e22d7366e099de70b9938d56ea1e3f9db910d6f0b1b550dc60d`. |
| Imported model | Molen hash verification passed. `sha256:def064d460629723ddea6f15acb598169a3f814dff5e16a8b9df17584a0422e0`. |
| Skyline | 437 triangles. File hash and budget verified. `sha256:6a2a8cd1ea521c70d4b2fd5f693b10ae05c3207b5e8f607a5fc7996089429c90`. |
| District | 732 triangles. File hash and budget verified. `sha256:2801eb53ecec6fef9a099de56aa6751287ed936ad63735fda19938dc5987ff46`. |
| Street | 904 triangles. File hash and budget verified. `sha256:7c35931c277bb42b81403e5f61f56eaa3f07756921f2f7c4e44c800c8856ede9`. |
| Closeup | 904 triangles. File hash and budget verified. `sha256:7c35931c277bb42b81403e5f61f56eaa3f07756921f2f7c4e44c800c8856ede9`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:c043a8bee577df74446bf12ee51156346072d7e1124ed0b14b0d40261b99d95b`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

OpenStreetMap W331571796 identifies the individual church. The initial heading faces the documented northern exterior viewpoint, which records the camera looking approximately due south. Check the actual main entrance plane, pylon position and sloping plaza against the mapped outline and terrain.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
