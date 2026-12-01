# Cairo Opera House (Gezira) geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The forecourt and low approach views show the ordered entrances, recessed arches and stepped stone pavilions. The rear view checks the taller stage-house mass. Separate arts buildings and landscaped grounds are outside scope.

The venue describes a main hall with four seating levels. All exterior plan and detailed elevations are estimated from the national portal and published ground and aerial views.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 504 | 1000 | 1 |
| district | 1480 | 4000 | 5 |
| street | 1844 | 16000 | 5 |
| closeup | 1844 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:bd3de9b06d7d2c3b5c17fee8cff4ef24b4214362f462c27854f70614e31a6dae. Canonical runtime sha256:9286d1480d4e94dae306fde4af30a13efce35c0009071d85a85a4e26effab6dd.

The named Gezira opera campus relation and published visitor point identify the modern venue. The aerial view from north places the garden in front of the hall. The model uses a near-north bearing as an estimate. The main hall footprint and signed entry bearing need native verification. Native placement remains a draft pending footprint, elevation, overlap and live visual review. [Map feature](https://www.mapmasr.com/en/place/cairo-opera-house)
