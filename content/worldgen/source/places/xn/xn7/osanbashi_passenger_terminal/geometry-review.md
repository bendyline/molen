# Osanbashi geometry review

The December 10, 2026 offline review found that the earlier nominal apron stopped short of the pier ends, and the roof bridged the landside traffic plaza. The updated model preserves the open rising drive and its timber flanks. Four grass banks frame the public roof, and the stepped outdoor plaza descends toward the glazed hall. Narrow cruise decks sit below the roof edges. The updated runtime was inspected from offshore, on the landside approach, in the event plaza and beside the lower cruise deck in World Explorer.

The terminal is about 430 m long and 70 m wide. The pier trial is about 485 m long and 100 m wide from the retained OSM outline. The roof rises 15 m above the modeled 2.62 m apron. GSI observed apron elevations are generally 2.5–2.8 m, and the surveyed roof samples reach approximately 17.7 m. Individual folds, treads and glazing modules are generalized. [Operator guide](https://www.city.yokohama.lg.jp/lang/overseas/port/cruise/terminal_info.files/0010_20220104.pdf) · [Architect's project](https://www.farshidmoussavi.com/fmaprojects/yokohama-international-port-terminal-yokohama-japan/) · [GSI elevation tiles](https://maps.gsi.go.jp/help/use.html#dem)

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| Skyline | 942 | 1,000 | 1 |
| District | 2,054 | 4,000 | 7 |
| Street | 3,506 | 16,000 | 7 |
| Closeup | 3,506 | 64,000 | 7 |

Source generation repeated byte-for-byte. The source GLB SHA-256 is `22beda39cc6692fdb814843abef44d64a39e931ca00cee61dba3824b70ed7134` and the imported runtime GLB SHA-256 is `7f4ea5cebf5f8fd6bd20136010e36164bc72e5fa26b5ef053ffa0026be29d475`. All four runtime file hashes verified, the portable scene validated and a 30-tick simulation passed. The matched final event view shows subdued cool glazing, individual mullions and two door transoms. Triangle geometry and materials outside that wall compare equal with the previous build at all authored levels.

The trial uses end midpoints of the mapped pier, centered at 139.64775975° E, 35.45167862° N with local `+Z` pointing 33.28° clockwise from north. The modeled quay overlaps 99.77% of the mapped quay by intersection over union. The replacement covers the terminal building relation and three attached roof polygons. Independent buildings remain outside the replacement. The retained Terrarium values lie near zero across the pier, so the model provides the public apron at a fixed 2.62 m on the viewer's nominal sea-level datum. A 4.85 m entry strip follows the road across the abrupt Terrarium drop beside the pier. GSI samples hold near 2.5–2.8 m across this joint. The native approach view confirms the local contact. The harbor view preserves the fixed-pier outline and open water. [Terminal building](https://www.openstreetmap.org/relation/22416624) · [Pier outline](https://www.openstreetmap.org/way/504126759)

[Native review](native-placement-review.json)
