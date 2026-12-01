# The Leonardo geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The full and elevated views check the rectangular shaft, stepped crown and vertical flank structure. The Maude street-level view shows the light structural podium and recessed dark glazing. The architectural height follows CVU and the supplier figure is documented separately.

The model uses the Skyscraper Center’s 227.9 m architectural height. The glazing supplier also reports 234 m and the architect describes 55 storeys. The discrepancy is retained because the sources do not reconcile the measurement points.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 836 | 1000 | 1 |
| district | 3812 | 4000 | 5 |
| street | 9320 | 16000 | 5 |
| closeup | 9320 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:83d4546e61ca4deb0fb05a32f1300229de1f1d6cde034d9e9a6b34f189093f70. Canonical runtime sha256:e315b3484a13a8cbd678f084d54f6d2172aeaf32ad50923d8c181d924b9fce71.

The named 75 Maude Street tower way anchors the draft. Architect and operator images identify the recessed lobby and vertical structure. Exact street-facing rotation and terrain grade await native review. Native placement remains a draft pending footprint, elevation, overlap and live visual review. [Map feature](https://mapcarta.com/W851854196)
