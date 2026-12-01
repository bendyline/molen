# London Aquatics Centre geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The bridge approach and low opposite end show the silver wave roof, blue legacy glazing, and timber soffit. The contour-fit underside follows the retained Stratford terrain below the original podium. The wave, soffit, glazing, roof supports, and bridge plate retain their original positions.

Royal Park reports 160 m roof length, 80 m maximum roof width, and 45 m building height. The modeled profile derives from published legacy views, including the saddle between the two pool volumes. The site relief samples the same Mapzen and USGS terrain used by World Explorer.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 638 | 1000 | 1 |
| district | 2024 | 4000 | 5 |
| street | 7764 | 16000 | 5 |
| closeup | 7764 | 64000 | 5 |

Deterministic source generation, tagged import, scene validation, the standard runtime LOD recipe, and all model file hashes verified. Source sha256:093d3b532fd04d7b3e0958d940dfb3d5e715ef79f817822cd20cb40043f4015a. Runtime sha256:277e267b8a1f1e92faa277cab747e4e58883ca2013bd08b7a5924f1da12bee7d.

The native review uses the surveyed map frame and the exact retained two-piece OSM footprint. Three exterior views show the contoured podium next to Stratford Walk, Waterworks River, and the surviving riverside paths. The native samples confirm that eleven modeled footing controls sit below terrain. The placement stays in draft. Native rays found a 7.95 m height mismatch at the named Stratford Walk connector. The close view and 21 matched tree instances show the podium and eaves intersecting mapped planting. [Native placement review](native-placement-review.json)
