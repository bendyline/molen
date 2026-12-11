# Cineteca Nacional Xoco geometry review

## Native model and placement · 2026-12-10

The canopy is centered on the elevated mapped roof, 51.4 m from the venue marker. Its 75.4 degree bearing faces the eastern lawn. The scoped court and southern walking grade tie to Mapzen terrain at a 2,248.2 m model datum. The cutout removes the generic canopy and the two modeled southern halls while preserving the northern halls and campus.

Rojkind’s daylight photographs show a pale folded lawn edge and varied triangular openings beneath a clear weather layer. The final model adds the deeper outward-facing fascia and separate translucent skylight, and shows the southern balcony supported by wall-mounted brackets and entered through visible doors. The native lawn and south path remain open.

The [native placement review](native-placement-review.json) records four baseline fit views, two detail views and the final exterior recheck. Source generation and targeted import verified 751 skyline, 2,687 district and 9,543 street and closeup triangles. The [summary preview](preview.png) shows the final lawn-facing canopy. Court elevations and balcony details are visual fits to the native map and published photographs.

## Standalone model review · 2026-12-01

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The court view shows daylight through constructed triangular apertures and under the folded white canopy. The aerial view checks its connections to the cinema wings. The adjacent theaters and the plaza are included only where they establish the canopy context.

Architectural Record describes a 120 ft long canopy. The continuous roof edge and openings follow the architect’s design and project views. Site limits and individual cinema blocks are reduced estimates.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 812 | 1000 | 1 |
| district | 2732 | 4000 | 6 |
| street | 9668 | 16000 | 6 |
| closeup | 9668 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:c057524a909478db47983944c4ad09767ed59ea18cf4f585e337fb0680064ce0. Canonical runtime sha256:72e4a839bedb5d63e04e6af2590a241e71f3b303278797440d0da7c495dbc7e8.

The named Xoco campus cinema node anchors this draft. Architecture coverage identifies the roof trade between the original and new cinemas and the lawn toward the east entrance. The canopy center and polygon need independent map checks. Native placement remains a draft pending footprint, elevation, overlap and live visual review. [Map feature](https://mapcarta.com/N1156051110)
