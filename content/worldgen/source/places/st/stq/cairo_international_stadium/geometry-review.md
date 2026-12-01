# Cairo International Stadium geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The high and inside views show an open seating bowl, pale perimeter, blue oval track and football markings. The low view checks the uncovered outer stands and localized canopy. Detailed spectator fixtures and surrounding grounds are outside scope.

The Cairo portal identifies a 75,000-seat Olympic stadium. Track, seating, field scale and canopy geometry are approximate from archival aerial views.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 812 | 1000 | 1 |
| district | 3072 | 4000 | 6 |
| street | 8452 | 16000 | 6 |
| closeup | 8452 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:493e01f262d0f6f2587c9c1b132ce215aab3a8e17c897499d956b2b6efd14788. Canonical runtime sha256:eccff73ec373a2eb3cec9b276aa57435256493af53464c0ce79244b45c34cf77.

The named stadium way is the draft anchor. An adjoining stadium way label [31.31212,30.06906] falls about 7 m west. Footprint and signed field axis need native confirmation. Native placement remains a draft pending footprint, elevation, overlap and live visual review. [Map feature](https://mapcarta.com/28168648/Map)
