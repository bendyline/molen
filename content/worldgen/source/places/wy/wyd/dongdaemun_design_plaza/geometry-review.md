# Dongdaemun Design Plaza geometry review

Reviewed offline from three exterior angles and at all four runtime detail levels on 2026-12-01. The west view separates the two taller shell lobes and the lowered connecting fold. The eye-height pass shows daylight through the opening and the park view shows the smaller planted fold. Major outlines and passage remain legible at skyline level. Cladding is simplified to staggered vertex tints on connected bands.

A Samsung C&T project account gives 29 m height and 45,133 aluminum panels. The shell profiles and passage width are reduced from aerial and street references for the medium-fi exterior.

| Level | Triangles | Budget | Draw calls |
| --- | ---: | ---: | ---: |
| skyline | 718 | 1000 | 1 |
| district | 1214 | 4000 | 5 |
| street | 2854 | 16000 | 5 |
| closeup | 2854 | 64000 | 5 |

Source generation reproduced the same bytes under `--check`. Canonical import and all four runtime hashes verified. District, street and closeup preserve the source shared-surface bindings. Source sha256:250ec7d0bc3de0fb65c0a3c3c2c047ccc9b578fc17f1659b82d1f4a0762e3d64. Canonical runtime sha256:435018e11858a82fa3bdc7a0bbe18971c07b39ae1e9c5370943128197d70ca17.

The OSM relation label fixes the site reference. Seoul’s visitor plan shows the west approach to Oullim Square and the park behind the halls. The draft points +Z west. The constituent roofs and road fit still need native map and terrain review. Native placement remains a draft pending footprint, elevation, overlap and live visual review. [Map feature](https://mapcarta.com/Dongdaemun_Design_Plaza_R10647068)
