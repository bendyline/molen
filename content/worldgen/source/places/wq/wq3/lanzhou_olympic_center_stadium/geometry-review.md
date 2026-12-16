# Lanzhou Olympic Center Stadium geometry review

Reviewed on 2026-12-01 from three exterior angles and at all four runtime detail levels. Twisting warm-metal roof sections and the red outer belt read from approach and overhead model cameras. The interior track and upper seating remain visible through the central oculus. No adjoining arena is included.

Regional engineering and tourism coverage document the single large main stadium and its rose roof. Plan dimensions follow the OpenStreetMap stadium outline (relation 10973916: round outer ring, oval roof opening) and pitch (way 789246089), with the long axis north-south as mapped. Track, stand, wall and base widths and the seat grouping are generic.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 674 | 1000 | 1 |
| district | 2898 | 4000 | 8 |
| street | 10604 | 16000 | 8 |
| closeup | 10604 | 64000 | 8 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:046cdc8ef22bda1435a1738be946288266a3c9b2f6153938ed1b9f748c95faf6. Runtime sha256:8555f704c8ad7b656c83441a7068cc0aa1d7c9326e96c9c2a6b67f0544d92df1. Preview sha256:de4a34cd664a370c72555c13870c460fc2839ae558bb9ea1eff947c31a01e2f2. Geometry review sheet sha256:02d882c718f7fd7d773992495521d5a5667eac5c88d724fa02e35777c370d85f.

Exact named stadium node identifies the open-air main bowl. Neighboring arenas under the same sports centre project are separate. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://mapcarta.com/N10945026303)

Commercial imagery references were removed on 2026-12-15. The plan was re-derived from the OpenStreetMap stadium relation and pitch: the bowl now runs north-south and the footprint is a 291 m round ring (was an east-west oval of 296 × 218 m). The new geometry has not been reviewed in renders.
