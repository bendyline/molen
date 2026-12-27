# Fosun Foundation geometry review

26 December 2026. Three [open views](reference-rights/sources.json) show the warm bronze crown and screens, darker glazed entrance and horizontal metal bands exposed at the balcony. The five lower bands step inward at equal intervals below the balcony. The three curtains now hang from the same rim and move out of phase by 0.075 of the perimeter in this static pose, leaving an opening between paired low points. Each has 225 sleeves. Their diameters and length range use published measurements. Setbacks, rim and roof height are approximate, using four tiers of roughly five meters above a recessed entry and a low roof cap. Current hashes and levels are in the QA reports.

## Earlier review

Inspected the whole exterior, plaza entrance, Bund street corner and roof. Settled World Explorer views show bronze-colored sleeves and their staggered hems against blue-gray glazing. Warm gray granite and the separate lower piers are visible beneath the gallery. The rooftop volumes and fixed curtain phase are approximate.

| Evidence | Result |
| --- | --- |
| Master | 14,868 triangles, six materials and a 41 × 22.85 × 29.5 m exterior above its floor reference. The concrete plinth extends 1.25 m below that reference. Exact rebuild passed. SHA-256 `2b38d5ecbb76384b3600d507c3d39b55c7c58b3fd1b132c9159f2612a3c4fea0`. |
| Imported GLB | Molen import and file hash verification passed. SHA-256 `7151ab7f16e55b695e695e4336c4aa706c25e7fa902e7157cd983c2d2a0616c4`. |
| Skyline and district | 868 and 3,544 triangles. Both authored versions were rendered and inspected. The district tier groups the screen into 153 thicker sleeves. |
| Street and closeup | 14,868 triangles each. Both retain the detailed master geometry. SHA-256 `226e6ba3e1e0b049511c777b7eb35c3a33c10326fb75187795161a9c870849a6`. |
| Portable scene | Scene validation and a 30-tick headless run passed. |
| [Preview](preview.png) | CPU whole-exterior view from the scene camera. |

Granite, bronze, painted metal, concrete and roof membrane use shared graph bindings with metric UVs. The master contains no private bitmaps. The package's registered runtime check follows import and source-index registration.

The reviewed west gallery follows the diagonal site axes. The corrected roof projection lies inside the mapped arts centre compound. A small grade correction and the extended plinth connect the entrance to the existing plaza. The settled entrance, Bund and elevated World Explorer views show one cultural venue with its neighboring buildings and mapped approaches intact. [Placement review](native-placement-review.json)

Commercial imagery references were removed on 2026-12-15. The rooftop terrace pavilion and two plant boxes are now generic and centred on the roof.
