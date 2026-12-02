# Maison du Peuple geometry review

A rounded low auditorium with a warm patterned brick entrance, two small stone elephants, and rows of pale ventilation pyramids over the concrete roof.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:23dc9f697dc85a63aa46f42faeb2785aeec5ba64d50f358b7477ccbb3b56e04c`. Both final street-tier WebGL angles were inspected with 5 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 872 | `sha256:e53786f0d0cfec5698b6f91b21a202df042794696e03598666b9e2719959ee45` |
| district | 2108 | `sha256:9da8132ef7e11fa39c006dcb276c97838e8087c1996ee69d734d299b303a970d` |
| street | 3476 | `sha256:b3909787dab2b33fb4cf63fcc252e60eb989681b7e8f98b8126657ed20184fec` |
| closeup | 3476 | `sha256:b3909787dab2b33fb4cf63fcc252e60eb989681b7e8f98b8126657ed20184fec` |

Source `sha256:ee20f3ac0deb9c781e1911f8129a27105e42ee9d877be271b3668a25052b967e`. Runtime `sha256:a6e2cdb82e450025c61bbcec87eae5aa4053560b7208f731227c37c9346529a2`. Reproduce from the repository root with `node content/worldgen/source/places/ef/efn/maison_du_peuple_ouagadougou/models/generate.mjs --check`.

The model uses forty roof lanterns. Perimeter dimensions, porch heights, sculpture geometry and distribution of lanterns are interpreted from visible proportions.

The geographic placement remains a draft. OSM W312542369 identifies the separately named auditorium shell. Verify the photographed facade orientation against current native mapping. No retained map or terrain covered XYZ 15/16245/15249. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://mapcarta.com/W312542369)
