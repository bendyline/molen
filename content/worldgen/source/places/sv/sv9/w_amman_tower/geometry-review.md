# W Amman geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. Three views check the outward-sloping glass edge and cantilever, the tall red reveal, the dark curtain wall and the limestone and glass podium.

The engineer gives a 12 m upper cantilever on a sloping frame and reports 37 stories. CTBUH gives 153 m; the map and other summaries give 150 m. This model uses the CTBUH height. Body and podium depths are estimated from built elevations.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 561 | 1000 | 1 |
| district | 3385 | 4000 | 5 |
| street | 13583 | 16000 | 5 |
| closeup | 13583 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:dd4e471de38daf65829ff74fddb8eac8bc5f7727995705a9a099ea6dde2bd013. Canonical runtime sha256:2d1193942e324179cdcb8eda10b63cce0d6a9e1f9922298f8bd6a913f3486af1.

The named hotel way identifies the W and separates it from Rotana Tower, 110 m north. The street-address pin is roughly 35 m east-northeast of the mapped W center. It provides a signed approach direction while the exact facade alignment and entrance curb require polygon and site verification. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/W909380543)
