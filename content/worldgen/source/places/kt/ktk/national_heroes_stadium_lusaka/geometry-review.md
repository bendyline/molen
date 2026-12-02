# National Heroes Stadium geometry review

Reviewed December 1, 2026. Inspected the wave canopy, open seating, blue track and both concrete galleries at wide and street scales. An initial review showed the orange entrance frames were too faint. The revised source gives them distinct post-and-header geometry tied to the galleries. Inspected both revised shared-material WebGL sides and verified closed canopy edges, separated seating colors and continuous support.

| Runtime level | Triangles |
| --- | ---: |
| Skyline | 940 |
| District | 3,652 |
| Street | 8,964 |
| Closeup | 13,236 |

The generated master and all four runtime detail levels reproduced exactly. Geometry checks, shared-material bindings, asset file hashes, source and placement schemas, scene validation, and a 30-tick headless simulation passed. The offline views use the GLBs' portable material colors and a neutral flat ground plane.

Draft at the named stadium relation. Exact edges, signed pitch bearing, entrance grade and nearby overlaps still need native review. Native map footprints, elevation and overlap review remain pending. The draft placement disables footprint replacement.

Master hash `sha256:461bc3084ea16d6218d6572eb684ef12d347e49e832a3a06ecc87841468094d0`.
