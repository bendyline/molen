# Benjamin Mkapa National Stadium geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The aerial and entry views check the continuous oval canopy, blue and yellow seating sectors and open track around the football field.

Temeke reports a 105 × 68 m football pitch. Operator and municipal views show the continuous segmented canopy, track and tiered bowl. The stadium heights and exterior perimeter are medium-fi estimates.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 642 | 1000 | 1 |
| district | 3184 | 4000 | 6 |
| street | 13326 | 16000 | 6 |
| closeup | 13326 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:5515f0d63059c672b2c7761ffbf20de90235266aabfe66bca47710610a8f94bc. Canonical runtime sha256:a74fa2796f0dabfa0effc34fd6c038d74af56f5b22499b9be1a5df2687dfc0bd.

The named leisure stadium way is distinct from Uhuru Stadium roughly 260 m south and is corroborated by the host municipality. The draft uses the stadium center and leaves signed pitch and entrance orientation open. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/W665368011)
