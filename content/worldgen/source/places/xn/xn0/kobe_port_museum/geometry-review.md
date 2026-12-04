# Kobe Port Museum geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The low and elevated views check the concrete layering, irregular low openings, outward flares and planted roof terraces. The roof and harbor face are joined to the same exterior. The aquarium interior and surrounding promenade are outside this preview. The retained national DEM5A tile gives 1.644 m at the aquarium point and 1.563–1.692 m at five surrounding draft controls. Those are independent raster readings pending viewer terrain and surveyed-grade review.

JIA gives a 22.90 m maximum height and a 2,665.11 m² building area. Artist-authored folds, rough concrete strata and openings follow Taisei’s published exterior imagery.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 668 | 1000 | 1 |
| district | 2378 | 4000 | 6 |
| street | 4478 | 16000 | 6 |
| closeup | 4478 | 64000 | 6 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:b86357fb33fa85b263b29f2e8ed1b0e4ad6f40cbf0fcaaa890ace7ced44f6ad4. Canonical runtime sha256:9b4a4dcbb8f96e5d9d70791db0a88d7689af4d79e2b4de005f663effe734e77d.

The aquarium map feature identifies the building at Shinkō-chō 7-2. The venue and architect site descriptions identify the seaward terrace. Draft local +Z points approximately south toward the harbor, subject to mapped openings and shoreline fit. Native placement remains a draft pending footprint, elevation, overlap and live visual review. [Map feature](https://mapcarta.com/N9250177140)
