# Seoul City Hall (new building) geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The plaza-side and eye-height views show the forward-projecting wave, low ends and turquoise window grid. The rear angle checks the office enclosure and roof transition. The historic library and Seoul Plaza are separate neighboring features and are omitted from the model footprint.

The municipal brochure lists the main building as 13 aboveground floors. The model height, site plan, mullion density and glazing shape are estimates from its plaza-facing and aerial exterior views.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 424 | 1000 | 1 |
| district | 2652 | 4000 | 4 |
| street | 5012 | 16000 | 4 |
| closeup | 5012 | 64000 | 4 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:07c8b246c1105690616c5f1f077e9a81041378cdbce9d0ed31dcfdf4dfc1bf73. Canonical runtime sha256:52d012981a989fa0e8c3d7f0bc52bde4b437c2563c999513c943242b725184dd.

The named contemporary hall way provides the label point. Seoul’s public visitor account places Seoul Plaza and the former City Hall in front. The bearing to the published plaza center [126.97806, 37.56556] is about 194 degrees. The historic library is a separate site asset or basemap feature. Native placement remains a draft pending footprint, elevation, overlap and live visual review. [Map feature](https://mapcarta.com/29663874)
