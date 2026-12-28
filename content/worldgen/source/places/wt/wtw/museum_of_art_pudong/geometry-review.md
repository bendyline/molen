# Museum of Art Pudong geometry review

The 26 December 2026 revision uses the [open photographs](reference-rights/sources.json) and [mapped outline](https://www.openstreetmap.org/way/803292747). The river photograph shows the dark mirror fronts and a pale approach on the south side. In the east photograph, the wall is about 500 pixels wide and 175 pixels high. The attached shaft spans about 90 pixels and rises another 115 pixels. With a mapped 67 m east wall and published main height of 30 m, estimate a 12 m wide shaft rising about 18 m above the parapet. Its top is at 46 m. The signal tower on the far side is separate. The sign graphics are omitted. Window positions are rounded proportions of the east photograph. Roof boxes, stone palette and glazing tints are estimates.

Use the [published 53 m length](https://www.meet-in-shanghai.net/en/news/new-museum-of-art-pudong-opens-on-july-8-955580/) for the pedestrian bridge and the mapped notch beside the mirror facade as a starting point. The [waterfront path](https://www.openstreetmap.org/way/495006340) crosses local X 60 m near Z 82 m. Estimate a 3 to 4 diagonal from the notch toward this stretch. The 7 m clear width is roughly the notch length. Start at the bottom of the first 6 m gallery opening. Allow a gradual 1.9 m fall on the deck and about 30 rises of 18 cm to descend to the retained waterfront grade. These are estimates. The subsequent QA and placement reports cover the revised geometry.

## Prior checks

| Check | Result |
| --- | --- |
| Source master | 1,060 triangles. Exact-byte rebuild passed. SHA-256 `ee0abfbdaf9021a73ef3a1eb59447b1adb649360f61c2f8b799db90621adfe34`. |
| Imported master | SHA-256 `261845d0c02654ee0aac6c88ee561e3077704041aad02351adffc6312475420f`. Four runtime levels passed Khronos validation and the strict medium-fi audit. |
| Bridge surface | Eleven downward probes per runtime level found the upward-facing deck or landing treads at the intended height. The deck's projected enclosure clears all 37 nearby mapped building fragments and the mapped water. |
| Browser views | Four portable turntable angles, three initial graded native views and two final native views were inspected. From the Huangpu the two recessed glass bands remain distinct. The bridge surface and its side door are visible from the approach. |

The archived PMTiles exterior has 16 distinct corners and anchors the 30 m museum. Bridge support, thresholds, roof and glazing details are exterior approximations. Local grading clears the terrain from the lower south facade and allows the bridge stairs to meet the waterfront path. See the [native placement review](native-placement-review.json).
