# Thyssenkrupp Quarter Q1 geometry review

Direct and oblique views show the glazed atrium between staggered silver office blocks. Eye-height and elevated views check the recesses, internal bridges and the lateral louver rhythm.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 12,676 triangles. Byte-exact regeneration passed. `sha256:2970cba324b262c163265af2904d8e0eacd659d3cedc6d23f3eef4f7c707dc28`. |
| Imported model | Molen hash verification passed. `sha256:11777501920c6ccd371ed124dbc460d2650cc2def224b723b9fbcee74aef32cb`. |
| Skyline | 780 triangles. File hash and budget verified. `sha256:4faafe45fd3512c2cc2d0ad118066e4caf2eb14b01e35bdcd791d85f73d56156`. |
| District | 3,552 triangles. File hash and budget verified. `sha256:bd3b2dadccdf38d318da820879f7e236c5358d59f8ef356e5e336cd6b93a3d63`. |
| Street | 12,676 triangles. File hash and budget verified. `sha256:cc646f00a8b9146a64f673ef6d036c25a6e27772ea773a2f24e8f164408862f4`. |
| Closeup | 12,676 triangles. File hash and budget verified. `sha256:cc646f00a8b9146a64f673ef6d036c25a6e27772ea773a2f24e8f164408862f4`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:44f6798aaf8ef6b93ff562c74a5bbcbe5813ac013d0ac0f5bae99087f1566f6e`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The Ruhr industrial heritage route publishes exact Q1 coordinates rather than the campus entrance. The owner’s site map and contractor identify south-facing landscape glass and the central water axis. A dated façade observation from a geotag almost due south corroborates a nominal heading of -0.01 radians. Check alignment against native outline and ground grade.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
