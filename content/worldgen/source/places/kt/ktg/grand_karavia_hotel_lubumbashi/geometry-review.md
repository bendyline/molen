# Grand Karavia Hotel geometry review

Reviewed on 2026-12-02 from three exterior angles and at all four runtime detail levels. Both shared-material views show the three-storey horizontal volume, glazed bands, stone piers, and separately articulated arrival canopy and rear hospitality wing. The draft uses the mapped building rather than the operator routing point after comparing the nearby hotel node. The street approach and lake-side terrace grade remain open.

The long three-storey mass and estimated 84 by 43 m hotel footprint are interpreted from facade photography. Model covers the main building and immediate terraces.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 576 | 1000 | 1 |
| district | 696 | 4000 | 5 |
| street | 970 | 16000 | 5 |
| closeup | 970 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:dd48f4cb314c89b911f20d3eb02a3f8dd989ae16b227642f3d4e6e815ba815f2. Runtime sha256:054dbbde39165ca12be3d2415b62176d394b65ace562f0dbd3b9baeccb02504d. Preview sha256:0a92c6e34e79aae59e615e22c6517136c40b20669450698b9a273ca041eaf87b. Geometry review sheet sha256:5336745279507de2aed3cd24b7f1b19c28b211f0bfcdc17d623e38a1a734828a.

Stage against the named hotel building way and independently tagged point, which agree within 15 m. The operator routing GPS is roughly 400 m away. Resolve the building as opposed to access mapping and verify shoreline axis and terrace extent before placement. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://mapcarta.com/W52173055)
