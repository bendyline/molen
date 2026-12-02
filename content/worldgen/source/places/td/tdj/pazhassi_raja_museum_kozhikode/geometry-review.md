# Pazhassi Raja Archaeological Museum geometry review

Reviewed December 2, 2026. Inspected the two final shared-material WebGL views for the continuous hipped roof, deep shaded veranda, central steps and smaller rear windows. The cream plaster walls and terracotta roof remain distinct and the veranda posts reach the raised plinth.

| Runtime level | Triangles |
| --- | ---: |
| Skyline | 520 |
| District | 976 |
| Street | 1,924 |
| Closeup | 1,924 |

The generated master and all four runtime detail levels reproduced exactly. Geometry checks, shared-material bindings, asset file hashes, source and placement schemas, scene validation, and a 30-tick headless simulation passed. The offline views use the GLBs' portable material colors and a neutral flat ground plane.

The named building polygon identifies the main museum. Its adjacent art gallery and visitor grounds are outside the model. Native surrounding geometry, grade and signed placement still need review. Native map footprints, elevation and overlap review remain pending. The draft placement disables footprint replacement.

Master hash `sha256:45fb2db2ced97218ddb4856a5921eca7f270d6a7c7b89dae49705ba24b61c830`.
