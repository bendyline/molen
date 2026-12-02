# Changchun Railway Station South Headhouse geometry review

Reviewed on 2026-12-01 from three exterior angles and at all four runtime detail levels. The southern station frontage combines large projecting pale canopy sections, recessed glass and a broad public entry. The north terminal and platform sheds are absent from the modeled scope.

The modern South Headhouse has recorded exterior photography. The bulk mass and frontage dimensions are visual estimates.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 424 | 1000 | 1 |
| district | 1312 | 4000 | 5 |
| street | 5156 | 16000 | 5 |
| closeup | 5156 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:5771a00e4efe24194939b7ce31afd75fd73ed3632667240bf737140dc282b85d. Runtime sha256:db935f5156485487cad4b8e872266f0783f130c0f5c75aea994e25187cbaa2c2. Preview sha256:7753d84206b977e1214d53e2eeb8f77c01b84111bbdc3808728f731693322ea3. Geometry review sheet sha256:df1da2b45d3fe8208ebd893f143b6f869b3d48daa8e89a9fcb222d7ca1a547c0.

Exact named south headhouse way is separate from the north terminal and the big waiting-room and tracks way. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://mapcarta.com/W234793960)
