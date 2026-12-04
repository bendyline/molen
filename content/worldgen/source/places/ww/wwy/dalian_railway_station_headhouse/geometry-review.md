# Dalian Railway Station Headhouse geometry review

Reviewed on 2026-12-01 from three exterior angles and at all four runtime detail levels. The public plaza view shows the tan horizontal wings, curving raised central clock block, low entrances and blue glazed bands. The opposite view shows the headhouse roof and rear wing massing. Separate rail sheds and later station structures are outside the asset.

The 1937 postcard documents the massing. Historical and modern views confirm the disposition of the low wings and taller clock block. Exterior section heights and bay sizes are visual estimates.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 516 | 1000 | 1 |
| district | 1656 | 4000 | 5 |
| street | 3180 | 16000 | 5 |
| closeup | 3180 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:adeed4a5874b1f0e86817f6100e07d682ee23767d717898d250703913934c0a4. Runtime sha256:f50ae6853f73c411f5a4724ad2f9f55e7603989056af7133ae0a69d342150f9b. Preview sha256:50f351cdb8d82a150994014ed2582f2670480fcbb714bfb49f617ebd6fe54217. Geometry review sheet sha256:413b4dd6fac6880936ba33cac9cc5018be7362844bd2855cb3faa1f9946caa47.

The OSM train-station building at the south edge of the full rail precinct is the historic passenger headhouse. Station nodes, adjacent landmark names, platform sheds and the metro do not control this footprint. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://mapcarta.com/W219032855)
