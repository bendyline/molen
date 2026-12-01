# Jeddah Superdome geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. Three views check the low dome, triangular roof seams, broad perimeter ring, east–west attachments and several low entrance bays.

The operator reports 220 m outside diameter, 210 m clear inside and 46 m apex height. The model uses a shallow geodesic cap with a narrow pale facade skirt, subtle original triangular seams and low access structures estimated from aerial images.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 680 | 1000 | 1 |
| district | 2819 | 4000 | 5 |
| street | 7912 | 16000 | 5 |
| closeup | 7912 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:1e80ee9d0a9fa570d07c2efb1c61c0c98f91f601b4771544d951fd11ef114a43. Canonical runtime sha256:77ac9cdb9f48ac72cec14ad35a158b1fe9e01fc5c45c3e97915f1d6d20fb3bdc.

The published center identifies the freestanding dome west of King Abdullah Sports City, distinct from the main stadium. The operator confirms paired west and east docks. Their exact facade positions, the remaining bays and the native footprint require survey. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://en.wikipedia.org/wiki/Jeddah_Super_Dome)
