# Holkar Cricket Stadium geometry review

Reviewed December 1, 2026. Inspected the taller southern pavilion, separate north media pavilion, six masts, colored seats and wicket from both shared-material orbits and an oblique source view. Rebuilt the east and west canopies along the curved rim so their support posts meet the stand.

| Runtime level | Triangles |
| --- | ---: |
| Skyline | 1,000 |
| District | 2,708 |
| Street | 3,772 |
| Closeup | 5,108 |

The generated master and all four runtime detail levels reproduced exactly. Geometry checks, shared-material bindings, asset file hashes, source and placement schemas, scene validation, and a 30-tick headless simulation passed. The offline views use the GLBs' portable material colors and a neutral flat ground plane.

The named pitch way supplies the wicket/playing surface center. The owner documents signed pavilion directions. The exact footprint, physical north alignment and ground elevations still require native review. Native map footprints, elevation and overlap review remain pending. The draft placement disables footprint replacement.

Master hash `sha256:7b2dc0f5ca8e4da8892d82de3fc532c47342128dbcfe4d283221bcf590939725`.
