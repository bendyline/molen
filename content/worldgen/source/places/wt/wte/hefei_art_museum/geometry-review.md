# Hefei Art Museum geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The views check the rounded copper east face, alternating ripples, off-white perforated screen, recessed north entry and overlapping roof blocks.

TJAD describes four above-ground floors, 36,000 m² total, two overlapping volumes, 9,286 copper scrolls and three pale osmanthus-patterned facades. The model uses original simplified grouped perforations and waves, and approximate building envelope and height.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 264 | 1000 | 1 |
| district | 3276 | 4000 | 5 |
| street | 15168 | 16000 | 5 |
| closeup | 15168 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:2c261ece85227dc65b857f091d36f9d36473b58ffc86878480e2966cbccff9fe. Canonical runtime sha256:3f5bf41be600c11e1d96a95c7dd9315c16256222125a545e400d4303297bb7d5.

The contractor puts the building northwest of Huaining and Wanfohu Roads and in the southeast part of the cultural park. The design team gives a symmetrical grouping with the provincial museum and the geological museum. The geo draft mirrors the geological museum's mapped center [117.21628,31.80537] across the provincial museum's converted latitude 31.804086. This is a parcel-scale estimate. The building-specific OSM ID and precise outline remain unknown. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://www.cscec.com/xwzx_new/zqydt_new/202408/3809682.html)
