# Shanghai Museum East geometry review

The street views show the projecting white marble hem above recessed panes. The overhead view shows the court and its rising curved walk. The west and east corners close along the same skirt lines and stay closed in the authored district and skyline tiers.

Reviewed the master from four cameras and each runtime tier from the overall camera. The offline triangle renderer displays vertex colors and geometric shading. Molen browser lighting and native Earth grade remain pending.

| Check | Evidence |
| --- | --- |
| Source master | 7,152 triangles. Byte-exact regeneration passed. `sha256:ad72136b8759f3434d1654a61ef6e90fba6f8fe086fd59dfeed49979ee61893d`. |
| Imported model | Molen hash verification passed. `sha256:dc931dac85479be53ec3804b60a1f82068406560ec32bc02bf0086b52cea3472`. |
| Skyline | 960 triangles. File hash and triangle budget verified. `sha256:fb2e8112db66635c8f5c5cdf3d5e5dde2ef30354da6997e9cc39a4ac64b9f495`. |
| District | 2,086 triangles. File hash and triangle budget verified. `sha256:832f5db9162037ed05de33203a5ccc371677749cf81839ccb054fe6e7bf967a2`. |
| Street | 7,152 triangles. File hash and triangle budget verified. `sha256:92c3099d7e46288461af2a2fb8c3545e0b4f31780387a0b161b742e49a3c8291`. |
| Closeup | 7,152 triangles. File hash and triangle budget verified. `sha256:92c3099d7e46288461af2a2fb8c3545e0b4f31780387a0b161b742e49a3c8291`. |
| Portable scene | Manifest validated and simulation ran for 30 headless ticks. |
| [Preview](preview.png) | CPU review view. `sha256:b8da9ec9483e44f1001b72c0d22bbe17d83d0cf1e8439ab68c5347cea1522c63`. |

The shared surface references were verified on the imported master and the district, street and closeup tiers. The skyline uses vertex color.

The draft geographic record uses the named OpenStreetMap way and documents the source of its approximate heading. This session has no retained standard basemap tiles or terrain grid over this footprint. The placement awaits a standard-map footprint and grade review.
