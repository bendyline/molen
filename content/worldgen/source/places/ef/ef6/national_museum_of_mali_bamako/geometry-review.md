# National Museum of Mali geometry review

Low ochre galleries, curved clay walls and the rough-stone entrance surround an open courtyard. Flat overhanging roofs and irregular earth-toned volumes distinguish the ensemble. The five tall entrance slots follow the rebuilt sloped stone face. Curved gallery walls frame the open courtyard.

The master reproduced byte-for-byte, all four runtime detail levels repeated with identical hashes, and the portable scene passed 30 ticks. Scene hash `sha256:be77891632b5b3350e472ddafdc8be412883897ece322393dd7a5c7f2f8252c1`. Both final street-tier WebGL angles were inspected with 5 shared surface bindings and zero material failures.

| Runtime detail | Triangles | SHA-256 |
| --- | --- | --- |
| skyline | 534 | `sha256:b323800e868ccb6998340a4b4038a4ffdf9904a678c9637747cb5916f5a2ce0b` |
| district | 1002 | `sha256:a06bafbe6df945e30c85343f325dd87a23ac8d5af951b1c58444bcce1e11cc8d` |
| street | 1780 | `sha256:f016a51c34c42eac40f98d05330a517d4d162db48d1c9412dfbf3a6513cae8cd` |
| closeup | 1780 | `sha256:f016a51c34c42eac40f98d05330a517d4d162db48d1c9412dfbf3a6513cae8cd` |

Source `sha256:cc4604fc9b99af5038170352d59b1aa06f6213cb18f8c2af39fd4925f029104b`. Runtime `sha256:8818e4fcab0381df3a942edc530724358d96e594849a49c17941ba5071ef39e8`. Reproduce from the repository root with `node content/worldgen/source/places/ef/ef6/national_museum_of_mali_bamako/models/generate.mjs --check`.

The individual gallery spans, courtyard layout and forecourt grade remain medium-fi estimates. The separate National Park entrance and display replicas are outside this model.

The geographic placement remains a draft. The published OSM W149893028 museum precinct provides a draft center. The museum grounds and Avenue de la Libération approach are documented, but the exact gallery footprint and entry bearing still need native review. No retained map or terrain covered XYZ 15/15655/15222. Native orientation, footprint, terrain contact and neighboring overlap still need review. [Mapped control](https://ml.geoview.info/musee_national%2C20149893028w)
