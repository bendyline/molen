# Peres Peace House geometry review

Thin translucent seams alternate with pale green concrete strata across the low building. A tapered podium and two opposing ramps define its seafront terrace. The twin ramps reach authored ground grade. The recessed interior clears the facade corners.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:9577bf0c6ec999c250811b297458fce8443200d7084268f6fb7a2072c1c520d3`. Both final street-tier WebGL angles were inspected with 4 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 452 | `sha256:cdddff4709a1fd19cd5930cad953c68611657d0cb112826ed08692bb7e70b63f` |
| district | 1112 | `sha256:d6e34f2ee4d51a8f483d7a7f62a0706dbe9505eea5890d186bb31faf682de1ff` |
| street | 1288 | `sha256:3de42fba37931bdd6dbd59dc0597b7e5a207517b78a9d55b037f78a2f1d51938` |
| closeup | 1288 | `sha256:3de42fba37931bdd6dbd59dc0597b7e5a207517b78a9d55b037f78a2f1d51938` |

Source `sha256:77158e10163c649df737651f074e849d58d009fae98cc16c2e4cb1c0d2b12222`. Runtime `sha256:0feb1a7f02f3625381b2bbbf13ca92d0fa60c1da7115dcdc84e13dc007ae9c0c`. Reproduce from the repository root with `node content/worldgen/source/places/sv/sv8/peres_peace_house_jaffa/models/generate.mjs --check`.

The angular shell and platform dimensions are medium-fi estimates. The adjacent cemetery, street and park are excluded.

The geographic placement remains a draft. OSM W323096364 identifies the building at 132 Kedem Street. The architect locates it above the westward park slope. Coastline grade, the exact facade bearing and cemetery-side clearance remain pending. No retained map or terrain covered XYZ 15/19546/13302. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://mapcarta.com/W323096364)
