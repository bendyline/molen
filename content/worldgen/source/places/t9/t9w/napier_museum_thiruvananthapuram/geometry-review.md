# Napier Museum geometry review

Four compact towers rise around the central hall and its double roof. The low side galleries repeat steep red tile roofs, pale arches, and dark carved wood. The skyline keeps all four roofs and the continuous public entrance.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:be34feeaaa1c9ec87347a26ed7737573596bec2cf359e6ddd79174d3da6ce0ab`. Both final street-tier WebGL angles were inspected with 5 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 892 | `sha256:09bf1764bd0fff7ba24e481e90179820f6a46ebcc71ccebaae1466c8eb265637` |
| district | 1838 | `sha256:5db09938bb9ab4e09a9db2a54f48cc76eb05f32fcdfaa77b1458211aec1fdb96` |
| street | 2714 | `sha256:a5817bf5c8fef5b77ede43d9683754645df15d98e20d173fa16d4c861e793e9e` |
| closeup | 2714 | `sha256:a5817bf5c8fef5b77ede43d9683754645df15d98e20d173fa16d4c861e793e9e` |

Source `sha256:f0fb0c461d27109847c59cd43986a545ae96b0a475b0f1f95570abababa29f14`. Runtime `sha256:f0b01903226e454fa0c1398b526dc296514485000b4a190d6b5bf7854caae506`. Reproduce from the repository root with `node content/worldgen/source/places/t9/t9w/napier_museum_thiruvananthapuram/models/generate.mjs --check`.

The hall spans and four tower heights follow published survey values. Roof detailing, outer walls and walkway extents are medium-fi estimates.

The geographic placement remains a draft. OSM W28188229 maps the named museum building. The museum describes north entrance steps and end porticos. Exact corner position, approach grade and garden clearance await native review. No retained map or terrain covered XYZ 15/23388/15606. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://mapcarta.com/W28188229)
