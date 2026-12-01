# Cairo Tower geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The silhouette preserves the slender concrete shaft, expanding crown and thin antenna. The oblique and ground approaches show the diamond mesh around the slimmer shaft against the dark observation glazing. Skyline keeps the crown profile and omits the fine lattice.

Cairo and CVU give 187 m maximum height. The body diameter, lattice cadence and observation crown widths are estimated from exterior photographs.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 642 | 1000 | 1 |
| district | 3782 | 4000 | 5 |
| street | 15462 | 16000 | 5 |
| closeup | 15462 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:5c2f9b658ffa7744271deb9757805e4ab9d716f9fb0c870716d3e51ba29531bd. Canonical runtime sha256:7d6ed312cce86140636532336d777c8f9d665e83db532ba0fefa4c2d66ea64f5.

The named OSM building way supplies the draft point. An independent location at [31.224290, 30.045915] lies about 13 m south. The actual shaft center, paving and terrain still require map validation. Native placement remains a draft pending footprint, elevation, overlap and live visual review. [Map feature](https://mapcarta.com/28191976)
