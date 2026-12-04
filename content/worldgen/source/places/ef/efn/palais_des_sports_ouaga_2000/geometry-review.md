# Palais des Sports de Ouaga 2000 geometry review

The circular 90 m indoor hall has a shallow steel roof, pale masonry, splayed perimeter supports and broad stairs framing a central entrance clock. The first material renders exposed suspended feet on the splayed exterior supports. I lowered the support toes to the authored grade, rebuilt all four detail levels and inspected the changed views.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:1bed7861621cf14bd5f42801eb1694f3b14403b92b876c9686fb2d8be1df1ba6`. Both final street-tier WebGL angles were inspected with 4 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 920 | `sha256:c1ae248c85fd1cf3acbb6ef2e272078d2b7ff63068bf0b5e2aecfe72af80ecc6` |
| district | 1704 | `sha256:3d3b603b33f4d9f4e1f10fd0df2dc0f18ed5bd135777acbb61e9d137bdf2309f` |
| street | 2984 | `sha256:e1f8a3ade42f40523b20082185e6f04625fd14e4757e497230ad1270771ba4d4` |
| closeup | 2984 | `sha256:e1f8a3ade42f40523b20082185e6f04625fd14e4757e497230ad1270771ba4d4` |

Source `sha256:c179db95bde850e183b1e6b63b917692e6d4a666a768b5a2fde2bb707e5da7ef`. Runtime `sha256:5a88bf99531b903b7915384ea3be7861696b2f968791a13809ec03594e4a2868`. Reproduce from the repository root with `node content/worldgen/source/places/ef/efn/palais_des_sports_ouaga_2000/models/generate.mjs --check`.

Roof height, stairs and support profiles are estimated from published exterior photos. The model covers the main arena and immediate approach.

The geographic placement remains a draft. OSM W149548250 identifies the sports complex. Its published point is a draft search centre. Confirm the exact circular arena and its clock-side approach in native mapping before approval. No retained map or terrain covered XYZ 15/16247/15254. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://mapcarta.com/W149548250)
