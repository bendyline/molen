# Jorge Chávez Airport new passenger terminal geometry review

Reviewed December 11, 2026. The retained December 8 terminal outline establishes the built layout from the glazed main hall to the three attached concourses. The long northern wing, warm grey headhouse roof and pale concourse fascia remain legible across the authored tiers. See the [native placement review](native-placement-review.json) for the exact placement, public approaches and six settled World Explorer views. Commercial imagery references were removed on 2026-12-15.

The lower arrival pavement follows the native curb. The intermediate pedestrian deck joins the retained boulevard and the terminal doors below the upper departures deck. The upper deck's guardrails open at all three terminal links, and the lower curb and roadway pass beneath it.

| Check | Evidence |
| --- | --- |
| Source master | 6,763 triangles. Byte-exact regeneration passed. `sha256:fe41c01e798ae31e856cce4a04e81e5d6c7de4484efa6856ed672f99e6c4c045`. |
| Imported model | Molen hash verification passed. `sha256:d964cf1495dc5a6d49bd918011aa915e25e2a029b82a39cd2be69b5d70a67082`. |
| Skyline | 993 triangles. File hash and budget verified. `sha256:708cc110cac7e8962322e2e29ff6f4fb9baea21a4cae106e0d1bd4396b23349b`. |
| District | 3,467 triangles. File hash and budget verified. `sha256:30183573faee5127db6743b36623323c4099671ad7f15d5e11737d9089b7e539`. |
| Street | 6,763 triangles. File hash and budget verified. `sha256:9dfefc333609d7b8df2caa3d937906ff81b77ef0333957a3275c10f1a76bf0cb`. |
| Closeup | 6,763 triangles. File hash and budget verified. `sha256:9dfefc333609d7b8df2caa3d937906ff81b77ef0333957a3275c10f1a76bf0cb`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | Resized World Explorer overview. `sha256:4be0e70924ace9db239b6a2cee53e175da79f653ab98f6de87920f71ce3c18bf`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The exact building cutout covers two archived level-15 terminal fragments and 218 architecturally attached building parts. Independent airport buildings, the older terminal, taxiways, runways and apron remain present. The geographic source uses the retained footprint rather than the opening-draft dimensions.

The public approach elevations are model-fit controls based on the retained terrain and published public access levels. The exterior geometry represents the December 2026 snapshot. Fine cladding, fenestration and boarding bridge detail are simplified.
