# Rawalpindi railway station geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. Three views check the long sandstone frontage, recessed dark arch bays, stepped gables, green roofs and low attached rear canopy.

Dawn and the railway estate document the 1881 building, shaded arches and recent refurbishment. Regional archival photography establishes the green roof character and repeated pointed gables. The wing, shelter, ridge heights and arch spacing are estimates.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 664 | 1000 | 1 |
| district | 3016 | 4000 | 6 |
| street | 4474 | 16000 | 6 |
| closeup | 4474 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:7c6f33c1ed1aa1682e9e2c152d49017d6eb579a2606a0fd661c711bfa4cdc330. Canonical runtime sha256:65957d88082ddc0f330c3db473ffb989df23507c1f4a1580669cee60f2e58936.

The mapped railway station building is distinct from the nearby footbridge and independent station points. The geotagged front photograph [73.047628,33.603437] establishes an approximate west-southwest public view. The detailed envelope, platform side and native grade remain open. Model coverage is the public historic frontage and attached rear shelter. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/26422406)
