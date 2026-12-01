# Yangsigang Yangtze River Bridge geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The full-span and tower views check the double yellow decks, open Warren diagonals, H-portal towers, continuous catenaries and vertical suspenders. Approach viaducts beyond the modeled cable anchorage limits require separate site fitting.

Engineering publications report a 1,700 m suspended navigation span, 465 m cable backspans, 28 m cable spacing and 32.5 m double deck width. The published 4,134 m route includes additional viaduct approaches. The model covers the central span and backspans to their anchor structures. Tower envelope, abutment/foundation elevations and connection levels remain interpretive.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 968 | 1000 | 1 |
| district | 2744 | 4000 | 3 |
| street | 7724 | 16000 | 3 |
| closeup | 7724 | 64000 | 3 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:73ceab380c9c5bee3e6762b7b1f18eff807663723145ef0f26ce14e5d1f7d149. Canonical runtime sha256:28b95b1ddb60093710865a80cc5d47ea90196719f9fb115594316c5f9a6f22d0.

The public OSM bridge center and separate Bridgemeister point lie on the crossing axis about 480 m apart. Placement anchor uses the OSM label center and the signed heading follows their alignment toward Wuchang. Tower bases, bank abutments and river clearance require geographic checks. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/W1060275316)
