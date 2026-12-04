# Tuti Suspension Bridge geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The side and approach views check pale portal towers, paired bowed main cables, hangers and short approach spans.

A Sudan University engineering survey reports 210 m main suspension span, two 50 m approaches, 20 m deck, 31 m tower height above ground and 35 cm main cables. Deck elevations and river context follow the visible bridge as approximations.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 728 | 1000 | 1 |
| district | 2052 | 4000 | 3 |
| street | 5136 | 16000 | 3 |
| closeup | 5136 | 64000 | 3 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:57374175b0823a216d0983e392c385ac2977f9fc626d0d0dc32c21f930fd333d. Canonical runtime sha256:0e445aff8a14948b21acabd5c4d21bf89bfd82b0ed35a6c5e8d7d95167379a40.

The independent bridge inventory puts the anchor near midspan. The OSM attraction node marks the southern bridge approach approximately 114 m away and gives a signed geometry baseline. It is not a bridge footprint. Exact tower footings, grade and abutments remain open. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/N4617489792)
