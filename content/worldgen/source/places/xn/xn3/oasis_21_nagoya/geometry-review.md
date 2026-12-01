# Oasis 21 – Spaceship-Aqua geometry review

The roof plan checks the long oval outline and separates the glass promenade from the water basin. The ground and below-roof views show its slender framing and four leaning columns around the sunken plaza. Each tier preserves the open center and the two public levels.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors, geometry shading and approximate glass opacity. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 4,028 triangles. Byte-exact regeneration passed. `sha256:69b680f01ffa08f8f9cbe1181ceb3b34df523484ff1fb2031c60db1fc09fbf5f`. |
| Imported model | Molen hash verification passed. `sha256:51d2ac947522331da77707543e9725d01abfd54cbc61177d0a1a2e6b1b700775`. |
| Skyline | 768 triangles. File hash and budget verified. `sha256:39a391054d0d89b6be8dc20c423c3cfec3e841c0cedb418c9e936218b33d831d`. |
| District | 2,362 triangles. File hash and budget verified. `sha256:9f00e38bdb0223e6ec7c0fa1962485fc976b9c6116e386b3e0a0f5f3b69794a2`. |
| Street | 4,028 triangles. File hash and budget verified. `sha256:3aa7dc681b181ffd77b6efa0dcdc2f78976626c75b049adf335b02c4bd62b2ea`. |
| Closeup | 4,028 triangles. File hash and budget verified. `sha256:3aa7dc681b181ffd77b6efa0dcdc2f78976626c75b049adf335b02c4bd62b2ea`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:a0a2fb81ea49ca63692454019b24856d7ba1e125ddf9a40083f84d080d0a03c0`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

OpenStreetMap W230302740 identifies the Oasis 21 park and bus complex. Its center provides the provisional roof anchor. The municipal plan shows the elongated roof running north-south. The official section places Hisaya Odori and Central Park to the west and Aichi Arts Center to the east. The park-level terrain contact is local Y 8 above the plaza. Check the exact canopy center and terrain visibility of the sunken plaza in native review.

The GSI terrain probe registers 13.54 m at the draft anchor and 12.95–13.58 m around the perimeter samples. The flat grid cannot resolve the interior plaza level. Native vector fit and visibility of the plaza remain pending.
