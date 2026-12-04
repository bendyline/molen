# Hefei Olympic Sports Center Stadium geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The views check the signed north rise of the tall west roof, low east roof, separate torch tower, open track, blue seats and radial outside supports.

An engineering installation report gives a 278 m canopy projection envelope. The architecture reference places the high west roof point at about 53 m and the torch at about 56 m. Precise secondary roof derivatives, spacing and surrounding grade are estimates.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 536 | 1000 | 1 |
| district | 3422 | 4000 | 6 |
| street | 9974 | 16000 | 6 |
| closeup | 9974 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:cb41449f30129c1ec4f1b34e6d40b2e6df9058122d37f0c5d025ddf0232c8bab. Canonical runtime sha256:5e8ad90f842f7c4cfd2ab4591b9cec5ba69b0b6e3a0571377ebfa9dab3e3316a.

The named OSM stadium way and published latitude agree. The construction and architectural sources place the two canopies on the east and west and establish the signed north-end roof rise and torch relationship. The adjacent training venue and independent natatorium are outside the model. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/W290171418)
