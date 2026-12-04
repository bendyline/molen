# Gaddafi Stadium geometry review

The high views show the green cricket oval and its capped pavilion ends. The field-side view shows the glazed pavilion and tiered stands. Four floodlights, the two main end masses and the open field remain visible through the four levels.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors and geometry shading. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 7,810 triangles. Byte-exact regeneration passed. `sha256:d1a8be2c395167de1732d3ca8ba93ca06dd662b0965de6c26fc8e1937de69cc5`. |
| Imported model | Molen hash verification passed. `sha256:6e039dc8f3b543ad7517f4d35e196ff95142eb3a83daa88c499b5172a0d9cb41`. |
| Skyline | 828 triangles. File hash and budget verified. `sha256:84686119599f902ce0c6a8971a9eb6617728fa11b5ac138e2703cec22bbeb496`. |
| District | 3,528 triangles. File hash and budget verified. `sha256:d9281ee27ef82bb5169d0ccb64147b6a7518336d7f0f46690a126b4cb48aed94`. |
| Street | 7,810 triangles. File hash and budget verified. `sha256:dca7363d26d577a661a78e11c133642046c305007c167a251eb5018f630f87d7`. |
| Closeup | 7,810 triangles. File hash and budget verified. `sha256:dca7363d26d577a661a78e11c133642046c305007c167a251eb5018f630f87d7`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:36a578ad2d662fcec1dd709c794c5b7ec5eafee6f1fb8033896db21e06336f4b`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The named OpenStreetMap stadium way supplies the draft center. PCB and March 2025 drone imagery document the updated pavilions and open bowl. A separate PITB venue-side point informs the draft axis. Exact pavilion azimuth, outline and terrain require native fit.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
