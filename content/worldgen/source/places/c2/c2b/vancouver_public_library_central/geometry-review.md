# Vancouver Public Library Central Branch geometry review

Reviewed on 2026-12-01 from three exterior angles and at all four runtime detail levels. The elliptical outer wall, rhythmic windows, rectangular center and glazing canopy retain their distinct architectural roles. The roof gardens and open public arrival slot are visible from above.

Official architectural guide identifies the elliptical wrapper, multistorey central block, glass pedestrian gallery and accessible roof garden.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 384 | 1000 | 1 |
| district | 3450 | 4000 | 7 |
| street | 10500 | 16000 | 7 |
| closeup | 10500 | 64000 | 7 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:7f4b70d7a0d33934e29cb9304cad66a23474b55b66b2c6ed57d4535c043d5f1a. Runtime sha256:8704fc6103d7f05f61b27cd0b9c7678d476e0f834be4638ff459ccd280b094c9. Preview sha256:aa88a5d80aed3d9e8f7c26b2dbeabc93059201c23b3f1799ed79d5be7c84fd68. Geometry review sheet sha256:a06fa32f1f2b081f89c4c9aaacee28f8b42c041a9c09ac72529c9c1cd19a7e8b.

Published Library Square point matches the full block described by the official public library. The old Burrard Street building and Carnegie branch are different. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://www.mapofvancouver.com/attractions/vpl-central-library-map/)
