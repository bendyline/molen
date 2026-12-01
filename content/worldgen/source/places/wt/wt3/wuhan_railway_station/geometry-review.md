# Wuhan Railway Station geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The front and elevated views check the raised central glazing, long silver train sheds and nine transverse roof elements. The exterior study has simplified platforms and no separately modeled trains.

AREP reports the handover in 2009 and 240,000 m² including multiple levels. Architect Atlas reports a 116 m central arch span and 58 m height above grade. Other roof and platform lengths are simplified exterior estimates.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 560 | 1000 | 1 |
| district | 3476 | 4000 | 5 |
| street | 14572 | 16000 | 5 |
| closeup | 14572 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:67fbeb66e54d335877de915ea4a62fa42a33fa77a8dbacc58a0c9e4ef04a98f0. Canonical runtime sha256:8c071d7dcd97d5fed41ef6cba01c5f211e2d5640fde98b4433763d48dcddf9af.

The building coordinate matches the high-speed railway station architect listing. The OSM ID names a railway stop roughly 75 m off the building anchor. The west exterior and aligned track-view geotags support the approximate signed frontage. Native platform extents, grade and surrounding road clearances remain open. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/29604232)
