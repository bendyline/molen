# Thomas Sankara Mausoleum geometry review

The completed laterite mausoleum has a 34 m dome, repeating terracotta masonry bays and paired ochre louvred gates. A modest red entrance pavilion fronts the dome.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:f0e4e27e7926c79ae96a6422d1b250cf00dd80ee4c02c77bee89643b670d435d`. Both final street-tier WebGL angles were inspected with 4 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 688 | `sha256:d1c078bd13cba05c433fb4502de6807d81c1033a89e23f9c29087cf07aa66a32` |
| district | 1248 | `sha256:01657927239d15cd445f34d592a49969240ce3d7049b2be42deac6f94266721b` |
| street | 2028 | `sha256:9b52f08e80d8d309162b2d3dc8aa6972ee1914ce51937041a96ce62a3a43739d` |
| closeup | 2028 | `sha256:9b52f08e80d8d309162b2d3dc8aa6972ee1914ce51937041a96ce62a3a43739d` |

Source `sha256:8e73ec738dac4dc4324e9c8da82f4b2f46869aba88f6e5950ca1c7ba6da356c7`. Runtime `sha256:4dcda8063d86732448ccdaed18ccbd71767cc14eaf2738678669b31df0737618`. Reproduce from the repository root with `node content/worldgen/source/places/ef/efn/thomas_sankara_mausoleum/models/generate.mjs --check`.

Exterior height, bay openings and the reduced entry pavilion follow visible proportions. The memorial park and future tower are outside this asset.

The geographic placement remains a draft. OSM W1389523849 identifies a mapped memorial building. The architect independently gives the east–west alignment of its gates. Confirm the dome centre, ground and the adjacent pavilion against native map and terrain. No retained map or terrain covered XYZ 15/16246/15248. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://mapcarta.com/W1389523849)
