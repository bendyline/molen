# TEDA Football Stadium geometry review

The aerial views show the continuous pale oval roof and the rectangular football pitch within it. The entry view shows the stair and diagonally framed canopy. The oblique view verifies that the bows and stays rise above all seating tiers.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 6,308 triangles. Byte-exact regeneration passed. `sha256:87a6bdcbdf92c14d5e6f265ddb458ffea35aec08a20009ca390a49559def285b`. |
| Imported model | Molen hash verification passed. `sha256:0b8188d75f1c0f814e24078237f66b4d8b21a5b10fb4e36f848fa3b3ef37de75`. |
| Skyline | 844 triangles. File hash and budget verified. `sha256:e36751ffd3e97f0a691b6dee411faadcb36c5ca0320bb1594b5b924ba2f266d3`. |
| District | 3,184 triangles. File hash and budget verified. `sha256:a26c114b5583ba99277bd2c935171a81446798d2929f9df9a362f8375c0d6e17`. |
| Street | 6,308 triangles. File hash and budget verified. `sha256:372889cef6201f9aded312d12bb7ae78c466c59de296f0ff1c788f06c59ba500`. |
| Closeup | 6,308 triangles. File hash and budget verified. `sha256:372889cef6201f9aded312d12bb7ae78c466c59de296f0ff1c788f06c59ba500`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:711b8657a23b12b515347bfc2e3804150414719f9ff66378456a13726179019d`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The named stadium way supplies the draft center. The described stepped entrance facing the light rail and the mapped station east-southeast inform the provisional bearing. The pitch azimuth, swept footprint and grade await native verification.

The native placement remains a draft. This session has no retained standard basemap footprint or terrain grid for the site.
