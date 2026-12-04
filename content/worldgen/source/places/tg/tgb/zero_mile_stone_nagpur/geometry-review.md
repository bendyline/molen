# Zero Mile Stone geometry review

A slender warm sandstone surveying column, a short benchmark block and a grouped set of four terracotta-colored rearing horses on a low court.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:8104700a691031514227de9b75eeea8716e0a32bcdb46bc8f48e6075d790be97`. Both final street-tier WebGL angles were inspected with 3 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 676 | `sha256:6ff325534463f760fef90e8bcb7f74d7282319e977463dd49fe9b0c6ffac7f58` |
| district | 1288 | `sha256:0abb610b73805babc6f586651854f442fe2379527b86344fe5f336796dcd85a8` |
| street | 1384 | `sha256:768e1a15d85e5affd5127f655b5d87d00cd681cd317c1ffabf14010957e8bbdc` |
| closeup | 1384 | `sha256:768e1a15d85e5affd5127f655b5d87d00cd681cd317c1ffabf14010957e8bbdc` |

Source `sha256:9eaa28c8b8e21b3fe8850c40833a40eba7d6d04698e4d45dd623bf6522748156`. Runtime `sha256:f25e86fe8e4cf6cf7dfb404c4f1a59aa0ba4fb2e5373f92ab30f70ef40872dff`. Reproduce from the repository root with `node content/worldgen/source/places/tg/tgb/zero_mile_stone_nagpur/models/generate.mjs --check`.

Pillar height and the horses’ scale and positions are reconstructed from photographs. Published 1020.171-foot survey height describes the top’s sea-level elevation rather than pillar length. The surrounding park shelter is outside the model.

The geographic placement remains a draft. The draft uses the OSM survey monument point. A secondary general reference point is approximately 12 m away. An exact pillar center and entrance bearing matter at this scale. No retained map or terrain covered XYZ 15/23582/14413. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://mapcarta.com/N2533218217)
