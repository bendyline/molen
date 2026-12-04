# Gocheok Sky Dome geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The arena review checks the swept silver roof and curved seams from above, the glazed band and the low concrete apron from spectator height. The exterior envelope remains consistent at each level. The field and spectator seating are outside the exterior preview scope.

The operator gives 67.59 m height. The roof section and exterior plan dimensions are estimated from ground and aerial views. The facility has a steel truss and membrane roof.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 656 | 1000 | 1 |
| district | 2366 | 4000 | 5 |
| street | 7212 | 16000 | 5 |
| closeup | 7212 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:5fb964e945b2b4fd2120ae33fa6a09cdd4365d55bc814f171798a1f03601ae27. Canonical runtime sha256:46c8938339c20f0baab4f79f3da202645a67675600fbfdd896352e11a4bca153.

The named OSM stadium way fixes the label point. Gyeongin-ro passes north of the venue, and Seoul identifies the elevated plaza approach from the riverside path east of the venue toward Gocheok Bridge. The draft faces the north frontage with a small easterly turn. Stadium footprint, precise heading and mapped overlaps need native verification. Native placement remains a draft pending footprint, elevation, overlap and live visual review. [Map feature](https://mapcarta.com/W258637347)
