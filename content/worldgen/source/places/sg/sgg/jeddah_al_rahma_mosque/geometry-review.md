# Al-Rahma Floating Mosque geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. Three views check the raised deck, visible pile supports, turquoise main dome, white minaret and the short link to the Corniche.

SPA documents the 2,400 m² site, water support and stone exterior. Published coverage documents a turquoise central dome and many smaller cupolas. Exterior photos bound the site terrace, raft and minaret scale used in the model.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 972 | 1000 | 1 |
| district | 3924 | 4000 | 5 |
| street | 9012 | 16000 | 5 |
| closeup | 9012 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:4b9695037a983275e2fac48d333e6e7a3f6ca0df68554227500305eaf41747d2. Canonical runtime sha256:7af291d945d7578d8baa73615cf4db7e2ddf7db91b15046632f80df131ecf773.

The named place-of-worship point agrees with the published offshore mosque coordinate. Photos place the open arches and short footbridge between the hall and the eastern Corniche. Draft model origin uses sea level and explicitly represents pile bases at the visual waterline. Native bathymetry, actual tide, walkway landing and pile depths are unverified. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/N539501874)
