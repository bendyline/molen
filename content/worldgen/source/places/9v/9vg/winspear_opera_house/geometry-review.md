# Winspear Opera House geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The park and overhead views check the open shade grid, unobstructed lobby visual connection and red auditorium emerging above the canopy.

Dallas Arts District describes a 60 ft main glazed facade. Engineers report a 210,000-square-foot hall beneath a shade canopy covering roughly four acres. The model retains the canopy, exposed posts, glass lobby and ruby drum as interpreted from reference images.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 469 | 1000 | 1 |
| district | 2275 | 4000 | 5 |
| street | 4070 | 16000 | 5 |
| closeup | 4070 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:7375af8a56aee924b554f102b2ca0fc9de100bfa30836c3f37fb7076a55b81b3. Canonical runtime sha256:81fd5ba6e045288b7d5401b0e569631ff9d1ca5e5c10db0593d84da735cba6a1.

The named building way identifies the circular opera venue north of the adjacent Wyly Theatre. The Dallas Arts District attributes the main glass façade to the Sammons Park approach. The compass heading is approximate. Native canopy coverage and grade remain open. Native placement remains a draft pending footprint, elevation, overlap and live clearance review. [Map feature](https://mapcarta.com/W179918603)
