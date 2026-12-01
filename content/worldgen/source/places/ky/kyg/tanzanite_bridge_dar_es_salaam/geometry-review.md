# Tanzanite Bridge (New Selander Bridge) geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The side and elevated views check all five white tapering sails, individual cable fans and the crest of the coastal deck. The near view checks pier contact and stay termination along the girder.

The Institution of Engineers Tanzania reports 670 m extra-dosed structure in spans of 85 + 4 × 125 + 85 m, 20.5 m deck and 360 m of approach bridges. Vertical dimensions follow the built photographs as estimates. The course of the land approaches is generalized.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 582 | 1000 | 1 |
| district | 2214 | 4000 | 3 |
| street | 4264 | 16000 | 3 |
| closeup | 4264 | 64000 | 3 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:f67c4585328c3cbf0dde8635113bd25e6b76a69abff74b4e1e3785d6229fac8f. Canonical runtime sha256:ee4d24c4b216469a1ddf60c4f3dbae2408502a958d8435dba2878c7014d684c6.

The new bridge is separately mapped from the original Selander Bridge. The two named publications give distinct in-span reference points on a south-southeast to north-northwest crossing. A geotagged road photograph from the north end supports the signed approach toward Coco Beach in the ministry description. Native tower controls and road transition remain open. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/W890224450)
