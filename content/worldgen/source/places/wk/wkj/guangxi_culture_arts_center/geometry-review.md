# Guangxi Culture and Arts Center geometry review

Reviewed on 2026-12-01 from three exterior angles and at all four runtime detail levels. The three individual halls and white open-slatted waveform roof remain distinct at close and far distances. In the approach view, the canopy and its supports are visible above the plinth.

Engineering account gives 214 m by 206 m roof dimensions and 50.75 m opera house height. Organically slatted skin connects three separate halls.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 362 | 1000 | 1 |
| district | 2030 | 4000 | 5 |
| street | 5778 | 16000 | 5 |
| closeup | 5778 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:c29d5b0842b6dadbc464c05f0f8dfd77cb500db3d94b65dd36fbfe34e2fbc5bc. Runtime sha256:7f780dd9e66ca64314648b66cbceb570c79f7390c4cb1b2a0bf39bb5086c2d5a. Preview sha256:a91d94c90caa7564ae2c8683b9b0a324febbdc69d101eff5211b9036732b1972. Geometry review sheet sha256:8e192d6fe2f627e2a642d9118fd7f25b5c34a674ff458aeaecdc953cd374db20.

The named art center polygon on the Yong River identifies all three halls as one built ensemble. The current source covers the public plinth, individual halls and common roof only. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://mapcarta.com/W819620330)
