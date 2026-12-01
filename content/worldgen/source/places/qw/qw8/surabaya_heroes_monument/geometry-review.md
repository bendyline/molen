# Heroes Monument (Tugu Pahlawan) geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The approach and elevated views check the stepped plinth, ten narrow flutes, tapered pale shaft and capped nail silhouette.

Survey literature reports 41.15 m and ten flutes; the city gives the same approximate 45-yard scale under a rounded metric figure. The model uses the reported 41.15 m, the inverted-nail profile and short masonry base.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 660 | 1000 | 1 |
| district | 2076 | 4000 | 3 |
| street | 4028 | 16000 | 3 |
| closeup | 4028 | 64000 | 3 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:c77935eeb8ba9fb8e62ea1226aeedf8fbbd374919883b4189cbd1322468d258a. Canonical runtime sha256:759e68bbd1c1735ed33f01f2d1db6483ce91520d73049f9361420204c3ef290f.

The 1996 cultural register gives this precise named monument coordinate. The separate OSM monument point is roughly 12 m further south and the museum is roughly 36 m north-northeast. The draft matches the obelisk and its small plinth. The subterranean museum and broad square are distinct. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/N3085721271)
