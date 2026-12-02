# Yakubu Gowon Stadium geometry review

Reviewed December 1, 2026. Inspected the red and blue terrace sectors, turf and running track separation, covered spectator stand and mast silhouettes. Evaluated both full WebGL views and the cross-stadium close camera. The drafted bowl is the separately identified mapped stadium object.

| Runtime level | Triangles |
| --- | ---: |
| Skyline | 692 |
| District | 2,796 |
| Street | 4,164 |
| Closeup | 5,708 |

The generated master and all four runtime detail levels reproduced exactly. Geometry checks, shared-material bindings, asset file hashes, source and placement schemas, scene validation, and a 30-tick headless simulation passed. The offline views use the GLBs' portable material colors and a neutral flat ground plane.

Named way 178248319 identifies the stadium bowl and is separate from the differently named surrounding sports facility. The drafted pitch axis and signed grandstand side are approximate. Ground and overlap review remain pending. Native map footprints, elevation and overlap review remain pending. The draft placement disables footprint replacement.

Master hash `sha256:8b898f468c7eee28e3b49a70af9cb33c289bc5f2ccdd009374de9d6d38d14f09`.
