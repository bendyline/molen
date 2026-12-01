# Xiamen Egret Stadium geometry review

Reviewed December 1, 2026. Inspected seven offline views. The asymmetric white roof, higher west crest, open red-track bowl, north and south openings and blue glazing read across distance tiers. Seating layout, spans between the roof ribs and glazed slots are simplified. Named stadium and cardinal source controls are documented. Native footprint width, site seating and browser capture remain pending.

| Runtime level | Triangles |
| --- | ---: |
| Skyline | 524 |
| District | 2,760 |
| Street | 5,442 |
| Closeup | 8,886 |

The generated master and all four runtime detail levels reproduced exactly. Geometry checks, shared-material bindings, asset file hashes, source and placement schemas, scene validation, and a 30-tick headless simulation passed. The offline views use the GLBs' portable material colors and a neutral flat ground plane.

The named OSM stadium outline anchors the isolated venue. The sourced higher west roof and south waterfront slot establish the signed cardinal frame. Exact native polygon and terrain require verification. Native map polygons, elevation samples and browser review remain pending. The draft placement disables footprint replacement.

Master hash `sha256:d5606f55c82b955ea9253c44cd33453a7b7c130ed13a283a6530cc050a7a0378`.
