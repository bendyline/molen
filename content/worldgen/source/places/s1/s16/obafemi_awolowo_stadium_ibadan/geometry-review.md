# Obafemi Awolowo Stadium geometry review

Reviewed December 1, 2026. Inspected the press grandstand, open bowl, pitch, track and seats from opposing WebGL views and the close seating camera. The two views preserve the offset grandstand and open playing surface. Venue geometry stops at the stadium perimeter.

| Runtime level | Triangles |
| --- | ---: |
| Skyline | 676 |
| District | 2,852 |
| Street | 4,144 |
| Closeup | 5,420 |

The generated master and all four runtime detail levels reproduced exactly. Geometry checks, shared-material bindings, asset file hashes, source and placement schemas, scene validation, and a 30-tick headless simulation passed. The offline views use the GLBs' portable material colors and a neutral flat ground plane.

Named stadium way 123139031 identifies the venue. The precise field axis, signed grandstand side, exterior footprint and pitch grade remain provisional. Native map footprints, elevation and overlap review remain pending. The draft placement disables footprint replacement.

Master hash `sha256:8e9fd0e87d6abce46d29b0659f486a2c068c0fcb9162dcf1a60fe20bd2d02364`.
