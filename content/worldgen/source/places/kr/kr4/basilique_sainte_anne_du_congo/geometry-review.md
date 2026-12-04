# Basilique Sainte-Anne-du-Congo geometry review

Reviewed on 2026-12-02 from three exterior angles and at all four runtime detail levels. Both front and rear material frames show the continuous green glazed roof, sandstone pointed entrance, low trefoil chapels and open spire. Roof material was revised to glazed tile after the first comparison. Native checks still need to fit the actual front steps, rear chapels and forecourt axis.

A local architectural account reports 85 m long, 45 m wide and 22 m under the vault. Recent press describes an approximately 80 m overall spire. Roof skin, chevet and porch envelopes are interpreted from photos.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 793 | 1000 | 1 |
| district | 1238 | 4000 | 5 |
| street | 2311 | 16000 | 5 |
| closeup | 2311 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Asset import, four detail level hashes and scene validation passed. District, street and closeup preserve the source shared-surface bindings. The local geometry views show the model colors. The shared material appearance at the site remains part of live review. Source sha256:df64a7e497c33bc0483bb06c3d047cc9e1a809584df8fe6e0c5326bfc04ea359. Runtime sha256:de9d5e67186db5b46ba15fb5de8544ab8f0a78de07bce29ec853845a3c149713. Preview sha256:bc75e730fafc13bd47a58c620c7de3d99edb93e3a011e79f6e433faa8dcbe18e. Geometry review sheet sha256:9916718b8dbd256702fdbbf4cfbb15e9579f613d627fe8d0fdefec02b7952e7a.

Use the named church envelope. Aim the pointed facade at the forecourt and verify surveyed orientation, transept bounds and entrance steps against the actual map geometry. Keep the registered placement in draft pending orientation, ground contact, footprint and overlap review in World Explorer. [Map feature](https://mapcarta.com/W50491968)
