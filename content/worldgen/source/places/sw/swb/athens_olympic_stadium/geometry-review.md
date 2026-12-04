# Athens Olympic Stadium geometry review

Reviewed on 2026-12-01 from three exterior angles and at all four runtime detail levels. The paired steel arches, broad curved roof wings and open bowl read in both exterior views. The local top perspective shows the field and track. The four foundations and native approach elevations require placement verification.

The engineer records a 304 m span and 72 m highest point for the double steel arches. The operator gives a 105 × 68 m playing field. The usual running track dimensions and seat risers are interpreted.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 872 | 1000 | 1 |
| district | 3912 | 4000 | 6 |
| street | 6920 | 16000 | 6 |
| closeup | 6920 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:6a785203e5c9159793e316aac67139904aa11adac7aa76d57d7377aa3a102f9a. Runtime sha256:c178eb10f5fcb7576768143216788769eb5c7b6102db734e7f535f0acffd0344. Preview sha256:e3f5932480e3a12c4d80a890f0bcde19913543f7f835c1eeb4ac6f1a3dedef73. Geometry review sheet sha256:44c0c446cee34e1f307a14f93ea24e29415ca5d9580be9c6c1aa41cf92e19227.

Documented Spyridon Louis stadium point in Marousi. This asset covers the bowl and main Calatrava canopy. Place the four foundations against the stadium map and the external plaza. The adjacent Velodrome and leisure structures are outside scope. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://en.wikipedia.org/wiki/Olympic_Stadium_(Athens))
