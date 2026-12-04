# Suramadu Bridge geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The whole crossing and central views check two tall concrete towers, multiple cable stays, the navigation span, upper transition spans and low repeating piers on both sides.

Indonesia’s public works book documents 5,438 m total length, 434 m main span, 30 m deck and 146 m towers. It also documents the unequal approach viaduct lengths and seven transition spans on each side. Vertical limits and shore alignment still need native checks.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 932 | 1000 | 1 |
| district | 3096 | 4000 | 3 |
| street | 8190 | 16000 | 3 |
| closeup | 8190 | 64000 | 3 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:89b6269b1b96aef6de4969135d1bf42908eee5ab1571707405e227fd58c5f752. Canonical runtime sha256:983da7aae7ad9ac04592a91835faf0c34b13435164cdca8319a9d8f9aabaeb14.

The named bridge way fixes the central crossing. A georeferenced Madura access-road survey supplies an approximate signed alignment north-northeast. The bridge is modeled to the operator’s total structural length, with shore connectors and exact landings still open. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/33146856)
