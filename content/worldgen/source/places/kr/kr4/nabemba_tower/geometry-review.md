# Nabemba Tower geometry review

Reviewed on 2026-12-02 from three exterior angles and at all four runtime detail levels. All four detail views preserve the flared base and crown, narrowed central profile and vertical rib spacing. The continuous base transition was checked and the front bands were widened for the shared-material view. The podium outline and waterfront approaches still need native review.

The Council on Tall Buildings and Urban Habitat records 106 m architectural height and 30 storeys. Circular section radii and podium dimensions are facade-based estimates.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 808 | 1000 | 1 |
| district | 2514 | 4000 | 5 |
| street | 7920 | 16000 | 5 |
| closeup | 7920 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:4700e90d5cc4e8f14644787e635d199c7a3094a5bcf8df167828bc9a37af72dc. Runtime sha256:5bc3977f55b51b6f279ce9b0edffeb58973cdac525b2d758aa9ed4fee5eb2cb1. Preview sha256:09e43e7a133dccb5ccacba03cb0772b77fd2b598409fff2e314a4f06ba04064e. Geometry review sheet sha256:166ac14572fb958cfb6488aa04f93424572bef51961a77514b58749424dd1568.

The tower way fixes the location with the default primary approach toward the city. Match the base footprint, surrounding approaches and riverfront datum in the viewer. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://mapcarta.com/W153731486)
