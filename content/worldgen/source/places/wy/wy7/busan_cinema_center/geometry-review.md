# Busan Cinema Center geometry review

Reviewed December 1, 2026. Inspected the two canopies, supported outdoor seating, urban foyer and lattice Double Cone in contrasting shared-material WebGL views and a close view from the plaza. The standby geometry preserves both roof silhouettes.

| Runtime level | Triangles |
| --- | ---: |
| Skyline | 908 |
| District | 3,988 |
| Street | 5,116 |
| Closeup | 6,200 |

The generated master and all four runtime detail levels reproduced exactly. Geometry checks, shared-material bindings, asset file hashes, source and placement schemas, scene validation, and a 30-tick headless simulation passed. The offline views use the GLBs' portable material colors and a neutral flat ground plane.

The project locator and mapped theater names establish this site. The global venue point does not independently resolve the exact two roof polygons or Double Cone grade. Local footprint and terrain review are pending. Native map footprints, elevation and overlap review remain pending. The draft placement disables footprint replacement.

Master hash `sha256:41dfcb103152b8e9c9f3882f8ce9b4d17296ccd53772de126c42bf58707c64b3`.
